import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, CreditCard, Clock } from "lucide-react";
import BoutonUpgrade from "@/components/paiement/bouton-upgrade";
import MoyensPaiement from "@/components/paiement/moyens-paiement";
import { PLANS_TARIFS } from "@/lib/cinetpay";

const PLAN_FEATURES: Record<string, string[]> = {
  DECOUVERTE: ["3 projets actifs", "5 DOCX/mois", "Watermark SolarFlow", "1 utilisateur"],
  SOLO: ["20 projets actifs", "30 DOCX/mois", "Branding personnalisé", "1 utilisateur"],
  PRO: ["Projets illimités", "DOCX illimités", "Branding personnalisé", "3 utilisateurs", "Support WhatsApp"],
  EQUIPE: ["Projets illimités", "DOCX illimités", "Branding personnalisé", "10 utilisateurs", "Support dédié"],
};

const PLAN_COLORS: Record<string, string> = {
  DECOUVERTE: "bg-gray-100 text-gray-700",
  SOLO: "bg-blue-100 text-blue-700",
  PRO: "bg-[#145523] text-white",
  EQUIPE: "bg-purple-100 text-purple-700",
};

function formatFcfa(n: number) {
  return n.toLocaleString("fr-FR") + " FCFA";
}

export default async function AbonnementPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const org = await getOrCreateOrg(user.id, user.email!);

  const paiements = await prisma.paiement.findMany({
    where: { organizationId: org.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const isExpired = org.planExpiresAt && new Date(org.planExpiresAt) < new Date();
  const expiresInDays = org.planExpiresAt
    ? Math.ceil((new Date(org.planExpiresAt).getTime() - Date.now()) / 86_400_000)
    : null;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Abonnement</h1>
        <p className="text-gray-500 text-sm mt-1">Gérez votre plan et votre facturation.</p>
      </div>

      {/* Plan actuel */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-[#145523]" />
            Plan actuel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${PLAN_COLORS[org.plan] ?? PLAN_COLORS.DECOUVERTE}`}>
                  {org.plan.charAt(0) + org.plan.slice(1).toLowerCase()}
                </span>
                {isExpired && <Badge variant="destructive">Expiré</Badge>}
                {!isExpired && expiresInDays !== null && expiresInDays <= 7 && (
                  <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                    Expire dans {expiresInDays}j
                  </Badge>
                )}
              </div>
              {org.planExpiresAt && !isExpired && (
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Valide jusqu&apos;au {new Date(org.planExpiresAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              )}
              <ul className="mt-3 space-y-1">
                {(PLAN_FEATURES[org.plan] ?? PLAN_FEATURES.DECOUVERTE).map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#145523] shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            {(org.plan === "DECOUVERTE" || org.plan === "SOLO") && (
              <div className="flex flex-col gap-2">
                <BoutonUpgrade
                  plan="PRO"
                  periode="MENSUEL"
                  label="Passer au Pro — 75 000 FCFA/mois"
                  className="bg-[#145523] hover:bg-[#0f3d1a] text-white"
                />
                <BoutonUpgrade
                  plan="PRO"
                  periode="ANNUEL"
                  label="Pro annuel — 720 000 FCFA/an (−20%)"
                  variant="outline"
                />
              </div>
            )}
            {org.plan === "PRO" && (
              <BoutonUpgrade
                plan="EQUIPE"
                periode="MENSUEL"
                label="Passer au plan Équipe"
                variant="outline"
              />
            )}
          </div>
          <MoyensPaiement className="mt-5 pt-4 border-t border-gray-100" />
        </CardContent>
      </Card>

      {/* Comparatif plans */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Comparer les plans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-4">
            {(Object.entries(PLANS_TARIFS) as [keyof typeof PLANS_TARIFS, typeof PLANS_TARIFS[keyof typeof PLANS_TARIFS]][]).map(([key, tarif]) => {
              const isCurrentPlan = org.plan === key;
              return (
                <div
                  key={key}
                  className={`rounded-xl border p-4 flex flex-col gap-3 ${isCurrentPlan ? "border-[#145523] bg-green-50" : "border-gray-200"}`}
                >
                  <div>
                    <p className="font-semibold text-gray-900">{tarif.label}</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                      {formatFcfa(tarif.mensuel)}<span className="text-sm font-normal text-gray-400">/mois</span>
                    </p>
                    <p className="text-xs text-gray-400">{formatFcfa(tarif.annuel)}/an (−20%)</p>
                  </div>
                  <ul className="space-y-1 flex-1">
                    {PLAN_FEATURES[key]?.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-gray-600">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#145523] shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {isCurrentPlan ? (
                    <div className="text-center text-xs font-medium text-[#145523] py-1">Plan actuel</div>
                  ) : (
                    <BoutonUpgrade
                      plan={key}
                      size="sm"
                      className="bg-[#145523] hover:bg-[#0f3d1a] text-white w-full"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Historique paiements */}
      {paiements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Historique des paiements</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Plan</th>
                  <th className="pb-3 font-medium">Période</th>
                  <th className="pb-3 font-medium text-right">Montant</th>
                  <th className="pb-3 font-medium text-right">Statut</th>
                </tr>
              </thead>
              <tbody>
                {paiements.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3 text-gray-500">
                      {new Date(p.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="py-3 font-medium">{p.plan.charAt(0) + p.plan.slice(1).toLowerCase()}</td>
                    <td className="py-3 text-gray-500">{p.periode === "ANNUEL" ? "Annuel" : "Mensuel"}</td>
                    <td className="py-3 text-right font-mono">{formatFcfa(p.montant)}</td>
                    <td className="py-3 text-right">
                      {p.statut === "ACCEPTE" && <Badge className="bg-green-100 text-green-700 font-medium">Payé</Badge>}
                      {p.statut === "EN_ATTENTE" && <Badge variant="secondary">En attente</Badge>}
                      {p.statut === "REFUSE" && <Badge variant="destructive">Refusé</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
