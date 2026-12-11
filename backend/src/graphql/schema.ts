import 'reflect-metadata';
import { type GraphQLSchema } from 'graphql';
import { buildSchema, type ContainerType } from 'type-graphql';
import { AuthResolver } from '../modules/auth/auth.resolver';
import { type AuthService } from '../modules/auth/auth.service';

export interface CreateGraphQLSchemaOptions {
  emitSchemaFile?: string;
  authService?: AuthService;
}

function buildResolverContainer(authService?: AuthService): ContainerType {
  const factories = new Map<unknown, () => unknown>([
    [AuthResolver, () => new AuthResolver(authService)],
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
    resolvers: [AuthResolver],
    emitSchemaFile: options.emitSchemaFile,
    container: buildResolverContainer(options.authService),
    validate: false,
  });
}
