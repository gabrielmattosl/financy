import { afterEach, describe, expect, it } from 'vitest';
import { createTestDatabase, type TestDatabase } from '../helpers/test-db';

describe('prisma schema e migração inicial', () => {
  let testDb: TestDatabase | undefined;

  afterEach(async () => {
    if (!testDb) return;
    await testDb.cleanup();
    testDb = undefined;
  });

  it('cria e lê um usuário em um banco SQLite temporário isolado', async () => {
    testDb = createTestDatabase();

    const created = await testDb.prisma.user.create({
      data: {
        name: 'Maria Silva',
        email: 'maria@exemplo.com',
        passwordHash: 'hash-de-teste-nao-real',
      },
    });

    const found = await testDb.prisma.user.findUnique({
      where: { id: created.id },
    });

    expect(found).not.toBeNull();
    expect(found?.name).toBe('Maria Silva');
    expect(found?.email).toBe('maria@exemplo.com');
    expect(found?.passwordHash).toBe('hash-de-teste-nao-real');
    expect(found?.createdAt).toBeInstanceOf(Date);
    expect(found?.updatedAt).toBeInstanceOf(Date);
  });

  it('garante unicidade de categoria por usuário e define categoryId como nulo ao excluir categoria', async () => {
    testDb = createTestDatabase();

    const user = await testDb.prisma.user.create({
      data: {
        name: 'João Souza',
        email: 'joao@exemplo.com',
        passwordHash: 'hash-de-teste-nao-real',
      },
    });

    const category = await testDb.prisma.category.create({
      data: {
        title: 'Alimentação',
        titleKey: 'alimentação',
        description: 'Refeições e mercado',
        icon: 'utensils',
        color: 'ORANGE',
        userId: user.id,
      },
    });

    await expect(
      testDb.prisma.category.create({
        data: {
          title: 'ALIMENTAÇÃO',
          titleKey: 'alimentação',
          icon: 'utensils',
          color: 'ORANGE',
          userId: user.id,
        },
      }),
    ).rejects.toThrow();

    const transaction = await testDb.prisma.transaction.create({
      data: {
        description: 'Almoço',
        amountCents: 3500,
        type: 'EXPENSE',
        date: new Date('2026-12-09T12:00:00Z'),
        userId: user.id,
        categoryId: category.id,
      },
    });

    await testDb.prisma.category.delete({
      where: { id: category.id },
    });

    const orphanTransaction = await testDb.prisma.transaction.findUnique({
      where: { id: transaction.id },
    });

    expect(orphanTransaction).not.toBeNull();
    expect(orphanTransaction?.categoryId).toBeNull();
  });
});
