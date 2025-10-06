import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { IsOrderBy } from 'src/decorators/field-validate.decorator';

export class SearchNotificationDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  take?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  receiverId?: number;

  @IsOptional()
  @IsString()
  @IsOrderBy(['createdAt'])
  orderBy?: string;
}

export class CountNotificationDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  receiverId?: number;
}
