import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateDentalAppointmentDto {
  @IsString()
  patientId!: string;

  @IsOptional()
  @IsString()
  dentistId?: string;

  @IsDateString()
  scheduledAt!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
