import { Field, Float, ObjectType } from 'type-graphql';
import { Category } from '../category/category.types';
import { Transaction } from '../transaction/transaction.types';

@ObjectType()
export class DashboardSummary {
  @Field(() => Float)
  balanceCents!: number;

  @Field(() => Float)
  monthIncomeCents!: number;

  @Field(() => Float)
  monthExpenseCents!: number;

  @Field(() => [Transaction])
  recent!: Transaction[];

  @Field(() => [Category])
  categories!: Category[];
}
