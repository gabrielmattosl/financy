import { Arg, Ctx, ID, Mutation, Resolver } from 'type-graphql';
import { type GraphQLContext } from '../../context';
import { requireAuth } from '../../lib/auth-guard';
import { parseOrThrowValidation } from '../../lib/validation';
import { transactionInputSchema } from './transaction.schemas';
import { TransactionService } from './transaction.service';
import { Transaction, TransactionInput } from './transaction.types';

const MISSING_TRANSACTION_SERVICE_ERROR = 'TransactionService não configurado: informe prisma';

@Resolver()
export class TransactionResolver {
  constructor(private readonly transactionService?: TransactionService) {}

  private getTransactionService(): TransactionService {
    if (!this.transactionService) {
      throw new Error(MISSING_TRANSACTION_SERVICE_ERROR);
    }

    return this.transactionService;
  }

  @Mutation(() => Transaction)
  async createTransaction(
    @Arg('input', () => TransactionInput) input: TransactionInput,
    @Ctx() context: GraphQLContext,
  ): Promise<Transaction> {
    const userId = requireAuth(context);
    const validated = parseOrThrowValidation(transactionInputSchema, input);
    return this.getTransactionService().createTransaction(userId, validated);
  }

  @Mutation(() => Transaction)
  async updateTransaction(
    @Arg('id', () => ID) id: string,
    @Arg('input', () => TransactionInput) input: TransactionInput,
    @Ctx() context: GraphQLContext,
  ): Promise<Transaction> {
    const userId = requireAuth(context);
    const validated = parseOrThrowValidation(transactionInputSchema, input);
    return this.getTransactionService().updateTransaction(userId, id, validated);
  }

  @Mutation(() => Boolean)
  async deleteTransaction(
    @Arg('id', () => ID) id: string,
    @Ctx() context: GraphQLContext,
  ): Promise<boolean> {
    const userId = requireAuth(context);
    return this.getTransactionService().deleteTransaction(userId, id);
  }
}
