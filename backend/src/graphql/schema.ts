import 'reflect-metadata';
import { type GraphQLSchema } from 'graphql';
import { buildSchema } from 'type-graphql';
import { PingResolver } from './ping.resolver';

export async function createGraphQLSchema(emitSchemaFile?: string): Promise<GraphQLSchema> {
  return buildSchema({
    resolvers: [PingResolver],
    emitSchemaFile,
    validate: false,
  });
}
