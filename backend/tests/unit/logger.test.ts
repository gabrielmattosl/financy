import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../src/lib/logger';

describe('logger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('emite uma linha JSON na saída padrão para info, warn e error', () => {
    const chunks: string[] = [];
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      chunks.push(String(chunk));
      return true;
    });

    logger.info('server.started', { port: 4000 });
    logger.warn('auth.unauthenticated', { reason: 'expired' });
    logger.error('error.unhandled', { message: 'boom' });

    expect(chunks).toHaveLength(3);

    for (const chunk of chunks) {
      expect(chunk.endsWith('\n')).toBe(true);
      expect(chunk.trim().includes('\n')).toBe(false);
    }

    const infoEntry = JSON.parse(chunks[0]) as Record<string, unknown>;
    expect(infoEntry.level).toBe('info');
    expect(infoEntry.event).toBe('server.started');
    expect(infoEntry.port).toBe(4000);
    expect(typeof infoEntry.time).toBe('string');
    expect(Number.isNaN(Date.parse(infoEntry.time as string))).toBe(false);

    const warnEntry = JSON.parse(chunks[1]) as Record<string, unknown>;
    expect(warnEntry.level).toBe('warn');
    expect(warnEntry.event).toBe('auth.unauthenticated');
    expect(warnEntry.reason).toBe('expired');

    const errorEntry = JSON.parse(chunks[2]) as Record<string, unknown>;
    expect(errorEntry.level).toBe('error');
    expect(errorEntry.event).toBe('error.unhandled');
    expect(errorEntry.message).toBe('boom');
  });

  it('não permite sobrescrever level, time ou event pelos metadados', () => {
    const chunks: string[] = [];
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      chunks.push(String(chunk));
      return true;
    });

    logger.info('server.started', {
      level: 'error',
      time: 'invalido',
      event: 'forjado',
      port: 4000,
    });

    const entry = JSON.parse(chunks[0]) as Record<string, unknown>;
    expect(entry.level).toBe('info');
    expect(entry.event).toBe('server.started');
    expect(entry.time).not.toBe('invalido');
    expect(entry.port).toBe(4000);
  });
});
