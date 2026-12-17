import { type ApolloCache, gql } from '@apollo/client';

import { CATEGORIES_QUERY } from './categories';

export const TRANSACTIONS_QUERY = gql`
  query Transactions($filter: TransactionFilter, $page: Int) {
    transactions(filter: $filter, page: $page) {
      items {
        id
        description
        amountCents
        type
        date
        category {
          id
          title
          icon
          color
        }
      }
      total
      page
      pageSize
      totalPages
    }
  }
`;

export const TRANSACTION_REFETCH_QUERIES = [TRANSACTIONS_QUERY, CATEGORIES_QUERY];

export function evictTransactionRelatedQueries(cache: ApolloCache): void {
  cache.evict({ fieldName: 'dashboard' });
  cache.gc();
}
