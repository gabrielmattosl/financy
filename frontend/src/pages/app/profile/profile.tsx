import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogOut, Mail, UserRound } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FormField } from '@/components/form-field';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import type { UpdateProfileMutationData, UpdateProfileMutationVariables } from '@/graphql/types';
import { UPDATE_PROFILE_MUTATION } from '@/graphql/update-profile';
import { NAME_MAX_LENGTH } from '@/lib/auth-validation';
import { MESSAGES } from '@/lib/constants';
import { getInitials } from '@/lib/format';
import {
  applyValidationFieldErrors,
  getGraphQLErrorCode,
  GRAPHQL_ERROR_CODES,
  isUnauthenticatedError,
} from '@/lib/graphql-errors';
import { useSignOut } from '@/lib/use-sign-out';
import { useAuthStore } from '@/store/auth';

import { hasNameChanged, type ProfileFormData, profileFormSchema } from './profile-helpers';

const PROFILE_FIELDS = new Set<'name'>(['name']);
const EMAIL_READONLY_HINT = 'O e-mail não pode ser alterado';

export function Profile() {
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const signOut = useSignOut();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isSavingRef = useRef(false);

  const [updateProfile] = useMutation<UpdateProfileMutationData, UpdateProfileMutationVariables>(
    UPDATE_PROFILE_MUTATION,
  );

  const currentUserId = user?.id ?? null;
  const currentName = user?.name ?? '';
  const currentEmail = user?.email ?? '';

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: currentName,
    },
  });

  useEffect(() => {
    reset({ name: useAuthStore.getState().user?.name ?? '' });
  }, [currentUserId, reset]);

  const typedName = useWatch({ control, name: 'name' }) ?? '';
  const isSaveDisabled = !hasNameChanged(currentName, typedName) || isSubmitting || isSigningOut;

  async function onSubmit(data: ProfileFormData) {
    if (isSavingRef.current || !hasNameChanged(currentName, data.name)) {
      return;
    }

    isSavingRef.current = true;

    try {
      const { data: response } = await updateProfile({
        variables: { name: data.name },
      });

      if (!response?.updateProfile) {
        toast.error(MESSAGES.internal);
        return;
      }

      updateUser(response.updateProfile);
      reset({ name: response.updateProfile.name });
      toast.success(MESSAGES.profileUpdated);
    } catch (error) {
      if (isUnauthenticatedError(error)) {
        return;
      }

      const code = getGraphQLErrorCode(error);

      if (
        code === GRAPHQL_ERROR_CODES.validation &&
        applyValidationFieldErrors(error, PROFILE_FIELDS, setError)
      ) {
        return;
      }

      toast.error(MESSAGES.internal);
    } finally {
      isSavingRef.current = false;
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    if (isSavingRef.current) {
      event.preventDefault();
      return;
    }

    void handleSubmit(onSubmit)(event);
  }

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <>
      <title>Perfil | Financy</title>
      <div className="max-w-auth mx-auto w-full py-4">
        <h1 className="sr-only">Perfil</h1>
        <Card className="border-gray-200 bg-white shadow-none">
          <CardContent className="flex flex-col gap-6 p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <Avatar className="size-16">
                <AvatarFallback className="bg-gray-200 text-xl font-semibold text-gray-800">
                  {getInitials(currentName)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-0.5">
                <h2 className="text-lg font-semibold text-gray-800">{currentName}</h2>
                <p className="text-sm text-gray-500">{currentEmail}</p>
              </div>
            </div>

            <Separator className="bg-gray-200" />

            <form onSubmit={handleFormSubmit} noValidate className="flex flex-col gap-4">
              <FormField
                id="name"
                label="Nome completo"
                type="text"
                icon={UserRound}
                autoComplete="name"
                maxLength={NAME_MAX_LENGTH}
                error={errors.name?.message}
                {...register('name')}
              />

              <FormField
                id="email"
                label="E-mail"
                type="email"
                icon={Mail}
                value={currentEmail}
                hint={EMAIL_READONLY_HINT}
                disabled
                readOnly
              />

              <div className="mt-2 flex flex-col gap-3">
                <Button type="submit" className="w-full" disabled={isSaveDisabled}>
                  {isSubmitting && <Spinner />}
                  Salvar alterações
                </Button>

                <Button
                  type="button"
                  variant="destructive-outline"
                  className="w-full"
                  disabled={isSigningOut || isSubmitting}
                  onClick={handleSignOut}
                >
                  {isSigningOut ? <Spinner /> : <LogOut className="size-4" aria-hidden="true" />}
                  Sair da conta
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
