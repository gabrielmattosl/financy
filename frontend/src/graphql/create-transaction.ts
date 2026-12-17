import { gql } from '@apollo/client';

export const CREATE_TRANSACTION_MUTATION = gql`
  mutation CreateTransaction($input: TransactionInput!) {
    createTransaction(input: $input) {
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
