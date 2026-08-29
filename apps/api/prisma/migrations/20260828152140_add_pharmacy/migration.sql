-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'FARMACEUTICO';

-- AlterTable
ALTER TABLE "PrescriptionItem" ADD COLUMN     "dispensed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "dispensedAt" TIMESTAMP(3),
ADD COLUMN     "dispensedById" TEXT;

-- AddForeignKey
ALTER TABLE "PrescriptionItem" ADD CONSTRAINT "PrescriptionItem_dispensedById_fkey" FOREIGN KEY ("dispensedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

