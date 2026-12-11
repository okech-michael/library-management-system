import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { Type } from "class-transformer";

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  author!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(20)
  isbn!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  totalCopies!: number;

  @IsUUID()
  genreId!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(new Date().getFullYear() + 1)
  publishedYear?: number;
}
