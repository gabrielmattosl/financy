import { Prisma, type PrismaClient } from '@prisma/client';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

const TEST_PASSWORD_HASH = 'hash-de-teste-nao-real';

interface UserOverrides {
  name?: string;
  email?: string;
  passwordHash?: string;
}

interface CategoryOverrides {
  title?: string;
  titleKey?: string;
  description?: string | null;
  icon?: string;
  color?: string;
}

function createUser(prisma: PrismaClient, overrides: UserOverrides = {}) {
  return prisma.user.create({
    data: {
      name: overrides.name ?? 'Maria Silva',
      email: overrides.email ?? 'maria@exemplo.com',
      passwordHash: overrides.passwordHash ?? TEST_PASSWORD_HASH,
    },
  });
}

function createCategory(prisma: PrismaClient, userId: string, overrides: CategoryOverrides = {}) {
  return prisma.category.create({
    data: {
      title: overrides.title ?? 'Alimentação',
      titleKey: overrides.titleKey ?? 'alimentação',
      description: overrides.description ?? 'Refeições e mercado',
      icon: overrides.icon ?? 'utensils',
      color: overrides.color ?? 'ORANGE',
      userId,
    },
  });
}

async function captureRejectedError(action: () => Promise<unknown>): Promise<unknown> {
  try {
    await action();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe('prisma schema e migração inicial', () => {
  let testDb: TestDatabase | undefined;

  afterEach(async () => {
    if (!testDb) return;
    await testDb.cleanup();
    testDb = undefined;
  });

  it('cria e lê um usuário em um banco SQLite temporário isolado', async () => {
    testDb = createTestDatabase();

    const created = await createUser(testDb.prisma);

    const found = await testDb.prisma.user.findUnique({
      where: { id: created.id },
    });

    expect(found).not.toBeNull();
    expect(found?.name).toBe('Maria Silva');
    expect(found?.email).toBe('maria@exemplo.com');
    expect(found?.passwordHash).toBe(TEST_PASSWORD_HASH);
    expect(found?.createdAt).toBeInstanceOf(Date);
    expect(found?.updatedAt).toBeInstanceOf(Date);
  });

  it('recusa categoria com o mesmo titleKey para o mesmo usuário', async () => {
    testDb = createTestDatabase();
    const { prisma } = testDb;

    const user = await createUser(prisma, {
      name: 'João Souza',
      email: 'joao@exemplo.com',
    });
    await createCategory(prisma, user.id);

    const error = await captureRejectedError(() =>
      createCategory(prisma, user.id, {
        title: 'ALIMENTAÇÃO',
        titleKey: 'alimentação',
        description: null,
      }),
    );

    expect(error).toBeInstanceOf(Prisma.PrismaClientKnownRequestError);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      expect(error.code).toBe('P2002');
      expect(error.meta?.target).toEqual(['userId', 'titleKey']);
    }
  });

  it('deixa categoryId nulo na transação ao excluir a categoria', async () => {
    testDb = createTestDatabase();
    const { prisma } = testDb;

    const user = await createUser(prisma, {
      name: 'João Souza',
      email: 'joao@exemplo.com',
    });
    const category = await createCategory(prisma, user.id);

    const transaction = await prisma.transaction.create({
      data: {
        description: 'Almoço',
        amountCents: 3500,
        type: 'EXPENSE',
        date: new Date('2026-12-09T12:00:00Z'),
        userId: user.id,
        categoryId: category.id,
      },
    });

    await prisma.category.delete({
      where: { id: category.id },
    });

    const orphanTransaction = await prisma.transaction.findUnique({
      where: { id: transaction.id },
    });

    expect(orphanTransaction).not.toBeNull();
    expect(orphanTransaction?.categoryId).toBeNull();
  });

  it('permite o mesmo titleKey para usuários diferentes', async () => {
    testDb = createTestDatabase();
    const { prisma } = testDb;

    const firstUser = await createUser(prisma, {
      name: 'Ana Lima',
      email: 'ana@exemplo.com',
    });
    const secondUser = await createUser(prisma, {
      name: 'Bruno Reis',
      email: 'bruno@exemplo.com',
    });

    const firstCategory = await createCategory(prisma, firstUser.id);
    const secondCategory = await createCategory(prisma, secondUser.id);

    expect(firstCategory.titleKey).toBe('alimentação');
    expect(secondCategory.titleKey).toBe('alimentação');
    expect(firstCategory.id).not.toBe(secondCategory.id);
  });

  it('recusa categoria de usuário inexistente com P2003', async () => {
    testDb = createTestDatabase();
    const { prisma } = testDb;

    const error = await captureRejectedError(() => createCategory(prisma, 'usuario-inexistente'));

    expect(error).toBeInstanceOf(Prisma.PrismaClientKnownRequestError);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      expect(error.code).toBe('P2003');
    }
  });
});
