import { IsEnum, IsOptional, IsString } from 'class-validator';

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
}
