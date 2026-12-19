import { ApolloClient, ApolloLink, InMemoryCache, Observable } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Transaction } from '@/graphql/types';

import { DeleteTransactionDialog } from './delete-transaction-dialog';

const MOCK_TRANSACTION: Transaction = {
  id: 'tx-1',
  type: 'EXPENSE',
  description: 'Almoço',
  date: '2026-12-19',
  amountCents: 4500,
  category: {
    id: 'cat-1',
    title: 'Alimentação',
    icon: 'UTENSILS',
    color: 'ORANGE',
  },
};

function createPendingLink(): ApolloLink {
  return new ApolloLink(() => new Observable(() => {}));
}

function DeleteTransactionDialogHarness({
  onClose,
  onDeleted,
}: {
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [transaction, setTransaction] = useState<Transaction | null>(MOCK_TRANSACTION);

  function handleClose() {
    onClose();
    setTransaction(null);
  }

  return (
    <DeleteTransactionDialog
      transaction={transaction}
      onClose={handleClose}
      onDeleted={onDeleted}
    />
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
});

describe('DeleteTransactionDialog', () => {
  it('não fecha com Esc nem com clique fora enquanto exclui', async () => {
    const onClose = vi.fn();
    const onDeleted = vi.fn();
    const client = new ApolloClient({
      link: createPendingLink(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <DeleteTransactionDialogHarness onClose={onClose} onDeleted={onDeleted} />
      </ApolloProvider>,
    );

    const confirmButton = screen.getByRole('button', { name: 'Excluir' }) as HTMLButtonElement;
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(confirmButton.disabled).toBe(true);
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    fireEvent.keyDown(document, { key: 'Escape' });

    const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]') ?? document.body;
    fireEvent.pointerDown(overlay);
    fireEvent.click(overlay);

    expect(onClose).not.toHaveBeenCalled();
    expect(onDeleted).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog')).toBeTruthy();
  });

  it('fecha com Esc sem excluir', async () => {
    const onClose = vi.fn();
    const onDeleted = vi.fn();
    const client = new ApolloClient({
      link: ApolloLink.empty(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <DeleteTransactionDialogHarness onClose={onClose} onDeleted={onDeleted} />
      </ApolloProvider>,
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).toBeNull();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDeleted).not.toHaveBeenCalled();
  });
});
