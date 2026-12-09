import {
  GraphQLError,
  Kind,
  type FragmentDefinitionNode,
  type SelectionSetNode,
  type ValidationRule,
} from 'graphql';
import { INVALID_QUERY_MESSAGE } from '../lib/errors';

export const MAX_QUERY_DEPTH = 8;

function measureSelectionSetDepth(
  selectionSet: SelectionSetNode,
  fragments: Map<string, FragmentDefinitionNode>,
  currentDepth: number,
  visitedFragments: Set<string>,
): number {
  let maxDepth = currentDepth;

  for (const selection of selectionSet.selections) {
    if (selection.kind === Kind.FIELD) {
      const nextDepth = currentDepth + 1;
      const fieldDepth = selection.selectionSet
        ? measureSelectionSetDepth(selection.selectionSet, fragments, nextDepth, visitedFragments)
        : nextDepth;

      if (fieldDepth > maxDepth) {
        maxDepth = fieldDepth;
      }
      continue;
    }

    if (selection.kind === Kind.INLINE_FRAGMENT) {
      const fragmentDepth = measureSelectionSetDepth(
        selection.selectionSet,
        fragments,
        currentDepth,
        visitedFragments,
      );

      if (fragmentDepth > maxDepth) {
        maxDepth = fragmentDepth;
      }
      continue;
    }

    if (selection.kind === Kind.FRAGMENT_SPREAD) {
      const fragmentName = selection.name.value;
      if (visitedFragments.has(fragmentName)) {
        continue;
      }

      const fragment = fragments.get(fragmentName);
      if (!fragment) {
        continue;
      }

      const nextVisited = new Set(visitedFragments);
      nextVisited.add(fragmentName);

      const spreadDepth = measureSelectionSetDepth(
        fragment.selectionSet,
        fragments,
        currentDepth,
        nextVisited,
      );

      if (spreadDepth > maxDepth) {
        maxDepth = spreadDepth;
      }
    }
  }

  return maxDepth;
}

export function createMaxDepthRule(maxDepth = MAX_QUERY_DEPTH): ValidationRule {
  return (context) => {
    const document = context.getDocument();
    const fragments = new Map<string, FragmentDefinitionNode>();

    for (const definition of document.definitions) {
      if (definition.kind === Kind.FRAGMENT_DEFINITION) {
        fragments.set(definition.name.value, definition);
      }
    }

    return {
      OperationDefinition(operation) {
        const depth = measureSelectionSetDepth(
          operation.selectionSet,
          fragments,
          0,
          new Set<string>(),
        );

        if (depth > maxDepth) {
          context.reportError(new GraphQLError(INVALID_QUERY_MESSAGE, { nodes: operation }));
        }
      },
    };
  };
}
