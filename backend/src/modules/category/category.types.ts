import 'reflect-metadata';
import { Field, Float, ID, InputType, Int, ObjectType, registerEnumType } from 'type-graphql';
import { CategoryColor, CategoryIcon } from './category.schemas';

export { CategoryColor, CategoryIcon };

registerEnumType(CategoryIcon, { name: 'CategoryIcon' });
registerEnumType(CategoryColor, { name: 'CategoryColor' });

@ObjectType()
export class Category {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  title!: string;

  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field(() => CategoryIcon)
  icon!: CategoryIcon;

  @Field(() => CategoryColor)
  color!: CategoryColor;

  @Field(() => Int)
  transactionCount!: number;

  @Field(() => Float)
  balanceCents!: number;
}

@InputType()
export class CategoryInput {
  @Field(() => String)
  title!: string;

  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field(() => CategoryIcon)
  icon!: CategoryIcon;

  @Field(() => CategoryColor)
  color!: CategoryColor;
}
