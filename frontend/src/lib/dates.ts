export const MIN_CIVIL_YEAR = 2000;
export const MAX_CIVIL_YEAR = 2100;
export const MIN_CIVIL_DATE = '2000-01-01';
export const MAX_CIVIL_DATE = '2100-12-31';
export const INVALID_DATE_MESSAGE = 'Informe uma data válida.';

const MIN_MONTH = 1;
const MAX_MONTH = 12;
const CIVIL_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const CIVIL_NOON_UTC_HOUR = 12;

function padTwoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

export interface MonthYear {
  readonly month: number;
  readonly year: number;
}

export function currentMonthYear(now = new Date()): MonthYear {
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

export function todayCivilDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = padTwoDigits(now.getMonth() + 1);
  const day = padTwoDigits(now.getDate());
  return `${year}-${month}-${day}`;
}

export function isValidCivilDate(value: string): boolean {
  const match = CIVIL_DATE_REGEX.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < MIN_MONTH || month > MAX_MONTH || year < MIN_CIVIL_YEAR || year > MAX_CIVIL_YEAR) {
    return false;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day, CIVIL_NOON_UTC_HOUR, 0, 0, 0));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() + 1 === month &&
    parsed.getUTCDate() === day
  );
}
