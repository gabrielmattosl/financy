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
