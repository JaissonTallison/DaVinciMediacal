import { IsEnum, IsOptional, IsString } from 'class-validator';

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
  notes?: string;
}
