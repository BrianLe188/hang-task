import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { IsOrderBy } from 'src/decorators/field-validate.decorator';

export class SearchAttachmentDto {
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
  @IsString()
  pointerKey?: string;

  @IsOptional()
  @IsString()
  @IsOrderBy(['createdAt'])
  orderBy?: string;
}
