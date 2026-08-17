-- CreateEnum
CREATE TYPE "ArrivalType" AS ENUM ('ESPONTANEA', 'RETORNO_AGENDADO', 'ENCAMINHAMENTO', 'AMBULANCIA_EMERGENCIA');

-- AlterTable
ALTER TABLE "Encounter" ADD COLUMN     "arrivalType" "ArrivalType" NOT NULL DEFAULT 'ESPONTANEA',
ADD COLUMN     "receptionNotes" TEXT;

-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "medicalRecordNumber" TEXT;

