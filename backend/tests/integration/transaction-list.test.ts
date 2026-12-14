import 'reflect-metadata';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { parseCivilDate } from '../../src/lib/dates';
import { ERROR_CODES } from '../../src/lib/errors';
import { logger } from '../../src/lib/logger';
import {
  type CategoryResponse,
  createCategoryViaGraphQL,
  getSingleGraphQLError,
  postGraphQL,
  registerUser,
} from '../helpers/graphql-test';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_JWT_SECRET = 'segredo-de-teste-transacoes-lista-32-chars';
const TEST_JWT_EXPIRES_IN = '7d';
const UNAUTHENTICATED_MESSAGE = 'Sua sessão expirou. Entre novamente.';

interface TransactionItemResponse {
  id: string;
  description: string;
  amountCents: number;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  category: CategoryResponse | null;
}

interface TransactionPageResponse {
  items: TransactionItemResponse[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const TRANSACTIONS_QUERY = `
  query Transactions($filter: TransactionFilter, $page: Int) {
    transactions(filter: $filter, page: $page) {
      items {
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
      total
      page
      pageSize
      totalPages
    }
  }
`;

describe('Lista, filtros e paginação de transações (query transactions)', () => {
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
        ...(params.createdAt ? { createdAt: params.createdAt } : {}),
      },
    });
  }

  describe('paginação e ordenação', () => {
    it('retorna lista vazia com total 0 e totalPages 0 quando não há transações', async () => {
      const user = await registerUser(instance.app, {
        name: 'Maria Vazia',
        email: 'maria-vazia@exemplo.com',
        password: 'Password123',
      });

      const res = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY },
        user.token,
      );

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data?.transactions).toEqual({
        items: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
      });
    });

    it('pagina 23 transações corretamente (página 1=10, página 3=3, página 4=0 com total 23 e totalPages 3)', async () => {
      const user = await registerUser(instance.app, {
        name: 'Carlos Pagina',
        email: 'carlos-pag@exemplo.com',
        password: 'Password123',
      });
      const category = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Geral',
        icon: 'RECEIPT_TEXT',
        color: 'BLUE',
      });

      for (let i = 1; i <= 23; i += 1) {
        const day = String(i).padStart(2, '0');
        await seedTransaction({
          userId: user.user.id,
          description: `Item ${i}`,
          amountCents: i * 100,
          type: 'EXPENSE',
          date: `2026-05-${day}`,
          categoryId: category.id,
        });
      }

      const page1 = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { page: 1 } },
        user.token,
      );
      expect(page1.body.errors).toBeUndefined();
      expect(page1.body.data?.transactions).toMatchObject({
        total: 23,
        page: 1,
        pageSize: 10,
        totalPages: 3,
      });
      expect(page1.body.data?.transactions.items).toHaveLength(10);
      expect(page1.body.data?.transactions.items[0]?.description).toBe('Item 23');
      expect(page1.body.data?.transactions.items[0]?.category).toMatchObject({
        id: category.id,
        transactionCount: 23,
        balanceCents: -27600,
      });

      const page3 = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { page: 3 } },
        user.token,
      );
      expect(page3.body.data?.transactions).toMatchObject({
        total: 23,
        page: 3,
        pageSize: 10,
        totalPages: 3,
      });
      expect(page3.body.data?.transactions.items).toHaveLength(3);
      expect(page3.body.data?.transactions.items.map((item) => item.description)).toEqual([
        'Item 3',
        'Item 2',
        'Item 1',
      ]);

      const page4 = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { page: 4 } },
        user.token,
      );
      expect(page4.body.data?.transactions).toEqual({
        items: [],
        total: 23,
        page: 4,
        pageSize: 10,
        totalPages: 3,
      });
    });

    it('ordena por date desc e desempata no mesmo dia por createdAt desc (criada depois vem antes)', async () => {
      const user = await registerUser(instance.app, {
        name: 'Ana Ordem',
        email: 'ana-ordem@exemplo.com',
        password: 'Password123',
      });

      await seedTransaction({
        userId: user.user.id,
        description: 'Primeiro no dia',
        amountCents: 1000,
        type: 'EXPENSE',
        date: '2026-06-15',
        createdAt: new Date('2026-06-15T10:00:00.000Z'),
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Segundo no dia',
        amountCents: 2000,
        type: 'EXPENSE',
        date: '2026-06-15',
        createdAt: new Date('2026-06-15T14:00:00.000Z'),
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Dia seguinte',
        amountCents: 3000,
        type: 'INCOME',
        date: '2026-06-16',
        createdAt: new Date('2026-06-15T08:00:00.000Z'),
      });

      const res = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY },
        user.token,
      );

      expect(res.body.errors).toBeUndefined();
      expect(res.body.data?.transactions.items.map((item) => item.description)).toEqual([
        'Dia seguinte',
        'Segundo no dia',
        'Primeiro no dia',
      ]);
    });
  });

  describe('filtros individuais e combinados', () => {
    it('filtra por busca, tipo, categoria, uncategorized e mês/ano (sozinhos e combinados)', async () => {
      const user = await registerUser(instance.app, {
        name: 'Pedro Filtros',
        email: 'pedro-filtros@exemplo.com',
        password: 'Password123',
      });
      const food = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Alimentação',
        icon: 'UTENSILS',
        color: 'ORANGE',
      });
      const salary = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Salário',
        icon: 'BRIEFCASE_BUSINESS',
        color: 'GREEN',
      });

      await seedTransaction({
        userId: user.user.id,
        description: 'Almoço no centro',
        amountCents: 4500,
        type: 'EXPENSE',
        date: '2026-12-10',
        categoryId: food.id,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Reembolso almoço',
        amountCents: 1500,
        type: 'INCOME',
        date: '2026-12-12',
        categoryId: food.id,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Salário dezembro',
        amountCents: 500000,
        type: 'INCOME',
        date: '2026-12-05',
        categoryId: salary.id,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Ajuste sem categoria',
        amountCents: 2000,
        type: 'EXPENSE',
        date: '2026-12-15',
        categoryId: null,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Bônus sem categoria',
        amountCents: 3000,
        type: 'INCOME',
        date: '2026-12-16',
        categoryId: null,
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Almoço antigo',
        amountCents: 4000,
        type: 'EXPENSE',
        date: '2026-11-30',
        categoryId: food.id,
      });

      const bySearchAndTypeAndMonth = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        {
          query: TRANSACTIONS_QUERY,
          variables: {
            filter: { search: 'Almoço', type: 'EXPENSE', month: 12, year: 2026 },
          },
        },
        user.token,
      );
      expect(bySearchAndTypeAndMonth.body.data?.transactions.total).toBe(1);
      expect(
        bySearchAndTypeAndMonth.body.data?.transactions.items.map((item) => item.description),
      ).toEqual(['Almoço no centro']);

      const byCategoryAndMonth = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        {
          query: TRANSACTIONS_QUERY,
          variables: {
            filter: { categoryId: food.id, month: 12, year: 2026 },
          },
        },
        user.token,
      );
      expect(byCategoryAndMonth.body.data?.transactions.total).toBe(2);
      expect(byCategoryAndMonth.body.data?.transactions.items).toHaveLength(2);

      const byUncategorizedAndType = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        {
          query: TRANSACTIONS_QUERY,
          variables: {
            filter: { uncategorized: true, type: 'EXPENSE' },
          },
        },
        user.token,
      );
      expect(byUncategorizedAndType.body.data?.transactions.total).toBe(1);
      expect(byUncategorizedAndType.body.data?.transactions.items[0]).toMatchObject({
        description: 'Ajuste sem categoria',
        category: null,
      });

      const blankSearch = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        {
          query: TRANSACTIONS_QUERY,
          variables: { filter: { search: '   ' } },
        },
        user.token,
      );
      expect(blankSearch.body.data?.transactions.total).toBe(6);
    });

    it('respeita fronteiras de mês (2026-11-30 fora de dez; 2026-12-31 em dez e fora de jan/2027)', async () => {
      const user = await registerUser(instance.app, {
        name: 'Lúcia Fronteira',
        email: 'lucia-front@exemplo.com',
        password: 'Password123',
      });

      await seedTransaction({
        userId: user.user.id,
        description: 'Fim de novembro',
        amountCents: 1000,
        type: 'EXPENSE',
        date: '2026-11-30',
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Virada de ano',
        amountCents: 2000,
        type: 'EXPENSE',
        date: '2026-12-31',
      });
      await seedTransaction({
        userId: user.user.id,
        description: 'Primeiro de janeiro',
        amountCents: 3000,
        type: 'EXPENSE',
        date: '2027-01-01',
      });

      const dec2026 = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        {
          query: TRANSACTIONS_QUERY,
          variables: { filter: { month: 12, year: 2026 } },
        },
        user.token,
      );
      expect(dec2026.body.data?.transactions.total).toBe(1);
      expect(dec2026.body.data?.transactions.items.map((item) => item.description)).toEqual([
        'Virada de ano',
      ]);

      const jan2027 = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        {
          query: TRANSACTIONS_QUERY,
          variables: { filter: { month: 1, year: 2027 } },
        },
        user.token,
      );
      expect(jan2027.body.data?.transactions.total).toBe(1);
      expect(jan2027.body.data?.transactions.items.map((item) => item.description)).toEqual([
        'Primeiro de janeiro',
      ]);
    });

    it('registra limitação documentada no FSD 4.4: busca "almoco" não encontra "Almoço"', async () => {
      const user = await registerUser(instance.app, {
        name: 'Bruno SQLite',
        email: 'bruno-sqlite@exemplo.com',
        password: 'Password123',
      });

      await seedTransaction({
        userId: user.user.id,
        description: 'Almoço executivo',
        amountCents: 3500,
        type: 'EXPENSE',
        date: '2026-12-14',
      });

      const withAccent = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { filter: { search: 'Almoço' } } },
        user.token,
      );
      expect(withAccent.body.data?.transactions.total).toBe(1);

      const withoutAccent = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { filter: { search: 'almoco' } } },
        user.token,
      );
      expect(withoutAccent.body.data?.transactions.total).toBe(0);
    });
  });

  describe('isolamento, validação e autenticação', () => {
    it('isola dados entre usuários e retorna lista vazia para categoryId de outro usuário ou inexistente', async () => {
      const userA = await registerUser(instance.app, {
        name: 'Alice',
        email: 'alice-list@exemplo.com',
        password: 'Password123',
      });
      const userB = await registerUser(instance.app, {
        name: 'Bob',
        email: 'bob-list@exemplo.com',
        password: 'Password123',
      });
      const catB = await createCategoryViaGraphQL(instance.app, userB.token, {
        title: 'Privada B',
        icon: 'HOUSE',
        color: 'BLUE',
      });

      await seedTransaction({
        userId: userB.user.id,
        description: 'Segredo de Bob',
        amountCents: 99900,
        type: 'INCOME',
        date: '2026-12-14',
        categoryId: catB.id,
      });
      await seedTransaction({
        userId: userB.user.id,
        description: 'Órfã de Bob',
        amountCents: 1000,
        type: 'EXPENSE',
        date: '2026-12-14',
        categoryId: null,
      });

      const listA = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY },
        userA.token,
      );
      expect(listA.body.data?.transactions.total).toBe(0);

      const listAWithCatB = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { filter: { categoryId: catB.id } } },
        userA.token,
      );
      expect(listAWithCatB.body.errors).toBeUndefined();
      expect(listAWithCatB.body.data?.transactions).toEqual({
        items: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
      });

      const listAWithUnknownCat = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { filter: { categoryId: 'cat-inexistente' } } },
        userA.token,
      );
      expect(listAWithUnknownCat.body.errors).toBeUndefined();
      expect(listAWithUnknownCat.body.data?.transactions.total).toBe(0);

      const listAUncategorized = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { filter: { uncategorized: true } } },
        userA.token,
      );
      expect(listAUncategorized.body.data?.transactions.total).toBe(0);
    });

    it.each([
      ['page 0', { page: 0 }],
      ['só month', { filter: { month: 12 } }],
      ['só year', { filter: { year: 2026 } }],
      ['month 13', { filter: { month: 13, year: 2026 } }],
      ['year 1999', { filter: { month: 1, year: 1999 } }],
      ['uncategorized com categoryId', { filter: { uncategorized: true, categoryId: 'cat-1' } }],
      ['search com 101 chars', { filter: { search: 'a'.repeat(101) } }],
    ])('retorna VALIDATION para %s com caso de controle válido', async (_label, variables) => {
      const user = await registerUser(instance.app, {
        name: 'Validação',
        email: 'validacao-list@exemplo.com',
        password: 'Password123',
      });

      const control = await postGraphQL<{ transactions: TransactionPageResponse }>(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables: { page: 1, filter: { month: 12, year: 2026 } } },
        user.token,
      );
      expect(control.body.errors).toBeUndefined();

      const invalid = await postGraphQL(
        instance.app,
        { query: TRANSACTIONS_QUERY, variables },
        user.token,
      );
      expect(getSingleGraphQLError(invalid.body).code).toBe(ERROR_CODES.VALIDATION);
    });

    it('retorna UNAUTHENTICATED sem sessão, inclusive com filtro/página inválidos', async () => {
      vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      const res = await postGraphQL(instance.app, {
        query: TRANSACTIONS_QUERY,
        variables: { page: 0, filter: { month: 13 } },
      });

      const error = getSingleGraphQLError(res.body);
      expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
    });
  });
});
