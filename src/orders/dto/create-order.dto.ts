import { Type } from 'class-transformer';
import { IsArray, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

export class CreateOrderItemDto {
  @IsInt()
  @Min(1)
  book_id: number;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreatePaymentDto {
  @IsString()
  @IsNotEmpty()
  method: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount_paid: number;
}

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  customer_name: string;

  @IsOptional()
  @IsString()
  customer_phone?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @ValidateNested()
  @Type(() => CreatePaymentDto)
  payment: CreatePaymentDto;
}
