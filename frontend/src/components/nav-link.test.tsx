import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { NavLink } from '@/components/nav-link';

afterEach(() => {
  cleanup();
});

function renderNavLink(initialPath: string) {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <nav>
            <NavLink to="/">Dashboard</NavLink>
            <NavLink to="/transacoes">Transações</NavLink>
            <NavLink to="/categorias">Categorias</NavLink>
          </nav>
        ),
      },
    ],
    { initialEntries: [initialPath] },
  );

  return render(<RouterProvider router={router} />);
}

describe('NavLink', () => {
  it('marca o link como ativo na rota atual e os demais como inativos', () => {
    renderNavLink('/transacoes');

    const dashboardLink = screen.getByRole('link', { name: 'Dashboard' });
    const transactionsLink = screen.getByRole('link', { name: 'Transações' });
    const categoriesLink = screen.getByRole('link', { name: 'Categorias' });

    expect(transactionsLink.getAttribute('data-current')).toBe('true');
    expect(transactionsLink.getAttribute('aria-current')).toBe('page');
    expect(dashboardLink.getAttribute('data-current')).toBe('false');
    expect(dashboardLink.getAttribute('aria-current')).toBeNull();
    expect(categoriesLink.getAttribute('data-current')).toBe('false');
    expect(categoriesLink.getAttribute('aria-current')).toBeNull();
  });

  it('marca o link raiz como ativo apenas quando a rota atual é "/"', () => {
    renderNavLink('/');

    const dashboardLink = screen.getByRole('link', { name: 'Dashboard' });
    const transactionsLink = screen.getByRole('link', { name: 'Transações' });

    expect(dashboardLink.getAttribute('data-current')).toBe('true');
    expect(dashboardLink.getAttribute('aria-current')).toBe('page');
    expect(transactionsLink.getAttribute('data-current')).toBe('false');
    expect(transactionsLink.getAttribute('aria-current')).toBeNull();
  });
});
