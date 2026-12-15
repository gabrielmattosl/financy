import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, UserRoundPlus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { FormField } from '@/components/form-field';
import { OrDivider } from '@/components/or-divider';
import { PasswordField } from '@/components/password-field';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { LOGIN_MUTATION } from '@/graphql/login';
import type { LoginMutationData, LoginMutationVariables } from '@/graphql/types';
import { ERROR_MESSAGES, ROUTES } from '@/lib/constants';
import {
  getGraphQLErrorCode,
  getValidationFieldErrors,
  GRAPHQL_ERROR_CODES,
} from '@/lib/graphql-errors';
import { type SignInFormData, signInSchema } from '@/pages/auth/auth.schemas';
import { useAuthStore } from '@/store/auth';

const SIGN_IN_FIELDS = new Set(['email', 'password']);

export function SignIn() {
  const [credentialsError, setCredentialsError] = useState<string | null>(null);
  const setSession = useAuthStore((state) => state.setSession);
  const [login] = useMutation<LoginMutationData, LoginMutationVariables>(LOGIN_MUTATION);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: false,
    },
  });

  async function onSubmit(data: SignInFormData) {
    setCredentialsError(null);

    try {
      const { data: response } = await login({
        variables: {
          input: {
            email: data.email,
            password: data.password,
          },
        },
      });

      if (!response?.login) {
        toast.error(ERROR_MESSAGES.internal);
        return;
      }

      setSession(response.login.token, response.login.user, data.remember);
    } catch (error) {
      const code = getGraphQLErrorCode(error);

      if (code === GRAPHQL_ERROR_CODES.invalidCredentials) {
        setCredentialsError(ERROR_MESSAGES.invalidCredentials);
        return;
      }

      if (code === GRAPHQL_ERROR_CODES.validation) {
        const fieldErrors = getValidationFieldErrors(error);
        let appliedAny = false;

        for (const fieldError of fieldErrors) {
          if (SIGN_IN_FIELDS.has(fieldError.field)) {
            setError(fieldError.field as 'email' | 'password', { message: fieldError.message });
            appliedAny = true;
          }
        }

        if (appliedAny) {
          return;
        }
      }

      toast.error(ERROR_MESSAGES.internal);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <title>Fazer login | Financy</title>

      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-bold text-gray-800">Fazer login</h1>
        <p className="text-sm text-gray-600">Entre na sua conta para continuar</p>
      </div>

      {credentialsError && (
        <Alert variant="destructive" className="border-danger/30 bg-red-light text-danger">
          <AlertDescription className="text-danger">{credentialsError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField
          id="email"
          label="E-mail"
          type="email"
          icon={Mail}
          placeholder="mail@exemplo.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordField
          id="password"
          label="Senha"
          placeholder="Digite sua senha"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Controller
              name="remember"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="remember"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                />
              )}
            />
            <Label htmlFor="remember" className="cursor-pointer font-normal text-gray-700">
              Lembrar-me
            </Label>
          </div>

          <button
            type="button"
            onClick={() => toast.info(ERROR_MESSAGES.comingSoon)}
            className="text-brand-base hover:text-brand-dark focus-visible:ring-brand-base rounded-sm text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
          >
            Recuperar senha
          </button>
        </div>

        <Button type="submit" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          Entrar
        </Button>
      </form>

      <OrDivider />

      <div className="flex flex-col gap-3">
        <p className="text-center text-sm text-gray-600">Ainda não tem uma conta?</p>
        <Button variant="outline" className="w-full" asChild>
          <Link to={ROUTES.signUp}>
            <UserRoundPlus />
            Criar conta
          </Link>
        </Button>
      </div>
    </div>
  );
}
