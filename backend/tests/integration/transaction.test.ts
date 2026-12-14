import 'reflect-metadata';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { buildResolverContainer } from '../../src/graphql/schema';
import { ERROR_CODES } from '../../src/lib/errors';
import { logger } from '../../src/lib/logger';
import { TransactionResolver } from '../../src/modules/transaction/transaction.resolver';
import {
  type CategoryResponse,
  createCategoryViaGraphQL,
  getSingleGraphQLError,
  postGraphQL,
  registerUser,
} from '../helpers/graphql-test';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_JWT_SECRET = 'segredo-de-teste-transacoes-crud-32-chars';
const TEST_JWT_EXPIRES_IN = '7d';
const UNAUTHENTICATED_MESSAGE = 'Sua sessão expirou. Entre novamente.';
const NOT_FOUND_MESSAGE = 'Registro não encontrado.';
const AMOUNT_MIN_MESSAGE = 'Informe um valor maior que zero.';
const AMOUNT_MAX_MESSAGE = 'O valor deve ser no máximo R$ 20.000.000,00.';
const INVALID_DATE_MESSAGE = 'Informe uma data válida.';

interface TransactionResponse {
  id: string;
  description: string;
  amountCents: number;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  category: CategoryResponse | null;
}

const CREATE_TRANSACTION_MUTATION = `
  mutation CreateTransaction($input: TransactionInput!) {
    createTransaction(input: $input) {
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
  }
`;

const UPDATE_TRANSACTION_MUTATION = `
  mutation UpdateTransaction($id: ID!, $input: TransactionInput!) {
    updateTransaction(id: $id, input: $input) {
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
  }
`;

const DELETE_TRANSACTION_MUTATION = `
  mutation DeleteTransaction($id: ID!) {
    deleteTransaction(id: $id)
  }
`;

const DELETE_CATEGORY_MUTATION = `
  mutation DeleteCategory($id: ID!) {
    deleteCategory(id: $id)
  }
`;

const CATEGORIES_OVERVIEW_QUERY = `
  query CategoriesOverview {
    categories {
      categories {
        id
        title
        transactionCount
        balanceCents
      }
      totalTransactions
    }
  }
`;

