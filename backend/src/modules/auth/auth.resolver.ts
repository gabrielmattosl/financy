import { Arg, Ctx, Mutation, Query, Resolver } from 'type-graphql';
import { type GraphQLContext } from '../../context';
import { requireAuth } from '../../lib/auth-guard';
import { parseOrThrowValidation } from '../../lib/validation';
import { loginInputSchema, registerInputSchema, updateProfileInputSchema } from './auth.schemas';
import { AuthService } from './auth.service';
import { AuthPayload, LoginInput, RegisterInput, User } from './auth.types';

const MISSING_AUTH_SERVICE_ERROR = 'AuthService não configurado: informe prisma e jwt';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService?: AuthService) {}

  private getAuthService(): AuthService {
    if (!this.authService) {
      throw new Error(MISSING_AUTH_SERVICE_ERROR);
    }

    return this.authService;
  }

  @Query(() => User, {
    description: 'Retorna os dados da pessoa autenticada. Exige sessão.',
  })
  async me(@Ctx() context: GraphQLContext): Promise<User> {
    const userId = requireAuth(context);
    return this.getAuthService().getMe(userId);
  }

  @Mutation(() => AuthPayload, {
    description:
      'Cria uma nova conta de usuário e devolve o token JWT com os dados da conta. Pública.',
  })
  async register(@Arg('input', () => RegisterInput) input: RegisterInput): Promise<AuthPayload> {
    const authService = this.getAuthService();
    const validated = parseOrThrowValidation(registerInputSchema, input);
    return authService.register(validated);
  }

  @Mutation(() => AuthPayload, {
    description:
      'Autentica com e-mail e senha e devolve o token JWT com os dados da conta. Pública.',
  })
  async login(@Arg('input', () => LoginInput) input: LoginInput): Promise<AuthPayload> {
    const authService = this.getAuthService();
    const validated = parseOrThrowValidation(loginInputSchema, input);
    return authService.login(validated);
  }

  @Mutation(() => User, {
    description: 'Atualiza o nome da pessoa autenticada. Exige sessão.',
  })
  async updateProfile(
    @Arg('name', () => String) name: string,
    @Ctx() context: GraphQLContext,
  ): Promise<User> {
    const userId = requireAuth(context);
    const validated = parseOrThrowValidation(updateProfileInputSchema, { name });
    return this.getAuthService().updateProfile(userId, validated.name);
  }
}
