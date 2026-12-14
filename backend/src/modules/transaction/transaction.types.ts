import 'reflect-metadata';
import { Field, ID, InputType, Int, ObjectType, registerEnumType } from 'type-graphql';
import { Category } from '../category/category.types';
import { TransactionType } from './transaction.schemas';

export { TransactionType };

registerEnumType(TransactionType, { name: 'TransactionType' });

@ObjectType()
export class Transaction {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  description!: string;

  @Field(() => Int)
  amountCents!: number;

  @Field(() => TransactionType)
  type!: TransactionType;

  @Field(() => String)
  date!: string;

  @Field(() => Category, { nullable: true })
  category?: Category | null;
}

@InputType()
export class TransactionInput {
  @Field(() => String)
  description!: string;

  @Field(() => Int)
  amountCents!: number;

  @Field(() => TransactionType)
  type!: TransactionType;

  @Field(() => String)
  date!: string;

  @Field(() => ID)
  categoryId!: string;
}

@InputType()
export class TransactionFilter {
  @Field(() => String, { nullable: true })
  search?: string | null;

  @Field(() => TransactionType, { nullable: true })
  type?: TransactionType | null;

  @Field(() => ID, { nullable: true })
  categoryId?: string | null;

  @Field(() => Boolean, { nullable: true })
  uncategorized?: boolean | null;

  @Field(() => Int, { nullable: true })
  month?: number | null;

  @Field(() => Int, { nullable: true })
  year?: number | null;
}

@ObjectType()
export class TransactionPage {
  @Field(() => [Transaction])
  items!: Transaction[];

  @Field(() => Int)
  total!: number;

  @Field(() => Int)
  page!: number;

  @Field(() => Int)
  pageSize!: number;

  @Field(() => Int)
  totalPages!: number;
}
