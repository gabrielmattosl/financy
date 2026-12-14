import 'reflect-metadata';
import { type GraphQLFormattedError } from 'graphql';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { ERROR_CODES } from '../../src/lib/errors';
import { signAccessToken } from '../../src/lib/jwt';
import { logger } from '../../src/lib/logger';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_JWT_SECRET = 'segredo-de-teste-categorias-overview-32';
const TEST_JWT_EXPIRES_IN = '7d';
const UNAUTHENTICATED_MESSAGE = 'Sua sessão expirou. Entre novamente.';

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

interface CategoriesOverviewResponse {
  categories: CategoryResponse[];
  totalCategories: number;
  totalTransactions: number;
  mostUsed: CategoryResponse | null;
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

const CATEGORIES_OVERVIEW_QUERY = `
  query CategoriesOverview {
    categories {
      categories {
        id
        title
        description
        icon
        color
        transactionCount
        balanceCents
      }
      totalCategories
      totalTransactions
      mostUsed {
        id
        title
        description
        icon
        color
        transactionCount
        balanceCents
      }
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

async function createCategoryViaGraphQL(
  app: GraphQLAppInstance['app'],
  token: string,
  input: { title: string; description?: string | null; icon: string; color: string },
): Promise<CategoryResponse> {
  const response = await request(app)
    .post('/graphql')
    .set('Authorization', `Bearer ${token}`)
    .send({
      query: CREATE_CATEGORY_MUTATION,
      variables: { input },
    });

  expect(response.status).toBe(200);
  const body = response.body as GraphQLResponseBody<{ createCategory: CategoryResponse }>;
  expect(body.errors).toBeUndefined();
  return body.data!.createCategory;
}

describe('Categorias GraphQL (Overview: query categories)', () => {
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
      name: 'Alice Overview',
      email: 'alice.overview@example.com',
      password: 'SenhaSegura123!',
    });

    userB = await registerUser(instance.app, {
      name: 'Bruno Overview',
      email: 'bruno.overview@example.com',
      password: 'SenhaSegura456!',
    });

    const tempUser = await registerUser(instance.app, {
      name: 'Temporario Overview',
      email: 'temp.overview@example.com',
      password: 'SenhaSegura789!',
    });
    deletedUserToken = tempUser.token;
    await testDb.prisma.user.delete({ where: { id: tempUser.user.id } });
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

  describe('pessoa sem categorias', () => {
    it('devolve lista vazia, totais 0 e mostUsed null quando a pessoa não tem categorias nem transações', async () => {
      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.categories).toEqual({
        categories: [],
        totalCategories: 0,
        totalTransactions: 0,
        mostUsed: null,
      });
    });

    it('conta transações sem categoria em totalTransactions e mantém mostUsed null quando não há categorias', async () => {
      await testDb.prisma.transaction.createMany({
        data: [
          {
            description: 'Recebimento avulso',
            amountCents: 5000,
            type: 'INCOME',
            date: new Date('2026-12-10T12:00:00Z'),
            userId: userA.user.id,
            categoryId: null,
          },
          {
            description: 'Gasto avulso',
            amountCents: 2000,
            type: 'EXPENSE',
            date: new Date('2026-12-11T12:00:00Z'),
            userId: userA.user.id,
            categoryId: null,
          },
        ],
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.categories).toEqual({
        categories: [],
        totalCategories: 0,
        totalTransactions: 2,
        mostUsed: null,
      });
    });
  });

  describe('ordenação alfabética pt-BR', () => {
    it('ordena categorias por título ignorando maiúsculas e acentos ("água", "Banco", "Ônibus", "zebra")', async () => {
      await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'zebra',
        icon: 'PAW_PRINT',
        color: 'ORANGE',
      });
      await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Ônibus',
        icon: 'CAR_FRONT',
        color: 'YELLOW',
      });
      await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Banco',
        icon: 'PIGGY_BANK',
        color: 'BLUE',
      });
      await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'água',
        icon: 'HOUSE',
        color: 'GREEN',
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.categories.categories.map((category) => category.title)).toEqual([
        'água',
        'Banco',
        'Ônibus',
        'zebra',
      ]);
      expect(body.data?.categories.totalCategories).toBe(4);
      expect(body.data?.categories.totalTransactions).toBe(0);
      expect(body.data?.categories.mostUsed).toBeNull();
    });
  });

  describe('contagens, saldos, totais e mostUsed', () => {
    it('calcula transactionCount, balanceCents (inclusive negativo), totalTransactions (com sem categoria) e mostUsed', async () => {
      const alimentacao = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Alimentação',
        description: 'Refeições e mercado',
        icon: 'UTENSILS',
        color: 'ORANGE',
      });
      const salario = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Salário',
        description: null,
        icon: 'BRIEFCASE_BUSINESS',
        color: 'GREEN',
      });
      const lazer = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Lazer',
        description: 'Cinema e passeios',
        icon: 'TICKET',
        color: 'PURPLE',
      });

      await testDb.prisma.transaction.createMany({
        data: [
          {
            description: 'Almoço',
            amountCents: 3000,
            type: 'EXPENSE',
            date: new Date('2026-12-01T12:00:00Z'),
            userId: userA.user.id,
            categoryId: alimentacao.id,
          },
          {
            description: 'Mercado',
            amountCents: 2000,
            type: 'EXPENSE',
            date: new Date('2026-12-02T12:00:00Z'),
            userId: userA.user.id,
            categoryId: alimentacao.id,
          },
          {
            description: 'Reembolso almoço',
            amountCents: 1000,
            type: 'INCOME',
            date: new Date('2026-12-03T12:00:00Z'),
            userId: userA.user.id,
            categoryId: alimentacao.id,
          },
          {
            description: 'Pagamento mensal',
            amountCents: 500000,
            type: 'INCOME',
            date: new Date('2026-12-05T12:00:00Z'),
            userId: userA.user.id,
            categoryId: salario.id,
          },
          {
            description: 'Transferência órfã 1',
            amountCents: 1500,
            type: 'EXPENSE',
            date: new Date('2026-12-06T12:00:00Z'),
            userId: userA.user.id,
            categoryId: null,
          },
          {
            description: 'Transferência órfã 2',
            amountCents: 2500,
            type: 'INCOME',
            date: new Date('2026-12-07T12:00:00Z'),
            userId: userA.user.id,
            categoryId: null,
          },
        ],
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(body.errors).toBeUndefined();

      const expectedAlimentacao: CategoryResponse = {
        id: alimentacao.id,
        title: 'Alimentação',
        description: 'Refeições e mercado',
        icon: 'UTENSILS',
        color: 'ORANGE',
        transactionCount: 3,
        balanceCents: -4000,
      };

      expect(body.data?.categories).toEqual({
        categories: [
          expectedAlimentacao,
          {
            id: lazer.id,
            title: 'Lazer',
            description: 'Cinema e passeios',
            icon: 'TICKET',
            color: 'PURPLE',
            transactionCount: 0,
            balanceCents: 0,
          },
          {
            id: salario.id,
            title: 'Salário',
            description: null,
            icon: 'BRIEFCASE_BUSINESS',
            color: 'GREEN',
            transactionCount: 1,
            balanceCents: 500000,
          },
        ],
        totalCategories: 3,
        totalTransactions: 6,
        mostUsed: expectedAlimentacao,
      });
    });

    it('resolve empate de transactionCount em mostUsed pela ordem alfabética pt-BR', async () => {
      const onibus = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Ônibus',
        icon: 'CAR_FRONT',
        color: 'YELLOW',
      });
      const banco = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Banco',
        icon: 'PIGGY_BANK',
        color: 'BLUE',
      });
      const agua = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'água',
        icon: 'HOUSE',
        color: 'GREEN',
      });

      await testDb.prisma.transaction.createMany({
        data: [
          {
            description: 'Passagem 1',
            amountCents: 500,
            type: 'EXPENSE',
            date: new Date('2026-12-01T12:00:00Z'),
            userId: userA.user.id,
            categoryId: onibus.id,
          },
          {
            description: 'Passagem 2',
            amountCents: 500,
            type: 'EXPENSE',
            date: new Date('2026-12-02T12:00:00Z'),
            userId: userA.user.id,
            categoryId: onibus.id,
          },
          {
            description: 'Tarifa 1',
            amountCents: 1000,
            type: 'EXPENSE',
            date: new Date('2026-12-03T12:00:00Z'),
            userId: userA.user.id,
            categoryId: banco.id,
          },
          {
            description: 'Tarifa 2',
            amountCents: 1000,
            type: 'EXPENSE',
            date: new Date('2026-12-04T12:00:00Z'),
            userId: userA.user.id,
            categoryId: banco.id,
          },
          {
            description: 'Conta 1',
            amountCents: 8000,
            type: 'EXPENSE',
            date: new Date('2026-12-05T12:00:00Z'),
            userId: userA.user.id,
            categoryId: agua.id,
          },
          {
            description: 'Conta 2',
            amountCents: 7500,
            type: 'EXPENSE',
            date: new Date('2026-12-06T12:00:00Z'),
            userId: userA.user.id,
            categoryId: agua.id,
          },
        ],
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.categories.mostUsed?.id).toBe(agua.id);
      expect(body.data?.categories.mostUsed?.title).toBe('água');
      expect(body.data?.categories.mostUsed?.transactionCount).toBe(2);
    });

    it('ignora transações sem categoria no cálculo de mostUsed quando nenhuma categoria tem transação', async () => {
      await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Moradia',
        icon: 'HOUSE',
        color: 'BLUE',
      });
      await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Saúde',
        icon: 'HEART_PULSE',
        color: 'RED',
      });

      await testDb.prisma.transaction.createMany({
        data: [
          {
            description: 'Sem categoria 1',
            amountCents: 1000,
            type: 'EXPENSE',
            date: new Date('2026-12-01T12:00:00Z'),
            userId: userA.user.id,
            categoryId: null,
          },
          {
            description: 'Sem categoria 2',
            amountCents: 2000,
            type: 'EXPENSE',
            date: new Date('2026-12-02T12:00:00Z'),
            userId: userA.user.id,
            categoryId: null,
          },
          {
            description: 'Sem categoria 3',
            amountCents: 3000,
            type: 'INCOME',
            date: new Date('2026-12-03T12:00:00Z'),
            userId: userA.user.id,
            categoryId: null,
          },
        ],
      });

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.categories.totalCategories).toBe(2);
      expect(body.data?.categories.totalTransactions).toBe(3);
      expect(body.data?.categories.mostUsed).toBeNull();
    });

    it('executa número fixo de consultas ao banco independente da quantidade de categorias', async () => {
      const titles = ['Alimentação', 'Educação', 'Lazer', 'Moradia', 'Transporte'];
      for (const title of titles) {
        await createCategoryViaGraphQL(instance.app, userA.token, {
          title,
          icon: 'HOUSE',
          color: 'BLUE',
        });
      }

      const findManySpy = vi.spyOn(testDb.prisma.category, 'findMany');
      const countSpy = vi.spyOn(testDb.prisma.transaction, 'count');
      const groupBySpy = vi.spyOn(testDb.prisma.transaction, 'groupBy');

      const response = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(response.status).toBe(200);
      const body = response.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(body.errors).toBeUndefined();
      expect(body.data?.categories.totalCategories).toBe(5);
      expect(findManySpy).toHaveBeenCalledTimes(1);
      expect(countSpy).toHaveBeenCalledTimes(1);
      expect(groupBySpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('isolamento entre usuários', () => {
    it('nunca mistura categorias, contagens, saldos, totais nem mostUsed entre pessoas A e B', async () => {
      const catA = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Saúde',
        icon: 'HEART_PULSE',
        color: 'RED',
      });
      const catB1 = await createCategoryViaGraphQL(instance.app, userB.token, {
        title: 'Alimentação',
        icon: 'UTENSILS',
        color: 'ORANGE',
      });
      const catB2 = await createCategoryViaGraphQL(instance.app, userB.token, {
        title: 'Transporte',
        icon: 'CAR_FRONT',
        color: 'YELLOW',
      });

      await testDb.prisma.transaction.createMany({
        data: [
          {
            description: 'Consulta A',
            amountCents: 15000,
            type: 'EXPENSE',
            date: new Date('2026-12-01T12:00:00Z'),
            userId: userA.user.id,
            categoryId: catA.id,
          },
          {
            description: 'Avulsa A',
            amountCents: 5000,
            type: 'INCOME',
            date: new Date('2026-12-02T12:00:00Z'),
            userId: userA.user.id,
            categoryId: null,
          },
          {
            description: 'Mercado B 1',
            amountCents: 4000,
            type: 'EXPENSE',
            date: new Date('2026-12-01T12:00:00Z'),
            userId: userB.user.id,
            categoryId: catB1.id,
          },
          {
            description: 'Mercado B 2',
            amountCents: 6000,
            type: 'EXPENSE',
            date: new Date('2026-12-02T12:00:00Z'),
            userId: userB.user.id,
            categoryId: catB1.id,
          },
          {
            description: 'Mercado B 3',
            amountCents: 2000,
            type: 'INCOME',
            date: new Date('2026-12-03T12:00:00Z'),
            userId: userB.user.id,
            categoryId: catB1.id,
          },
          {
            description: 'Uber B',
            amountCents: 3500,
            type: 'EXPENSE',
            date: new Date('2026-12-04T12:00:00Z'),
            userId: userB.user.id,
            categoryId: catB2.id,
          },
          {
            description: 'Avulsa B',
            amountCents: 9000,
            type: 'INCOME',
            date: new Date('2026-12-05T12:00:00Z'),
            userId: userB.user.id,
            categoryId: null,
          },
        ],
      });

      const responseA = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(responseA.status).toBe(200);
      const bodyA = responseA.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(bodyA.errors).toBeUndefined();
      expect(bodyA.data?.categories).toEqual({
        categories: [
          {
            id: catA.id,
            title: 'Saúde',
            description: null,
            icon: 'HEART_PULSE',
            color: 'RED',
            transactionCount: 1,
            balanceCents: -15000,
          },
        ],
        totalCategories: 1,
        totalTransactions: 2,
        mostUsed: {
          id: catA.id,
          title: 'Saúde',
          description: null,
          icon: 'HEART_PULSE',
          color: 'RED',
          transactionCount: 1,
          balanceCents: -15000,
        },
      });

      const responseB = await request(instance.app)
        .post('/graphql')
        .set('Authorization', `Bearer ${userB.token}`)
        .send({ query: CATEGORIES_OVERVIEW_QUERY });

      expect(responseB.status).toBe(200);
      const bodyB = responseB.body as GraphQLResponseBody<{
        categories: CategoriesOverviewResponse;
      }>;
      expect(bodyB.errors).toBeUndefined();
      expect(bodyB.data?.categories.totalCategories).toBe(2);
      expect(bodyB.data?.categories.totalTransactions).toBe(5);
      expect(bodyB.data?.categories.categories.map((category) => category.title)).toEqual([
        'Alimentação',
        'Transporte',
      ]);
      expect(bodyB.data?.categories.mostUsed).toEqual({
        id: catB1.id,
        title: 'Alimentação',
        description: null,
        icon: 'UTENSILS',
        color: 'ORANGE',
        transactionCount: 3,
        balanceCents: -8000,
      });
    });
  });

  describe('autenticação obrigatória', () => {
    it.each([
      {
        label: 'sem cabeçalho Authorization',
        buildAuthHeader: () => undefined,
      },
      {
        label: 'com token inválido',
        buildAuthHeader: () => 'Bearer token-malformado-invalido',
      },
      {
        label: 'com token expirado',
        buildAuthHeader: () =>
          `Bearer ${signAccessToken(userA.user.id, {
            secret: TEST_JWT_SECRET,
            expiresIn: '-1s',
          })}`,
      },
      {
        label: 'com token de usuário apagado',
        buildAuthHeader: () => `Bearer ${deletedUserToken}`,
      },
    ])(
      'devolve UNAUTHENTICATED $label (com caso de controle válido)',
      async ({ buildAuthHeader }) => {
        const controlResponse = await request(instance.app)
          .post('/graphql')
          .set('Authorization', `Bearer ${userA.token}`)
          .send({ query: CATEGORIES_OVERVIEW_QUERY });

        expect(controlResponse.status).toBe(200);
        const controlBody = controlResponse.body as GraphQLResponseBody<{
          categories: CategoriesOverviewResponse;
        }>;
        expect(controlBody.errors).toBeUndefined();
        expect(controlBody.data?.categories.totalCategories).toBe(0);

        const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
        const req = request(instance.app).post('/graphql');
        const authHeader = buildAuthHeader();

        if (authHeader) {
          req.set('Authorization', authHeader);
        }

        const response = await req.send({ query: CATEGORIES_OVERVIEW_QUERY });

        const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
        expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
        expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
        expect(warnSpy).toHaveBeenCalledWith('auth.unauthenticated');
      },
    );
  });
});
