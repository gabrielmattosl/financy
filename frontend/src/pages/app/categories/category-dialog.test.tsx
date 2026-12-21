import { ApolloClient, ApolloLink, InMemoryCache, Observable } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Category } from '@/graphql/types';

import { Categories } from './categories';
import { CategoryDialog } from './category-dialog';

const MOCK_CATEGORY: Category = {
  id: 'cat-1',
  title: 'Alimentação',
  description: 'Supermercado e restaurantes',
  icon: 'UTENSILS',
  color: 'ORANGE',
  transactionCount: 2,
};

function createPendingLink(): ApolloLink {
  return new ApolloLink(() => new Observable(() => {}));
}

function createCategoriesPageLink(): ApolloLink {
  return new ApolloLink((operation) => {
    return new Observable((observer) => {
      if (operation.operationName === 'Categories') {
        observer.next({
          data: {
            categories: {
              categories: [MOCK_CATEGORY],
              totalCategories: 1,
              totalTransactions: 2,
              mostUsed: {
                id: MOCK_CATEGORY.id,
                title: MOCK_CATEGORY.title,
                icon: MOCK_CATEGORY.icon,
                color: MOCK_CATEGORY.color,
              },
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

function CategoryDialogHarness({
  category = null,
  onClose,
}: {
  category?: Category | null;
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
      <CategoryDialog open={open} category={category} onClose={handleClose} />
    </>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
});

describe('CategoryDialog', () => {
  it('não fecha com Esc nem com clique fora enquanto salva', async () => {
    const onClose = vi.fn();
    const client = new ApolloClient({
      link: createPendingLink(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <CategoryDialogHarness onClose={onClose} />
      </ApolloProvider>,
    );

    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Alimentação' } });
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
        <CategoryDialogHarness onClose={onClose} />
      </ApolloProvider>,
    );

    const titleInput = screen.getByLabelText('Título') as HTMLInputElement;
    const descriptionInput = screen.getByLabelText('Descrição') as HTMLInputElement;

    fireEvent.change(titleInput, { target: { value: 'Transporte' } });
    fireEvent.change(descriptionInput, { target: { value: 'Ônibus e metrô' } });

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Reabrir' }));

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeTruthy();
    });

    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Descrição') as HTMLInputElement).value).toBe('');
  });

  it('mantém título "Editar categoria" e campos preenchidos enquanto fecha', async () => {
    mockDialogExitAnimation();
    const client = new ApolloClient({
      link: ApolloLink.empty(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <CategoryDialogHarness category={MOCK_CATEGORY} onClose={vi.fn()} />
      </ApolloProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Editar categoria' })).toBeTruthy();
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('Alimentação');

    fireEvent.click(screen.getByRole('button', { name: 'Fechar modal' }));

    const dialog = screen.getByRole('dialog');
    await waitFor(() => {
      expect(dialog.getAttribute('data-state')).toBe('closed');
    });

    expect(screen.getByRole('heading', { name: 'Editar categoria' })).toBeTruthy();
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('Alimentação');
    expect((screen.getByLabelText('Descrição') as HTMLInputElement).value).toBe(
      'Supermercado e restaurantes',
    );

    dispatchDialogAnimationEnd(dialog);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('mantém título "Editar categoria" na página Categorias ao fechar e abre limpo ao criar', async () => {
    mockDialogExitAnimation();
    const client = new ApolloClient({
      link: createCategoriesPageLink(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <Categories />
      </ApolloProvider>,
    );

    const editButton = await screen.findByRole('button', { name: 'Editar categoria Alimentação' });
    fireEvent.click(editButton);

    expect(screen.getByRole('heading', { name: 'Editar categoria' })).toBeTruthy();
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('Alimentação');

    fireEvent.click(screen.getByRole('button', { name: 'Fechar modal' }));

    const dialog = screen.getByRole('dialog');
    await waitFor(() => {
      expect(dialog.getAttribute('data-state')).toBe('closed');
    });

    expect(screen.getByRole('heading', { name: 'Editar categoria' })).toBeTruthy();
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('Alimentação');

    dispatchDialogAnimationEnd(dialog);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Nova categoria' }));

    expect(screen.getByRole('heading', { name: 'Nova categoria' })).toBeTruthy();
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('');
  });
});
