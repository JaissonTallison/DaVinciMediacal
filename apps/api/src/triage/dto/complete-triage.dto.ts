import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export enum RiskLevelDto {
  VERMELHO = 'VERMELHO',
  LARANJA = 'LARANJA',
  AMARELO = 'AMARELO',
  VERDE = 'VERDE',
  AZUL = 'AZUL',
}

export class CompleteTriageDto {
  @IsEnum(RiskLevelDto)
  riskLevel!: RiskLevelDto;

  @IsOptional()
  @IsString()
  professionalId?: string;

  @IsString()
  chiefComplaint!: string;

  @IsOptional()
  @IsString()
  bloodPressure?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  temperature?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  heartRate?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  respiratoryRate?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  oxygenSaturation?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  weight?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsString()
  allergies?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
