-- AlterTable
ALTER TABLE "Hospital" DROP COLUMN "address",
ADD COLUMN     "cep" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "cnes" TEXT,
ADD COLUMN     "complement" TEXT,
ADD COLUMN     "corporateName" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "neighborhood" TEXT,
ADD COLUMN     "number" TEXT,
ADD COLUMN     "state" TEXT,
ADD COLUMN     "street" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Hospital_cnes_key" ON "Hospital"("cnes");

