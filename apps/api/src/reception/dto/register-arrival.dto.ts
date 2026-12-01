import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export enum ArrivalTypeDto {
  ESPONTANEA = 'ESPONTANEA',
  RETORNO_AGENDADO = 'RETORNO_AGENDADO',
  ENCAMINHAMENTO = 'ENCAMINHAMENTO',
  AMBULANCIA_EMERGENCIA = 'AMBULANCIA_EMERGENCIA',
}

export class RegisterArrivalDto {
  @IsString()
  patientId!: string;

  @IsOptional()
  @IsEnum(ArrivalTypeDto)
  arrivalType?: ArrivalTypeDto;

  @IsOptional()
  @IsString()
  receptionNotes?: string;

  /**
   * Data/hora real da chegada, para lançamento retroativo (ex.: registros
   * feitos em papel durante indisponibilidade do sistema). Somente ADMIN.
   */
  @IsOptional()
  @IsDateString()
  arrivedAt?: string;
}
