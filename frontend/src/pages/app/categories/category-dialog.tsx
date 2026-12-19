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
import { evictCategoryRelatedQueries } from '@/graphql/categories';
import { CREATE_CATEGORY_MUTATION } from '@/graphql/create-category';
import type {
  Category,
  CategoryColor,
  CategoryIcon,
  CreateCategoryMutationData,
  CreateCategoryMutationVariables,
  UpdateCategoryMutationData,
  UpdateCategoryMutationVariables,
} from '@/graphql/types';
import { UPDATE_CATEGORY_MUTATION } from '@/graphql/update-category';
import {
  CATEGORY_DESCRIPTION_MAX_LENGTH,
  CATEGORY_TITLE_MAX_LENGTH,
  type CategoryFormData,
  categoryFormSchema,
  DESCRIPTION_LONG_MESSAGE,
  TITLE_LONG_MESSAGE,
} from '@/lib/category-validation';
import { MESSAGES } from '@/lib/constants';
import {
  applyValidationFieldErrors,
  getGraphQLErrorCode,
  GRAPHQL_ERROR_CODES,
  isUnauthenticatedError,
} from '@/lib/graphql-errors';
import { cn } from '@/lib/utils';

import { CategoryAppearancePickers } from './category-appearance-pickers';

type CategoryFormInput = z.input<typeof categoryFormSchema>;

const DEFAULT_CATEGORY_ICON: CategoryIcon = 'BRIEFCASE_BUSINESS';
const DEFAULT_CATEGORY_COLOR: CategoryColor = 'GREEN';
const ALLOWED_CATEGORY_FIELDS = new Set<keyof CategoryFormInput>([
  'title',
  'description',
  'icon',
  'color',
]);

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
    refetchQueries: 'active',
    update: evictCategoryRelatedQueries,
  });

  const [updateCategory, { loading: isUpdating }] = useMutation<
    UpdateCategoryMutationData,
    UpdateCategoryMutationVariables
  >(UPDATE_CATEGORY_MUTATION, {
    refetchQueries: 'active',
    update: evictCategoryRelatedQueries,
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
    if (!open) {
      return;
    }

    reset(getDefaultValues(category));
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
        className="shadow-overlay sm:max-w-auth max-h-[calc(100vh-2rem)] overflow-y-auto rounded-lg border border-gray-200 bg-white p-6 ring-0"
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
              placeholder="Ex. Alimentação"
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
                Descrição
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
            <Input
              id="category-description"
              type="text"
              maxLength={CATEGORY_DESCRIPTION_MAX_LENGTH}
              placeholder="Descrição da categoria"
              disabled={isSaving}
              aria-invalid={Boolean(descriptionErrorMessage)}
              aria-describedby={
                descriptionErrorMessage ? 'category-description-error' : 'category-description-hint'
              }
              {...register('description')}
            />
            {descriptionErrorMessage ? (
              <p id="category-description-error" role="alert" className="text-danger text-xs">
                {descriptionErrorMessage}
              </p>
            ) : (
              <p id="category-description-hint" className="text-xs text-gray-500">
                Opcional
              </p>
            )}
          </div>

          <CategoryAppearancePickers
            selectedIcon={selectedIcon}
            selectedColor={selectedColor}
            disabled={isSaving}
            onSelectIcon={(icon) => setValue('icon', icon, { shouldValidate: true })}
            onSelectColor={(color) => setValue('color', color, { shouldValidate: true })}
          />

          <Button type="submit" disabled={isSaving} className="w-full">
            {isSaving && <Spinner />}
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
