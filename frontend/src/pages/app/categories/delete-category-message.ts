export function formatDeleteCategoryMessage(title: string, transactionCount: number): string {
  if (transactionCount <= 0) {
    return `A categoria "${title}" será removida.`;
  }

  if (transactionCount === 1) {
    return `A categoria "${title}" será removida. A 1 transação dela ficará sem categoria e não será apagada, então o saldo não muda. Para recategorizá-la, edite-a.`;
  }

  return `A categoria "${title}" será removida. As ${transactionCount} transações dela ficarão sem categoria e não serão apagadas, então o saldo não muda. Para recategorizá-las, edite uma a uma.`;
}
