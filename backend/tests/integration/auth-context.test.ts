import 'reflect-metadata';
import { type GraphQLFormattedError } from 'graphql';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { ERROR_CODES } from '../../src/lib/errors';
import { signAccessToken } from '../../src/lib/jwt';
import { logger } from '../../src/lib/logger';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_JWT_SECRET = 'segredo-de-teste-contexto-auth-com-32-chars';
const OTHER_JWT_SECRET = 'outro-segredo-para-teste-contexto-com-32-chars';
const TEST_JWT_EXPIRES_IN = '7d';
const UNAUTHENTICATED_MESSAGE = 'Sua sessão expirou. Entre novamente.';

interface UserResponse {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface AuthPayloadResponse {
  token: string;
  user: UserResponse;
}

interface GraphQLResponseBody<TData = Record<string, unknown>> {
  data?: TData | null;
  errors?: GraphQLFormattedError[];
}

function getSingleGraphQLError(body: GraphQLResponseBody): {
  message: string;
  code: string;
  raw: GraphQLFormattedError;
} {
  if (!Array.isArray(body.errors) || body.errors.length === 0) {
    throw new Error('esperava ao menos um erro GraphQL na resposta');
  }

  const firstError = body.errors[0];
  const code = firstError.extensions?.code;

  if (typeof code !== 'string') {
    throw new Error('esperava extensions.code como string no erro GraphQL');
  }

  return {
    message: firstError.message,
    code,
    raw: firstError,
  };
}

function createUnsignedNoneToken(sub: string): string {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ sub })).toString('base64url');
  return `${header}.${payload}.`;
}

const REGISTER_MUTATION = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      token
      user {
        id
        name
        email
        createdAt
      }
    }
  }
`;

const ME_QUERY = `
  query Me {
    me {
      id
      name
      email
      createdAt
    }
  }
`;

describe('Contexto JWT, guarda requireAuth e query me', () => {
  let testDb: TestDatabase;
  let instance: GraphQLAppInstance;
  let registeredUser: UserResponse;
  let validToken: string;
  let deletedUserToken: string;

  beforeAll(async () => {
    testDb = createTestDatabase();
    instance = await createAppWithGraphQL({
      nodeEnv: 'test',
      corsOrigin: [],
      prisma: testDb.prisma,
      jwt: {
        secret: TEST_JWT_SECRET,
        expiresIn: TEST_JWT_EXPIRES_IN,
      },
    });

    const registerResponse = await request(instance.app)
      .post('/graphql')
      .send({
        query: REGISTER_MUTATION,
        variables: {
          input: {
            name: 'Fernanda Alves',
            email: 'fernanda.alves@example.com',
            password: 'SenhaSegura123!',
          },
        },
      });

    const registerBody = registerResponse.body as GraphQLResponseBody<{
      register: AuthPayloadResponse;
    }>;
    registeredUser = registerBody.data!.register.user;
    validToken = registerBody.data!.register.token;

    const deletedRegisterResponse = await request(instance.app)
      .post('/graphql')
      .send({
        query: REGISTER_MUTATION,
        variables: {
          input: {
            name: 'Usuario Apagado',
            email: 'apagado@example.com',
            password: 'SenhaSegura123!',
          },
        },
      });

    const deletedBody = deletedRegisterResponse.body as GraphQLResponseBody<{
      register: AuthPayloadResponse;
    }>;
    deletedUserToken = deletedBody.data!.register.token;
    await testDb.prisma.user.delete({
      where: { id: deletedBody.data!.register.user.id },
    });
  });

  afterAll(async () => {
    await instance.apolloServer.stop();
    await testDb.cleanup();
  });

  it('retorna o usuário autenticado em me sem passwordHash quando o token HS256 é válido', async () => {
    const response = await request(instance.app)
      .post('/graphql')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ query: ME_QUERY });

    expect(response.status).toBe(200);
    const body = response.body as GraphQLResponseBody<{ me: UserResponse }>;
    expect(body.errors).toBeUndefined();
    expect(body.data?.me).toEqual(registeredUser);
    expect(JSON.stringify(body)).not.toContain('passwordHash');
  });

  it.each([
    ['ausente', () => undefined],
    ['Bearer sem token', () => 'Bearer '],
    ['lixo aleatório', () => 'Bearer lixo.aleatorio.sem-formato'],
    [
      'assinado com outro segredo',
      () =>
        `Bearer ${signAccessToken(registeredUser.id, { secret: OTHER_JWT_SECRET, expiresIn: '1h' })}`,
    ],
    [
      'expirado',
      () =>
        `Bearer ${signAccessToken(registeredUser.id, { secret: TEST_JWT_SECRET, expiresIn: '-1s' })}`,
    ],
    ['algoritmo none', () => `Bearer ${createUnsignedNoneToken(registeredUser.id)}`],
    [
      'HS512 assinado com o mesmo segredo',
      () =>
        `Bearer ${jwt.sign({}, TEST_JWT_SECRET, {
          algorithm: 'HS512',
          subject: registeredUser.id,
          expiresIn: '1h',
        })}`,
    ],
    ['usuário apagado depois do cadastro', () => `Bearer ${deletedUserToken}`],
  ])(
    'recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é %s',
    async (_label, buildAuthorizationHeader) => {
      const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      try {
        const authorizationHeader = buildAuthorizationHeader();
        const req = request(instance.app).post('/graphql');
        if (authorizationHeader !== undefined) {
          req.set('Authorization', authorizationHeader);
        }

        const response = await req.send({ query: ME_QUERY });
        const error = getSingleGraphQLError(response.body as GraphQLResponseBody);

        expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
        expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
        expect(error.raw.extensions).toEqual({ code: ERROR_CODES.UNAUTHENTICATED });

        expect(warnSpy).toHaveBeenCalledTimes(1);
        const [event, meta] = warnSpy.mock.calls[0];
        expect(event).toBe('auth.unauthenticated');
        expect(meta).toBeUndefined();

        const serializedLogs = JSON.stringify(warnSpy.mock.calls);
        expect(serializedLogs).not.toContain('fernanda.alves@example.com');
        expect(serializedLogs).not.toContain('apagado@example.com');
        if (authorizationHeader) {
          const rawToken = authorizationHeader.replace(/^Bearer\s+/i, '').trim();
          if (rawToken.length > 0) {
            expect(serializedLogs).not.toContain(rawToken);
          }
        }
      } finally {
        warnSpy.mockRestore();
      }
    },
  );
});
