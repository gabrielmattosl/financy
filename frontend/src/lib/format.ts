import type { TransactionType } from '@/graphql/types';

export type TransactionFormatType = TransactionType;

const LOCALE_PT_BR = 'pt-BR';
const CENTS_PER_UNIT = 100;
const MINUS_SIGN = '-';
const PLUS_SIGN = '+';
const SIGN_SEPARATOR = ' ';
const SHORT_YEAR_LENGTH = 2;
const SINGLE_WORD_INITIALS_LENGTH = 2;

const BRL_FORMATTER = new Intl.NumberFormat(LOCALE_PT_BR, {
  style: 'currency',
  currency: 'BRL',
});

const TRANSACTION_SIGN_BY_TYPE: Record<TransactionFormatType, string> = {
  INCOME: PLUS_SIGN,
  EXPENSE: MINUS_SIGN,
};

function formatAbsoluteCurrency(cents: number): string {
  return BRL_FORMATTER.format(Math.abs(cents) / CENTS_PER_UNIT);
}

function prefixCurrencySign(sign: string, formatted: string): string {
  return `${sign}${SIGN_SEPARATOR}${formatted}`;
}

export function formatCurrency(cents: number): string {
  const formatted = formatAbsoluteCurrency(cents);

  if (cents < 0) {
    return prefixCurrencySign(MINUS_SIGN, formatted);
  }

  return formatted;
}

export function formatSignedCurrency(cents: number): string {
  const formatted = formatAbsoluteCurrency(cents);

  if (cents > 0) {
    return prefixCurrencySign(PLUS_SIGN, formatted);
  }

  if (cents < 0) {
    return prefixCurrencySign(MINUS_SIGN, formatted);
  }

  return formatted;
}

export function formatTransactionAmount(cents: number, type: TransactionFormatType): string {
  return prefixCurrencySign(TRANSACTION_SIGN_BY_TYPE[type], formatAbsoluteCurrency(cents));
}

export function formatCivilDate(date: string): string {
  const [year = '', month = '', day = ''] = date.split('-');
  return `${day}/${month}/${year.slice(-SHORT_YEAR_LENGTH)}`;
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return '';
  }

  const first = words[0] ?? '';

  if (words.length === 1) {
    return first.slice(0, SINGLE_WORD_INITIALS_LENGTH).toLocaleUpperCase(LOCALE_PT_BR);
  }

  const last = words[words.length - 1] ?? '';
  return `${first.charAt(0)}${last.charAt(0)}`.toLocaleUpperCase(LOCALE_PT_BR);
}

export function formatItemCount(count: number): string {
  if (count === 1) {
    return '1 item';
  }

  return `${count} itens`;
}

export function formatResultsRange(page: number, pageSize: number, total: number): string {
  if (total <= 0 || page < 1 || pageSize < 1) {
    return '';
  }

  const start = (page - 1) * pageSize + 1;
  if (start > total) {
    return '';
  }

  const end = Math.min(page * pageSize, total);
  const label = total === 1 ? 'resultado' : 'resultados';

  return `${start} a ${end} | ${total} ${label}`;
}
