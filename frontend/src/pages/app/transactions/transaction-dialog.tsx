import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleArrowDown, CircleArrowUp, X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { toast } from 'sonner';
import type { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { CREATE_TRANSACTION_MUTATION } from '@/graphql/create-transaction';
import {
  evictTransactionRelatedQueries,
  TRANSACTION_REFETCH_QUERIES,
} from '@/graphql/transactions';
import type {
  Category,
  CreateTransactionMutationData,
  CreateTransactionMutationVariables,
  Transaction,
  TransactionType,
  UpdateTransactionMutationData,
  UpdateTransactionMutationVariables,
} from '@/graphql/types';
import { UPDATE_TRANSACTION_MUTATION } from '@/graphql/update-transaction';
import { formatAmountInput, parseAmountInput } from '@/lib/amount-input';
import { MESSAGES, ROUTES } from '@/lib/constants';
import { MAX_CIVIL_DATE, MIN_CIVIL_DATE, todayCivilDate } from '@/lib/dates';
import {
  applyValidationFieldErrors,
  getGraphQLErrorCode,
  GRAPHQL_ERROR_CODES,
  isUnauthenticatedError,
} from '@/lib/graphql-errors';
import {
  TRANSACTION_DESCRIPTION_LONG_MESSAGE,
  TRANSACTION_DESCRIPTION_MAX_LENGTH,
  type TransactionFormData,
  transactionFormSchema,
} from '@/lib/transaction-validation';
import { cn } from '@/lib/utils';

type TransactionFormInput = z.input<typeof transactionFormSchema>;

const DEFAULT_TRANSACTION_TYPE: TransactionType = 'EXPENSE';
const ALLOWED_TRANSACTION_FIELDS = new Set<keyof TransactionFormInput>([
  'type',
  'description',
  'date',
  'amountCents',
  'categoryId',
]);

interface TransactionDialogProps {
  open: boolean;
  transaction: Transaction | null;
  categories: Pick<Category, 'id' | 'title'>[];
  onClose: () => void;
}

function getDefaultValues(transaction: Transaction | null): TransactionFormInput {
  if (!transaction) {
    return {
      type: DEFAULT_TRANSACTION_TYPE,
      description: '',
      date: todayCivilDate(),
      amountCents: 0,
      categoryId: '',
    };
  }

  return {
    type: transaction.type,
    description: transaction.description,
    date: transaction.date,
    amountCents: transaction.amountCents,
    categoryId: transaction.category?.id ?? '',
  };
}

export function TransactionDialog({
  open,
  transaction,
  categories,
  onClose,
}: TransactionDialogProps) {
  const isEditing = transaction !== null;
  const hasCategories = categories.length > 0;

  const [createTransaction, { loading: isCreating }] = useMutation<
    CreateTransactionMutationData,
    CreateTransactionMutationVariables
  >(CREATE_TRANSACTION_MUTATION, {
    refetchQueries: TRANSACTION_REFETCH_QUERIES,
    update: evictTransactionRelatedQueries,
  });

  const [updateTransaction, { loading: isUpdating }] = useMutation<
    UpdateTransactionMutationData,
    UpdateTransactionMutationVariables
  >(UPDATE_TRANSACTION_MUTATION, {
    refetchQueries: TRANSACTION_REFETCH_QUERIES,
    update: evictTransactionRelatedQueries,
  });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<TransactionFormInput, unknown, TransactionFormData>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: getDefaultValues(transaction),
  });

  const isSaving = isSubmitting || isCreating || isUpdating;

  useEffect(() => {
    reset(open ? getDefaultValues(transaction) : getDefaultValues(null));
  }, [open, transaction, reset]);

  const selectedType = useWatch({ control, name: 'type' }) ?? DEFAULT_TRANSACTION_TYPE;
  const descriptionValue = useWatch({ control, name: 'description' }) ?? '';
  const amountCents = useWatch({ control, name: 'amountCents' }) ?? 0;
  const selectedCategoryId = useWatch({ control, name: 'categoryId' }) ?? '';

  const descriptionLength = descriptionValue.length;
  const isDescriptionAtLimit = descriptionLength >= TRANSACTION_DESCRIPTION_MAX_LENGTH;
  const descriptionErrorMessage =
    errors.description?.message ??
    (isDescriptionAtLimit ? TRANSACTION_DESCRIPTION_LONG_MESSAGE : undefined);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && !isSaving) {
      onClose();
    }
  }

  function preventCloseWhileSaving(event: Event) {
    if (isSaving) {
      event.preventDefault();
    }
  }

  function handleAmountChange(rawValue: string) {
    const nextCents = parseAmountInput(rawValue);
    setValue('amountCents', nextCents, {
      shouldDirty: true,
      shouldValidate: isSubmitted || Boolean(errors.amountCents),
    });
  }

  async function onSubmit(data: TransactionFormData) {
    try {
      if (transaction) {
        await updateTransaction({
          variables: {
            id: transaction.id,
            input: data,
          },
        });
      } else {
        await createTransaction({
          variables: {
            input: data,
          },
        });
      }

      toast.success(MESSAGES.transactionSaved);
      onClose();
    } catch (error) {
      if (isUnauthenticatedError(error)) {
        return;
      }

      if (getGraphQLErrorCode(error) === GRAPHQL_ERROR_CODES.notFound) {
        toast.error(MESSAGES.notFound);
        return;
      }

      if (applyValidationFieldErrors(error, ALLOWED_TRANSACTION_FIELDS, setError)) {
        return;
      }

      toast.error(MESSAGES.internal);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={preventCloseWhileSaving}
        onPointerDownOutside={preventCloseWhileSaving}
        onInteractOutside={preventCloseWhileSaving}
        className="sm:max-w-auth shadow-overlay max-h-[calc(100vh-2rem)] overflow-y-auto rounded-lg border border-gray-200 bg-white p-6 ring-0"
      >
        <div className="flex items-start justify-between gap-4">
          <DialogHeader className="gap-1 text-left">
            <DialogTitle className="text-lg font-semibold text-gray-800">
              {isEditing ? 'Editar transação' : 'Nova transação'}
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Registre sua despesa ou receita
            </DialogDescription>
          </DialogHeader>
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Fechar modal"
          >
            <X className="size-4 text-gray-700" aria-hidden="true" />
          </Button>
        </div>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div
            role="group"
            aria-label="Tipo da transação"
            className="grid grid-cols-2 gap-2 rounded-lg border border-gray-200 p-2"
          >
            <button
              type="button"
              disabled={isSaving}
              aria-pressed={selectedType === 'EXPENSE'}
              onClick={() => setValue('type', 'EXPENSE', { shouldValidate: true })}
              className={cn(
                'focus-visible:ring-brand-base flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
                selectedType === 'EXPENSE'
                  ? 'border-danger bg-gray-100 text-gray-800'
                  : 'border-transparent bg-transparent text-gray-500 hover:text-gray-700',
              )}
            >
              <CircleArrowDown
                className={cn(
                  'size-4',
                  selectedType === 'EXPENSE' ? 'text-danger' : 'text-gray-400',
                )}
                aria-hidden="true"
              />
              Despesa
            </button>

            <button
              type="button"
              disabled={isSaving}
              aria-pressed={selectedType === 'INCOME'}
              onClick={() => setValue('type', 'INCOME', { shouldValidate: true })}
              className={cn(
                'focus-visible:ring-brand-base flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
                selectedType === 'INCOME'
                  ? 'border-success bg-gray-100 text-gray-800'
                  : 'border-transparent bg-transparent text-gray-500 hover:text-gray-700',
              )}
            >
              <CircleArrowUp
                className={cn(
                  'size-4',
                  selectedType === 'INCOME' ? 'text-success' : 'text-gray-400',
                )}
                aria-hidden="true"
              />
              Receita
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="transaction-description" className="text-gray-700">
                Descrição
              </Label>
              <span
                className={cn(
                  'text-xs tabular-nums',
                  isDescriptionAtLimit ? 'text-danger font-medium' : 'text-gray-500',
                )}
              >
                {descriptionLength}/{TRANSACTION_DESCRIPTION_MAX_LENGTH}
              </span>
            </div>
            <Input
              id="transaction-description"
              type="text"
              maxLength={TRANSACTION_DESCRIPTION_MAX_LENGTH}
              placeholder="Ex.: Almoço no restaurante"
              disabled={isSaving}
              aria-invalid={Boolean(descriptionErrorMessage)}
              aria-describedby={
                descriptionErrorMessage ? 'transaction-description-error' : undefined
              }
              {...register('description')}
            />
            {descriptionErrorMessage && (
              <p id="transaction-description-error" role="alert" className="text-danger text-xs">
                {descriptionErrorMessage}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="transaction-date" className="text-gray-700">
                Data
              </Label>
              <Input
                id="transaction-date"
                type="date"
                min={MIN_CIVIL_DATE}
                max={MAX_CIVIL_DATE}
                disabled={isSaving}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? 'transaction-date-error' : undefined}
                {...register('date')}
              />
              {errors.date && (
                <p id="transaction-date-error" role="alert" className="text-danger text-xs">
                  {errors.date.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="transaction-amount" className="text-gray-700">
                Valor
              </Label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-gray-700"
                >
                  R$
                </span>
                <Input
                  id="transaction-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatAmountInput(amountCents)}
                  onChange={(event) => handleAmountChange(event.target.value)}
                  disabled={isSaving}
                  aria-invalid={Boolean(errors.amountCents)}
                  aria-describedby={errors.amountCents ? 'transaction-amount-error' : undefined}
                  className="pl-10 tabular-nums"
                />
              </div>
              {errors.amountCents && (
                <p id="transaction-amount-error" role="alert" className="text-danger text-xs">
                  {errors.amountCents.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="transaction-category" className="text-gray-700">
              Categoria
            </Label>
            <Select
              value={selectedCategoryId}
              onValueChange={(value) => setValue('categoryId', value, { shouldValidate: true })}
              disabled={isSaving || !hasCategories}
            >
              <SelectTrigger
                id="transaction-category"
                className="w-full"
                aria-invalid={Boolean(errors.categoryId)}
                aria-describedby={errors.categoryId ? 'transaction-category-error' : undefined}
              >
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent position="popper">
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!hasCategories && (
              <p className="text-xs text-gray-500">
                <Link
                  to={ROUTES.categories}
                  onClick={onClose}
                  className="text-brand-base hover:text-brand-dark font-medium underline underline-offset-2"
                >
                  {MESSAGES.createCategoryFirst}
                </Link>
              </p>
            )}
            {errors.categoryId && (
              <p id="transaction-category-error" role="alert" className="text-danger text-xs">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <Button type="submit" disabled={isSaving} className="w-full">
            {isSaving && <Spinner />}
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
