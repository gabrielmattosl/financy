import { Arg, Ctx, Int, Query, Resolver } from 'type-graphql';
import { type GraphQLContext } from '../../context';
import { requireAuth } from '../../lib/auth-guard';
import { parseOrThrowValidation } from '../../lib/validation';
import { dashboardArgsSchema } from './dashboard.schemas';
import { DashboardService } from './dashboard.service';
import { DashboardSummary } from './dashboard.types';

const MISSING_DASHBOARD_SERVICE_ERROR = 'DashboardService não configurado: informe prisma';

@Resolver()
export class DashboardResolver {
  constructor(private readonly dashboardService?: DashboardService) {}

  private getDashboardService(): DashboardService {
    if (!this.dashboardService) {
      throw new Error(MISSING_DASHBOARD_SERVICE_ERROR);
    }

    return this.dashboardService;
  }

  @Query(() => DashboardSummary, {
    description:
      'Retorna saldo total, receitas e despesas do mês informado, 5 transações recentes e resumo por categoria. Exige sessão.',
  })
  async dashboard(
    @Arg('month', () => Int) month: number,
    @Arg('year', () => Int) year: number,
    @Ctx() context: GraphQLContext,
  ): Promise<DashboardSummary> {
    const userId = requireAuth(context);
    const validated = parseOrThrowValidation(dashboardArgsSchema, { month, year });
    return this.getDashboardService().getSummary(userId, validated.month, validated.year);
  }
}
