import { Arg, Ctx, ID, Mutation, Query, Resolver } from 'type-graphql';
import { type GraphQLContext } from '../../context';
import { requireAuth } from '../../lib/auth-guard';
import { parseOrThrowValidation } from '../../lib/validation';
import { categoryInputSchema } from './category.schemas';
import { CategoryService } from './category.service';
import { CategoriesOverview, Category, CategoryInput } from './category.types';

const MISSING_CATEGORY_SERVICE_ERROR = 'CategoryService não configurado: informe prisma';

@Resolver()
export class CategoryResolver {
  constructor(private readonly categoryService?: CategoryService) {}

  private getCategoryService(): CategoryService {
    if (!this.categoryService) {
      throw new Error(MISSING_CATEGORY_SERVICE_ERROR);
    }

    return this.categoryService;
  }

  @Query(() => CategoriesOverview, {
    description:
      'Lista as categorias da pessoa logada com totais e a categoria mais utilizada. Exige sessão.',
  })
  async categories(@Ctx() context: GraphQLContext): Promise<CategoriesOverview> {
    const userId = requireAuth(context);
    return this.getCategoryService().listCategoriesOverview(userId);
  }

  @Mutation(() => Category, {
    description: 'Cria uma nova categoria para a pessoa logada. Exige sessão.',
  })
  async createCategory(
    @Arg('input', () => CategoryInput) input: CategoryInput,
    @Ctx() context: GraphQLContext,
  ): Promise<Category> {
    const userId = requireAuth(context);
    const validated = parseOrThrowValidation(categoryInputSchema, input);
    return this.getCategoryService().createCategory(userId, validated);
  }

  @Mutation(() => Category, {
    description:
      'Atualiza título, descrição, ícone e cor de uma categoria da pessoa logada. Exige sessão.',
  })
  async updateCategory(
    @Arg('id', () => ID) id: string,
    @Arg('input', () => CategoryInput) input: CategoryInput,
    @Ctx() context: GraphQLContext,
  ): Promise<Category> {
    const userId = requireAuth(context);
    const validated = parseOrThrowValidation(categoryInputSchema, input);
    return this.getCategoryService().updateCategory(userId, id, validated);
  }

  @Mutation(() => Boolean, {
    description:
      'Exclui uma categoria da pessoa logada, mantendo suas transações sem categoria. Exige sessão.',
  })
  async deleteCategory(
    @Arg('id', () => ID) id: string,
    @Ctx() context: GraphQLContext,
  ): Promise<boolean> {
    const userId = requireAuth(context);
    return this.getCategoryService().deleteCategory(userId, id);
  }
}
