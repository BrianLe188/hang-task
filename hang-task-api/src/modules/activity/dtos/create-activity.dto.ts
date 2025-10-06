import { Type } from 'class-transformer';
import { IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateActivityDto {
  @IsString()
  type: string;

  @IsNumber()
  @Type(() => Number)
  taskId: number;

  @IsOptional()
  @IsObject()
  extra?: object;
}
