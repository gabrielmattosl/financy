import { Query, Resolver } from 'type-graphql';

// TEMPORÁRIO F2: remover quando os resolvers de auth forem adicionados na F2.
@Resolver()
export class PingResolver {
  @Query(() => String)
  ping(): string {
    return 'pong';
  }
}
