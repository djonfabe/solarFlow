-- CreateTable
CREATE TABLE "PlanConfig" (
    "plan" "Plan" NOT NULL,
    "label" TEXT NOT NULL,
    "prixMensuelFcfa" INTEGER NOT NULL,
    "prixAnnuelFcfa" INTEGER NOT NULL,
    "dureeJoursMensuel" INTEGER NOT NULL DEFAULT 30,
    "dureeJoursAnnuel" INTEGER NOT NULL DEFAULT 365,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanConfig_pkey" PRIMARY KEY ("plan")
);
