import { z } from 'zod';
import { MAX_CIVIL_YEAR, MIN_CIVIL_YEAR } from '../../lib/dates';

const MIN_MONTH = 1;
const MAX_MONTH = 12;
const INVALID_MONTH_MESSAGE = 'Informe um mês válido.';
const INVALID_YEAR_MESSAGE = 'Informe um ano válido.';

export const dashboardArgsSchema = z.object({
  month: z
    .number()
    .int(INVALID_MONTH_MESSAGE)
    .min(MIN_MONTH, INVALID_MONTH_MESSAGE)
    .max(MAX_MONTH, INVALID_MONTH_MESSAGE),
  year: z
    .number()
    .int(INVALID_YEAR_MESSAGE)
    .min(MIN_CIVIL_YEAR, INVALID_YEAR_MESSAGE)
    .max(MAX_CIVIL_YEAR, INVALID_YEAR_MESSAGE),
});

export type DashboardArgsData = z.infer<typeof dashboardArgsSchema>;
