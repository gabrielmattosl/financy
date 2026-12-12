import 'reflect-metadata';
import { type GraphQLFormattedError } from 'graphql';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { createGraphQLSchema } from '../../src/graphql/schema';
import { ERROR_CODES, type ValidationFieldError } from '../../src/lib/errors';
import { signAccessToken } from '../../src/lib/jwt';
import { logger } from '../../src/lib/logger';
import { AuthService } from '../../src/modules/auth/auth.service';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_JWT_SECRET = 'segredo-de-teste-categorias-crud-32-chars';
const TEST_JWT_EXPIRES_IN = '7d';
const UNAUTHENTICATED_MESSAGE = 'Sua sessão expirou. Entre novamente.';
const NOT_FOUND_MESSAGE = 'Registro não encontrado.';
const CATEGORY_DUPLICATE_MESSAGE = 'Você já tem uma categoria com esse título.';

interface AuthPayloadResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  };
}

interface CategoryResponse {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  color: string;
  transactionCount: number;
  balanceCents: number;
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

const CREATE_CATEGORY_MUTATION = `
  mutation CreateCategory($input: CategoryInput!) {
    createCategory(input: $input) {
      id
      title
      description
      icon
      color
      transactionCount
      balanceCents
    }
  }
`;

const UPDATE_CATEGORY_MUTATION = `
  mutation UpdateCategory($id: ID!, $input: CategoryInput!) {
    updateCategory(id: $id, input: $input) {
      id
      title
      description
      icon
      color
      transactionCount
      balanceCents
    }
  }
`;

const DELETE_CATEGORY_MUTATION = `
  mutation DeleteCategory($id: ID!) {
    deleteCategory(id: $id)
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

describe('Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory)', () => {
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
      name: 'Alice Pereira',
      email: 'alice.categorias@example.com',
      password: 'SenhaSegura123!',
    });

    userB = await registerUser(instance.app, {
      name: 'Bruno Santos',
      email: 'bruno.categorias@example.com',
      password: 'SenhaSegura456!',
    });

    const deletedUser = await registerUser(instance.app, {
      name: 'Usuario Apagado',
      email: 'apagado.categorias@example.com',
      password: 'SenhaSegura789!',
    });
    deletedUserToken = deletedUser.token;
    await testDb.prisma.user.delete({ where: { id: deletedUser.user.id } });
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await testDb.prisma.transaction.deleteMany();
    await testDb.prisma.category.deleteMany();
  });

  afterAll(async () => {
    await instance.apolloServer.stop();
    await testDb.cleanup();
  });

  describe('createCategory', () => {
    it('cria categoria normalizada com transactionCount 0, balanceCents 0 e salva ícone lucide e cor em maiúsculas', async () => {
      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            input: {
              title: '  Água   e  Luz  ',
              description: '   ',
              icon: 'BRIEFCASE_BUSINESS',
              color: 'BLUE',
            },
          },
        });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{ createCategory: CategoryResponse }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.createCategory).toEqual({
        id: expect.any(String),
        title: 'Água e Luz',
        description: null,
        icon: 'BRIEFCASE_BUSINESS',
        color: 'BLUE',
        transactionCount: 0,
        balanceCents: 0,
      });

      const dbRecord = await testDb.prisma.category.findUniqueOrThrow({
        where: { id: body.data!.createCategory.id },
      });
      expect(dbRecord.title).toBe('Água e Luz');
      expect(dbRecord.titleKey).toBe('agua e luz');
      expect(dbRecord.description).toBeNull();
      expect(dbRecord.icon).toBe('briefcase-business');
      expect(dbRecord.color).toBe('BLUE');
      expect(dbRecord.userId).toBe(userA.user.id);
    });

    it('recusa título duplicado da mesma pessoa ignorando caixa e acento (incluindo NFC) e permite em outra pessoa', async () => {
      const first = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            input: {
              title: 'Água',
              icon: 'HOUSE',
              color: 'BLUE',
            },
          },
        });

      expect(first.status).toBe(200);
      const firstBody = first.body as GraphQLResponseBody<{ createCategory: CategoryResponse }>;
      expect(firstBody.errors).toBeUndefined();
      expect(firstBody.data?.createCategory.title).toBe('Água');

      const duplicate = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            input: {
              title: 'Agua',
              icon: 'HOUSE',
              color: 'GREEN',
            },
          },
        });

      const duplicateError = getSingleGraphQLError(duplicate.body as GraphQLResponseBody);
      const serialized = JSON.stringify(duplicate.body);
      expect(duplicateError.code).toBe(ERROR_CODES.CATEGORY_DUPLICATE);
      expect(duplicateError.message).toBe(CATEGORY_DUPLICATE_MESSAGE);
      expect(serialized).not.toContain('P2002');
      expect(serialized).not.toContain('titleKey');
      expect(serialized).not.toContain('Category');

      // NFC: "Cafe" + U+0301 gravado igual a "Café" e duplicata de "Café"
      const cafeCreated = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            input: {
              title: 'Cafe\u0301',
              icon: 'UTENSILS',
              color: 'ORANGE',
            },
          },
        });

      const cafeBody = cafeCreated.body as GraphQLResponseBody<{
        createCategory: CategoryResponse;
      }>;
      expect(cafeBody.errors).toBeUndefined();
      expect(cafeBody.data?.createCategory.title).toBe('Café');

      const cafeDuplicate = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            input: {
              title: 'Café',
              icon: 'UTENSILS',
              color: 'ORANGE',
            },
          },
        });

      const cafeDuplicateError = getSingleGraphQLError(cafeDuplicate.body as GraphQLResponseBody);
      expect(cafeDuplicateError.code).toBe(ERROR_CODES.CATEGORY_DUPLICATE);
      expect(cafeDuplicateError.message).toBe(CATEGORY_DUPLICATE_MESSAGE);

      // Outra pessoa pode usar o mesmo título
      const otherUserResponse = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userB.token}`)
        .send({
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            input: {
              title: 'Água',
              icon: 'HOUSE',
              color: 'BLUE',
            },
          },
        });

      const otherUserBody = otherUserResponse.body as GraphQLResponseBody<{
        createCategory: CategoryResponse;
      }>;
      expect(otherUserBody.errors).toBeUndefined();
      expect(otherUserBody.data?.createCategory.title).toBe('Água');
    });

    it.each([
      ['título vazio', { title: '   ', description: null }, 'title', 'Campo obrigatório.'],
      [
        'título borda',
        { title: 'Comida .', description: null },
        'title',
        'O título deve começar e terminar com letra ou número.',
      ],
      [
        'título caractere',
        { title: 'Água/Luz', description: null },
        'title',
        'Use apenas letras, números, espaços, pontos e hífens.',
      ],
      [
        'título sequência',
        { title: 'Comida..boa', description: null },
        'title',
        'Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.',
      ],
      [
        'título longo',
        { title: 'a'.repeat(41), description: null },
        'title',
        'O título deve ter no máximo 40 caracteres.',
      ],
      [
        'descrição borda',
        { title: 'Casa', description: 'etc.' },
        'description',
        'A descrição deve começar com letra ou número e terminar com letra, número ou parêntese.',
      ],
      [
        'descrição sequência',
        { title: 'Casa', description: 'Gastos ( casa)' },
        'description',
        'Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.',
      ],
      [
        'descrição longa',
        { title: 'Casa', description: 'a'.repeat(121) },
        'description',
        'A descrição deve ter no máximo 120 caracteres.',
      ],
    ])(
      'devolve VALIDATION com fields ao falhar %s',
      async (_label, partialInput, expectedField, expectedMessage) => {
        const response = await request(instance.app)
          .post('/graphql')
          .set('Authorization', `Bearer ${userA.token}`)
          .send({
            query: CREATE_CATEGORY_MUTATION,
            variables: {
              input: {
                ...partialInput,
                icon: 'UTENSILS',
                color: 'ORANGE',
              },
            },
          });

        const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
        expect(error.code).toBe(ERROR_CODES.VALIDATION);
        expect(error.fields).toEqual([{ field: expectedField, message: expectedMessage }]);
      },
    );

    it.each([
      ['ícone inválido', { icon: 'INEXISTENTE', color: 'BLUE' }],
      ['cor inválida', { icon: 'HOUSE', color: 'PRETO' }],
    ])('devolve VALIDATION para %s fora do enum GraphQL', async (_label, invalidEnumFields) => {
      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            input: {
              title: 'Moradia',
              ...invalidEnumFields,
            },
          },
        });

      const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
      expect(error.code).toBe(ERROR_CODES.VALIDATION);
    });
  });

  describe('updateCategory', () => {
    it('atualiza todos os campos, calcula transactionCount e balanceCents (inclusive negativo) e isola de outras categorias/usuários', async () => {
      const catA1 = await testDb.prisma.category.create({
        data: {
          title: 'Alimentação',
          titleKey: 'alimentacao',
          description: 'Descrição antiga',
          icon: 'utensils',
          color: 'ORANGE',
          userId: userA.user.id,
        },
      });

      const catA2 = await testDb.prisma.category.create({
        data: {
          title: 'Transporte',
          titleKey: 'transporte',
          icon: 'car-front',
          color: 'YELLOW',
          userId: userA.user.id,
        },
      });

      const catB = await testDb.prisma.category.create({
        data: {
          title: 'Alimentação',
          titleKey: 'alimentacao',
          icon: 'utensils',
          color: 'ORANGE',
          userId: userB.user.id,
        },
      });

      await testDb.prisma.transaction.createMany({
        data: [
          {
            description: 'Mercado',
            amountCents: 15000,
            type: 'EXPENSE',
            date: new Date('2026-12-10T12:00:00Z'),
            userId: userA.user.id,
            categoryId: catA1.id,
          },
          {
            description: 'Restaurante',
            amountCents: 8000,
            type: 'EXPENSE',
            date: new Date('2026-12-11T12:00:00Z'),
            userId: userA.user.id,
            categoryId: catA1.id,
          },
          {
            description: 'Reembolso almoço',
            amountCents: 5000,
            type: 'INCOME',
            date: new Date('2026-12-12T12:00:00Z'),
            userId: userA.user.id,
            categoryId: catA1.id,
          },
          // Outra categoria do mesmo usuário (não deve entrar na conta)
          {
            description: 'Combustível',
            amountCents: 20000,
            type: 'EXPENSE',
            date: new Date('2026-12-12T12:00:00Z'),
            userId: userA.user.id,
            categoryId: catA2.id,
          },
          // Outro usuário (não deve entrar na conta)
          {
            description: 'Jantar B',
            amountCents: 99900,
            type: 'INCOME',
            date: new Date('2026-12-12T12:00:00Z'),
            userId: userB.user.id,
            categoryId: catB.id,
          },
        ],
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: UPDATE_CATEGORY_MUTATION,
          variables: {
            id: catA1.id,
            input: {
              title: 'Alimentacao',
              description: '',
              icon: 'SHOPPING_CART',
              color: 'GREEN',
            },
          },
        });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{ updateCategory: CategoryResponse }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.updateCategory).toEqual({
        id: catA1.id,
        title: 'Alimentacao',
        description: null,
        icon: 'SHOPPING_CART',
        color: 'GREEN',
        transactionCount: 3,
        balanceCents: -18000,
      });

      const txCountAfter = await testDb.prisma.transaction.count({
        where: { categoryId: catA1.id },
      });
      expect(txCountAfter).toBe(3);
    });

    it('recusa editar categoria para título já existente de outra categoria da mesma pessoa', async () => {
      await testDb.prisma.category.create({
        data: {
          title: 'Saúde',
          titleKey: 'saude',
          icon: 'heart-pulse',
          color: 'RED',
          userId: userA.user.id,
        },
      });

      const cat2 = await testDb.prisma.category.create({
        data: {
          title: 'Lazer',
          titleKey: 'lazer',
          icon: 'ticket',
          color: 'PURPLE',
          userId: userA.user.id,
        },
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: UPDATE_CATEGORY_MUTATION,
          variables: {
            id: cat2.id,
            input: {
              title: 'SAUDE',
              icon: 'TICKET',
              color: 'PURPLE',
            },
          },
        });

      const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
      expect(error.code).toBe(ERROR_CODES.CATEGORY_DUPLICATE);
      expect(error.message).toBe(CATEGORY_DUPLICATE_MESSAGE);
    });

    it('acesso cruzado: pessoa B recebe NOT_FOUND ao editar categoria de A, gera log access.not_found e preserva categoria de A', async () => {
      const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      const catA = await testDb.prisma.category.create({
        data: {
          title: 'Moradia',
          titleKey: 'moradia',
          description: 'Aluguel',
          icon: 'house',
          color: 'BLUE',
          userId: userA.user.id,
        },
      });

      const crossResponse = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userB.token}`)
        .send({
          query: UPDATE_CATEGORY_MUTATION,
          variables: {
            id: catA.id,
            input: {
              title: 'Alterado por B',
              icon: 'GIFT',
              color: 'RED',
            },
          },
        });

      const crossError = getSingleGraphQLError(crossResponse.body as GraphQLResponseBody);
      expect(crossError.code).toBe(ERROR_CODES.NOT_FOUND);
      expect(crossError.message).toBe(NOT_FOUND_MESSAGE);

      const missingResponse = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userB.token}`)
        .send({
          query: UPDATE_CATEGORY_MUTATION,
          variables: {
            id: 'id-que-nao-existe',
            input: {
              title: 'Alterado por B',
              icon: 'GIFT',
              color: 'RED',
            },
          },
        });

      const missingError = getSingleGraphQLError(missingResponse.body as GraphQLResponseBody);
      expect(missingError.code).toBe(ERROR_CODES.NOT_FOUND);
      expect(missingError.message).toBe(NOT_FOUND_MESSAGE);

      expect(warnSpy).toHaveBeenCalledTimes(2);
      for (const [event, meta] of warnSpy.mock.calls) {
        expect(event).toBe('access.not_found');
        const serializedMeta = JSON.stringify(meta ?? {});
        expect(serializedMeta).not.toContain(userA.user.id);
        expect(serializedMeta).not.toContain(userB.user.id);
        expect(serializedMeta).not.toContain(userA.user.email);
        expect(serializedMeta).not.toContain(userB.token);
      }

      const intact = await testDb.prisma.category.findUniqueOrThrow({ where: { id: catA.id } });
      expect(intact.title).toBe('Moradia');
      expect(intact.description).toBe('Aluguel');
    });
  });

  describe('deleteCategory', () => {
    it('exclui categoria e mantém transações existentes com categoryId null e mesmo valor', async () => {
      const cat = await testDb.prisma.category.create({
        data: {
          title: 'Lazer',
          titleKey: 'lazer',
          icon: 'ticket',
          color: 'PURPLE',
          userId: userA.user.id,
        },
      });

      const tx = await testDb.prisma.transaction.create({
        data: {
          description: 'Cinema',
          amountCents: 4500,
          type: 'EXPENSE',
          date: new Date('2026-12-12T12:00:00Z'),
          userId: userA.user.id,
          categoryId: cat.id,
        },
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({
          query: DELETE_CATEGORY_MUTATION,
          variables: { id: cat.id },
        });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{ deleteCategory: boolean }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.deleteCategory).toBe(true);

      const deletedCategory = await testDb.prisma.category.findUnique({ where: { id: cat.id } });
      expect(deletedCategory).toBeNull();

      const survivingTx = await testDb.prisma.transaction.findUniqueOrThrow({
        where: { id: tx.id },
      });
      expect(survivingTx.categoryId).toBeNull();
      expect(survivingTx.amountCents).toBe(4500);
      expect(survivingTx.description).toBe('Cinema');
    });

    it('acesso cruzado: pessoa B recebe NOT_FOUND ao excluir categoria de A, gera log access.not_found e preserva categoria de A', async () => {
      const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      const catA = await testDb.prisma.category.create({
        data: {
          title: 'Educação',
          titleKey: 'educacao',
          icon: 'book-open',
          color: 'GREEN',
          userId: userA.user.id,
        },
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userB.token}`)
        .send({
          query: DELETE_CATEGORY_MUTATION,
          variables: { id: catA.id },
        });

      const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
      expect(error.code).toBe(ERROR_CODES.NOT_FOUND);
      expect(error.message).toBe(NOT_FOUND_MESSAGE);

      expect(warnSpy).toHaveBeenCalledTimes(1);
      const [event, meta] = warnSpy.mock.calls[0];
      expect(event).toBe('access.not_found');
      const serializedMeta = JSON.stringify(meta ?? {});
      expect(serializedMeta).not.toContain(userA.user.id);
      expect(serializedMeta).not.toContain(userB.user.id);

      const intact = await testDb.prisma.category.findUnique({ where: { id: catA.id } });
      expect(intact).not.toBeNull();
    });
  });

  describe('autenticação obrigatória', () => {
    it.each([
      [
        'createCategory com entrada inválida',
        CREATE_CATEGORY_MUTATION,
        { input: { title: '   ', icon: 'HOUSE', color: 'BLUE' } },
      ],
      [
        'updateCategory com entrada inválida',
        UPDATE_CATEGORY_MUTATION,
        { id: 'qualquer-id', input: { title: '...', icon: 'HOUSE', color: 'BLUE' } },
      ],
      ['deleteCategory', DELETE_CATEGORY_MUTATION, { id: 'qualquer-id' }],
    ])(
      'devolve UNAUTHENTICATED sem sessão em %s antes de validar entrada',
      async (_label, query, variables) => {
        const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

        const response = await request(instance.app).post('/graphql').send({ query, variables });

        const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
        expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
        expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
        expect(warnSpy).toHaveBeenCalledWith('auth.unauthenticated');
      },
    );

    it.each([
      ['inválido', () => 'Bearer token.invalido'],
      [
        'expirado',
        () =>
          `Bearer ${signAccessToken(userA.user.id, { secret: TEST_JWT_SECRET, expiresIn: '-1s' })}`,
      ],
      ['usuário apagado', () => `Bearer ${deletedUserToken}`],
    ])('recusa createCategory com token %s', async (_label, buildHeader) => {
      vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', buildHeader())
        .send({
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            input: {
              title: 'Salário',
              icon: 'BRIEFCASE_BUSINESS',
              color: 'GREEN',
            },
          },
        });

      const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
      expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
    });
  });

  describe('quando createGraphQLSchema é montado sem CategoryService', () => {
    it('falha explicitamente com mensagem clara de CategoryService não configurado (e não TypeError)', async () => {
      const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
      const authService = new AuthService(testDb.prisma, {
        secret: TEST_JWT_SECRET,
        expiresIn: TEST_JWT_EXPIRES_IN,
      });
      const schemaWithoutCategoryService = await createGraphQLSchema({ authService });
      const customInstance = await createAppWithGraphQL({
        nodeEnv: 'test',
        corsOrigin: [],
        prisma: testDb.prisma,
        jwt: { secret: TEST_JWT_SECRET, expiresIn: TEST_JWT_EXPIRES_IN },
        schema: schemaWithoutCategoryService,
      });

      try {
        const response = await request(customInstance.app)
          .post('/graphql')
          .set('Authorization', `Bearer ${userA.token}`)
          .send({
            query: DELETE_CATEGORY_MUTATION,
            variables: { id: 'cat-1' },
          });

        const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
        expect(error.code).toBe(ERROR_CODES.INTERNAL);
        expect(errorSpy).toHaveBeenCalledWith(
          'error.unhandled',
          expect.objectContaining({
            message: 'CategoryService não configurado: informe prisma',
          }),
        );
      } finally {
        await customInstance.apolloServer.stop();
      }
    });
  });
});
