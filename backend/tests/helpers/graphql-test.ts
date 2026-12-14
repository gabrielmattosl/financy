import { type GraphQLFormattedError } from 'graphql';
import request from 'supertest';
import { type GraphQLAppInstance } from '../../src/app';
import { type ValidationFieldError } from '../../src/lib/errors';

export interface AuthPayloadResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  };
}

export interface CategoryResponse {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  color: string;
  transactionCount: number;
  balanceCents: number;
}

export interface GraphQLResponseBody<TData = Record<string, unknown>> {
  data?: TData | null;
  errors?: GraphQLFormattedError[];
}

export interface SingleGraphQLError {
  message: string;
  code: string;
  fields?: ValidationFieldError[];
  raw: GraphQLFormattedError;
}

const REGISTER_MUTATION = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      token
      user {
        id
        name
        email
        createdAt
      }
    }
  }
`;

const CREATE_CATEGORY_MUTATION = `
  mutation CreateCategory($input: CategoryInput!) {
    createCategory(input: $input) {
      id
      title
      description
      icon
      color
      transactionCount
      balanceCents
    }
  }
`;

export function getSingleGraphQLError(body: GraphQLResponseBody): SingleGraphQLError {
  if (!Array.isArray(body.errors) || body.errors.length === 0) {
    throw new Error('esperava ao menos um erro GraphQL na resposta');
  }

  const firstError = body.errors[0];
  const code = firstError.extensions?.code;

  if (typeof code !== 'string') {
    throw new Error('esperava extensions.code como string no erro GraphQL');
  }

  const fields = firstError.extensions?.fields as ValidationFieldError[] | undefined;

  return {
    message: firstError.message,
    code,
    fields,
    raw: firstError,
  };
}

export async function postGraphQL<TData = Record<string, unknown>>(
  app: GraphQLAppInstance['app'],
  payload: { query: string; variables?: Record<string, unknown> },
  token?: string,
): Promise<{ status: number; body: GraphQLResponseBody<TData> }> {
  const req = request(app).post('/graphql');

  if (token) {
    req.set('Authorization', `Bearer ${token}`);
  }

  const response = await req.send(payload);
  return {
    status: response.status,
    body: response.body as GraphQLResponseBody<TData>,
  };
}

export async function registerUser(
  app: GraphQLAppInstance['app'],
  input: { name: string; email: string; password: string },
): Promise<AuthPayloadResponse> {
  const response = await postGraphQL<{ register: AuthPayloadResponse }>(app, {
    query: REGISTER_MUTATION,
    variables: { input },
  });

  if (!response.body.data?.register) {
    throw new Error(`falha ao registrar usuário de teste: ${JSON.stringify(response.body)}`);
  }

  return response.body.data.register;
}

export async function createCategoryViaGraphQL(
  app: GraphQLAppInstance['app'],
  token: string,
  input: { title: string; description?: string | null; icon: string; color: string },
): Promise<CategoryResponse> {
  const response = await postGraphQL<{ createCategory: CategoryResponse }>(
    app,
    {
      query: CREATE_CATEGORY_MUTATION,
      variables: { input },
    },
    token,
  );

  if (!response.body.data?.createCategory) {
    throw new Error(`falha ao criar categoria de teste: ${JSON.stringify(response.body)}`);
  }

  return response.body.data.createCategory;
}
