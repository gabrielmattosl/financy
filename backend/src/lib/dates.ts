export const MIN_CIVIL_YEAR = 2000;
export const MAX_CIVIL_YEAR = 2100;
export const INVALID_DATE_MESSAGE = 'Informe uma data válida.';

export const MIN_MONTH = 1;
export const MAX_MONTH = 12;

const CIVIL_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const CIVIL_NOON_UTC_HOUR = 12;

export interface MonthDateRange {
  gte: Date;
  lt: Date;
}

function padTwoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

function isValidMonthAndYear(month: number, year: number): boolean {
  return (
    Number.isInteger(month) &&
    Number.isInteger(year) &&
    month >= MIN_MONTH &&
    month <= MAX_MONTH &&
    year >= MIN_CIVIL_YEAR &&
    year <= MAX_CIVIL_YEAR
  );
}

function tryParseCivilDate(value: string): Date | null {
  const match = CIVIL_DATE_REGEX.exec(value);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (!isValidMonthAndYear(month, year)) {
    return null;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day, CIVIL_NOON_UTC_HOUR, 0, 0, 0));
  const matchesCalendar =
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() + 1 === month &&
    parsed.getUTCDate() === day;

  if (!matchesCalendar) {
    return null;
  }

  return parsed;
}

export function isValidCivilDate(value: string): boolean {
  return tryParseCivilDate(value) !== null;
}

export function parseCivilDate(value: string): Date {
  const parsed = tryParseCivilDate(value);
  if (!parsed) {
    throw new Error(INVALID_DATE_MESSAGE);
  }

  return parsed;
}

export function formatCivilDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = padTwoDigits(date.getUTCMonth() + 1);
  const day = padTwoDigits(date.getUTCDate());
  return `${year}-${month}-${day}`;
}

export function monthRange(month: number, year: number): MonthDateRange {
  if (!isValidMonthAndYear(month, year)) {
    throw new Error(INVALID_DATE_MESSAGE);
  }

  return {
    gte: new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0)),
    lt: new Date(Date.UTC(year, month, 1, 0, 0, 0, 0)),
  };
}
