-- CreateEnum
CREATE TYPE "DentalDemandType" AS ENUM ('LIVRE', 'AGENDADA');

-- CreateEnum
CREATE TYPE "DentalEncounterStatus" AS ENUM ('AGUARDANDO', 'EM_ATENDIMENTO', 'FINALIZADO');

-- CreateEnum
CREATE TYPE "DentalAppointmentStatus" AS ENUM ('AGENDADO', 'ATENDIDO', 'CANCELADO');

-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'DENTISTA';

-- CreateTable
CREATE TABLE "DentalEncounter" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "demandType" "DentalDemandType" NOT NULL,
    "status" "DentalEncounterStatus" NOT NULL DEFAULT 'AGUARDANDO',
    "reason" TEXT,
    "arrivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "dentistId" TEXT,
    "procedure" TEXT,
    "teeth" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DentalEncounter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DentalAppointment" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "dentistId" TEXT,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "status" "DentalAppointmentStatus" NOT NULL DEFAULT 'AGENDADO',
    "encounterId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DentalAppointment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DentalEncounter_status_idx" ON "DentalEncounter"("status");

-- CreateIndex
CREATE UNIQUE INDEX "DentalAppointment_encounterId_key" ON "DentalAppointment"("encounterId");

-- CreateIndex
CREATE INDEX "DentalAppointment_scheduledAt_idx" ON "DentalAppointment"("scheduledAt");

-- AddForeignKey
ALTER TABLE "DentalEncounter" ADD CONSTRAINT "DentalEncounter_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DentalEncounter" ADD CONSTRAINT "DentalEncounter_dentistId_fkey" FOREIGN KEY ("dentistId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DentalAppointment" ADD CONSTRAINT "DentalAppointment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DentalAppointment" ADD CONSTRAINT "DentalAppointment_dentistId_fkey" FOREIGN KEY ("dentistId") REFERENCES "Professional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DentalAppointment" ADD CONSTRAINT "DentalAppointment_encounterId_fkey" FOREIGN KEY ("encounterId") REFERENCES "DentalEncounter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

