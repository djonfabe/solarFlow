import { createClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/superadmin";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

function ScoreNPS({ nps }: { nps: number | null }) {
  if (nps === null) return <span className="text-gray-500">—</span>;
  const color =
    nps >= 9 ? "bg-green-900 text-green-300" :
    nps >= 7 ? "bg-blue-900 text-blue-300" :
    "bg-red-900 text-red-300";
  return (
    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${color}`}>
      {nps}
    </span>
  );
}

export default async function SuperAdminFeedbacksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isSuperAdmin(user.email)) redirect("/dashboard");

  const feedbacks = await prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Récupérer les noms des orgs
  const orgIds = Array.from(new Set(feedbacks.map((f) => f.organizationId)));
  const orgs = await prisma.organization.findMany({
    where: { id: { in: orgIds } },
    select: { id: true, name: true },
  });
  const orgMap = Object.fromEntries(orgs.map((o) => [o.id, o.name]));

  const avgNps = feedbacks.filter((f) => f.nps !== null).length > 0
    ? Math.round(
        feedbacks.filter((f) => f.nps !== null).reduce((s, f) => s + (f.nps ?? 0), 0) /
        feedbacks.filter((f) => f.nps !== null).length * 10
      ) / 10
    : null;

  return (
    <div className="p-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Feedbacks</h1>
          <p className="text-gray-400 text-sm mt-1">{feedbacks.length} réponse{feedbacks.length > 1 ? "s" : ""}</p>
        </div>
        {avgNps !== null && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl px-5 py-3 text-center">
            <p className="text-xs text-gray-500 mb-1">NPS moyen</p>
            <p className="text-3xl font-bold text-green-400">{avgNps}</p>
            <p className="text-xs text-gray-500">/10</p>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {feedbacks.map((f) => (
          <div key={f.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="flex items-center gap-3">
                <ScoreNPS nps={f.nps} />
                <div>
                  <p className="text-sm font-medium text-white">{orgMap[f.organizationId] ?? "—"}</p>
                  {f.page && <p className="text-xs text-gray-500">Page : {f.page}</p>}
                </div>
              </div>
              <p className="text-xs text-gray-500 shrink-0">
                {new Date(f.createdAt).toLocaleDateString("fr-FR", {
                  day: "numeric", month: "long", year: "numeric",
                })}
              </p>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">{f.message}</p>
          </div>
        ))}
        {feedbacks.length === 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500">
            Aucun feedback pour l&apos;instant.
          </div>
        )}
      </div>
    </div>
  );
}
