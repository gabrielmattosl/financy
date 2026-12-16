import { gql } from '@apollo/client';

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

export const CATEGORY_REFETCH_QUERIES = [CATEGORIES_QUERY, 'Transactions', 'Dashboard'];
