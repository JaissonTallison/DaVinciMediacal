import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export enum ConsultationOutcomeDto {
  ALTA = 'ALTA',
  OBSERVACAO = 'OBSERVACAO',
  INTERNACAO = 'INTERNACAO',
}

export class PrescriptionItemDto {
  @IsString()
  medication!: string;

  @IsString()
  route!: string;

  @IsOptional()
  @IsString()
  dosage?: string;

  @IsOptional()
  @IsString()
  quantity?: string;
}

export class ExamRequestDto {
  @IsString()
  examName!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CertificateDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  daysOff?: number;

  @IsOptional()
  @IsString()
  cid?: string;

  @IsOptional()
  @IsString()
  content?: string;
}

export class CompleteAttendanceDto {
  @IsEnum(ConsultationOutcomeDto)
  outcome!: ConsultationOutcomeDto;

  @IsString()
  notes!: string;

  @IsOptional()
  @IsString()
  diagnosisCid?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  medications?: PrescriptionItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExamRequestDto)
  examRequests?: ExamRequestDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CertificateDto)
  certificate?: CertificateDto;

  @ValidateIf((dto: CompleteAttendanceDto) => dto.outcome === 'INTERNACAO')
  @IsString()
  requestedWard?: string;

  @IsOptional()
  @IsString()
  reportContent?: string;
}
