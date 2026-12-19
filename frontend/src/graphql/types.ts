// Espelha backend/schema.graphql. Tipos escritos à mão: o graphql-codegen foi cortado por prazo (FSD 11.4).
export type TransactionType = 'INCOME' | 'EXPENSE';

export type CategoryIcon =
  | 'BRIEFCASE_BUSINESS'
  | 'CAR_FRONT'
  | 'HEART_PULSE'
  | 'PIGGY_BANK'
  | 'SHOPPING_CART'
  | 'TICKET'
  | 'TOOL_CASE'
  | 'UTENSILS'
  | 'BAGGAGE_CLAIM'
  | 'BOOK_OPEN'
  | 'DUMBBELL'
  | 'GIFT'
  | 'HOUSE'
  | 'MAILBOX'
  | 'PAW_PRINT'
  | 'RECEIPT_TEXT';

export type CategoryColor = 'BLUE' | 'PURPLE' | 'PINK' | 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface MeQueryData {
  me: Pick<User, 'id' | 'name' | 'email'>;
}

export interface AuthPayload {
  token: string;
  user: Pick<User, 'id' | 'name' | 'email'>;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginMutationData {
  login: AuthPayload;
}

export interface LoginMutationVariables {
  input: LoginInput;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface RegisterMutationData {
  register: AuthPayload;
}

export interface RegisterMutationVariables {
  input: RegisterInput;
}

export interface UpdateProfileMutationData {
  updateProfile: Pick<User, 'id' | 'name' | 'email'>;
}

export interface UpdateProfileMutationVariables {
  name: string;
}

export interface Category {
  id: string;
  title: string;
  description: string | null;
  icon: CategoryIcon;
  color: CategoryColor;
  transactionCount: number;
}

export interface CategoriesOverview {
  categories: Category[];
  totalCategories: number;
  totalTransactions: number;
  mostUsed: Pick<Category, 'id' | 'title' | 'icon' | 'color'> | null;
}

export interface CategoriesQueryData {
  categories: CategoriesOverview;
}

export interface CategoryInput {
  title: string;
  description: string | null;
  icon: CategoryIcon;
  color: CategoryColor;
}

export interface CreateCategoryMutationData {
  createCategory: Category;
}

export interface CreateCategoryMutationVariables {
  input: CategoryInput;
}

export interface UpdateCategoryMutationData {
  updateCategory: Category;
}

export interface UpdateCategoryMutationVariables {
  id: string;
  input: CategoryInput;
}

export interface DeleteCategoryMutationData {
  deleteCategory: boolean;
}

export interface DeleteCategoryMutationVariables {
  id: string;
}

export type TransactionCategory = Pick<Category, 'id' | 'title' | 'icon' | 'color'>;

export interface Transaction {
  id: string;
  description: string;
  amountCents: number;
  type: TransactionType;
  date: string;
  category: TransactionCategory | null;
}

export interface TransactionPage {
  items: Transaction[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TransactionFilter {
  search?: string;
  type?: TransactionType;
  categoryId?: string;
  uncategorized?: boolean;
  month?: number;
  year?: number;
}

export interface TransactionsQueryData {
  transactions: TransactionPage;
}

export interface TransactionsQueryVariables {
  filter?: TransactionFilter;
  page?: number;
}

export interface TransactionInput {
  description: string;
  amountCents: number;
  type: TransactionType;
  date: string;
  categoryId: string;
}

export interface CreateTransactionMutationData {
  createTransaction: Transaction;
}

export interface CreateTransactionMutationVariables {
  input: TransactionInput;
}

export interface UpdateTransactionMutationData {
  updateTransaction: Transaction;
}

export interface UpdateTransactionMutationVariables {
  id: string;
  input: TransactionInput;
}

export interface DeleteTransactionMutationData {
  deleteTransaction: boolean;
}

export interface DeleteTransactionMutationVariables {
  id: string;
}

export interface DashboardCategorySummary {
  id: string;
  title: string;
  icon: CategoryIcon;
  color: CategoryColor;
  transactionCount: number;
  balanceCents: number;
}

export interface DashboardSummary {
  balanceCents: number;
  monthIncomeCents: number;
  monthExpenseCents: number;
  recent: Transaction[];
  categories: DashboardCategorySummary[];
}

export interface DashboardQueryData {
  dashboard: DashboardSummary;
}

export interface DashboardQueryVariables {
  month: number;
  year: number;
}
