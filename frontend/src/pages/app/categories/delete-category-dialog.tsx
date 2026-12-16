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
import { CATEGORIES_QUERY } from '@/graphql/categories';
import { DELETE_CATEGORY_MUTATION } from '@/graphql/delete-category';
import type {
  Category,
  DeleteCategoryMutationData,
  DeleteCategoryMutationVariables,
} from '@/graphql/types';
import { MESSAGES } from '@/lib/constants';
import {
  getGraphQLErrorCode,
  GRAPHQL_ERROR_CODES,
  isUnauthenticatedError,
} from '@/lib/graphql-errors';

import { formatDeleteCategoryMessage } from './delete-category-message';

const CATEGORY_REFETCH_QUERIES = [CATEGORIES_QUERY, 'Transactions', 'Dashboard'];

interface DeleteCategoryDialogProps {
  category: Category | null;
  onClose: () => void;
}

export function DeleteCategoryDialog({ category, onClose }: DeleteCategoryDialogProps) {
  const [deleteCategory, { loading: isDeleting }] = useMutation<
    DeleteCategoryMutationData,
    DeleteCategoryMutationVariables
  >(DELETE_CATEGORY_MUTATION, {
    refetchQueries: CATEGORY_REFETCH_QUERIES,
  });

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && !isDeleting) {
      onClose();
    }
  }

  async function handleConfirm(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    if (!category || isDeleting) {
      return;
    }

    try {
      await deleteCategory({
        variables: { id: category.id },
      });

      toast.success(MESSAGES.categoryDeleted);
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
    <AlertDialog open={category !== null} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="sm:max-w-auth rounded-lg border border-gray-200 bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.08)] ring-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-semibold text-gray-800">
            Excluir categoria?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-gray-500">
            {category ? formatDeleteCategoryMessage(category.title, category.transactionCount) : ''}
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
            Excluir categoria
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
