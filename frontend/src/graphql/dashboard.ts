import { gql } from '@apollo/client';

export const DASHBOARD_QUERY = gql`
  query Dashboard($month: Int!, $year: Int!) {
    dashboard(month: $month, year: $year) {
      balanceCents
      monthIncomeCents
      monthExpenseCents
      recent {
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
      categories {
        id
        title
        icon
        color
        transactionCount
        balanceCents
      }
    }
  }
`;
