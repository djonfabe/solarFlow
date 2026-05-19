-- CreateEnum
CREATE TYPE "OrgStatus" AS ENUM ('EN_ATTENTE', 'ACTIVE', 'SUSPENDU');

-- AlterTable
ALTER TABLE "Organization" ADD COLUMN     "montantAbonnementFcfa" DOUBLE PRECISION,
ADD COLUMN     "status" "OrgStatus" NOT NULL DEFAULT 'EN_ATTENTE';
