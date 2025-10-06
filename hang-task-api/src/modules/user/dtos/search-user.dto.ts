import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { IsOrderBy } from 'src/decorators/field-validate.decorator';

export class SearchUserDto {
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

  name?: string;
  email?: string;

  @IsOptional()
  @IsString()
  @IsOrderBy(['name', 'email', 'createdAt'])
  orderBy?: string;
}
