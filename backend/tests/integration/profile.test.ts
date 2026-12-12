import 'reflect-metadata';
import { type GraphQLFormattedError } from 'graphql';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { ERROR_CODES, type ValidationFieldError } from '../../src/lib/errors';
import { signAccessToken } from '../../src/lib/jwt';
import { logger } from '../../src/lib/logger';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_JWT_SECRET = 'segredo-de-teste-perfil-nome-com-32-chars';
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
  fields?: ValidationFieldError[];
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

  const fields = firstError.extensions?.fields as ValidationFieldError[] | undefined;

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

const UPDATE_PROFILE_MUTATION = `
  mutation UpdateProfile($name: String!) {
    updateProfile(name: $name) {
      id
      name
      email
      createdAt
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

async function registerUser(
  app: GraphQLAppInstance['app'],
  input: { name: string; email: string; password: string },
): Promise<AuthPayloadResponse> {
  const response = await request(app).post('/graphql').send({
    query: REGISTER_MUTATION,
    variables: { input },
  });

  const body = response.body as GraphQLResponseBody<{ register: AuthPayloadResponse }>;
  return body.data!.register;
}

describe('Perfil GraphQL (mutation updateProfile)', () => {
  let testDb: TestDatabase;
  let instance: GraphQLAppInstance;
  let userA: AuthPayloadResponse;
  let userB: AuthPayloadResponse;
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

    userA = await registerUser(instance.app, {
      name: 'Ana Carolina',
      email: 'ana.carolina@example.com',
      password: 'SenhaSegura123!',
    });

    userB = await registerUser(instance.app, {
      name: 'Bruno Oliveira',
      email: 'bruno.oliveira@example.com',
      password: 'SenhaSegura456!',
    });

    const deletedUser = await registerUser(instance.app, {
      name: 'Usuario Removido',
      email: 'removido.perfil@example.com',
      password: 'SenhaSegura789!',
    });
    deletedUserToken = deletedUser.token;
    await testDb.prisma.user.delete({ where: { id: deletedUser.user.id } });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await instance.apolloServer.stop();
    await testDb.cleanup();
  });

  it('atualiza somente o nome do usuário autenticado, altera updatedAt e preserva email e passwordHash', async () => {
    const beforeRecord = await testDb.prisma.user.findUniqueOrThrow({
      where: { id: userA.user.id },
    });

    await new Promise((resolve) => setTimeout(resolve, 15));

    const response = await request(instance.app)
      .post('/graphql')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        query: UPDATE_PROFILE_MUTATION,
        variables: { name: '  Ana Carolina Souza  ' },
      });

    expect(response.status).toBe(200);
    const body = response.body as GraphQLResponseBody<{ updateProfile: UserResponse }>;
    expect(body.errors).toBeUndefined();
    expect(body.data?.updateProfile).toEqual({
      id: userA.user.id,
      name: 'Ana Carolina Souza',
      email: userA.user.email,
      createdAt: userA.user.createdAt,
    });
    expect(JSON.stringify(body)).not.toContain('passwordHash');

    const afterRecord = await testDb.prisma.user.findUniqueOrThrow({
      where: { id: userA.user.id },
    });

    expect(afterRecord.name).toBe('Ana Carolina Souza');
    expect(afterRecord.email).toBe(beforeRecord.email);
    expect(afterRecord.passwordHash).toBe(beforeRecord.passwordHash);
    expect(afterRecord.updatedAt.getTime()).toBeGreaterThan(beforeRecord.updatedAt.getTime());
  });

  it('não altera o nome nem os dados de outro usuário (userId vem apenas do contexto)', async () => {
    const userBBefore = await testDb.prisma.user.findUniqueOrThrow({
      where: { id: userB.user.id },
    });

    const response = await request(instance.app)
      .post('/graphql')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        query: UPDATE_PROFILE_MUTATION,
        variables: { name: 'Ana Atualizada' },
      });

    expect(response.status).toBe(200);
    const body = response.body as GraphQLResponseBody<{ updateProfile: UserResponse }>;
    expect(body.errors).toBeUndefined();
    expect(body.data?.updateProfile.id).toBe(userA.user.id);
    expect(body.data?.updateProfile.name).toBe('Ana Atualizada');

    const userBAfter = await testDb.prisma.user.findUniqueOrThrow({
      where: { id: userB.user.id },
    });
    expect(userBAfter.name).toBe(userBBefore.name);
    expect(userBAfter.email).toBe(userBBefore.email);
    expect(userBAfter.passwordHash).toBe(userBBefore.passwordHash);

    const meBResponse = await request(instance.app)
      .post('/graphql')
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ query: ME_QUERY });

    const meBBody = meBResponse.body as GraphQLResponseBody<{ me: UserResponse }>;
    expect(meBBody.data?.me.name).toBe('Bruno Oliveira');
  });

  it.each([
    ['ausente', () => undefined],
    ['inválido', () => 'Bearer token.invalido.aqui'],
    [
      'expirado',
      () =>
        `Bearer ${signAccessToken(userA.user.id, { secret: TEST_JWT_SECRET, expiresIn: '-1s' })}`,
    ],
    ['usuário apagado', () => `Bearer ${deletedUserToken}`],
  ])(
    'recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é %s',
    async (_label, buildAuthorizationHeader) => {
      const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      const authorizationHeader = buildAuthorizationHeader();
      const req = request(instance.app).post('/graphql');
      if (authorizationHeader !== undefined) {
        req.set('Authorization', authorizationHeader);
      }

      const response = await req.send({
        query: UPDATE_PROFILE_MUTATION,
        variables: { name: 'Novo Nome' },
      });

      const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
      expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
      expect(error.raw.extensions).toEqual({ code: ERROR_CODES.UNAUTHENTICATED });

      expect(warnSpy).toHaveBeenCalledTimes(1);
      const [event, meta] = warnSpy.mock.calls[0];
      expect(event).toBe('auth.unauthenticated');
      expect(meta).toBeUndefined();
    },
  );

  it('devolve UNAUTHENTICATED antes de validar quando não há token e o nome é inválido', async () => {
    const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

    const response = await request(instance.app)
      .post('/graphql')
      .send({
        query: UPDATE_PROFILE_MUTATION,
        variables: { name: ' A ' },
      });

    const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
    expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
    expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
    expect(error.raw.extensions).toEqual({ code: ERROR_CODES.UNAUTHENTICATED });

    expect(warnSpy).toHaveBeenCalledTimes(1);
    const [event, meta] = warnSpy.mock.calls[0];
    expect(event).toBe('auth.unauthenticated');
    expect(meta).toBeUndefined();
  });

  it.each([
    ['vazio', '   ', 'Campo obrigatório.'],
    ['curto (1 caractere)', ' A ', 'Informe seu nome completo.'],
    ['longo (81 caracteres)', 'a'.repeat(81), 'O nome deve ter no máximo 80 caracteres.'],
  ])(
    'recusa updateProfile com nome %s retornando VALIDATION e fields sem alterar o banco',
    async (_label, invalidName, expectedMessage) => {
      const beforeRecord = await testDb.prisma.user.findUniqueOrThrow({
        where: { id: userB.user.id },
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userB.token}`)
        .send({
          query: UPDATE_PROFILE_MUTATION,
          variables: { name: invalidName },
        });

      const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
      expect(error.code).toBe(ERROR_CODES.VALIDATION);
      expect(error.fields).toEqual([{ field: 'name', message: expectedMessage }]);

      const afterRecord = await testDb.prisma.user.findUniqueOrThrow({
        where: { id: userB.user.id },
      });
      expect(afterRecord.name).toBe(beforeRecord.name);
      expect(afterRecord.updatedAt.getTime()).toBe(beforeRecord.updatedAt.getTime());
    },
  );
});
