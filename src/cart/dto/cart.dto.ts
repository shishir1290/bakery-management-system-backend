import { IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class AddToCartDto {
  @IsString()
  productId: string;

  @IsNumber()
  @Type(() => Number)
  @Min(1)
  quantity: number;
}

export class UpdateCartItemDto {
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  quantity: number;
}
