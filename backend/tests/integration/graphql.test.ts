import 'reflect-metadata';
import { type GraphQLFormattedError } from 'graphql';
import request from 'supertest';
import { Field, ObjectType, Query, Resolver, buildSchema } from 'type-graphql';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAppWithGraphQL, type GraphQLAppInstance } from '../../src/app';
import { logger } from '../../src/lib/logger';

interface GraphQLResponseBody<TData = Record<string, unknown>> {
  data?: TData | null;
  errors?: GraphQLFormattedError[];
}

function getSingleGraphQLError(body: GraphQLResponseBody): {
  message: string;
  code: string;
  raw: GraphQLFormattedError;
} {
  if (!Array.isArray(body.errors) || body.errors.length === 0) {
    throw new Error('esperava ao menos um erro GraphQL na resposta');
  }

  const firstError = body.errors[0];
  const code = firstError.extensions?.code;

  if (typeof code !== 'string') {
    throw new Error('esperava extensions.code como string no erro GraphQL');
  }

  return {
    message: firstError.message,
    code,
    raw: firstError,
  };
}

@ObjectType()
class DepthNode {
  @Field(() => String)
  value!: string;

  @Field(() => DepthNode, { nullable: true })
  next?: DepthNode | null;
}

@Resolver()
class TestErrorAndDepthResolver {
  @Query(() => String)
  explode(): string {
    throw new Error('SQLITE_CONSTRAINT: UNIQUE failed on table Transaction.description');
  }

  @Query(() => DepthNode)
  node(): DepthNode {
    const buildChain = (remaining: number): DepthNode => {
      if (remaining <= 1) {
        return { value: 'leaf', next: null };
      }

      return { value: `level-${remaining}`, next: buildChain(remaining - 1) };
    };

    return buildChain(10);
  }
}

function buildDepthQuery(depth: number): string {
  const innerLevels = depth - 2;
  const open = 'next { '.repeat(innerLevels);
  const close = ' }'.repeat(innerLevels);
  return `{ node { ${open}value${close} } }`;
}

const FULL_INTROSPECTION_QUERY =
  'query IntrospectionQuery { __schema { queryType { name } types { kind name fields { name type { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name } } } } } } } } } } }';

