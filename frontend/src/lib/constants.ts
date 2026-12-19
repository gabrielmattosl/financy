import {
  BaggageClaim,
  BookOpen,
  BriefcaseBusiness,
  CarFront,
  Dumbbell,
  Gift,
  HeartPulse,
  House,
  type LucideIcon,
  Mailbox,
  PawPrint,
  PiggyBank,
  ReceiptText,
  ShoppingCart,
  Ticket,
  ToolCase,
  Utensils,
} from 'lucide-react';

import type { CategoryColor, CategoryIcon } from '@/graphql/types';

export const ROUTES = {
  home: '/',
  signUp: '/cadastro',
  transactions: '/transacoes',
  categories: '/categorias',
  profile: '/perfil',
} as const;

export const MESSAGES = {
  unauthenticated: 'Sua sessão expirou. Entre novamente.',
  internal: 'Não foi possível completar a ação. Tente novamente.',
  loadDataError: 'Não foi possível carregar os dados.',
  invalidCredentials: 'E-mail ou senha inválidos.',
  emailTaken: 'Este e-mail já está cadastrado.',
  categoryDuplicate: 'Você já tem uma categoria com esse título.',
  notFound: 'Registro não encontrado.',
  categorySaved: 'Categoria salva.',
  categoryDeleted: 'Categoria excluída.',
  transactionSaved: 'Transação salva.',
  transactionDeleted: 'Transação excluída.',
  profileUpdated: 'Perfil atualizado.',
  createCategoryFirst: 'Crie uma categoria primeiro.',
  noTransactions: 'Nenhuma transação encontrada.',
  noFilteredTransactions: 'Nada encontrado para esses filtros.',
  noTransactionsYet: 'Nenhuma transação ainda.',
  noCategoriesYet: 'Nenhuma categoria ainda.',
  noCategoriesWithTransactionsYet: 'Nenhuma categoria com transações ainda.',
  comingSoon: 'Em breve.',
} as const;

export const CATEGORY_ICONS: readonly [CategoryIcon, ...CategoryIcon[]] = [
  'BRIEFCASE_BUSINESS',
  'CAR_FRONT',
  'HEART_PULSE',
  'PIGGY_BANK',
  'SHOPPING_CART',
  'TICKET',
  'TOOL_CASE',
  'UTENSILS',
  'BAGGAGE_CLAIM',
  'BOOK_OPEN',
  'DUMBBELL',
  'GIFT',
  'HOUSE',
  'MAILBOX',
  'PAW_PRINT',
  'RECEIPT_TEXT',
];

export const CATEGORY_ICON_MAP: Record<CategoryIcon, LucideIcon> = {
  BRIEFCASE_BUSINESS: BriefcaseBusiness,
  CAR_FRONT: CarFront,
  HEART_PULSE: HeartPulse,
  PIGGY_BANK: PiggyBank,
  SHOPPING_CART: ShoppingCart,
  TICKET: Ticket,
  TOOL_CASE: ToolCase,
  UTENSILS: Utensils,
  BAGGAGE_CLAIM: BaggageClaim,
  BOOK_OPEN: BookOpen,
  DUMBBELL: Dumbbell,
  GIFT: Gift,
  HOUSE: House,
  MAILBOX: Mailbox,
  PAW_PRINT: PawPrint,
  RECEIPT_TEXT: ReceiptText,
};

export const CATEGORY_ICON_LABELS: Record<CategoryIcon, string> = {
  BRIEFCASE_BUSINESS: 'Maleta',
  CAR_FRONT: 'Carro',
  HEART_PULSE: 'Saúde',
  PIGGY_BANK: 'Cofrinho',
  SHOPPING_CART: 'Carrinho de compras',
  TICKET: 'Ingresso',
  TOOL_CASE: 'Ferramentas',
  UTENSILS: 'Talheres',
  BAGGAGE_CLAIM: 'Bagagem',
  BOOK_OPEN: 'Livro',
  DUMBBELL: 'Haltere',
  GIFT: 'Presente',
  HOUSE: 'Casa',
  MAILBOX: 'Caixa de correio',
  PAW_PRINT: 'Pet',
  RECEIPT_TEXT: 'Recibo',
};

export const CATEGORY_COLOR_LABELS: Record<CategoryColor, string> = {
  BLUE: 'Azul',
  PURPLE: 'Roxo',
  PINK: 'Rosa',
  RED: 'Vermelho',
  ORANGE: 'Laranja',
  YELLOW: 'Amarelo',
  GREEN: 'Verde',
};

export const CATEGORY_COLORS: readonly [CategoryColor, ...CategoryColor[]] = [
  'BLUE',
  'PURPLE',
  'PINK',
  'RED',
  'ORANGE',
  'YELLOW',
  'GREEN',
];

export interface CategoryColorClasses {
  readonly dark: string;
  readonly base: string;
  readonly light: string;
  readonly swatch: string;
}

export const CATEGORY_COLOR_MAP: Record<CategoryColor, CategoryColorClasses> = {
  BLUE: {
    dark: 'text-blue-dark',
    base: 'text-blue-base',
    light: 'bg-blue-light',
    swatch: 'bg-blue-base',
  },
  PURPLE: {
    dark: 'text-purple-dark',
    base: 'text-purple-base',
    light: 'bg-purple-light',
    swatch: 'bg-purple-base',
  },
  PINK: {
    dark: 'text-pink-dark',
    base: 'text-pink-base',
    light: 'bg-pink-light',
    swatch: 'bg-pink-base',
  },
  RED: {
    dark: 'text-red-dark',
    base: 'text-red-base',
    light: 'bg-red-light',
    swatch: 'bg-red-base',
  },
  ORANGE: {
    dark: 'text-orange-dark',
    base: 'text-orange-base',
    light: 'bg-orange-light',
    swatch: 'bg-orange-base',
  },
  YELLOW: {
    dark: 'text-yellow-dark',
    base: 'text-yellow-base',
    light: 'bg-yellow-light',
    swatch: 'bg-yellow-base',
  },
  GREEN: {
    dark: 'text-green-dark',
    base: 'text-green-base',
    light: 'bg-green-light',
    swatch: 'bg-green-base',
  },
};
