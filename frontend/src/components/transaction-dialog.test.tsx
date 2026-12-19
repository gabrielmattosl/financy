import { ApolloClient, ApolloLink, InMemoryCache, Observable } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Category, Transaction } from '@/graphql/types';
import { Transactions } from '@/pages/app/transactions/transactions';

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

function createTransactionsPageLink(): ApolloLink {
  return new ApolloLink((operation) => {
    return new Observable((observer) => {
      if (operation.operationName === 'Categories') {
        observer.next({
          data: {
            categories: {
              categories: [
                {
                  id: 'cat-1',
                  title: 'Alimentação',
                  description: null,
                  icon: 'UTENSILS',
                  color: 'ORANGE',
                  transactionCount: 1,
                },
              ],
              totalCategories: 1,
              totalTransactions: 1,
              mostUsed: {
                id: 'cat-1',
                title: 'Alimentação',
                icon: 'UTENSILS',
                color: 'ORANGE',
              },
            },
          },
        });
        observer.complete();
        return;
      }

      if (operation.operationName === 'Transactions') {
        observer.next({
          data: {
            transactions: {
              items: [MOCK_TRANSACTION],
              total: 1,
              page: 1,
              pageSize: 10,
              totalPages: 1,
            },
          },
        });
        observer.complete();
        return;
      }

      observer.complete();
    });
  });
}

function mockDialogExitAnimation() {
  const originalGetComputedStyle = window.getComputedStyle.bind(window);
  return vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudoElt) => {
    const computed = originalGetComputedStyle(element, pseudoElt);
    if (element instanceof HTMLElement && element.getAttribute('data-slot') === 'dialog-content') {
      return new Proxy(computed, {
        get(target, prop) {
          if (prop === 'animationName') {
            return element.getAttribute('data-state') === 'closed' ? 'fadeOut' : 'none';
          }
          const value = Reflect.get(target, prop, target);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      });
    }
    return computed;
  });
}

function dispatchDialogAnimationEnd(dialog: Element) {
  const event = new Event('animationend', { bubbles: true });
  Object.defineProperty(event, 'animationName', { value: 'fadeOut' });
  fireEvent(dialog, event);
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

  it('mantém título "Editar transação" e campos preenchidos enquanto fecha', async () => {
    mockDialogExitAnimation();
    const client = new ApolloClient({
      link: ApolloLink.empty(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <MemoryRouter>
          <TransactionDialogHarness transaction={MOCK_TRANSACTION} onClose={vi.fn()} />
        </MemoryRouter>
      </ApolloProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Editar transação' })).toBeTruthy();
    expect((screen.getByLabelText('Descrição') as HTMLInputElement).value).toBe('Almoço');

    fireEvent.click(screen.getByRole('button', { name: 'Fechar modal' }));

    const dialog = screen.getByRole('dialog');
    await waitFor(() => {
      expect(dialog.getAttribute('data-state')).toBe('closed');
    });

    expect(screen.getByRole('heading', { name: 'Editar transação' })).toBeTruthy();
    expect((screen.getByLabelText('Descrição') as HTMLInputElement).value).toBe('Almoço');
    expect((screen.getByLabelText('Valor') as HTMLInputElement).value).toBe('45,00');

    dispatchDialogAnimationEnd(dialog);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('mantém título "Editar transação" na página Transações ao fechar e abre limpo ao criar', async () => {
    mockDialogExitAnimation();
    const client = new ApolloClient({
      link: createTransactionsPageLink(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <MemoryRouter>
          <Transactions />
        </MemoryRouter>
      </ApolloProvider>,
    );

    const editButton = await screen.findByRole('button', { name: 'Editar transação Almoço' });
    fireEvent.click(editButton);

    expect(screen.getByRole('heading', { name: 'Editar transação' })).toBeTruthy();
    expect((screen.getByLabelText('Descrição') as HTMLInputElement).value).toBe('Almoço');

    fireEvent.click(screen.getByRole('button', { name: 'Fechar modal' }));

    const dialog = screen.getByRole('dialog');
    await waitFor(() => {
      expect(dialog.getAttribute('data-state')).toBe('closed');
    });

    expect(screen.getByRole('heading', { name: 'Editar transação' })).toBeTruthy();
    expect((screen.getByLabelText('Descrição') as HTMLInputElement).value).toBe('Almoço');

    dispatchDialogAnimationEnd(dialog);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Nova transação' }));

    expect(screen.getByRole('heading', { name: 'Nova transação' })).toBeTruthy();
    expect((screen.getByLabelText('Descrição') as HTMLInputElement).value).toBe('');
  });
});
