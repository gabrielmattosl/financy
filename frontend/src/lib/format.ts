export type TransactionFormatType = 'INCOME' | 'EXPENSE';

export function formatCurrency(cents: number): string {
  const formatted = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Math.abs(cents) / 100);

  if (cents < 0) {
    return `\u2212${formatted}`;
  }

  return formatted;
}

export function formatSignedCurrency(cents: number): string {
  const formatted = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Math.abs(cents) / 100);

  if (cents > 0) {
    return `+${formatted}`;
  }

  if (cents < 0) {
    return `\u2212${formatted}`;
  }

  return formatted;
}

export function formatTransactionAmount(cents: number, type: TransactionFormatType): string {
  const formatted = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Math.abs(cents) / 100);

  if (type === 'INCOME') {
    return `+${formatted}`;
  }

  return `\u2212${formatted}`;
}

export function formatCivilDate(date: string): string {
  const [year = '', month = '', day = ''] = date.split('-');
  return `${day}/${month}/${year.slice(-2)}`;
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return '';
  }

  const first = words[0] ?? '';

  if (words.length === 1) {
    return first.slice(0, 2).toLocaleUpperCase('pt-BR');
  }

  const last = words[words.length - 1] ?? '';
  return `${first.charAt(0)}${last.charAt(0)}`.toLocaleUpperCase('pt-BR');
}
