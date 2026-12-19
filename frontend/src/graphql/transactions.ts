import { type ApolloCache, gql } from '@apollo/client';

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

export function evictTransactionRelatedQueries(cache: ApolloCache): void {
  cache.evict({ fieldName: 'transactions', broadcast: false });
  cache.evict({ fieldName: 'categories', broadcast: false });
  cache.evict({ fieldName: 'dashboard', broadcast: false });
  cache.gc();
}
