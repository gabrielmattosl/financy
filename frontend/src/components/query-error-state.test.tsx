import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { QueryErrorState } from '@/components/query-error-state';

afterEach(() => {
  cleanup();
});

describe('QueryErrorState', () => {
  it('renderiza a mensagem padrão e o botão Tentar novamente', () => {
    const refetch = vi.fn();

    render(<QueryErrorState refetch={refetch} />);

    expect(screen.getByText('Não foi possível carregar os dados.')).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Tentar novamente' }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
  });

  it('chama refetch uma vez ao clicar em Tentar novamente e desativa o botão com spinner enquanto refaz', async () => {
    const resolvers: Array<() => void> = [];
    const refetch = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolvers.push(resolve);
        }),
    );

    render(<QueryErrorState refetch={refetch} />);

    const button = screen.getByRole('button', { name: 'Tentar novamente' }) as HTMLButtonElement;
    fireEvent.click(button);
    fireEvent.click(button);

    expect(refetch).toHaveBeenCalledTimes(1);
    expect(button.disabled).toBe(true);
    expect(button.querySelector('[data-slot="spinner"]')).toBeTruthy();

    resolvers[0]?.();

    await waitFor(() => {
      expect(button.disabled).toBe(false);
    });
    expect(button.querySelector('[data-slot="spinner"]')).toBeNull();
  });

  it('reativa o botão se refetch falhar', async () => {
    const rejectors: Array<(reason?: unknown) => void> = [];
    const refetch = vi.fn(
      () =>
        new Promise<void>((_, reject) => {
          rejectors.push(reject);
        }),
    );

    render(<QueryErrorState refetch={refetch} />);

    const button = screen.getByRole('button', { name: 'Tentar novamente' }) as HTMLButtonElement;
    fireEvent.click(button);

    expect(refetch).toHaveBeenCalledTimes(1);
    expect(button.disabled).toBe(true);

    rejectors[0]?.(new Error('Falha de rede'));

    await waitFor(() => {
      expect(button.disabled).toBe(false);
    });
  });
});
