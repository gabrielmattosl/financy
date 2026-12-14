import 'reflect-metadata';
import { type GraphQLSchema } from 'graphql';
import { buildSchema } from 'type-graphql';
import { AuthResolver } from '../modules/auth/auth.resolver';
import { type AuthService } from '../modules/auth/auth.service';
import { CategoryResolver } from '../modules/category/category.resolver';
import { type CategoryService } from '../modules/category/category.service';
import { TransactionResolver } from '../modules/transaction/transaction.resolver';
import { type TransactionService } from '../modules/transaction/transaction.service';

export interface CreateGraphQLSchemaOptions {
  emitSchemaFile?: string;
  authService?: AuthService;
  categoryService?: CategoryService;
  transactionService?: TransactionService;
}

export function buildResolverContainer(options: CreateGraphQLSchemaOptions): {
  get(someClass: unknown): unknown;
} {
  const factories = new Map<unknown, () => unknown>([
    [AuthResolver, () => new AuthResolver(options.authService)],
    [CategoryResolver, () => new CategoryResolver(options.categoryService)],
    [TransactionResolver, () => new TransactionResolver(options.transactionService)],
  ]);

  return {
    get(someClass: unknown) {
      const factory = factories.get(someClass);
      if (factory) {
        return factory();
      }

      const ResolverClass = someClass as new () => unknown;
      return new ResolverClass();
    },
  };
}

export async function createGraphQLSchema(
  options: CreateGraphQLSchemaOptions = {},
): Promise<GraphQLSchema> {
  return buildSchema({
    resolvers: [AuthResolver, CategoryResolver, TransactionResolver],
    emitSchemaFile: options.emitSchemaFile,
    container: buildResolverContainer(options),
    validate: false,
  });
}
