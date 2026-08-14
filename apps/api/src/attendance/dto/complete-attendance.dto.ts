import { IsEnum, IsOptional, IsString, ValidateIf } from 'class-validator';

export enum ConsultationOutcomeDto {
  ALTA = 'ALTA',
  OBSERVACAO = 'OBSERVACAO',
  INTERNACAO = 'INTERNACAO',
}

export class CompleteAttendanceDto {
  @IsEnum(ConsultationOutcomeDto)
  outcome!: ConsultationOutcomeDto;

  @IsOptional()
  @IsString()
  notes?: string;

  @ValidateIf((dto: CompleteAttendanceDto) => dto.outcome === 'INTERNACAO')
  @IsString()
  requestedWard?: string;

  @IsOptional()
  @IsString()
  reportContent?: string;
}
