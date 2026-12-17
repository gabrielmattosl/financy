const LOCALE_PT_BR = 'pt-BR';
const CENTS_PER_UNIT = 100;
const DECIMAL_BASE = 10;
const NON_DIGIT_REGEX = /\D/g;

export const MIN_AMOUNT_CENTS = 1;
export const MAX_AMOUNT_CENTS = 2_000_000_000;

const AMOUNT_INPUT_FORMATTER = new Intl.NumberFormat(LOCALE_PT_BR, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function parseAmountInput(text: string): number {
  const digits = text.replace(NON_DIGIT_REGEX, '');
  if (digits.length === 0) {
    return 0;
  }

  let cents = 0;
  for (const char of digits) {
    const next = cents * DECIMAL_BASE + Number(char);
    if (next > MAX_AMOUNT_CENTS) {
      break;
    }
    cents = next;
  }

  return cents;
}

export function formatAmountInput(cents: number): string {
  const safeCents = Number.isFinite(cents) && cents > 0 ? Math.trunc(cents) : 0;
  return AMOUNT_INPUT_FORMATTER.format(safeCents / CENTS_PER_UNIT);
}
