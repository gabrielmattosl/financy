import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';

describe('app HTTP base', () => {
  describe('GET /health', () => {
    it('responde 200 com { status: "ok" }', async () => {
      const app = createApp({ nodeEnv: 'test', corsOrigin: [] });

      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toMatch(/application\/json/);
      expect(response.body).toEqual({ status: 'ok' });
    });
  });

  describe('helmet', () => {
    it('aplica cabeçalhos de segurança e desliga CSP fora de production', async () => {
      const app = createApp({ nodeEnv: 'development', corsOrigin: [] });

      const response = await request(app).get('/health');

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['x-powered-by']).toBeUndefined();
      expect(response.headers['content-security-policy']).toBeUndefined();
    });

    it('ativa CSP em production', async () => {
      const app = createApp({ nodeEnv: 'production', corsOrigin: [] });

      const response = await request(app).get('/health');

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-powered-by']).toBeUndefined();
      expect(response.headers['content-security-policy']).toBeDefined();
    });
  });

  describe('cors', () => {
    it('permite qualquer origem sem credenciais quando CORS_ORIGIN está vazio', async () => {
      const app = createApp({ nodeEnv: 'test', corsOrigin: [] });

      const response = await request(app).get('/health').set('Origin', 'http://localhost:5173');

      expect(response.headers['access-control-allow-origin']).toBe('*');
      expect(response.headers['access-control-allow-credentials']).toBeUndefined();
    });

    it('responde preflight OPTIONS com GET, POST e OPTIONS e espelha cabeçalhos pedidos', async () => {
      const app = createApp({ nodeEnv: 'test', corsOrigin: [] });

      const response = await request(app)
        .options('/health')
        .set('Origin', 'http://localhost:5173')
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'authorization, content-type');

      expect(response.status).toBe(204);
      expect(response.headers['access-control-allow-origin']).toBe('*');
      expect(response.headers['access-control-allow-methods']).toBe('GET,POST,OPTIONS');
      expect(response.headers['access-control-allow-headers']).toBe('authorization, content-type');
      expect(response.headers['access-control-allow-credentials']).toBeUndefined();
    });

    it('restringe origens quando CORS_ORIGIN é configurado', async () => {
      const app = createApp({
        nodeEnv: 'production',
        corsOrigin: ['http://localhost:5173', 'https://app.financy.local'],
      });

      const allowed = await request(app).get('/health').set('Origin', 'http://localhost:5173');
      expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
      expect(allowed.headers['access-control-allow-credentials']).toBeUndefined();

      const blocked = await request(app).get('/health').set('Origin', 'https://evil.example');
      expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
      expect(blocked.headers['access-control-allow-credentials']).toBeUndefined();
    });
  });

  describe('limite de corpo JSON (100kb)', () => {
    it('rejeita payloads acima de 100kb com status 413', async () => {
      const app = createApp({ nodeEnv: 'test', corsOrigin: [] });
      app.post('/echo-test', (req, res) => {
        res.status(200).json({ received: Boolean(req.body) });
      });

      const smallResponse = await request(app)
        .post('/echo-test')
        .send({ data: 'a'.repeat(1024) });
      expect(smallResponse.status).toBe(200);

      const largeResponse = await request(app)
        .post('/echo-test')
        .send({ data: 'a'.repeat(110 * 1024) });
      expect(largeResponse.status).toBe(413);
    });
  });
});
