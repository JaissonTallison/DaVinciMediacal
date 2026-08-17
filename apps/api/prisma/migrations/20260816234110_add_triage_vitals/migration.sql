-- AlterTable
ALTER TABLE "Triage" ADD COLUMN     "allergies" TEXT,
ADD COLUMN     "bloodPressure" TEXT,
ADD COLUMN     "chiefComplaint" TEXT,
ADD COLUMN     "heartRate" INTEGER,
ADD COLUMN     "height" DOUBLE PRECISION,
ADD COLUMN     "oxygenSaturation" INTEGER,
ADD COLUMN     "respiratoryRate" INTEGER,
ADD COLUMN     "temperature" DOUBLE PRECISION,
ADD COLUMN     "weight" DOUBLE PRECISION;

