import 'reflect-metadata';
import path from 'node:path';
import { createGraphQLSchema } from './schema';

const SCHEMA_OUTPUT_PATH = path.resolve(__dirname, '../../schema.graphql');

async function emitSchema(): Promise<void> {
  await createGraphQLSchema({ emitSchemaFile: SCHEMA_OUTPUT_PATH });
}

void emitSchema().catch((error: unknown) => {
  console.error('Erro ao emitir schema.graphql:', error);
  process.exit(1);
});
