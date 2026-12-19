import { ApolloClient, ApolloLink, InMemoryCache, Observable } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CategoryDialog } from './category-dialog';

function createPendingLink(): ApolloLink {
  return new ApolloLink(() => new Observable(() => {}));
}

function CategoryDialogHarness({ onClose }: { onClose: () => void }) {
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
      <CategoryDialog open={open} category={null} onClose={handleClose} />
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
});
