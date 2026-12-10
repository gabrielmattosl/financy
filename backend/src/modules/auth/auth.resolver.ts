import { Arg, Mutation, Resolver } from 'type-graphql';
import { parseOrThrowValidation } from '../../lib/validation';
import { loginInputSchema, registerInputSchema } from './auth.schemas';
import { AuthService } from './auth.service';
import { AuthPayload, LoginInput, RegisterInput } from './auth.types';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthPayload)
  async register(@Arg('input', () => RegisterInput) input: RegisterInput): Promise<AuthPayload> {
    const validated = parseOrThrowValidation(registerInputSchema, input);
    return this.authService.register(validated);
  }

  @Mutation(() => AuthPayload)
  async login(@Arg('input', () => LoginInput) input: LoginInput): Promise<AuthPayload> {
    const validated = parseOrThrowValidation(loginInputSchema, input);
    return this.authService.login(validated);
  }
}
