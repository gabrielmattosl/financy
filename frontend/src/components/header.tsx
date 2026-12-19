// Figma: Header (Dashboard, Transações, Categorias e Perfil)
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router';

import logo from '@/assets/Logo.svg';
import { AccountMenu } from '@/components/account-menu';
import { NavLink } from '@/components/nav-link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ROUTES } from '@/lib/constants';

const NAV_ITEMS = [
  { to: ROUTES.home, label: 'Dashboard' },
  { to: ROUTES.transactions, label: 'Transações' },
  { to: ROUTES.categories, label: 'Categorias' },
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="max-w-content mx-auto grid h-16 grid-cols-[1fr_auto_1fr] items-center px-6 lg:px-12">
        <Link
          to={ROUTES.home}
          aria-label="Financy"
          className="focus-visible:ring-brand-base justify-self-start rounded-md focus-visible:ring-2 focus-visible:outline-none"
        >
          <img src={logo} alt="Financy" className="h-8 w-auto" />
        </Link>

        <nav
          aria-label="Principal"
          className="hidden items-center gap-4 justify-self-center md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="col-start-3 flex items-center gap-3 justify-self-end">
          <div className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" aria-label="Menu de navegação">
                  Menu
                  <ChevronDown className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {NAV_ITEMS.map((item) => (
                  <DropdownMenuItem key={item.to} asChild>
                    <NavLink to={item.to} className="w-full">
                      {item.label}
                    </NavLink>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
