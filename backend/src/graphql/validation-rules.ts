import {
  GraphQLError,
  Kind,
  type DocumentNode,
  type FragmentDefinitionNode,
  type SelectionNode,
  type SelectionSetNode,
  type ValidationRule,
} from 'graphql';
import { INVALID_QUERY_MESSAGE } from '../lib/errors';

export const MAX_QUERY_DEPTH = 8;

const INTROSPECTION_ROOT_FIELDS: ReadonlySet<string> = new Set(['__schema', '__type']);

type FragmentMap = ReadonlyMap<string, FragmentDefinitionNode>;

function collectFragments(document: DocumentNode): FragmentMap {
  const fragments = new Map<string, FragmentDefinitionNode>();

  for (const definition of document.definitions) {
    if (definition.kind === Kind.FRAGMENT_DEFINITION) {
      fragments.set(definition.name.value, definition);
    }
  }

  return fragments;
}

function measureSelectionDepth(
  selection: SelectionNode,
  fragments: FragmentMap,
  currentDepth: number,
  visitedFragments: ReadonlySet<string>,
): number {
  if (selection.kind === Kind.FIELD) {
    if (INTROSPECTION_ROOT_FIELDS.has(selection.name.value)) {
      return currentDepth;
    }

    const nextDepth = currentDepth + 1;

    if (!selection.selectionSet) {
      return nextDepth;
    }

    return measureSelectionSetDepth(selection.selectionSet, fragments, nextDepth, visitedFragments);
  }

  if (selection.kind === Kind.INLINE_FRAGMENT) {
    return measureSelectionSetDepth(
      selection.selectionSet,
      fragments,
      currentDepth,
      visitedFragments,
    );
  }

  const fragmentName = selection.name.value;
  if (visitedFragments.has(fragmentName)) {
    return currentDepth;
  }

  const fragment = fragments.get(fragmentName);
  if (!fragment) {
    return currentDepth;
  }

  const nextVisited = new Set(visitedFragments);
  nextVisited.add(fragmentName);

  return measureSelectionSetDepth(fragment.selectionSet, fragments, currentDepth, nextVisited);
}

function measureSelectionSetDepth(
  selectionSet: SelectionSetNode,
  fragments: FragmentMap,
  currentDepth: number,
  visitedFragments: ReadonlySet<string>,
): number {
  const depths = selectionSet.selections.map((selection) =>
    measureSelectionDepth(selection, fragments, currentDepth, visitedFragments),
  );

  return Math.max(currentDepth, ...depths);
}

export function createMaxDepthRule(maxDepth = MAX_QUERY_DEPTH): ValidationRule {
  return (context) => {
    const fragments = collectFragments(context.getDocument());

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
