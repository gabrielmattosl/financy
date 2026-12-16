import { useMutation } from '@apollo/client/react';
import type { MouseEvent } from 'react';
import { toast } from 'sonner';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';
import { DELETE_TRANSACTION_MUTATION } from '@/graphql/delete-transaction';
import {
  evictTransactionRelatedQueries,
  TRANSACTION_REFETCH_QUERIES,
} from '@/graphql/transactions';
import type {
  DeleteTransactionMutationData,
  DeleteTransactionMutationVariables,
  Transaction,
} from '@/graphql/types';
import { MESSAGES } from '@/lib/constants';
import {
  getGraphQLErrorCode,
  GRAPHQL_ERROR_CODES,
  isUnauthenticatedError,
} from '@/lib/graphql-errors';

interface DeleteTransactionDialogProps {
  transaction: Transaction | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteTransactionDialog({
  transaction,
  onClose,
  onDeleted,
}: DeleteTransactionDialogProps) {
  const [deleteTransaction, { loading: isDeleting }] = useMutation<
    DeleteTransactionMutationData,
    DeleteTransactionMutationVariables
  >(DELETE_TRANSACTION_MUTATION, {
    refetchQueries: TRANSACTION_REFETCH_QUERIES,
    update: evictTransactionRelatedQueries,
  });

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && !isDeleting) {
      onClose();
    }
  }

  async function handleConfirm(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    if (!transaction || isDeleting) {
      return;
    }

    try {
      await deleteTransaction({
        variables: { id: transaction.id },
      });

      toast.success(MESSAGES.transactionDeleted);
      onDeleted();
      onClose();
    } catch (error) {
      if (isUnauthenticatedError(error)) {
        return;
      }

      const code = getGraphQLErrorCode(error);
      if (code === GRAPHQL_ERROR_CODES.notFound) {
        toast.error(MESSAGES.notFound);
        onClose();
        return;
      }

      toast.error(MESSAGES.internal);
    }
  }

  return (
    <AlertDialog open={transaction !== null} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="sm:max-w-auth shadow-overlay rounded-lg border border-gray-200 bg-white p-6 ring-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-semibold text-gray-800">
            Excluir transação?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-gray-500">
            Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mx-0 mb-0 border-t-0 bg-transparent p-0 pt-2">
          <AlertDialogCancel disabled={isDeleting} className="h-10">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="h-10"
          >
            {isDeleting && <Spinner />}
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
