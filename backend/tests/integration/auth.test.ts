import 'reflect-metadata';
import { Prisma } from '@prisma/client';
import { type GraphQLFormattedError } from 'graphql';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { AppError, ERROR_CODES, type ValidationFieldError } from '../../src/lib/errors';
import { verifyAccessToken } from '../../src/lib/jwt';
import { logger } from '../../src/lib/logger';
import { AuthService } from '../../src/modules/auth/auth.service';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_JWT_SECRET = 'segredo-de-teste-integracao-financy-com-32-chars';
const TEST_JWT_EXPIRES_IN = '7d';

interface AuthPayloadResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  };
}

interface GraphQLResponseBody<TData = Record<string, unknown>> {
  data?: TData | null;
  errors?: GraphQLFormattedError[];
}

interface TypedGraphQLError {
  message: string;
  code: string;
  fields?: ValidationFieldError[];
  raw: GraphQLFormattedError;
}

function getSingleGraphQLError(body: GraphQLResponseBody): TypedGraphQLError {
  if (!Array.isArray(body.errors) || body.errors.length === 0) {
    throw new Error('esperava ao menos um erro GraphQL na resposta');
  }

  const firstError = body.errors[0];
  const code = firstError.extensions?.code;

  if (typeof code !== 'string') {
    throw new Error('esperava extensions.code como string no erro GraphQL');
  }

  const rawFields = firstError.extensions?.fields;
  const fields = Array.isArray(rawFields) ? (rawFields as ValidationFieldError[]) : undefined;

  return {
    message: firstError.message,
    code,
    fields,
    raw: firstError,
  };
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

const LOGIN_MUTATION = `
  mutation Login($input: LoginInput!) {
    login(input: $input) {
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

describe('Autenticação GraphQL (register e login)', () => {
  let testDb: TestDatabase;
  let instance: GraphQLAppInstance;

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
  });

  afterAll(async () => {
    await instance.apolloServer.stop();
    await testDb.cleanup();
  });

  it('cadastra usuário com hash bcrypt, e-mail em minúsculo, token HS256 válido e sem passwordHash', async () => {
    const plainPassword = 'SenhaSegura123!';
    const response = await request(instance.app)
      .post('/graphql')
      .send({
        query: REGISTER_MUTATION,
        variables: {
          input: {
            name: '  Ana Costa  ',
            email: '  Ana.Costa@Example.COM  ',
            password: plainPassword,
          },
        },
      });

    expect(response.status).toBe(200);
    const body = response.body as GraphQLResponseBody<{ register: AuthPayloadResponse }>;
    expect(body.errors).toBeUndefined();

    const payload = body.data?.register;
    expect(payload).toBeDefined();
    expect(payload?.user.name).toBe('Ana Costa');
    expect(payload?.user.email).toBe('ana.costa@example.com');
    expect(payload?.user.id).toBeTruthy();
    expect(payload?.user.createdAt).toBeTruthy();

    const serializedResponse = JSON.stringify(body);
    expect(serializedResponse).not.toContain('passwordHash');
    expect(serializedResponse).not.toContain(plainPassword);

    const verified = verifyAccessToken(payload!.token, TEST_JWT_SECRET);
    expect(verified).toEqual({ sub: payload!.user.id });

    const savedUser = await testDb.prisma.user.findUnique({
      where: { email: 'ana.costa@example.com' },
    });
    expect(savedUser).not.toBeNull();
    expect(savedUser?.passwordHash).not.toBe(plainPassword);
    expect(savedUser?.passwordHash.startsWith('$2')).toBe(true);
  });

  it('recusa cadastro com e-mail duplicado (inclusive com caixa diferente) retornando EMAIL_TAKEN', async () => {
    const firstResponse = await request(instance.app)
      .post('/graphql')
      .send({
        query: REGISTER_MUTATION,
        variables: {
          input: {
            name: 'Bruno Lima',
            email: 'bruno.lima@example.com',
            password: 'SenhaSegura123!',
          },
        },
      });

    expect((firstResponse.body as GraphQLResponseBody).errors).toBeUndefined();

    const duplicateResponse = await request(instance.app)
      .post('/graphql')
      .send({
        query: REGISTER_MUTATION,
        variables: {
          input: {
            name: 'Outro Bruno',
            email: '  BRUNO.LIMA@EXAMPLE.COM ',
            password: 'OutraSenha123!',
          },
        },
      });

    const error = getSingleGraphQLError(duplicateResponse.body as GraphQLResponseBody);
    expect(error.code).toBe(ERROR_CODES.EMAIL_TAKEN);
    expect(error.message).toBe('Este e-mail já está cadastrado.');
  });

  it('traduz P2002 do Prisma em corrida de cadastro para EMAIL_TAKEN', async () => {
    const fakePrisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockRejectedValue(
          new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
            code: 'P2002',
            clientVersion: '6.19.3',
          }),
        ),
      },
    } as unknown as TestDatabase['prisma'];

    const authService = new AuthService(fakePrisma, {
      secret: TEST_JWT_SECRET,
      expiresIn: TEST_JWT_EXPIRES_IN,
    });

    await expect(
      authService.register({
        name: 'Corrida Teste',
        email: 'corrida@example.com',
        password: 'SenhaSegura123!',
      }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.EMAIL_TAKEN,
      message: 'Este e-mail já está cadastrado.',
    } satisfies Partial<AppError>);
  });

  it.each([
    [
      'nome curto',
      { name: 'A', email: 'val1@example.com', password: 'SenhaSegura123' },
      [{ field: 'name', message: 'Informe seu nome completo.' }],
    ],
    [
      'e-mail inválido',
      { name: 'Carla Dias', email: 'email-invalido', password: 'SenhaSegura123' },
      [{ field: 'email', message: 'Informe um e-mail válido.' }],
    ],
    [
      'senha curta',
      { name: 'Carla Dias', email: 'val2@example.com', password: '1234567' },
      [{ field: 'password', message: 'A senha deve ter no mínimo 8 caracteres.' }],
    ],
    [
      'senha com mais de 72 caracteres',
      { name: 'Carla Dias', email: 'val3@example.com', password: 'x'.repeat(73) },
      [{ field: 'password', message: 'A senha é longa demais.' }],
    ],
    [
      'senha com mais de 72 bytes multibyte',
      { name: 'Carla Dias', email: 'val4@example.com', password: 'é'.repeat(37) },
      [{ field: 'password', message: 'A senha é longa demais.' }],
    ],
  ])(
    'recusa cadastro com %s retornando VALIDATION e extensions.fields',
    async (_label, input, fields) => {
      const response = await request(instance.app).post('/graphql').send({
        query: REGISTER_MUTATION,
        variables: { input },
      });

      const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
      expect(error.code).toBe(ERROR_CODES.VALIDATION);
      expect(error.fields).toEqual(fields);
    },
  );

  it('realiza login válido (ignorando caixa do e-mail) retornando token verificável e sem passwordHash', async () => {
    const plainPassword = 'LoginValido123!';
    const registerResponse = await request(instance.app)
      .post('/graphql')
      .send({
        query: REGISTER_MUTATION,
        variables: {
          input: {
            name: 'Diego Rocha',
            email: 'diego.rocha@example.com',
            password: plainPassword,
          },
        },
      });

    const registeredId = (
      registerResponse.body as GraphQLResponseBody<{ register: AuthPayloadResponse }>
    ).data!.register.user.id;

    const loginResponse = await request(instance.app)
      .post('/graphql')
      .send({
        query: LOGIN_MUTATION,
        variables: {
          input: {
            email: '  DIEGO.ROCHA@Example.COM  ',
            password: plainPassword,
          },
        },
      });

    expect(loginResponse.status).toBe(200);
    const body = loginResponse.body as GraphQLResponseBody<{ login: AuthPayloadResponse }>;
    expect(body.errors).toBeUndefined();

    const payload = body.data!.login;
    expect(payload.user.id).toBe(registeredId);
    expect(payload.user.email).toBe('diego.rocha@example.com');
    expect(verifyAccessToken(payload.token, TEST_JWT_SECRET)).toEqual({ sub: registeredId });

    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain('passwordHash');
    expect(serialized).not.toContain(plainPassword);
  });

  it('devolve INVALID_CREDENTIALS com a mesma mensagem para e-mail inexistente e senha errada, e loga sem senha nem e-mail completo', async () => {
    const existingEmail = 'elena.souza@example.com';
    const correctPassword = 'SenhaCorreta123!';
    const wrongPassword = 'SenhaSuperSecretaErrada!';
    const missingEmail = 'nao.existe.ninguem@example.com';

    await request(instance.app)
      .post('/graphql')
      .send({
        query: REGISTER_MUTATION,
        variables: {
          input: {
            name: 'Elena Souza',
            email: existingEmail,
            password: correctPassword,
          },
        },
      });

    const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

    try {
      const missingUserResponse = await request(instance.app)
        .post('/graphql')
        .send({
          query: LOGIN_MUTATION,
          variables: {
            input: {
              email: missingEmail,
              password: wrongPassword,
            },
          },
        });

      const wrongPasswordResponse = await request(instance.app)
        .post('/graphql')
        .send({
          query: LOGIN_MUTATION,
          variables: {
            input: {
              email: existingEmail,
              password: wrongPassword,
            },
          },
        });

      const missingError = getSingleGraphQLError(missingUserResponse.body as GraphQLResponseBody);
      const wrongPasswordError = getSingleGraphQLError(
        wrongPasswordResponse.body as GraphQLResponseBody,
      );

      expect(missingError.code).toBe(ERROR_CODES.INVALID_CREDENTIALS);
      expect(wrongPasswordError.code).toBe(ERROR_CODES.INVALID_CREDENTIALS);
      expect(missingError.message).toBe('E-mail ou senha inválidos.');
      expect(wrongPasswordError.message).toBe(missingError.message);

      expect(warnSpy).toHaveBeenCalledTimes(2);
      for (const [event, meta] of warnSpy.mock.calls) {
        expect(event).toBe('auth.login_failed');
        const serializedMeta = JSON.stringify(meta);
        expect(serializedMeta).not.toContain(wrongPassword);
        expect(serializedMeta).not.toContain(correctPassword);
        expect(serializedMeta).not.toContain(existingEmail);
        expect(serializedMeta).not.toContain(missingEmail);
      }
    } finally {
      warnSpy.mockRestore();
    }
  });

  it('recusa login com entrada inválida retornando VALIDATION e extensions.fields', async () => {
    const response = await request(instance.app)
      .post('/graphql')
      .send({
        query: LOGIN_MUTATION,
        variables: {
          input: {
            email: 'email-invalido',
            password: '',
          },
        },
      });

    const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
    expect(error.code).toBe(ERROR_CODES.VALIDATION);
    expect(error.fields).toEqual([
      { field: 'email', message: 'Informe um e-mail válido.' },
      { field: 'password', message: 'Campo obrigatório.' },
    ]);
  });

  describe('quando createAppWithGraphQL é montado sem prisma e sem jwt', () => {
    let appWithoutAuth: GraphQLAppInstance;

    beforeAll(async () => {
      appWithoutAuth = await createAppWithGraphQL({
        nodeEnv: 'test',
        corsOrigin: [],
      });
    });

    afterAll(async () => {
      await appWithoutAuth.apolloServer.stop();
    });

    it('recusa me com UNAUTHENTICATED quando não há prisma nem jwt configurados', async () => {
      const response = await request(appWithoutAuth.app).post('/graphql').send({
        query: '{ me { id name email createdAt } }',
      });

      const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
      expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(error.message).toBe('Sua sessão expirou. Entre novamente.');
      expect(error.raw.extensions).toEqual({ code: ERROR_CODES.UNAUTHENTICATED });
    });

    it.each([
      [
        'register',
        REGISTER_MUTATION,
        {
          input: {
            name: 'Sem Auth',
            email: 'sem.auth@example.com',
            password: 'SenhaSegura123!',
          },
        },
      ],
      [
        'login',
        LOGIN_MUTATION,
        {
          input: {
            email: 'sem.auth@example.com',
            password: 'SenhaSegura123!',
          },
        },
      ],
    ])(
      'falha explicitamente em %s com mensagem clara de AuthService não configurado (e não TypeError)',
      async (_operation, query, variables) => {
        const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => undefined);

        try {
          const response = await request(appWithoutAuth.app)
            .post('/graphql')
            .send({ query, variables });

          const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
          expect(error.code).toBe(ERROR_CODES.INTERNAL);
          expect(errorSpy).toHaveBeenCalledWith(
            'error.unhandled',
            expect.objectContaining({
              message: 'AuthService não configurado: informe prisma e jwt',
            }),
          );
        } finally {
          errorSpy.mockRestore();
        }
      },
    );
  });
});
