import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

export class CreatePatientDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.replace(/\D/g, '') : value,
  )
  @IsString()
  @Length(11, 11, { message: 'CPF deve conter 11 dígitos' })
  cpf!: string;

  @IsOptional()
  @IsString()
  susNumber?: string;

  @IsDateString()
  birthDate!: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
