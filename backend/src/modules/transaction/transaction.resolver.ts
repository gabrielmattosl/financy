import { Arg, Ctx, ID, Int, Mutation, Query, Resolver } from 'type-graphql';
import { type GraphQLContext } from '../../context';
import { requireAuth } from '../../lib/auth-guard';
import { parseOrThrowValidation } from '../../lib/validation';
import {
  transactionFilterSchema,
  transactionInputSchema,
  transactionPageArgSchema,
} from './transaction.schemas';
import { TransactionService } from './transaction.service';
import {
  Transaction,
  TransactionFilter,
  TransactionInput,
  TransactionPage,
} from './transaction.types';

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

  @Query(() => TransactionPage)
  async transactions(
    @Ctx() context: GraphQLContext,
    @Arg('filter', () => TransactionFilter, { nullable: true })
    filter?: TransactionFilter | null,
    @Arg('page', () => Int, { nullable: true, defaultValue: 1 }) page = 1,
  ): Promise<TransactionPage> {
    const userId = requireAuth(context);
    const validatedPage = parseOrThrowValidation(transactionPageArgSchema, page);
    const validatedFilter = parseOrThrowValidation(transactionFilterSchema, filter ?? undefined);
    return this.getTransactionService().listTransactions(userId, validatedFilter, validatedPage);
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
