import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginLandingPageDisabled } from '@apollo/server/plugin/disabled';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { expressMiddleware } from '@as-integrations/express5';
import cors from 'cors';
import express, { type Express } from 'express';
import { type GraphQLSchema } from 'graphql';
import helmet from 'helmet';
import { type PrismaClient } from '@prisma/client';
import { createContext, type GraphQLContext } from './context';
import { type Env } from './env';
import { formatGraphQLError } from './graphql/format-error';
import { createGraphQLSchema } from './graphql/schema';
import { createMaxDepthRule, MAX_QUERY_DEPTH } from './graphql/validation-rules';
import { type JwtSignOptions } from './lib/jwt';
import { AuthService } from './modules/auth/auth.service';
import { CategoryService } from './modules/category/category.service';
import { DashboardService } from './modules/dashboard/dashboard.service';
import { TransactionService } from './modules/transaction/transaction.service';

const JSON_BODY_LIMIT = '100kb';
const ALLOWED_CORS_METHODS = ['GET', 'POST', 'OPTIONS'];
const OPEN_CORS_ORIGIN = '*';
const GRAPHQL_PATH = '/graphql';

export interface CreateAppOptions {
  nodeEnv: Env['NODE_ENV'];
  corsOrigin: Env['CORS_ORIGIN'];
}

export interface CreateGraphQLAppOptions extends CreateAppOptions {
  schema?: GraphQLSchema;
  prisma?: PrismaClient;
  jwt?: JwtSignOptions;
}

export interface GraphQLAppInstance {
  app: Express;
  apolloServer: ApolloServer<GraphQLContext>;
}

function buildHelmetOptions(nodeEnv: Env['NODE_ENV']) {
  if (nodeEnv === 'production') {
    return undefined;
  }

  return { contentSecurityPolicy: false };
}

function resolveCorsOrigin(origins: Env['CORS_ORIGIN']): string | string[] {
  if (origins.length === 0) {
    return OPEN_CORS_ORIGIN;
  }

  return origins;
}

function buildLandingPagePlugin(nodeEnv: Env['NODE_ENV']) {
  if (nodeEnv === 'production') {
    return ApolloServerPluginLandingPageDisabled();
  }

  return ApolloServerPluginLandingPageLocalDefault();
}

function createApolloServer(
  schema: GraphQLSchema,
  nodeEnv: Env['NODE_ENV'],
): ApolloServer<GraphQLContext> {
  return new ApolloServer<GraphQLContext>({
    schema,
    introspection: nodeEnv !== 'production',
    includeStacktraceInErrorResponses: false,
    allowBatchedHttpRequests: false,
    csrfPrevention: true,
    validationRules: [createMaxDepthRule(MAX_QUERY_DEPTH)],
    formatError: formatGraphQLError,
    plugins: [buildLandingPagePlugin(nodeEnv)],
  });
}

export function createApp(options: CreateAppOptions): Express {
  const app = express();

  app.use(helmet(buildHelmetOptions(options.nodeEnv)));
  app.use(
    cors({
      origin: resolveCorsOrigin(options.corsOrigin),
      methods: ALLOWED_CORS_METHODS,
      credentials: false,
    }),
  );
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  return app;
}

export async function createAppWithGraphQL(
  options: CreateGraphQLAppOptions,
): Promise<GraphQLAppInstance> {
  const app = createApp(options);
  const authService =
    options.prisma && options.jwt ? new AuthService(options.prisma, options.jwt) : undefined;
  const categoryService = options.prisma ? new CategoryService(options.prisma) : undefined;
  const transactionService =
    options.prisma && categoryService
      ? new TransactionService(options.prisma, categoryService)
      : undefined;
  const dashboardService =
    options.prisma && categoryService
      ? new DashboardService(options.prisma, categoryService)
      : undefined;
  const schema =
    options.schema ??
    (await createGraphQLSchema({
      authService,
      categoryService,
      transactionService,
      dashboardService,
    }));
  const apolloServer = createApolloServer(schema, options.nodeEnv);

  await apolloServer.start();

  app.use(
    GRAPHQL_PATH,
    expressMiddleware(apolloServer, {
      context: async ({ req }) =>
        createContext(req, {
          jwtSecret: options.jwt?.secret,
          authService,
        }),
    }),
  );

  return { app, apolloServer };
}
