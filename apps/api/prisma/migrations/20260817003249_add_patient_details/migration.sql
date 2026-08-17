-- CreateEnum
CREATE TYPE "PatientSex" AS ENUM ('MASCULINO', 'FEMININO', 'OUTRO');

-- CreateEnum
CREATE TYPE "PatientRace" AS ENUM ('BRANCA', 'PRETA', 'PARDA', 'AMARELA', 'INDIGENA', 'NAO_INFORMADA');

-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "cep" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "complement" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "motherName" TEXT,
ADD COLUMN     "neighborhood" TEXT,
ADD COLUMN     "number" TEXT,
ADD COLUMN     "race" "PatientRace",
ADD COLUMN     "rg" TEXT,
ADD COLUMN     "sex" "PatientSex",
ADD COLUMN     "state" TEXT,
ADD COLUMN     "street" TEXT;
