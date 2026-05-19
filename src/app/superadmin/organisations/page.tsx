import { createClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/superadmin";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ModalEditionOrg from "@/components/superadmin/modal-edition-org";
import ModalAjoutUtilisateur from "@/components/superadmin/modal-ajout-utilisateur";

const PLAN_COLORS: Record<string, string> = {
  DECOUVERTE: "bg-gray-700 text-gray-200",
  SOLO:       "bg-blue-900 text-blue-200",
  PRO:        "bg-green-900 text-green-200",
  EQUIPE:     "bg-purple-900 text-purple-200",
  ENTREPRISE: "bg-amber-900 text-amber-200",
};

const STATUS_STYLES: Record<string, string> = {
  EN_ATTENTE: "bg-amber-900/50 text-amber-300 border border-amber-700",
  ACTIVE:     "bg-green-900/50 text-green-300 border border-green-700",
  SUSPENDU:   "bg-red-900/50 text-red-300 border border-red-700",
};
const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  ACTIVE:     "Actif",
  SUSPENDU:   "Suspendu",
};

export default async function SuperAdminOrgsPage({
  searchParams,
}: {
  searchParams: { q?: string; plan?: string; status?: string };
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isSuperAdmin(user.email)) redirect("/dashboard");

  const { q, plan, status } = searchParams;

  const orgs = await prisma.organization.findMany({
    where: {
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(plan && plan !== "TOUS" ? { plan: plan as never } : {}),
      ...(status && status !== "TOUS" ? { status: status as never } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { projects: true } },
      users:  { select: { email: true }, take: 1 },
    },
  });

  const pendingCount = await prisma.organization.count({ where: { status: "EN_ATTENTE" } });

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Organisations</h1>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-gray-400 text-sm">{orgs.length} résultat{orgs.length > 1 ? "s" : ""}</p>
            {pendingCount > 0 && (
              <span className="inline-flex items-center gap-1 bg-amber-900/50 border border-amber-700 text-amber-300 text-xs px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                {pendingCount} en attente
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          <ModalAjoutUtilisateur />
          <form method="GET" className="flex gap-2 flex-wrap">
            <input
              name="q"
              defaultValue={q}
              placeholder="Rechercher…"
              className="bg-gray-800 border border-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2 placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-[#145523]"
            />
            <select name="status" defaultValue={status ?? "TOUS"}
              className="bg-gray-800 border border-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2">
              <option value="TOUS">Tous les statuts</option>
              <option value="EN_ATTENTE">En attente</option>
              <option value="ACTIVE">Actifs</option>
              <option value="SUSPENDU">Suspendus</option>
            </select>
            <select name="plan" defaultValue={plan ?? "TOUS"}
              className="bg-gray-800 border border-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2">
              <option value="TOUS">Tous les plans</option>
              {["DECOUVERTE", "SOLO", "PRO", "EQUIPE", "ENTREPRISE"].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <button type="submit"
              className="bg-[#145523] hover:bg-[#0f3d1a] text-white text-sm px-4 py-2 rounded-lg transition-colors">
              Filtrer
            </button>
          </form>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-left">
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Organisation</th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Email</th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Statut</th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Plan</th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium text-center">Projets</th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Montant</th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Expiration</th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Inscrit le</th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orgs.map((org) => {
              const expired = org.planExpiresAt && new Date(org.planExpiresAt) < new Date();
              return (
                <tr key={org.id}
                  className={`border-b border-gray-800 last:border-0 transition-colors ${
                    org.status === "EN_ATTENTE" ? "bg-amber-900/10 hover:bg-amber-900/20" : "hover:bg-gray-800/40"
                  }`}>
                  <td className="px-4 py-3 font-medium text-white">{org.name}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{org.users[0]?.email ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLES[org.status] ?? STATUS_STYLES.EN_ATTENTE}`}>
                      {STATUS_LABELS[org.status] ?? org.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${PLAN_COLORS[org.plan] ?? PLAN_COLORS.DECOUVERTE}`}>
                      {org.plan}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-300">{org._count.projects}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {org.montantAbonnementFcfa
                      ? <span className="text-amber-400 font-medium">{org.montantAbonnementFcfa.toLocaleString("fr-FR")} FCFA</span>
                      : <span className="text-gray-600">Standard</span>}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {org.planExpiresAt ? (
                      <span className={expired ? "text-red-400" : "text-gray-400"}>
                        {new Date(org.planExpiresAt).toLocaleDateString("fr-FR")}
                        {expired && " ⚠"}
                      </span>
                    ) : (
                      <span className="text-gray-600">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {new Date(org.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ModalEditionOrg
                      org={{
                        id:                   org.id,
                        name:                 org.name,
                        plan:                 org.plan,
                        planExpiresAt:        org.planExpiresAt?.toISOString() ?? null,
                        status:               org.status,
                        montantAbonnementFcfa: org.montantAbonnementFcfa,
                        email:                org.email,
                        phone:                org.phone,
                        address:              org.address,
                        rccm:                 org.rccm,
                        ifu:                  org.ifu,
                      }}
                    />
                  </td>
                </tr>
              );
            })}
            {orgs.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-gray-500">
                  Aucune organisation trouvée.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
