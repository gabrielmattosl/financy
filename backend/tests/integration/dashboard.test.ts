import 'reflect-metadata';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { buildResolverContainer } from '../../src/graphql/schema';
import { parseCivilDate } from '../../src/lib/dates';
import { ERROR_CODES } from '../../src/lib/errors';
import { signAccessToken } from '../../src/lib/jwt';
import { logger } from '../../src/lib/logger';
import { DashboardResolver } from '../../src/modules/dashboard/dashboard.resolver';
import {
  type CategoryResponse,
  createCategoryViaGraphQL,
  getSingleGraphQLError,
  postGraphQL,
  registerUser,
} from '../helpers/graphql-test';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_JWT_SECRET = 'segredo-de-teste-dashboard-32-caracteres';
const TEST_JWT_EXPIRES_IN = '7d';
const UNAUTHENTICATED_MESSAGE = 'Sua sessão expirou. Entre novamente.';

interface DashboardTransactionResponse {
  id: string;
  description: string;
  amountCents: number;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  category: CategoryResponse | null;
}

interface DashboardSummaryResponse {
  balanceCents: number;
  monthIncomeCents: number;
  monthExpenseCents: number;
  recent: DashboardTransactionResponse[];
  categories: CategoryResponse[];
}

const DASHBOARD_QUERY = `
  query Dashboard($month: Int!, $year: Int!) {
    dashboard(month: $month, year: $year) {
      balanceCents
      monthIncomeCents
      monthExpenseCents
      recent {
        id
        description
        amountCents
        type
        date
        category {
          id
          title
          description
          icon
          color
          transactionCount
          balanceCents
        }
      }
      categories {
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

describe('Dashboard GraphQL (query dashboard)', () => {
  let testDb: TestDatabase;
  let instance: GraphQLAppInstance;

  beforeAll(async () => {
    testDb = createTestDatabase();
    instance = await createAppWithGraphQL({
      nodeEnv: 'test',
      corsOrigin: [],
      prisma: testDb.prisma,
      jwt: { secret: TEST_JWT_SECRET, expiresIn: TEST_JWT_EXPIRES_IN },
    });
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await testDb.prisma.transaction.deleteMany();
    await testDb.prisma.category.deleteMany();
    await testDb.prisma.user.deleteMany();
  });

  afterAll(async () => {
    await instance.apolloServer.stop();
    await testDb.cleanup();
  });

  async function seedTransaction(params: {
    userId: string;
    description: string;
    amountCents: number;
    type: 'INCOME' | 'EXPENSE';
    date: string;
    categoryId?: string | null;
    createdAt?: Date;
  }) {
    return testDb.prisma.transaction.create({
      data: {
        userId: params.userId,
        description: params.description,
        amountCents: params.amountCents,
        type: params.type,
        date: parseCivilDate(params.date),
        categoryId: params.categoryId ?? null,
        createdAt: params.createdAt,
      },
    });
  }

  describe('pessoa sem transações', () => {
    it('devolve totais 0 e listas vazias quando a pessoa não tem transações nem categorias', async () => {
      const user = await registerUser(instance.app, {
        name: 'Alice Vazia',
        email: 'alice.vazia@example.com',
        password: 'SenhaSegura123!',
      });

      const response = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        user.token,
      );

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeUndefined();
      expect(response.body.data?.dashboard).toEqual({
        balanceCents: 0,
        monthIncomeCents: 0,
        monthExpenseCents: 0,
        recent: [],
        categories: [],
      });
    });

    it('não inclui categorias sem transações em categories', async () => {
      const user = await registerUser(instance.app, {
        name: 'Alice Sem Uso',
        email: 'alice.semuso@example.com',
        password: 'SenhaSegura123!',
      });

      await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Moradia',
        icon: 'HOUSE',
        color: 'BLUE',
      });

      const response = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        user.token,
      );

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeUndefined();
      expect(response.body.data?.dashboard).toEqual({
        balanceCents: 0,
        monthIncomeCents: 0,
        monthExpenseCents: 0,
        recent: [],
        categories: [],
      });
    });
  });

  describe('saldo total e totais do mês', () => {
    it('calcula balanceCents de todas as datas (inclusive sem categoria) e totais do mês só do mês pedido', async () => {
      const user = await registerUser(instance.app, {
        name: 'Alice Totais',
        email: 'alice.totais@example.com',
        password: 'SenhaSegura123!',
      });

      const salario = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Salário',
        icon: 'BRIEFCASE_BUSINESS',
        color: 'GREEN',
      });
      const alimentacao = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Alimentação',
        icon: 'UTENSILS',
        color: 'ORANGE',
      });

      await seedTransaction({
        userId: user.user.id,
        description: 'Saldo anterior novembro',
        amountCents: 100_000,
        type: 'INCOME',
        date: '2026-11-30',
        categoryId: salario.id,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Gasto novembro sem categoria',
        amountCents: 20_000,
        type: 'EXPENSE',
        date: '2026-11-15',
        categoryId: null,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Entrada início dezembro',
        amountCents: 50_000,
        type: 'INCOME',
        date: '2026-12-01',
        categoryId: salario.id,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Entrada dezembro sem categoria',
        amountCents: 15_000,
        type: 'INCOME',
        date: '2026-12-10',
        categoryId: null,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Ceia fim dezembro',
        amountCents: 30_000,
        type: 'EXPENSE',
        date: '2026-12-31',
        categoryId: alimentacao.id,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Gasto janeiro seguinte',
        amountCents: 40_000,
        type: 'EXPENSE',
        date: '2027-01-01',
        categoryId: alimentacao.id,
      });

      const response = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        user.token,
      );

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeUndefined();
      expect(response.body.data?.dashboard.balanceCents).toBe(75_000);
      expect(response.body.data?.dashboard.monthIncomeCents).toBe(65_000);
      expect(response.body.data?.dashboard.monthExpenseCents).toBe(30_000);
    });

    it('calcula saldo total negativo corretamente', async () => {
      const user = await registerUser(instance.app, {
        name: 'Alice Negativa',
        email: 'alice.negativa@example.com',
        password: 'SenhaSegura123!',
      });

      const moradia = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Moradia',
        icon: 'HOUSE',
        color: 'BLUE',
      });

      await seedTransaction({
        userId: user.user.id,
        description: 'Freela',
        amountCents: 10_000,
        type: 'INCOME',
        date: '2026-12-05',
        categoryId: null,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Aluguel',
        amountCents: 35_000,
        type: 'EXPENSE',
        date: '2026-12-10',
        categoryId: moradia.id,
      });

      const response = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        user.token,
      );

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeUndefined();
      expect(response.body.data?.dashboard.balanceCents).toBe(-25_000);
      expect(response.body.data?.dashboard.monthIncomeCents).toBe(10_000);
      expect(response.body.data?.dashboard.monthExpenseCents).toBe(35_000);
    });
  });

  describe('transações recentes (recent)', () => {
    it('com 7 transações devolve as 5 mais recentes por date desc e createdAt desc, com category completa ou null', async () => {
      const user = await registerUser(instance.app, {
        name: 'Alice Recentes',
        email: 'alice.recentes@example.com',
        password: 'SenhaSegura123!',
      });

      const alimentacao = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Alimentação',
        description: 'Comidas',
        icon: 'UTENSILS',
        color: 'ORANGE',
      });

      await seedTransaction({
        userId: user.user.id,
        description: 'T1 mais antiga',
        amountCents: 1000,
        type: 'EXPENSE',
        date: '2026-12-01',
        categoryId: alimentacao.id,
        createdAt: new Date('2026-12-01T10:00:00Z'),
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'T2 segunda mais antiga',
        amountCents: 2000,
        type: 'EXPENSE',
        date: '2026-12-02',
        categoryId: alimentacao.id,
        createdAt: new Date('2026-12-02T10:00:00Z'),
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'T3 dia 05',
        amountCents: 3000,
        type: 'EXPENSE',
        date: '2026-12-05',
        categoryId: alimentacao.id,
        createdAt: new Date('2026-12-05T10:00:00Z'),
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'T4 dia 10 primeira',
        amountCents: 4000,
        type: 'EXPENSE',
        date: '2026-12-10',
        categoryId: null,
        createdAt: new Date('2026-12-10T09:00:00Z'),
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'T5 dia 10 segunda',
        amountCents: 5000,
        type: 'INCOME',
        date: '2026-12-10',
        categoryId: alimentacao.id,
        createdAt: new Date('2026-12-10T11:00:00Z'),
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'T6 dia 12',
        amountCents: 6000,
        type: 'EXPENSE',
        date: '2026-12-12',
        categoryId: null,
        createdAt: new Date('2026-12-12T10:00:00Z'),
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'T7 mais recente',
        amountCents: 7000,
        type: 'EXPENSE',
        date: '2026-12-14',
        categoryId: alimentacao.id,
        createdAt: new Date('2026-12-14T10:00:00Z'),
      });

      const response = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        user.token,
      );

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeUndefined();

      const recent = response.body.data!.dashboard.recent;
      expect(recent).toHaveLength(5);
      expect(recent.map((item) => item.description)).toEqual([
        'T7 mais recente',
        'T6 dia 12',
        'T5 dia 10 segunda',
        'T4 dia 10 primeira',
        'T3 dia 05',
      ]);

      expect(recent[0].date).toBe('2026-12-14');
      expect(recent[0].category).toEqual({
        id: alimentacao.id,
        title: 'Alimentação',
        description: 'Comidas',
        icon: 'UTENSILS',
        color: 'ORANGE',
        transactionCount: 5,
        balanceCents: -8000,
      });
      expect(recent[1].category).toBeNull();
      expect(recent[3].category).toBeNull();
    });
  });

  describe('resumo de categorias (categories)', () => {
    it('com 6 categorias usadas devolve as 5 primeiras por transactionCount desc, desempate pt-BR, sem categorias vazias', async () => {
      const user = await registerUser(instance.app, {
        name: 'Alice Categorias',
        email: 'alice.categorias@example.com',
        password: 'SenhaSegura123!',
      });

      const catZebra = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'zebra',
        icon: 'PAW_PRINT',
        color: 'ORANGE',
      });
      const catAgua = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'água',
        icon: 'HOUSE',
        color: 'BLUE',
      });
      const catBanco = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Banco',
        icon: 'PIGGY_BANK',
        color: 'GREEN',
      });
      const catOnibus = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Ônibus',
        icon: 'CAR_FRONT',
        color: 'YELLOW',
      });
      const catSaude = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Saúde',
        icon: 'HEART_PULSE',
        color: 'RED',
      });
      const catLazer = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Lazer',
        icon: 'TICKET',
        color: 'PURPLE',
      });
      await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Sem Transações',
        icon: 'GIFT',
        color: 'PINK',
      });

      // Saúde: 3 transações; água, Banco, Ônibus, zebra: 2 transações cada; Lazer: 1 transação; sem categoria: 4
      const seeds: Array<{ categoryId: string | null; count: number; amountCents: number }> = [
        { categoryId: catSaude.id, count: 3, amountCents: 1000 },
        { categoryId: catZebra.id, count: 2, amountCents: 2000 },
        { categoryId: catOnibus.id, count: 2, amountCents: 3000 },
        { categoryId: catBanco.id, count: 2, amountCents: 4000 },
        { categoryId: catAgua.id, count: 2, amountCents: 5000 },
        { categoryId: catLazer.id, count: 1, amountCents: 6000 },
        { categoryId: null, count: 4, amountCents: 500 },
      ];

      for (const seed of seeds) {
        for (let i = 0; i < seed.count; i += 1) {
          await seedTransaction({
            userId: user.user.id,
            description: `Lancamento ${i + 1}`,
            amountCents: seed.amountCents,
            type: 'EXPENSE',
            date: '2026-12-10',
            categoryId: seed.categoryId,
          });
        }
      }

      const response = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        user.token,
      );

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeUndefined();

      const categories = response.body.data!.dashboard.categories;
      expect(categories).toHaveLength(5);
      expect(categories.map((c) => ({ title: c.title, count: c.transactionCount }))).toEqual([
        { title: 'Saúde', count: 3 },
        { title: 'água', count: 2 },
        { title: 'Banco', count: 2 },
        { title: 'Ônibus', count: 2 },
        { title: 'zebra', count: 2 },
      ]);
      expect(categories[0].balanceCents).toBe(-3000);
    });

    it('executa número fixo de consultas ao banco sem buscar todas as transações', async () => {
      const user = await registerUser(instance.app, {
        name: 'Alice Perf',
        email: 'alice.perf@example.com',
        password: 'SenhaSegura123!',
      });

      const cat1 = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Alimentação',
        icon: 'UTENSILS',
        color: 'ORANGE',
      });
      const cat2 = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Transporte',
        icon: 'CAR_FRONT',
        color: 'YELLOW',
      });

      for (let i = 1; i <= 8; i += 1) {
        await seedTransaction({
          userId: user.user.id,
          description: `Item ${i}`,
          amountCents: i * 1000,
          type: i % 2 === 0 ? 'INCOME' : 'EXPENSE',
          date: `2026-12-0${i}`,
          categoryId: i % 2 === 0 ? cat1.id : cat2.id,
        });
      }

      const txFindManySpy = vi.spyOn(testDb.prisma.transaction, 'findMany');
      const txGroupBySpy = vi.spyOn(testDb.prisma.transaction, 'groupBy');
      const catFindManySpy = vi.spyOn(testDb.prisma.category, 'findMany');

      const response = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        user.token,
      );

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeUndefined();
      expect(response.body.data?.dashboard.recent).toHaveLength(5);
      expect(txFindManySpy).toHaveBeenCalledTimes(1);
      expect(txGroupBySpy).toHaveBeenCalledTimes(3);
      expect(catFindManySpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('isolamento entre usuários', () => {
    it('nunca inclui transações ou categorias de B nos números de A', async () => {
      const userA = await registerUser(instance.app, {
        name: 'Alice Isolada',
        email: 'alice.isolada@example.com',
        password: 'SenhaSegura123!',
      });
      const userB = await registerUser(instance.app, {
        name: 'Bruno Isolado',
        email: 'bruno.isolado@example.com',
        password: 'SenhaSegura456!',
      });

      const catA = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Salário',
        icon: 'BRIEFCASE_BUSINESS',
        color: 'GREEN',
      });
      const catB = await createCategoryViaGraphQL(instance.app, userB.token, {
        title: 'Lazer',
        icon: 'TICKET',
        color: 'PURPLE',
      });

      await seedTransaction({
        userId: userA.user.id,
        description: 'Entrada A',
        amountCents: 12_000,
        type: 'INCOME',
        date: '2026-12-10',
        categoryId: catA.id,
      });
      await seedTransaction({
        userId: userB.user.id,
        description: 'Entrada B',
        amountCents: 99_000,
        type: 'INCOME',
        date: '2026-12-10',
        categoryId: catB.id,
      });
      await seedTransaction({
        userId: userB.user.id,
        description: 'Despesa B',
        amountCents: 44_000,
        type: 'EXPENSE',
        date: '2026-12-11',
        categoryId: null,
      });

      const responseA = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        userA.token,
      );

      expect(responseA.status).toBe(200);
      expect(responseA.body.errors).toBeUndefined();
      expect(responseA.body.data?.dashboard).toEqual({
        balanceCents: 12_000,
        monthIncomeCents: 12_000,
        monthExpenseCents: 0,
        recent: [
          {
            id: expect.any(String),
            description: 'Entrada A',
            amountCents: 12_000,
            type: 'INCOME',
            date: '2026-12-10',
            category: {
              id: catA.id,
              title: 'Salário',
              description: null,
              icon: 'BRIEFCASE_BUSINESS',
              color: 'GREEN',
              transactionCount: 1,
              balanceCents: 12_000,
            },
          },
        ],
        categories: [
          {
            id: catA.id,
            title: 'Salário',
            description: null,
            icon: 'BRIEFCASE_BUSINESS',
            color: 'GREEN',
            transactionCount: 1,
            balanceCents: 12_000,
          },
        ],
      });
    });
  });

  describe('validação e autenticação', () => {
    it.each([
      {
        label: 'month 13',
        variables: { month: 13, year: 2026 },
        field: 'month',
        message: 'Informe um mês válido.',
      },
      {
        label: 'month 0',
        variables: { month: 0, year: 2026 },
        field: 'month',
        message: 'Informe um mês válido.',
      },
      {
        label: 'year 1999',
        variables: { month: 12, year: 1999 },
        field: 'year',
        message: 'Informe um ano válido.',
      },
      {
        label: 'year 2101',
        variables: { month: 12, year: 2101 },
        field: 'year',
        message: 'Informe um ano válido.',
      },
    ])(
      'retorna VALIDATION para $label (com caso de controle válido)',
      async ({ variables, field, message }) => {
        const user = await registerUser(instance.app, {
          name: 'Alice Validacao',
          email: `alice.val.${field}.${variables.month}.${variables.year}@example.com`,
          password: 'SenhaSegura123!',
        });

        const control = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
          instance.app,
          { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
          user.token,
        );
        expect(control.status).toBe(200);
        expect(control.body.errors).toBeUndefined();
        expect(control.body.data?.dashboard.balanceCents).toBe(0);

        const response = await postGraphQL(
          instance.app,
          { query: DASHBOARD_QUERY, variables },
          user.token,
        );

        const error = getSingleGraphQLError(response.body);
        expect(error.code).toBe(ERROR_CODES.VALIDATION);
        expect(error.fields).toEqual(expect.arrayContaining([{ field, message }]));
      },
    );

    it('retorna UNAUTHENTICATED sem sessão, inclusive com argumentos inválidos (com caso de controle válido)', async () => {
      const user = await registerUser(instance.app, {
        name: 'Alice Auth',
        email: 'alice.auth.dash@example.com',
        password: 'SenhaSegura123!',
      });

      const control = await postGraphQL<{ dashboard: DashboardSummaryResponse }>(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        user.token,
      );
      expect(control.status).toBe(200);
      expect(control.body.errors).toBeUndefined();

      vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      const noToken = await postGraphQL(instance.app, {
        query: DASHBOARD_QUERY,
        variables: { month: 13, year: 1999 },
      });
      const noTokenError = getSingleGraphQLError(noToken.body);
      expect(noTokenError.code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(noTokenError.message).toBe(UNAUTHENTICATED_MESSAGE);

      const expiredToken = signAccessToken(user.user.id, {
        secret: TEST_JWT_SECRET,
        expiresIn: '-1s',
      });
      const expired = await postGraphQL(
        instance.app,
        { query: DASHBOARD_QUERY, variables: { month: 12, year: 2026 } },
        expiredToken,
      );
      const expiredError = getSingleGraphQLError(expired.body);
      expect(expiredError.code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(expiredError.message).toBe(UNAUTHENTICATED_MESSAGE);
    });

    it('lança erro explícito no container quando DashboardResolver é criado sem dashboardService', async () => {
      const container = buildResolverContainer({});
      const resolver = container.get(DashboardResolver) as DashboardResolver;

      await expect(resolver.dashboard(12, 2026, { userId: 'user-id-qualquer' })).rejects.toThrow(
        'DashboardService não configurado',
      );
    });
  });
});
