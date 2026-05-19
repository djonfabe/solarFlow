import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FolderOpen, FileText, TrendingUp, MapPin, Zap, Clock, Send, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";
import ChecklistDemarrage from "@/components/onboarding/checklist-demarrage";

const STATUS_COLORS: Record<string, string> = {
  BROUILLON: "bg-gray-100 text-gray-600",
  ENVOYE: "bg-blue-100 text-blue-700",
  SIGNE: "bg-green-100 text-green-700",
  PERDU: "bg-red-100 text-red-600",
};
const STATUS_LABELS: Record<string, string> = {
  BROUILLON: "Brouillon", ENVOYE: "Envoyé", SIGNE: "Signé", PERDU: "Perdu",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const org = await getOrCreateOrg(
    user.id,
    user.email!,
    user.user_metadata?.org_name,
    user.user_metadata?.full_name
  );

  const [projets, versionsCount, statusCounts, totalSigne] = await Promise.all([
    prisma.project.findMany({
      where: { organizationId: org.id },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.projectVersion.count({
      where: { project: { organizationId: org.id } },
    }),
    prisma.project.groupBy({
      by: ["status"],
      where: { organizationId: org.id },
      _count: true,
    }),
    prisma.project.aggregate({
      where: { organizationId: org.id, status: "SIGNE" },
      _sum: { totalAmount: true },
    }),
  ]);

  const totalProjets = statusCounts.reduce((s, r) => s + r._count, 0);
  const countByStatus: Record<string, number> = {};
  statusCounts.forEach((r) => { countByStatus[r.status] = r._count; });

  const userName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Installateur";

  // Onboarding checklist steps
  const orgNomDefaut = !org.address && !org.phone && (org.name === user.email?.split("@")[0] || org.name === org.email?.split("@")[0]);
  const onboardingSteps = [
    {
      label: "Configurer votre profil entreprise",
      description: "Ajoutez votre logo, vos couleurs et vos coordonnées pour personnaliser vos propositions.",
      href: "/dashboard/parametres",
      done: !orgNomDefaut || !!org.address || !!org.phone || !!org.rccm,
    },
    {
      label: "Créer votre premier projet",
      description: "Renseignez les besoins d'un client et obtenez un dimensionnement en quelques minutes.",
      href: "/dashboard/projets/nouveau",
      done: totalProjets > 0,
    },
    {
      label: "Générer votre première proposition DOCX",
      description: "Téléchargez une proposition technique brandée prête à envoyer à votre client.",
      href: totalProjets > 0 ? `/dashboard/projets` : "/dashboard/projets/nouveau",
      done: versionsCount > 0,
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bonjour, {userName}</h1>
          <p className="text-gray-500 mt-1 text-sm">{org.name} · Plan {org.plan.charAt(0) + org.plan.slice(1).toLowerCase()}</p>
        </div>
        <Link href="/dashboard/projets/nouveau">
          <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white">
            <Plus className="mr-2 h-4 w-4" />
            Nouveau projet
          </Button>
        </Link>
      </div>

      <ChecklistDemarrage steps={onboardingSteps} />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="flex items-center gap-3 pt-5 pb-5">
            <div className="p-2.5 bg-green-100 rounded-lg">
              <FolderOpen className="h-5 w-5 text-[#145523]" />
            </div>
            <div>
              <p className="text-2xl font-bold leading-tight">{totalProjets}</p>
              <p className="text-xs text-gray-500">Projets</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-5 pb-5">
            <div className="p-2.5 bg-amber-100 rounded-lg">
              <FileText className="h-5 w-5 text-[#D4A017]" />
            </div>
            <div>
              <p className="text-2xl font-bold leading-tight">{versionsCount}</p>
              <p className="text-xs text-gray-500">Propositions</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-5 pb-5">
            <div className="p-2.5 bg-blue-100 rounded-lg">
              <Send className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold leading-tight">{countByStatus["ENVOYE"] ?? 0}</p>
              <p className="text-xs text-gray-500">Envoyés</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-5 pb-5">
            <div className="p-2.5 bg-emerald-100 rounded-lg">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xl font-bold leading-tight">
                {totalSigne._sum.totalAmount
                  ? (Math.round(totalSigne._sum.totalAmount / 1000)).toLocaleString("fr-FR") + "k"
                  : "0"}
              </p>
              <p className="text-xs text-gray-500">Signé (FCFA)</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Projets récents */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Projets récents</CardTitle>
                  <CardDescription>Les 5 derniers projets modifiés.</CardDescription>
                </div>
                <Link href="/dashboard/projets">
                  <Button variant="outline" size="sm">Voir tout</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {projets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="p-4 bg-gray-100 rounded-full mb-4">
                    <FolderOpen className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="font-semibold text-gray-700 mb-1">Aucun projet pour l&apos;instant</h3>
                  <p className="text-gray-500 text-sm mb-4 max-w-sm">
                    Créez votre premier projet pour commencer à générer des propositions.
                  </p>
                  <Link href="/dashboard/projets/nouveau">
                    <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white" size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Créer mon premier projet
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {projets.map((p) => (
                    <Link key={p.id} href={`/dashboard/projets/${p.id}`} className="block">
                      <div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-medium text-gray-900 truncate">{p.clientName}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${STATUS_COLORS[p.status] ?? ""}`}>
                              {STATUS_LABELS[p.status] ?? p.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.city}</span>
                            <span className="flex items-center gap-1"><Zap className="h-3 w-3" />{p.dailyConsumption.toFixed(1)} kWh/j</span>
                          </div>
                        </div>
                        <span className="text-xs text-gray-400 shrink-0 ml-3">
                          {new Date(p.updatedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Pipeline statuts */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pipeline</CardTitle>
              <CardDescription className="text-xs">Répartition par statut</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "BROUILLON", label: "Brouillon", icon: Clock, color: "text-gray-500", bg: "bg-gray-100" },
                { key: "ENVOYE", label: "Envoyé", icon: Send, color: "text-blue-600", bg: "bg-blue-100" },
                { key: "SIGNE", label: "Signé", icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" },
                { key: "PERDU", label: "Perdu", icon: XCircle, color: "text-red-500", bg: "bg-red-100" },
              ].map(({ key, label, icon: Icon, color, bg }) => {
                const count = countByStatus[key] ?? 0;
                const pct = totalProjets > 0 ? Math.round((count / totalProjets) * 100) : 0;
                return (
                  <Link key={key} href={`/dashboard/projets?status=${key}`} className="block">
                    <div className="flex items-center gap-3 group">
                      <div className={`p-1.5 rounded ${bg}`}>
                        <Icon className={`h-3.5 w-3.5 ${color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-gray-700">{label}</span>
                          <span className="text-xs text-gray-500">{count}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#145523] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          {/* Bannière plan */}
          {(() => {
            const expiresInDays = org.planExpiresAt
              ? Math.ceil((new Date(org.planExpiresAt).getTime() - Date.now()) / 86_400_000)
              : null;
            const expireBientot = expiresInDays !== null && expiresInDays <= 7 && expiresInDays >= 0;

            if (expireBientot) {
              return (
                <div className="flex flex-col gap-2 p-4 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-sm font-medium text-red-800">
                    ⚠ Votre plan {org.plan.charAt(0) + org.plan.slice(1).toLowerCase()} expire dans <strong>{expiresInDays} jour{expiresInDays > 1 ? "s" : ""}</strong>
                  </p>
                  <Link href="/dashboard/abonnement">
                    <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white mt-1">Renouveler maintenant</Button>
                  </Link>
                </div>
              );
            }

            if (org.plan === "DECOUVERTE") {
              return (
                <div className="flex flex-col gap-2 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <p className="text-sm font-medium text-amber-800">
                    Plan actuel : <Badge variant="secondary" className="bg-amber-100 text-amber-800">Découverte</Badge>
                  </p>
                  <p className="text-xs text-amber-600">3 projets · 5 DOCX/mois · Sans branding</p>
                  <Link href="/dashboard/abonnement">
                    <Button variant="outline" size="sm" className="border-amber-400 text-amber-700 hover:bg-amber-100 mt-1 w-full">
                      Passer au Pro — 75 000 FCFA/mois
                    </Button>
                  </Link>
                </div>
              );
            }
            return null;
          })()}
        </div>
      </div>
    </div>
  );
}
