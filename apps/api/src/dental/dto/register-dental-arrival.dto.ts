import { IsOptional, IsString } from 'class-validator';

export class RegisterDentalArrivalDto {
  @IsString()
  patientId!: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
