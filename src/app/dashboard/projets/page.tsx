import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import type { ProjectStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FolderOpen, MapPin, Zap, FileText } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import FiltresProjets from "@/components/projets/filtres-projets";
import ProjetCardActions from "@/components/projets/projet-card-actions";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  BROUILLON: { label: "Brouillon", className: "bg-gray-100 text-gray-600" },
  ENVOYE: { label: "Envoyé", className: "bg-blue-100 text-blue-700" },
  SIGNE: { label: "Signé", className: "bg-green-100 text-green-700" },
  PERDU: { label: "Perdu", className: "bg-red-100 text-red-600" },
};

const TYPE_LABELS: Record<string, string> = {
  RESIDENTIEL: "Résidentiel",
  COMMERCIAL: "Commercial",
  INDUSTRIEL: "Industriel",
  INSTITUTIONNEL: "Institutionnel",
  ONG: "ONG",
};

const SYSTEM_LABELS: Record<string, string> = {
  OFFGRID: "Off-grid",
  HYBRIDE_GROUPE: "Hybride Groupe",
  HYBRIDE_RESEAU: "Hybride Réseau",
};

interface PageProps {
  searchParams: { q?: string; status?: string; page?: string };
}

export default async function ProjetsPage({ searchParams }: PageProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const org = await getOrCreateOrg(user.id, user.email!, user.user_metadata?.org_name, user.user_metadata?.full_name);

  const q = searchParams.q?.trim() ?? "";
  const status = searchParams.status ?? "";
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10));
  const perPage = 20;

  const VALID_STATUSES: ProjectStatus[] = ["BROUILLON", "ENVOYE", "SIGNE", "PERDU"];
  const statusFilter = VALID_STATUSES.includes(status as ProjectStatus) ? (status as ProjectStatus) : undefined;

  const baseWhere = {
    organizationId: org.id,
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(q ? {
      OR: [
        { clientName: { contains: q, mode: "insensitive" as const } },
        { city: { contains: q, mode: "insensitive" as const } },
        { clientContact: { contains: q, mode: "insensitive" as const } },
      ],
    } : {}),
  };

  const [projets, totalCount] = await Promise.all([
    prisma.project.findMany({
      where: baseWhere,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      include: { _count: { select: { versions: true } } },
    }),
    prisma.project.count({ where: baseWhere }),
  ]);

  const totalPages = Math.ceil(totalCount / perPage);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projets</h1>
        </div>
        <Link href="/dashboard/projets/nouveau">
          <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white">
            <Plus className="mr-2 h-4 w-4" />
            Nouveau projet
          </Button>
        </Link>
      </div>

      <Suspense>
        <FiltresProjets totalCount={totalCount} />
      </Suspense>

      {projets.length === 0 ? (
        <Card>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="p-4 bg-gray-100 rounded-full mb-4">
                <FolderOpen className="h-10 w-10 text-gray-400" />
              </div>
              {q || status ? (
                <>
                  <h3 className="font-semibold text-gray-700 mb-1">Aucun résultat</h3>
                  <p className="text-gray-500 text-sm">Aucun projet ne correspond à vos filtres.</p>
                </>
              ) : (
                <>
                  <h3 className="font-semibold text-gray-700 mb-1">Aucun projet</h3>
                  <p className="text-gray-500 text-sm mb-6 max-w-sm">
                    Créez votre premier projet pour commencer à dimensionner et générer des propositions.
                  </p>
                  <Link href="/dashboard/projets/nouveau">
                    <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white">
                      <Plus className="mr-2 h-4 w-4" />
                      Créer un projet
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-3">
            {projets.map((p) => {
              const status = STATUS_CONFIG[p.status] ?? STATUS_CONFIG.BROUILLON;
              return (
                <Card key={p.id} className="hover:shadow-md hover:border-[#145523]/30 transition-all">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex items-start sm:items-center justify-between gap-3">
                      <Link href={`/dashboard/projets/${p.id}`} className="flex-1 min-w-0 block">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <h3 className="font-semibold text-gray-900">{p.clientName}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.className}`}>
                            {status.label}
                          </span>
                          <Badge variant="outline" className="text-xs hidden sm:inline-flex">
                            {TYPE_LABELS[p.projectType] ?? p.projectType}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" /> {p.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Zap className="h-3.5 w-3.5" /> {p.dailyConsumption.toFixed(1)} kWh/j
                          </span>
                          <span className="text-xs text-gray-400 hidden sm:inline">
                            {SYSTEM_LABELS[p.systemType] ?? p.systemType}
                          </span>
                          {p._count.versions > 0 && (
                            <span className="flex items-center gap-1 text-[#145523] font-medium text-xs">
                              <FileText className="h-3.5 w-3.5" />
                              {p._count.versions} proposition{p._count.versions > 1 ? "s" : ""}
                            </span>
                          )}
                          {p.totalAmount && p.status === "SIGNE" && (
                            <span className="text-green-700 font-medium text-xs">
                              {Math.round(p.totalAmount).toLocaleString("fr-FR")} FCFA
                            </span>
                          )}
                        </div>
                      </Link>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs text-gray-400 hidden sm:block">
                          {new Date(p.updatedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                        </span>
                        <ProjetCardActions projetId={p.id} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {page > 1 && (
                <Link href={`?${new URLSearchParams({ q, status, page: String(page - 1) })}`}>
                  <Button variant="outline" size="sm">← Précédent</Button>
                </Link>
              )}
              <span className="text-sm text-gray-500">Page {page} / {totalPages}</span>
              {page < totalPages && (
                <Link href={`?${new URLSearchParams({ q, status, page: String(page + 1) })}`}>
                  <Button variant="outline" size="sm">Suivant →</Button>
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
