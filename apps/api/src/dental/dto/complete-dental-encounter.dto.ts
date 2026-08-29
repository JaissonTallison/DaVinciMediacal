import { IsOptional, IsString } from 'class-validator';

export class CompleteDentalEncounterDto {
  @IsString()
  procedure!: string;

  @IsOptional()
  @IsString()
  teeth?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
