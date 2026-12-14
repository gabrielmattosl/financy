import { z } from 'zod';
import { monthSchema, yearSchema } from '../../lib/period-validation';

export const dashboardArgsSchema = z.object({
  month: monthSchema,
  year: yearSchema,
});

export type DashboardArgsData = z.infer<typeof dashboardArgsSchema>;
