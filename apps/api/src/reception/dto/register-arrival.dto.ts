import { IsString } from 'class-validator';

export class RegisterArrivalDto {
  @IsString()
  patientId!: string;
}
