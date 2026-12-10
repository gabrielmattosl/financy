import { describe, expect, it } from 'vitest';
import {
  BCRYPT_COST,
  DUMMY_PASSWORD_HASH,
  hashPassword,
  verifyAgainstDummyHash,
  verifyPassword,
} from '../../src/lib/password';

describe('password (bcryptjs custo 10)', () => {
  it('gera hash bcrypt com custo 10 diferente da senha em texto puro', async () => {
    const plain = 'MinhaSenhaSegura123';
    const hash = await hashPassword(plain);

    expect(hash).not.toBe(plain);
    expect(hash).not.toContain(plain);
    expect(hash.startsWith(`$2b$${BCRYPT_COST}$`) || hash.startsWith(`$2a$${BCRYPT_COST}$`)).toBe(
      true,
    );
  });

  it('gera hashes diferentes para a mesma senha por causa do salt', async () => {
    const plain = 'MesmaSenha123';
    const firstHash = await hashPassword(plain);
    const secondHash = await hashPassword(plain);

    expect(firstHash).not.toBe(secondHash);
  });

  it('valida senha correta e recusa senha incorreta', async () => {
    const hash = await hashPassword('SenhaCorreta99');

    await expect(verifyPassword('SenhaCorreta99', hash)).resolves.toBe(true);
    await expect(verifyPassword('SenhaErrada99', hash)).resolves.toBe(false);
  });

  it('mantém um hash falso fixo com custo 10 e compara sem lançar erro', async () => {
    expect(
      DUMMY_PASSWORD_HASH.startsWith(`$2b$${BCRYPT_COST}$`) ||
        DUMMY_PASSWORD_HASH.startsWith(`$2a$${BCRYPT_COST}$`),
    ).toBe(true);

    await expect(verifyAgainstDummyHash('qualquer-senha')).resolves.toBe(false);
  });
});
