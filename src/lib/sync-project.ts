import { prisma } from "./prisma";
import { calculerBilan } from "./dimensionnement";
import type { ApplianceV2 } from "./dimensionnement";

export async function syncDailyConsumption(projectId: string): Promise<void> {
  const appareils = await prisma.appliance.findMany({ where: { projectId } });
  const bilan = calculerBilan(
    appareils.map((a): ApplianceV2 => ({
      label: a.label,
      powerWatts: a.powerWatts,
      quantity: a.quantity,
      facteurSimultaneite: a.facteurSimultaneite,
      heuresJour: a.heuresJour,
      nbAppareilsNuit: a.nbAppareilsNuit,
      heuresNuit: a.heuresNuit,
      hoursPerDay: a.hoursPerDay,
      isNightUse: a.isNightUse,
    }))
  );
  await prisma.project.update({
    where: { id: projectId },
    data: { dailyConsumption: bilan.energieTotale_kWh },
  });
}
