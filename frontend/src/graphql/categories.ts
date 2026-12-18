import { type ApolloCache, gql } from '@apollo/client';

export const CATEGORIES_QUERY = gql`
  query Categories {
    categories {
      categories {
        id
        title
        description
        icon
        color
        transactionCount
      }
      totalCategories
      totalTransactions
      mostUsed {
        id
        title
        icon
        color
      }
    }
  }
`;

export function evictCategoryRelatedQueries(cache: ApolloCache): void {
  cache.evict({ fieldName: 'transactions', broadcast: false });
  cache.evict({ fieldName: 'dashboard', broadcast: false });
  cache.gc();
}
