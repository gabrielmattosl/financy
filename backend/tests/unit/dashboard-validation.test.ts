import { describe, expect, it } from 'vitest';
import { dashboardArgsSchema } from '../../src/modules/dashboard/dashboard.schemas';

describe('Validação de argumentos do dashboard (dashboardArgsSchema)', () => {
  it.each([
    { month: 1, year: 2000 },
    { month: 6, year: 2026 },
    { month: 12, year: 2100 },
  ])('aceita mês $month e ano $year dentro da faixa permitida', ({ month, year }) => {
    const result = dashboardArgsSchema.safeParse({ month, year });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ month, year });
    }
  });

  it.each([0, -1, 13, 1.5])(
    'recusa month inválido (%s) com a mensagem do FSD 6.2 (com caso de controle válido)',
    (invalidMonth) => {
      const control = dashboardArgsSchema.safeParse({ month: 12, year: 2026 });
      expect(control.success).toBe(true);

      const result = dashboardArgsSchema.safeParse({ month: invalidMonth, year: 2026 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: ['month'],
              message: 'Informe um mês válido.',
            }),
          ]),
        );
      }
    },
  );

  it.each([1999, 2101, 0, 2026.5])(
    'recusa year inválido (%s) com a mensagem do FSD 6.2 (com caso de controle válido)',
    (invalidYear) => {
      const control = dashboardArgsSchema.safeParse({ month: 12, year: 2026 });
      expect(control.success).toBe(true);

      const result = dashboardArgsSchema.safeParse({ month: 12, year: invalidYear });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: ['year'],
              message: 'Informe um ano válido.',
            }),
          ]),
        );
      }
    },
  );

  it('reporta ambos os erros quando month e year são inválidos (com caso de controle válido)', () => {
    const control = dashboardArgsSchema.safeParse({ month: 12, year: 2026 });
    expect(control.success).toBe(true);

    const result = dashboardArgsSchema.safeParse({ month: 13, year: 1999 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ path: ['month'], message: 'Informe um mês válido.' }),
          expect.objectContaining({ path: ['year'], message: 'Informe um ano válido.' }),
        ]),
      );
    }
  });
});
