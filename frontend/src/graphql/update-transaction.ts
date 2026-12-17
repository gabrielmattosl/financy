import { gql } from '@apollo/client';

export const UPDATE_TRANSACTION_MUTATION = gql`
  mutation UpdateTransaction($id: ID!, $input: TransactionInput!) {
    updateTransaction(id: $id, input: $input) {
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
  }
`;
