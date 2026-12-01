import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

const ROLES = [
  'ADMIN',
  'RECEPCIONISTA',
  'ENFERMEIRO',
  'MEDICO',
  'GESTOR',
  'FARMACEUTICO',
  'DENTISTA',
];

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsIn(ROLES)
  role!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(7)
  level?: number;

  @IsOptional()
  @IsString()
  professionalId?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