describe('CRUD de transações (createTransaction, updateTransaction, deleteTransaction)', () => {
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

  describe('createTransaction', () => {
    it('cria transação com data civil preservada (2026-01-01 e 2026-12-31) e category completa', async () => {
      const user = await registerUser(instance.app, {
        name: 'Maria Silva',
        email: 'maria@exemplo.com',
        password: 'Password123',
      });
      const category = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Alimentação',
        description: 'Gastos com comida',
        icon: 'UTENSILS',
        color: 'ORANGE',
      });

      const first = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: '  Almoço   no restaurante  ',
              amountCents: 4590,
              type: 'EXPENSE',
              date: '2026-01-01',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );

      expect(first.status).toBe(200);
      expect(first.body.errors).toBeUndefined();
      expect(first.body.data?.createTransaction).toMatchObject({
        description: 'Almoço no restaurante',
        amountCents: 4590,
        type: 'EXPENSE',
        date: '2026-01-01',
        category: {
          id: category.id,
          title: 'Alimentação',
          description: 'Gastos com comida',
          icon: 'UTENSILS',
          color: 'ORANGE',
          transactionCount: 1,
          balanceCents: -4590,
        },
      });

      const second = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Reembolso almoço',
              amountCents: 1000,
              type: 'INCOME',
              date: '2026-12-31',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );

      expect(second.status).toBe(200);
      expect(second.body.errors).toBeUndefined();
      expect(second.body.data?.createTransaction).toMatchObject({
        description: 'Reembolso almoço',
        amountCents: 1000,
        type: 'INCOME',
        date: '2026-12-31',
        category: {
          id: category.id,
          transactionCount: 2,
          balanceCents: -3590,
        },
      });
    });

    it('aceita valores nos extremos (1 e 2.000.000.000) e data no teto (2100-12-31)', async () => {
      const user = await registerUser(instance.app, {
        name: 'Carlos Lima',
        email: 'carlos@exemplo.com',
        password: 'Password123',
      });
      const category = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Salário',
        icon: 'BRIEFCASE_BUSINESS',
        color: 'GREEN',
      });

      const minRes = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Centavo teste',
              amountCents: 1,
              type: 'INCOME',
              date: '2000-01-01',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );

      expect(minRes.body.errors).toBeUndefined();
      expect(minRes.body.data?.createTransaction.amountCents).toBe(1);
      expect(minRes.body.data?.createTransaction.date).toBe('2000-01-01');

      const maxRes = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Prêmio máximo',
              amountCents: 2_000_000_000,
              type: 'INCOME',
              date: '2100-12-31',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );

      expect(maxRes.body.errors).toBeUndefined();
      expect(maxRes.body.data?.createTransaction.amountCents).toBe(2_000_000_000);
      expect(maxRes.body.data?.createTransaction.date).toBe('2100-12-31');
      expect(maxRes.body.data?.createTransaction.category?.balanceCents).toBe(2_000_000_001);
    });

    it.each([
      ['valor zero', 0, AMOUNT_MIN_MESSAGE],
      ['valor negativo', -50, AMOUNT_MIN_MESSAGE],
      ['valor acima do teto', 2_000_000_001, AMOUNT_MAX_MESSAGE],
    ])('retorna VALIDATION para %s com caso de controle válido', async (_label, amount, msg) => {
      const user = await registerUser(instance.app, {
        name: 'Ana Souza',
        email: 'ana@exemplo.com',
        password: 'Password123',
      });
      const category = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Mercado',
        icon: 'SHOPPING_CART',
        color: 'BLUE',
      });

      const control = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Compra válida',
              amountCents: 100,
              type: 'EXPENSE',
              date: '2026-06-15',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );
      expect(control.body.errors).toBeUndefined();

      const invalid = await postGraphQL(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Compra inválida',
              amountCents: amount,
              type: 'EXPENSE',
              date: '2026-06-15',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );

      const error = getSingleGraphQLError(invalid.body);
      expect(error.code).toBe(ERROR_CODES.VALIDATION);
      expect(error.fields).toContainEqual({ field: 'amountCents', message: msg });
    });

    it('retorna VALIDATION para valor decimal com caso de controle válido', async () => {
      const user = await registerUser(instance.app, {
        name: 'Pedro Alves',
        email: 'pedro@exemplo.com',
        password: 'Password123',
      });
      const category = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Transporte',
        icon: 'CAR_FRONT',
        color: 'YELLOW',
      });

      const control = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Uber - centro',
              amountCents: 1500,
              type: 'EXPENSE',
              date: '2026-06-15',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );
      expect(control.body.errors).toBeUndefined();

      const invalid = await postGraphQL(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Uber - centro',
              amountCents: 10.5,
              type: 'EXPENSE',
              date: '2026-06-15',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );

      const error = getSingleGraphQLError(invalid.body);
      expect(error.code).toBe(ERROR_CODES.VALIDATION);
    });

    it.each(['2026-02-30', '2026-2-1', '1999-12-31', '2101-01-01'])(
      'retorna VALIDATION para data inválida %s com caso de controle válido',
      async (badDate) => {
        const user = await registerUser(instance.app, {
          name: 'Lúcia Melo',
          email: 'lucia@exemplo.com',
          password: 'Password123',
        });
        const category = await createCategoryViaGraphQL(instance.app, user.token, {
          title: 'Moradia',
          icon: 'HOUSE',
          color: 'BLUE',
        });

        const control = await postGraphQL<{ createTransaction: TransactionResponse }>(
          instance.app,
          {
            query: CREATE_TRANSACTION_MUTATION,
            variables: {
              input: {
                description: 'Aluguel',
                amountCents: 150000,
                type: 'EXPENSE',
                date: '2026-06-15',
                categoryId: category.id,
              },
            },
          },
          user.token,
        );
        expect(control.body.errors).toBeUndefined();

        const invalid = await postGraphQL(
          instance.app,
          {
            query: CREATE_TRANSACTION_MUTATION,
            variables: {
              input: {
                description: 'Aluguel',
                amountCents: 150000,
                type: 'EXPENSE',
                date: badDate,
                categoryId: category.id,
              },
            },
          },
          user.token,
        );

        const error = getSingleGraphQLError(invalid.body);
        expect(error.code).toBe(ERROR_CODES.VALIDATION);
        expect(error.fields).toContainEqual({ field: 'date', message: INVALID_DATE_MESSAGE });
      },
    );

    it.each(['   .', 'Almoço .', 'a,,b'])(
      'retorna VALIDATION para descrição inválida %j e aceita descrições válidas',
      async (badDescription) => {
        const user = await registerUser(instance.app, {
          name: 'Rafael Costa',
          email: 'rafael@exemplo.com',
          password: 'Password123',
        });
        const category = await createCategoryViaGraphQL(instance.app, user.token, {
          title: 'Compras',
          icon: 'SHOPPING_CART',
          color: 'PINK',
        });

        const control = await postGraphQL<{ createTransaction: TransactionResponse }>(
          instance.app,
          {
            query: CREATE_TRANSACTION_MUTATION,
            variables: {
              input: {
                description: 'Mercado (mês)',
                amountCents: 30000,
                type: 'EXPENSE',
                date: '2026-06-15',
                categoryId: category.id,
              },
            },
          },
          user.token,
        );
        expect(control.body.errors).toBeUndefined();

        const invalid = await postGraphQL(
          instance.app,
          {
            query: CREATE_TRANSACTION_MUTATION,
            variables: {
              input: {
                description: badDescription,
                amountCents: 30000,
                type: 'EXPENSE',
                date: '2026-06-15',
                categoryId: category.id,
              },
            },
          },
          user.token,
        );

        const error = getSingleGraphQLError(invalid.body);
        expect(error.code).toBe(ERROR_CODES.VALIDATION);
        expect(error.fields?.[0]?.field).toBe('description');
      },
    );

    it('retorna NOT_FOUND ao usar categoryId inexistente ou de outro usuário sem criar nada', async () => {
      const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
      const userA = await registerUser(instance.app, {
        name: 'Usuário A',
        email: 'usera@exemplo.com',
        password: 'Password123',
      });
      const userB = await registerUser(instance.app, {
        name: 'Usuário B',
        email: 'userb@exemplo.com',
        password: 'Password123',
      });
      const categoryA = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Saúde',
        icon: 'HEART_PULSE',
        color: 'RED',
      });

      const crossUser = await postGraphQL(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Consulta médica',
              amountCents: 20000,
              type: 'EXPENSE',
              date: '2026-06-15',
              categoryId: categoryA.id,
            },
          },
        },
        userB.token,
      );

      const crossError = getSingleGraphQLError(crossUser.body);
      expect(crossError.code).toBe(ERROR_CODES.NOT_FOUND);
      expect(crossError.message).toBe(NOT_FOUND_MESSAGE);

      const missing = await postGraphQL(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Consulta médica',
              amountCents: 20000,
              type: 'EXPENSE',
              date: '2026-06-15',
              categoryId: 'categoria-inexistente',
            },
          },
        },
        userB.token,
      );

      const missingError = getSingleGraphQLError(missing.body);
      expect(missingError.code).toBe(ERROR_CODES.NOT_FOUND);
      expect(missingError.message).toBe(NOT_FOUND_MESSAGE);
      expect(warnSpy).toHaveBeenCalledWith('access.not_found', { resource: 'category' });

      const count = await testDb.prisma.transaction.count();
      expect(count).toBe(0);
    });
  });

  describe('updateTransaction', () => {
    it('substitui todos os campos e atualiza estatísticas da categoria', async () => {
      const user = await registerUser(instance.app, {
        name: 'Juliana Dias',
        email: 'juliana@exemplo.com',
        password: 'Password123',
      });
      const catA = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Alimentação',
        icon: 'UTENSILS',
        color: 'ORANGE',
      });
      const catB = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Lazer',
        icon: 'TICKET',
        color: 'PURPLE',
      });

      const created = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Jantar',
              amountCents: 8000,
              type: 'EXPENSE',
              date: '2026-05-10',
              categoryId: catA.id,
            },
          },
        },
        user.token,
      );
      const txId = created.body.data!.createTransaction.id;

      const updated = await postGraphQL<{ updateTransaction: TransactionResponse }>(
        instance.app,
        {
          query: UPDATE_TRANSACTION_MUTATION,
          variables: {
            id: txId,
            input: {
              description: 'Cinema com amigos',
              amountCents: 12000,
              type: 'INCOME',
              date: '2026-08-20',
              categoryId: catB.id,
            },
          },
        },
        user.token,
      );

      expect(updated.body.errors).toBeUndefined();
      expect(updated.body.data?.updateTransaction).toMatchObject({
        id: txId,
        description: 'Cinema com amigos',
        amountCents: 12000,
        type: 'INCOME',
        date: '2026-08-20',
        category: {
          id: catB.id,
          title: 'Lazer',
          transactionCount: 1,
          balanceCents: 12000,
        },
      });
    });

    it('permite recategorizar transação sem categoria (após exclusão da categoria anterior)', async () => {
      const user = await registerUser(instance.app, {
        name: 'Bruno Reis',
        email: 'bruno@exemplo.com',
        password: 'Password123',
      });
      const oldCategory = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Temporária',
        icon: 'GIFT',
        color: 'PINK',
      });
      const newCategory = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Educação',
        icon: 'BOOK_OPEN',
        color: 'GREEN',
      });

      const created = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Livro técnico',
              amountCents: 9900,
              type: 'EXPENSE',
              date: '2026-09-01',
              categoryId: oldCategory.id,
            },
          },
        },
        user.token,
      );
      const txId = created.body.data!.createTransaction.id;

      await postGraphQL(
        instance.app,
        { query: DELETE_CATEGORY_MUTATION, variables: { id: oldCategory.id } },
        user.token,
      );

      const orphan = await testDb.prisma.transaction.findUnique({ where: { id: txId } });
      expect(orphan?.categoryId).toBeNull();

      const updated = await postGraphQL<{ updateTransaction: TransactionResponse }>(
        instance.app,
        {
          query: UPDATE_TRANSACTION_MUTATION,
          variables: {
            id: txId,
            input: {
              description: 'Livro técnico',
              amountCents: 9900,
              type: 'EXPENSE',
              date: '2026-09-01',
              categoryId: newCategory.id,
            },
          },
        },
        user.token,
      );

      expect(updated.body.errors).toBeUndefined();
      expect(updated.body.data?.updateTransaction.category).toMatchObject({
        id: newCategory.id,
        title: 'Educação',
        transactionCount: 1,
        balanceCents: -9900,
      });
    });

    it('impede acesso cruzado (B não edita transação de A nem aponta para categoria de A)', async () => {
      const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
      const userA = await registerUser(instance.app, {
        name: 'Alice',
        email: 'alice@exemplo.com',
        password: 'Password123',
      });
      const userB = await registerUser(instance.app, {
        name: 'Bob',
        email: 'bob@exemplo.com',
        password: 'Password123',
      });
      const catA = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Casa',
        icon: 'HOUSE',
        color: 'BLUE',
      });
      const catB = await createCategoryViaGraphQL(instance.app, userB.token, {
        title: 'Casa',
        icon: 'HOUSE',
        color: 'BLUE',
      });

      const txA = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Conta de luz',
              amountCents: 25000,
              type: 'EXPENSE',
              date: '2026-07-10',
              categoryId: catA.id,
            },
          },
        },
        userA.token,
      );
      const txB = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Internet',
              amountCents: 12000,
              type: 'EXPENSE',
              date: '2026-07-10',
              categoryId: catB.id,
            },
          },
        },
        userB.token,
      );

      const editOthersTx = await postGraphQL(
        instance.app,
        {
          query: UPDATE_TRANSACTION_MUTATION,
          variables: {
            id: txA.body.data!.createTransaction.id,
            input: {
              description: 'Alterado por B',
              amountCents: 100,
              type: 'EXPENSE',
              date: '2026-07-10',
              categoryId: catB.id,
            },
          },
        },
        userB.token,
      );
      expect(getSingleGraphQLError(editOthersTx.body).code).toBe(ERROR_CODES.NOT_FOUND);
      expect(getSingleGraphQLError(editOthersTx.body).message).toBe(NOT_FOUND_MESSAGE);

      const editWithOthersCat = await postGraphQL(
        instance.app,
        {
          query: UPDATE_TRANSACTION_MUTATION,
          variables: {
            id: txB.body.data!.createTransaction.id,
            input: {
              description: 'Internet',
              amountCents: 12000,
              type: 'EXPENSE',
              date: '2026-07-10',
              categoryId: catA.id,
            },
          },
        },
        userB.token,
      );
      expect(getSingleGraphQLError(editWithOthersCat.body).code).toBe(ERROR_CODES.NOT_FOUND);
      expect(getSingleGraphQLError(editWithOthersCat.body).message).toBe(NOT_FOUND_MESSAGE);
      expect(warnSpy).toHaveBeenCalledWith('access.not_found', { resource: 'transaction' });
      expect(warnSpy).toHaveBeenCalledWith('access.not_found', { resource: 'category' });

      const storedA = await testDb.prisma.transaction.findUnique({
        where: { id: txA.body.data!.createTransaction.id },
      });
      expect(storedA?.description).toBe('Conta de luz');
      expect(storedA?.amountCents).toBe(25000);
    });
  });

  describe('deleteTransaction', () => {
    it('exclui transação retornando true e atualiza estatísticas da categoria', async () => {
      const user = await registerUser(instance.app, {
        name: 'Fernanda Cruz',
        email: 'fernanda@exemplo.com',
        password: 'Password123',
      });
      const category = await createCategoryViaGraphQL(instance.app, user.token, {
        title: 'Academia',
        icon: 'DUMBBELL',
        color: 'GREEN',
      });

      const created = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Mensalidade',
              amountCents: 15000,
              type: 'EXPENSE',
              date: '2026-10-05',
              categoryId: category.id,
            },
          },
        },
        user.token,
      );
      const txId = created.body.data!.createTransaction.id;

      const deleted = await postGraphQL<{ deleteTransaction: boolean }>(
        instance.app,
        { query: DELETE_TRANSACTION_MUTATION, variables: { id: txId } },
        user.token,
      );

      expect(deleted.body.errors).toBeUndefined();
      expect(deleted.body.data?.deleteTransaction).toBe(true);

      const stored = await testDb.prisma.transaction.findUnique({ where: { id: txId } });
      expect(stored).toBeNull();

      const overview = await postGraphQL<{
        categories: {
          categories: Array<{ id: string; transactionCount: number; balanceCents: number }>;
          totalTransactions: number;
        };
      }>(instance.app, { query: CATEGORIES_OVERVIEW_QUERY }, user.token);
      expect(overview.body.data?.categories.totalTransactions).toBe(0);
      expect(overview.body.data?.categories.categories[0]).toMatchObject({
        id: category.id,
        transactionCount: 0,
        balanceCents: 0,
      });
    });

    it('impede exclusão de transação de outro usuário ou inexistente (NOT_FOUND)', async () => {
      const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
      const userA = await registerUser(instance.app, {
        name: 'Alice',
        email: 'alice-del@exemplo.com',
        password: 'Password123',
      });
      const userB = await registerUser(instance.app, {
        name: 'Bob',
        email: 'bob-del@exemplo.com',
        password: 'Password123',
      });
      const catA = await createCategoryViaGraphQL(instance.app, userA.token, {
        title: 'Pets',
        icon: 'PAW_PRINT',
        color: 'ORANGE',
      });

      const txA = await postGraphQL<{ createTransaction: TransactionResponse }>(
        instance.app,
        {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            input: {
              description: 'Ração',
              amountCents: 18000,
              type: 'EXPENSE',
              date: '2026-10-10',
              categoryId: catA.id,
            },
          },
        },
        userA.token,
      );
      const txId = txA.body.data!.createTransaction.id;

      const crossDelete = await postGraphQL(
        instance.app,
        { query: DELETE_TRANSACTION_MUTATION, variables: { id: txId } },
        userB.token,
      );
      expect(getSingleGraphQLError(crossDelete.body).code).toBe(ERROR_CODES.NOT_FOUND);
      expect(getSingleGraphQLError(crossDelete.body).message).toBe(NOT_FOUND_MESSAGE);

      const missingDelete = await postGraphQL(
        instance.app,
        { query: DELETE_TRANSACTION_MUTATION, variables: { id: 'tx-inexistente' } },
        userB.token,
      );
      expect(getSingleGraphQLError(missingDelete.body).code).toBe(ERROR_CODES.NOT_FOUND);
      expect(getSingleGraphQLError(missingDelete.body).message).toBe(NOT_FOUND_MESSAGE);
      expect(warnSpy).toHaveBeenCalledWith('access.not_found', { resource: 'transaction' });

      const stillExists = await testDb.prisma.transaction.findUnique({ where: { id: txId } });
      expect(stillExists).not.toBeNull();
    });
  });

  describe('autenticação e configuração do resolver', () => {
    it('retorna UNAUTHENTICATED sem sessão nas 3 mutations, inclusive com entrada inválida', async () => {
      vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      const createUnauth = await postGraphQL(instance.app, {
        query: CREATE_TRANSACTION_MUTATION,
        variables: {
          input: {
            description: '',
            amountCents: -10,
            type: 'EXPENSE',
            date: 'invalida',
            categoryId: '',
          },
        },
      });
      expect(getSingleGraphQLError(createUnauth.body).code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(getSingleGraphQLError(createUnauth.body).message).toBe(UNAUTHENTICATED_MESSAGE);

      const updateUnauth = await postGraphQL(instance.app, {
        query: UPDATE_TRANSACTION_MUTATION,
        variables: {
          id: 'tx-1',
          input: {
            description: '',
            amountCents: 0,
            type: 'EXPENSE',
            date: 'invalida',
            categoryId: '',
          },
        },
      });
      expect(getSingleGraphQLError(updateUnauth.body).code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(getSingleGraphQLError(updateUnauth.body).message).toBe(UNAUTHENTICATED_MESSAGE);

      const deleteUnauth = await postGraphQL(instance.app, {
        query: DELETE_TRANSACTION_MUTATION,
        variables: { id: 'tx-1' },
      });
      expect(getSingleGraphQLError(deleteUnauth.body).code).toBe(ERROR_CODES.UNAUTHENTICATED);
      expect(getSingleGraphQLError(deleteUnauth.body).message).toBe(UNAUTHENTICATED_MESSAGE);
    });

    it('lança erro explícito quando TransactionResolver é usado sem TransactionService', async () => {
      const container = buildResolverContainer({});
      const resolver = container.get(TransactionResolver) as TransactionResolver;

      await expect(resolver.deleteTransaction('tx-1', { userId: 'u1' })).rejects.toThrow(
        'TransactionService',
      );
    });
  });
});
