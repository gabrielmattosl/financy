import { buildSchema, parse, validate } from 'graphql';
import { describe, expect, it } from 'vitest';
import { createMaxDepthRule, MAX_QUERY_DEPTH } from '../../src/graphql/validation-rules';

const recursiveSchema = buildSchema(`
  type Node {
    id: ID!
    next: Node
  }

  type Query {
    node: Node
  }
`);

function buildNestedQuery(depth: number): string {
  if (depth <= 1) {
    return '{ node { id } }';
  }

  const innerLevels = depth - 2;
  const open = 'next { '.repeat(innerLevels);
  const close = ' }'.repeat(innerLevels);
  return `{ node { ${open}id${close} } }`;
}

describe('createMaxDepthRule', () => {
  it('define profundidade máxima padrão como 8', () => {
    expect(MAX_QUERY_DEPTH).toBe(8);
  });

  it('permite consulta com profundidade exatamente 8', () => {
    const document = parse(buildNestedQuery(8));
    const errors = validate(recursiveSchema, document, [createMaxDepthRule(MAX_QUERY_DEPTH)]);

    expect(errors).toHaveLength(0);
  });

  it('recusa consulta com profundidade 9', () => {
    const document = parse(buildNestedQuery(9));
    const errors = validate(recursiveSchema, document, [createMaxDepthRule(MAX_QUERY_DEPTH)]);

    expect(errors).toHaveLength(1);
    expect(errors[0].message).toBe('Consulta inválida.');
  });

  it('conta profundidade através de fragmentos nomeados e inline', () => {
    const depth8WithFragments = parse(`
      fragment DeepFields on Node {
        next {
          ... on Node {
            next {
              id
            }
          }
        }
      }

      query {
        node {
          next {
            next {
              next {
                next {
                  ...DeepFields
                }
              }
            }
          }
        }
      }
    `);

    const depth9WithFragments = parse(`
      fragment DeepFields on Node {
        next {
          ... on Node {
            next {
              next {
                id
              }
            }
          }
        }
      }

      query {
        node {
          next {
            next {
              next {
                next {
                  ...DeepFields
                }
              }
            }
          }
        }
      }
    `);

    expect(
      validate(recursiveSchema, depth8WithFragments, [createMaxDepthRule(MAX_QUERY_DEPTH)]),
    ).toHaveLength(0);
    expect(
      validate(recursiveSchema, depth9WithFragments, [createMaxDepthRule(MAX_QUERY_DEPTH)]),
    ).toHaveLength(1);
  });

  it('ignora a subárvore de __schema e __type na contagem de profundidade', () => {
    const fullIntrospection = parse(`
      query IntrospectionQuery {
        __schema {
          queryType { name }
          types {
            kind
            name
            fields {
              name
              type {
                kind
                name
                ofType {
                  kind
                  name
                  ofType {
                    kind
                    name
                    ofType {
                      kind
                      name
                      ofType {
                        kind
                        name
                        ofType {
                          kind
                          name
                          ofType {
                            kind
                            name
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `);

    const deepTypeIntrospection = parse(`
      query {
        __type(name: "Node") {
          fields {
            type {
              ofType {
                ofType {
                  ofType {
                    ofType {
                      ofType {
                        ofType {
                          name
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `);

    expect(
      validate(recursiveSchema, fullIntrospection, [createMaxDepthRule(MAX_QUERY_DEPTH)]),
    ).toHaveLength(0);
    expect(
      validate(recursiveSchema, deepTypeIntrospection, [createMaxDepthRule(MAX_QUERY_DEPTH)]),
    ).toHaveLength(0);
  });

  it('continua contando campos reais normalmente mesmo quando o documento também consulta __schema', () => {
    const depth8WithSchema = parse(`
      query {
        __schema { queryType { name } }
        node { next { next { next { next { next { next { id } } } } } } }
      }
    `);

    const depth9WithSchema = parse(`
      query {
        __schema { queryType { name } }
        node { next { next { next { next { next { next { next { id } } } } } } } }
      }
    `);

    expect(
      validate(recursiveSchema, depth8WithSchema, [createMaxDepthRule(MAX_QUERY_DEPTH)]),
    ).toHaveLength(0);
    expect(
      validate(recursiveSchema, depth9WithSchema, [createMaxDepthRule(MAX_QUERY_DEPTH)]),
    ).toHaveLength(1);
  });

  it('mantém __typename contando como um campo normal na profundidade', () => {
    const depth8WithTypename = parse(`
      query {
        node { next { next { next { next { next { next { __typename } } } } } } }
      }
    `);

    const depth9WithTypename = parse(`
      query {
        node { next { next { next { next { next { next { next { __typename } } } } } } } }
      }
    `);

    expect(
      validate(recursiveSchema, depth8WithTypename, [createMaxDepthRule(MAX_QUERY_DEPTH)]),
    ).toHaveLength(0);
    expect(
      validate(recursiveSchema, depth9WithTypename, [createMaxDepthRule(MAX_QUERY_DEPTH)]),
    ).toHaveLength(1);
  });
});
