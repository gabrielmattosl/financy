export type TransactionFormatType = 'INCOME' | 'EXPENSE';

export function formatCurrency(_cents: number): string {
  throw new Error('Não implementado');
}

export function formatSignedCurrency(_cents: number): string {
  throw new Error('Não implementado');
}

export function formatTransactionAmount(_cents: number, _type: TransactionFormatType): string {
  throw new Error('Não implementado');
}

export function formatCivilDate(_date: string): string {
  throw new Error('Não implementado');
}

export function getInitials(_name: string): string {
  throw new Error('Não implementado');
}
