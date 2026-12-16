import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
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
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { CATEGORIES_QUERY } from '@/graphql/categories';
import { CREATE_CATEGORY_MUTATION } from '@/graphql/create-category';
import type {
  Category,
  CreateCategoryMutationData,
  CreateCategoryMutationVariables,
  UpdateCategoryMutationData,
  UpdateCategoryMutationVariables,
} from '@/graphql/types';
import { UPDATE_CATEGORY_MUTATION } from '@/graphql/update-category';
import {
  CATEGORY_COLOR_LABELS,
  CATEGORY_COLOR_MAP,
  CATEGORY_COLORS,
  CATEGORY_ICON_LABELS,
  CATEGORY_ICON_MAP,
  CATEGORY_ICONS,
  MESSAGES,
} from '@/lib/constants';
import {
  applyValidationFieldErrors,
  getGraphQLErrorCode,
  GRAPHQL_ERROR_CODES,
  isUnauthenticatedError,
} from '@/lib/graphql-errors';
import {
  CATEGORY_DESCRIPTION_MAX_LENGTH,
  CATEGORY_TITLE_MAX_LENGTH,
  type CategoryFormData,
  categoryFormSchema,
  DESCRIPTION_LONG_MESSAGE,
  TITLE_LONG_MESSAGE,
} from '@/lib/text-validation';
import { cn } from '@/lib/utils';

type CategoryFormInput = z.input<typeof categoryFormSchema>;

const DEFAULT_CATEGORY_ICON = CATEGORY_ICONS[0];
const DEFAULT_CATEGORY_COLOR = CATEGORY_COLORS[0];
const ALLOWED_CATEGORY_FIELDS = new Set<keyof CategoryFormInput>([
  'title',
  'description',
  'icon',
  'color',
]);
const CATEGORY_REFETCH_QUERIES = [CATEGORIES_QUERY, 'Transactions', 'Dashboard'];

interface CategoryDialogProps {
  open: boolean;
  category: Category | null;
  onClose: () => void;
}

function getDefaultValues(category: Category | null): CategoryFormInput {
  if (!category) {
    return {
      title: '',
      description: '',
      icon: DEFAULT_CATEGORY_ICON,
      color: DEFAULT_CATEGORY_COLOR,
    };
  }

  return {
    title: category.title,
    description: category.description ?? '',
    icon: category.icon,
    color: category.color,
  };
}

