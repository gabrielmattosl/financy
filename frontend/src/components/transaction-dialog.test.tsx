import { ApolloClient, ApolloLink, InMemoryCache, Observable } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Category, Transaction } from '@/graphql/types';

import { TransactionDialog } from './transaction-dialog';

const MOCK_CATEGORIES: Pick<Category, 'id' | 'title'>[] = [{ id: 'cat-1', title: 'Alimentação' }];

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

function TransactionDialogHarness({
  transaction,
  onClose,
}: {
  transaction: Transaction | null;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(true);

  function handleClose() {
    onClose();
    setOpen(false);
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Reabrir
      </button>
      <TransactionDialog
        open={open}
        transaction={transaction}
        categories={MOCK_CATEGORIES}
        onClose={handleClose}
      />
    </>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
});

describe('TransactionDialog', () => {
  it('não fecha com Esc nem com clique fora enquanto salva', async () => {
    const onClose = vi.fn();
    const client = new ApolloClient({
      link: createPendingLink(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <MemoryRouter>
          <TransactionDialogHarness transaction={MOCK_TRANSACTION} onClose={onClose} />
        </MemoryRouter>
      </ApolloProvider>,
    );

    const saveButton = screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement;
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(saveButton.disabled).toBe(true);
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    fireEvent.keyDown(document, { key: 'Escape' });

    const overlay = document.querySelector('[data-slot="dialog-overlay"]') ?? document.body;
    fireEvent.pointerDown(overlay);
    fireEvent.click(overlay);

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('fecha com Esc sem salvar e reabre com os campos limpos', async () => {
    const onClose = vi.fn();
    const client = new ApolloClient({
      link: ApolloLink.empty(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <MemoryRouter>
          <TransactionDialogHarness transaction={null} onClose={onClose} />
        </MemoryRouter>
      </ApolloProvider>,
    );

    fireEvent.change(screen.getByLabelText('Descrição'), { target: { value: 'Jantar' } });
    fireEvent.change(screen.getByLabelText('Valor'), { target: { value: '1250' } });

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Reabrir' }));

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeTruthy();
    });

    expect((screen.getByLabelText('Descrição') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Valor') as HTMLInputElement).value).toBe('0,00');
  });
});
