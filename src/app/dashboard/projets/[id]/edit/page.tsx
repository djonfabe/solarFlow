import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import FormulaireEditionProjet from "@/components/projets/formulaire-edition-projet";

export default async function EditProjetPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const org = await getOrCreateOrg(user.id, user.email!);
  const projet = await prisma.project.findFirst({
    where: { id: params.id, organizationId: org.id },
  });
  if (!projet) notFound();

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href={`/dashboard/projets/${projet.id}`}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4" /> Retour au projet
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Modifier le projet</h1>
        <p className="text-sm text-gray-500 mt-1">{projet.clientName} · {projet.city}</p>
      </div>

      <FormulaireEditionProjet projet={{
        id: projet.id,
        clientName: projet.clientName,
        clientContact: projet.clientContact,
        city: projet.city,
        projectType: projet.projectType,
        systemType: projet.systemType,
        autonomyDays: projet.autonomyDays,
        notes: projet.notes,
        panelWp: projet.panelWp,
        batteryChemistry: projet.batteryChemistry,
        batimentType: projet.batimentType,
        toitureType: projet.toitureType,
        toitureOrientation: projet.toitureOrientation,
        surfaceDisponible: projet.surfaceDisponible,
        sourceEnergie: projet.sourceEnergie,
        reseauAmpere: projet.reseauAmpere,
        reseauPhase: projet.reseauPhase,
        groupePuissanceKva: projet.groupePuissanceKva,
        salleTechnique: projet.salleTechnique,
        salleTechniqueDetails: projet.salleTechniqueDetails,
        factureElectriqueFcfa: projet.factureElectriqueFcfa,
      }} />
    </div>
  );
}
