import { ApolloClient, ApolloLink, InMemoryCache, Observable } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Category } from '@/graphql/types';

import { DeleteCategoryDialog } from './delete-category-dialog';

const MOCK_CATEGORY: Category = {
  id: 'cat-1',
  title: 'Alimentação',
  description: 'Restaurantes e mercado',
  icon: 'UTENSILS',
  color: 'ORANGE',
  transactionCount: 2,
};

function createPendingLink(): ApolloLink {
  return new ApolloLink(() => new Observable(() => {}));
}

function DeleteCategoryDialogHarness({ onClose }: { onClose: () => void }) {
  const [category, setCategory] = useState<Category | null>(MOCK_CATEGORY);

  function handleClose() {
    onClose();
    setCategory(null);
  }

  return <DeleteCategoryDialog category={category} onClose={handleClose} />;
}

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
});

describe('DeleteCategoryDialog', () => {
  it('não fecha com Esc nem com clique fora enquanto exclui', async () => {
    const onClose = vi.fn();
    const client = new ApolloClient({
      link: createPendingLink(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <DeleteCategoryDialogHarness onClose={onClose} />
      </ApolloProvider>,
    );

    const confirmButton = screen.getByRole('button', {
      name: 'Excluir categoria',
    }) as HTMLButtonElement;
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
    expect(screen.getByRole('alertdialog')).toBeTruthy();
  });

  it('fecha com Esc sem excluir', async () => {
    const onClose = vi.fn();
    const client = new ApolloClient({
      link: ApolloLink.empty(),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <DeleteCategoryDialogHarness onClose={onClose} />
      </ApolloProvider>,
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).toBeNull();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