export function CategoryDialog({ open, category, onClose }: CategoryDialogProps) {
  const isEditing = category !== null;

  const [createCategory, { loading: isCreating }] = useMutation<
    CreateCategoryMutationData,
    CreateCategoryMutationVariables
  >(CREATE_CATEGORY_MUTATION, {
    refetchQueries: CATEGORY_REFETCH_QUERIES,
  });

  const [updateCategory, { loading: isUpdating }] = useMutation<
    UpdateCategoryMutationData,
    UpdateCategoryMutationVariables
  >(UPDATE_CATEGORY_MUTATION, {
    refetchQueries: CATEGORY_REFETCH_QUERIES,
  });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormInput, unknown, CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: getDefaultValues(category),
  });

  const isSaving = isSubmitting || isCreating || isUpdating;

  useEffect(() => {
    reset(open ? getDefaultValues(category) : getDefaultValues(null));
  }, [open, category, reset]);

  const titleValue = useWatch({ control, name: 'title' }) ?? '';
  const descriptionValue = useWatch({ control, name: 'description' }) ?? '';
  const selectedIcon = useWatch({ control, name: 'icon' }) ?? DEFAULT_CATEGORY_ICON;
  const selectedColor = useWatch({ control, name: 'color' }) ?? DEFAULT_CATEGORY_COLOR;

  const titleLength = titleValue.length;
  const descriptionLength = descriptionValue.length;
  const isTitleAtLimit = titleLength >= CATEGORY_TITLE_MAX_LENGTH;
  const isDescriptionAtLimit = descriptionLength >= CATEGORY_DESCRIPTION_MAX_LENGTH;

  const titleErrorMessage =
    errors.title?.message ?? (isTitleAtLimit ? TITLE_LONG_MESSAGE : undefined);
  const descriptionErrorMessage =
    errors.description?.message ?? (isDescriptionAtLimit ? DESCRIPTION_LONG_MESSAGE : undefined);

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

  async function onSubmit(data: CategoryFormData) {
    try {
      if (category) {
        await updateCategory({
          variables: {
            id: category.id,
            input: data,
          },
        });
      } else {
        await createCategory({
          variables: {
            input: data,
          },
        });
      }

      toast.success(MESSAGES.categorySaved);
      onClose();
    } catch (error) {
      if (isUnauthenticatedError(error)) {
        return;
      }

      const code = getGraphQLErrorCode(error);
      if (code === GRAPHQL_ERROR_CODES.categoryDuplicate) {
        setError('title', { message: MESSAGES.categoryDuplicate });
        return;
      }

      if (code === GRAPHQL_ERROR_CODES.notFound) {
        toast.error(MESSAGES.notFound);
        return;
      }

      if (applyValidationFieldErrors(error, ALLOWED_CATEGORY_FIELDS, setError)) {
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
        className="sm:max-w-auth max-h-[calc(100vh-2rem)] overflow-y-auto rounded-lg border border-gray-200 bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.08)] ring-0"
      >
        <div className="flex items-start justify-between gap-4">
          <DialogHeader className="gap-1 text-left">
            <DialogTitle className="text-lg font-semibold text-gray-800">
              {isEditing ? 'Editar categoria' : 'Nova categoria'}
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Organize suas transações com categorias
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
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="category-title" className="text-gray-700">
                Título
              </Label>
              <span
                className={cn(
                  'text-xs tabular-nums',
                  isTitleAtLimit ? 'text-danger font-medium' : 'text-gray-500',
                )}
              >
                {titleLength}/{CATEGORY_TITLE_MAX_LENGTH}
              </span>
            </div>
            <Input
              id="category-title"
              type="text"
              maxLength={CATEGORY_TITLE_MAX_LENGTH}
              placeholder="Ex.: Alimentação, Saúde, Transporte"
              disabled={isSaving}
              aria-invalid={Boolean(titleErrorMessage)}
              aria-describedby={titleErrorMessage ? 'category-title-error' : undefined}
              {...register('title')}
            />
            {titleErrorMessage && (
              <p id="category-title-error" role="alert" className="text-danger text-xs">
                {titleErrorMessage}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="category-description" className="text-gray-700">
                Descrição <span className="font-normal text-gray-500">(opcional)</span>
              </Label>
              <span
                className={cn(
                  'text-xs tabular-nums',
                  isDescriptionAtLimit ? 'text-danger font-medium' : 'text-gray-500',
                )}
              >
                {descriptionLength}/{CATEGORY_DESCRIPTION_MAX_LENGTH}
              </span>
            </div>
            <Textarea
              id="category-description"
              rows={2}
              maxLength={CATEGORY_DESCRIPTION_MAX_LENGTH}
              placeholder="Descrição da categoria"
              disabled={isSaving}
              aria-invalid={Boolean(descriptionErrorMessage)}
              aria-describedby={descriptionErrorMessage ? 'category-description-error' : undefined}
              {...register('description')}
            />
            {descriptionErrorMessage && (
              <p id="category-description-error" role="alert" className="text-danger text-xs">
                {descriptionErrorMessage}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700">Ícone</Label>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {CATEGORY_ICONS.map((icon) => {
                const Icon = CATEGORY_ICON_MAP[icon];
                const isSelected = selectedIcon === icon;

                return (
                  <button
                    key={icon}
                    type="button"
                    disabled={isSaving}
                    aria-label={CATEGORY_ICON_LABELS[icon]}
                    aria-pressed={isSelected}
                    onClick={() => setValue('icon', icon, { shouldValidate: true })}
                    className={cn(
                      'focus-visible:ring-brand-base flex h-10 w-full items-center justify-center rounded-lg border transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
                      isSelected
                        ? 'border-brand-base bg-gray-100 text-gray-800'
                        : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:text-gray-700',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700">Cor</Label>
            <div className="grid grid-cols-7 gap-2">
              {CATEGORY_COLORS.map((color) => {
                const colorClasses = CATEGORY_COLOR_MAP[color];
                const isSelected = selectedColor === color;

                return (
                  <button
                    key={color}
                    type="button"
                    disabled={isSaving}
                    aria-label={CATEGORY_COLOR_LABELS[color]}
                    aria-pressed={isSelected}
                    onClick={() => setValue('color', color, { shouldValidate: true })}
                    className={cn(
                      'focus-visible:ring-brand-base flex h-8 w-full items-center justify-center rounded-lg border p-1 transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
                      isSelected ? 'border-brand-base' : 'border-gray-200 hover:border-gray-300',
                    )}
                  >
                    <span className={cn('h-full w-full rounded-sm', colorClasses.swatch)} />
                  </button>
                );
              })}
            </div>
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
