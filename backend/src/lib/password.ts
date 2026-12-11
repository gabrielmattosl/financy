import bcrypt from 'bcryptjs';

export const BCRYPT_COST = 10;

// Hash bcrypt custo 10 pré-calculado para equiparar o tempo de resposta quando o e-mail não existe.
export const DUMMY_PASSWORD_HASH = '$2b$10$SOG1ObfBmJNURguLuLISjOJpFhCAyKVygXkrjknGqOQzTyo/hk7.i';

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, BCRYPT_COST);
}

export async function verifyPassword(plainPassword: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, hash);
}

export async function verifyAgainstDummyHash(plainPassword: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, DUMMY_PASSWORD_HASH);
}