describe('Apollo Server base em POST /graphql', () => {
  let instance: GraphQLAppInstance;

  beforeAll(async () => {
    instance = await createAppWithGraphQL({
      nodeEnv: 'development',
      corsOrigin: [],
    });
  });

  afterAll(async () => {
    await instance.apolloServer.stop();
  });

  it('não expõe mais a query temporária ping', async () => {
    const response = await request(instance.app).post('/graphql').send({ query: '{ ping }' });

    const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
    expect(error.code).toBe('VALIDATION');
    expect(error.message).toBe('Consulta inválida.');
  });

  it('retorna VALIDATION com mensagem genérica para consulta inválida', async () => {
    const response = await request(instance.app)
      .post('/graphql')
      .send({ query: '{ campoInexistente }' });

    const error = getSingleGraphQLError(response.body as GraphQLResponseBody);

    expect(error.code).toBe('VALIDATION');
    expect(error.message).toBe('Consulta inválida.');
    expect(error.raw.extensions).toEqual({ code: 'VALIDATION' });
  });

  it('permite introspecção fora de production', async () => {
    const response = await request(instance.app).post('/graphql').send({ query: '{ __typename }' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: { __typename: 'Query' },
    });

    const schemaIntrospection = await request(instance.app)
      .post('/graphql')
      .send({ query: FULL_INTROSPECTION_QUERY });

    expect(schemaIntrospection.status).toBe(200);
    const introspectionBody = schemaIntrospection.body as GraphQLResponseBody<{
      __schema: { queryType: { name: string } };
    }>;
    expect(introspectionBody.errors).toBeUndefined();
    expect(introspectionBody.data?.__schema.queryType.name).toBe('Query');
  });

  it('desabilita introspecção completa e Sandbox em production', async () => {
    const prodInstance = await createAppWithGraphQL({
      nodeEnv: 'production',
      corsOrigin: [],
    });

    try {
      const introspectionResponse = await request(prodInstance.app)
        .post('/graphql')
        .send({ query: FULL_INTROSPECTION_QUERY });

      const error = getSingleGraphQLError(introspectionResponse.body as GraphQLResponseBody);
      expect(error.code).toBe('VALIDATION');
      expect(error.message).toBe('Consulta inválida.');

      const landingResponse = await request(prodInstance.app)
        .get('/graphql')
        .set('Accept', 'text/html');

      expect(landingResponse.text).not.toContain('embeddable-sandbox');
    } finally {
      await prodInstance.apolloServer.stop();
    }
  });

  describe('tratamento de erros inesperados e limite de profundidade', () => {
    let customInstance: GraphQLAppInstance;

    beforeAll(async () => {
      const customSchema = await buildSchema({
        resolvers: [TestErrorAndDepthResolver],
        validate: false,
      });

      customInstance = await createAppWithGraphQL({
        nodeEnv: 'test',
        corsOrigin: [],
        schema: customSchema,
      });
    });

    afterAll(async () => {
      await customInstance.apolloServer.stop();
    });

    it('mascara erro inesperado como INTERNAL sem vazar mensagem, stack nem nome de tabela', async () => {
      const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => undefined);

      try {
        const response = await request(customInstance.app)
          .post('/graphql')
          .send({ query: '{ explode }' });

        const error = getSingleGraphQLError(response.body as GraphQLResponseBody);
        const serialized = JSON.stringify(response.body);

        expect(error.code).toBe('INTERNAL');
        expect(error.message).toBe('Não foi possível completar a ação. Tente novamente.');
        expect(error.raw.extensions).toEqual({ code: 'INTERNAL' });
        expect(serialized).not.toContain('SQLITE_CONSTRAINT');
        expect(serialized).not.toContain('Transaction');
        expect(serialized).not.toContain('description');
        expect(serialized).not.toContain('stacktrace');
        expect(errorSpy).toHaveBeenCalledWith(
          'error.unhandled',
          expect.objectContaining({
            message: 'SQLITE_CONSTRAINT: UNIQUE failed on table Transaction.description',
          }),
        );
      } finally {
        errorSpy.mockRestore();
      }
    });

    it('permite consulta com profundidade 8 e recusa consulta com profundidade 9 com VALIDATION', async () => {
      const okResponse = await request(customInstance.app)
        .post('/graphql')
        .send({ query: buildDepthQuery(8) });

      expect(okResponse.status).toBe(200);
      expect((okResponse.body as GraphQLResponseBody).errors).toBeUndefined();
      expect((okResponse.body as GraphQLResponseBody).data).toBeDefined();

      const rejectedResponse = await request(customInstance.app)
        .post('/graphql')
        .send({ query: buildDepthQuery(9) });

      const error = getSingleGraphQLError(rejectedResponse.body as GraphQLResponseBody);
      expect(error.code).toBe('VALIDATION');
      expect(error.message).toBe('Consulta inválida.');
      expect(error.raw.extensions).toEqual({ code: 'VALIDATION' });
    });

    it('mantém limite de profundidade 8/9 para campos reais mesmo quando a consulta inclui __schema', async () => {
      const depth8WithSchema = `{ __schema { queryType { name } } ${buildDepthQuery(8).slice(1)}`;
      const okResponse = await request(customInstance.app)
        .post('/graphql')
        .send({ query: depth8WithSchema });

      expect(okResponse.status).toBe(200);
      expect((okResponse.body as GraphQLResponseBody).errors).toBeUndefined();
      expect((okResponse.body as GraphQLResponseBody).data).toBeDefined();

      const depth9WithSchema = `{ __schema { queryType { name } } ${buildDepthQuery(9).slice(1)}`;
      const rejectedResponse = await request(customInstance.app)
        .post('/graphql')
        .send({ query: depth9WithSchema });

      const error = getSingleGraphQLError(rejectedResponse.body as GraphQLResponseBody);
      expect(error.code).toBe('VALIDATION');
      expect(error.message).toBe('Consulta inválida.');
      expect(error.raw.extensions).toEqual({ code: 'VALIDATION' });
    });

    it('mantém /health funcionando junto com /graphql', async () => {
      const healthResponse = await request(customInstance.app).get('/health');
      expect(healthResponse.status).toBe(200);
      expect(healthResponse.body).toEqual({ status: 'ok' });
    });
  });
});
