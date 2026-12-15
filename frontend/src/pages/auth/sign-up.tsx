import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn, Mail, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { FormField } from '@/components/form-field';
import { OrDivider } from '@/components/or-divider';
import { PasswordField } from '@/components/password-field';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { REGISTER_MUTATION } from '@/graphql/register';
import type { RegisterMutationData, RegisterMutationVariables } from '@/graphql/types';
import { ERROR_MESSAGES, ROUTES } from '@/lib/constants';
import {
  getGraphQLErrorCode,
  getValidationFieldErrors,
  GRAPHQL_ERROR_CODES,
} from '@/lib/graphql-errors';
import { type SignUpFormData, signUpSchema } from '@/pages/auth/auth.schemas';
import { useAuthStore } from '@/store/auth';

const SIGN_UP_FIELDS = new Set(['name', 'email', 'password']);

export function SignUp() {
  const setSession = useAuthStore((state) => state.setSession);
  const [registerAccount] = useMutation<RegisterMutationData, RegisterMutationVariables>(
    REGISTER_MUTATION,
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  async function onSubmit(data: SignUpFormData) {
    try {
      const { data: response } = await registerAccount({
        variables: {
          input: {
            name: data.name,
            email: data.email,
            password: data.password,
          },
        },
      });

      if (!response?.register) {
        toast.error(ERROR_MESSAGES.internal);
        return;
      }

      setSession(response.register.token, response.register.user, false);
    } catch (error) {
      const code = getGraphQLErrorCode(error);

      if (code === GRAPHQL_ERROR_CODES.emailTaken) {
        setError('email', { message: ERROR_MESSAGES.emailTaken });
        return;
      }

      if (code === GRAPHQL_ERROR_CODES.validation) {
        const fieldErrors = getValidationFieldErrors(error);
        let appliedAny = false;

        for (const fieldError of fieldErrors) {
          if (SIGN_UP_FIELDS.has(fieldError.field)) {
            setError(fieldError.field as 'name' | 'email' | 'password', {
              message: fieldError.message,
            });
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
      <title>Criar conta | Financy</title>

      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-bold text-gray-800">Criar conta</h1>
        <p className="text-sm text-gray-600">Comece a controlar suas finanças ainda hoje</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField
          id="name"
          label="Nome completo"
          type="text"
          icon={UserRound}
          placeholder="Seu nome completo"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />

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
          hint="A senha deve ter no mínimo 8 caracteres"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          Cadastrar
        </Button>
      </form>

      <OrDivider />

      <div className="flex flex-col gap-3">
        <p className="text-center text-sm text-gray-600">Já tem uma conta?</p>
        <Button variant="outline" className="w-full" asChild>
          <Link to={ROUTES.home}>
            <LogIn />
            Fazer login
          </Link>
        </Button>
      </div>
    </div>
  );
}
