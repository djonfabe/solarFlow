import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CheckCircle2, XCircle, Clock, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageProps {
  searchParams: { transaction_id?: string };
}

export default async function PaiementRetourPage({ searchParams }: PageProps) {
  const transactionId = searchParams.transaction_id;

  const paiement = transactionId
    ? await prisma.paiement.findUnique({ where: { transactionId } })
    : null;

  const statut = (paiement?.statut ?? "inconnu") as string;
  const plan = paiement?.plan ?? null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-amber-50 p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        <div className="flex justify-center mb-2">
          <div className="flex items-center gap-2 text-[#145523]">
            <Sun className="h-6 w-6 fill-[#D4A017] text-[#D4A017]" />
            <span className="text-lg font-bold">SolarFlow</span>
          </div>
        </div>

        {statut === "ACCEPTE" && (
          <>
            <CheckCircle2 className="h-16 w-16 text-[#145523] mx-auto my-6" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Paiement confirmé !</h1>
            <p className="text-gray-500 mb-2">
              Votre abonnement <strong>{plan}</strong> est actif.
            </p>
            <p className="text-sm text-gray-400 mb-8">
              Vous pouvez maintenant profiter de toutes les fonctionnalités de votre plan.
            </p>
            <Link href="/dashboard">
              <Button className="w-full bg-[#145523] hover:bg-[#0f3d1a] text-white">
                Accéder au tableau de bord
              </Button>
            </Link>
          </>
        )}

        {statut === "REFUSE" && (
          <>
            <XCircle className="h-16 w-16 text-red-500 mx-auto my-6" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Paiement refusé</h1>
            <p className="text-gray-500 mb-8">
              Le paiement n&apos;a pas pu être traité. Aucun montant n&apos;a été débité. Réessayez ou contactez le support.
            </p>
            <div className="flex flex-col gap-3">
              <Link href="/dashboard/abonnement">
                <Button className="w-full bg-[#145523] hover:bg-[#0f3d1a] text-white">Réessayer</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full">Retour au tableau de bord</Button>
              </Link>
            </div>
          </>
        )}

        {(statut === "EN_ATTENTE" || statut === "inconnu") && (
          <>
            <Clock className="h-16 w-16 text-amber-500 mx-auto my-6 animate-pulse" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Paiement en cours…</h1>
            <p className="text-gray-500 mb-2">
              Votre paiement est en cours de vérification. Cela peut prendre quelques minutes.
            </p>
            <p className="text-sm text-gray-400 mb-8">
              Votre plan sera mis à jour automatiquement dès confirmation. Vous pouvez fermer cette page.
            </p>
            <Link href="/dashboard">
              <Button className="w-full bg-[#145523] hover:bg-[#0f3d1a] text-white">
                Retour au tableau de bord
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
