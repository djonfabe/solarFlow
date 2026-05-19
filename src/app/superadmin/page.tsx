import { createClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/superadmin";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Building2, FileText, TrendingUp, MessageSquare, Users, CreditCard } from "lucide-react";

const PLAN_PRIX_MENSUEL: Record<string, number> = {
  DECOUVERTE: 0,
  SOLO: 25_000,
  PRO: 75_000,
  EQUIPE: 180_000,
  ENTREPRISE: 500_000,
};

function formatFcfa(n: number) {
  return n.toLocaleString("fr-FR") + " FCFA";
}

export default async function SuperAdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isSuperAdmin(user.email)) redirect("/dashboard");

  const [
    orgsParPlan,
    totalProjets,
    totalVersions,
    totalFeedbacks,
    derniersInscrits,
    paiementsAcceptes,
  ] = await Promise.all([
    prisma.organization.groupBy({ by: ["plan"], _count: { id: true } }),
    prisma.project.count(),
    prisma.projectVersion.count(),
    prisma.feedback.count(),
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { _count: { select: { projects: true } } },
    }),
    prisma.paiement.findMany({
      where: { statut: "ACCEPTE" },
      select: { montant: true, plan: true },
    }),
  ]);

  const totalOrgs = orgsParPlan.reduce((s, g) => s + g._count.id, 0);
  const mrrEstime = orgsParPlan.reduce((s, g) => s + g._count.id * (PLAN_PRIX_MENSUEL[g.plan] ?? 0), 0);
  const revenuTotal = paiementsAcceptes.reduce((s, p) => s + p.montant, 0);

  const planCount: Record<string, number> = {};
  orgsParPlan.forEach((g) => { planCount[g.plan] = g._count.id; });

  const PLAN_COLORS: Record<string, string> = {
    DECOUVERTE: "bg-gray-700 text-gray-200",
    SOLO: "bg-blue-900 text-blue-200",
    PRO: "bg-green-900 text-green-200",
    EQUIPE: "bg-purple-900 text-purple-200",
    ENTREPRISE: "bg-amber-900 text-amber-200",
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Vue d&apos;ensemble de la plateforme SolarFlow</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Organisations", value: totalOrgs, icon: Building2, color: "text-blue-400" },
          { label: "Projets créés", value: totalProjets, icon: FileText, color: "text-green-400" },
          { label: "DOCX générés", value: totalVersions, icon: FileText, color: "text-amber-400" },
          { label: "Feedbacks", value: totalFeedbacks, icon: MessageSquare, color: "text-purple-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Revenus */}
      <div className="grid lg:grid-cols-2 gap-4 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-4 w-4 text-green-400" />
            <p className="text-xs text-gray-500 uppercase tracking-wide">MRR estimé (plans actifs)</p>
          </div>
          <p className="text-3xl font-bold text-green-400">{formatFcfa(mrrEstime)}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-1">
            <CreditCard className="h-4 w-4 text-amber-400" />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Revenu total encaissé</p>
          </div>
          <p className="text-3xl font-bold text-amber-400">{formatFcfa(revenuTotal)}</p>
        </div>
      </div>

      {/* Répartition plans */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-400" /> Répartition par plan
          </h2>
          <div className="space-y-3">
            {["DECOUVERTE", "SOLO", "PRO", "EQUIPE", "ENTREPRISE"].map((plan) => {
              const count = planCount[plan] ?? 0;
              const pct = totalOrgs > 0 ? Math.round((count / totalOrgs) * 100) : 0;
              return (
                <div key={plan}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${PLAN_COLORS[plan]}`}>{plan}</span>
                    <span className="text-gray-400">{count} org · {pct}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-[#145523] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dernières inscriptions */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gray-400" /> Dernières inscriptions
          </h2>
          <div className="space-y-3">
            {derniersInscrits.map((org) => (
              <div key={org.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">{org.name}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(org.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}
                    {" · "}
                    {org._count.projects} projet{org._count.projects > 1 ? "s" : ""}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${PLAN_COLORS[org.plan] ?? PLAN_COLORS.DECOUVERTE}`}>
                  {org.plan}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
