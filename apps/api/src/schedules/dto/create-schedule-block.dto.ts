import { IsIn, IsUUID, Matches } from 'class-validator';

const DAYS_OF_WEEK = [
  'SEGUNDA',
  'TERCA',
  'QUARTA',
  'QUINTA',
  'SEXTA',
  'SABADO',
  'DOMINGO',
];

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export class CreateScheduleBlockDto {
  @IsUUID()
  professionalId!: string;

  @IsIn(DAYS_OF_WEEK)
  dayOfWeek!: string;

  @Matches(TIME_PATTERN, { message: 'Hora de início inválida' })
  startTime!: string;

  @Matches(TIME_PATTERN, { message: 'Hora de fim inválida' })
  endTime!: string;
}
