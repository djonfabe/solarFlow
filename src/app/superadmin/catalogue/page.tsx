import { createClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/superadmin";
import { prisma } from "@/lib/prisma";
import { CATALOG, CATEGORY_LABELS, type EquipmentCategory } from "@/lib/equipment-catalog";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import FormAjoutMateriel from "@/components/materiel/form-ajout-materiel";
import BoutonSupprimerMateriel from "@/components/materiel/bouton-supprimer";
import { Star, Package } from "lucide-react";

const CATEGORIES: EquipmentCategory[] = ["PANEL", "BATTERY", "INVERTER", "STRUCTURE", "CABLE", "ACCESSORY"];

function formatFcfa(n: number) {
  return n.toLocaleString("fr-FR") + " FCFA";
}

export default async function SuperAdminCataloguePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isSuperAdmin(user.email)) redirect("/dashboard");

  const globalItems = await prisma.equipment.findMany({
    where: { organizationId: null, isBuiltIn: true },
    orderBy: [{ category: "asc" }, { brand: "asc" }],
  });

  type Row = {
    id: string;
    category: EquipmentCategory;
    brand: string;
    model: string;
    powerWp?: number | null;
    capacityKwh?: number | null;
    specs?: string | null;
    unitPriceFcfa: number;
    source: "builtin" | "global";
    deletable: boolean;
  };

  const staticRows: Row[] = CATALOG.map((c) => ({
    id: c.id,
    category: c.category as EquipmentCategory,
    brand: c.brand,
    model: c.model,
    powerWp: c.powerWp,
    capacityKwh: c.capacityKwh,
    specs: c.specs,
    unitPriceFcfa: c.unitPriceFcfa,
    source: "builtin",
    deletable: false,
  }));

  const globalRows: Row[] = globalItems.map((d) => ({
    id: d.id,
    category: d.category as EquipmentCategory,
    brand: d.brand,
    model: d.model,
    powerWp: d.powerWp,
    capacityKwh: d.capacityKwh,
    specs: d.specs,
    unitPriceFcfa: d.unitPriceFcfa,
    source: "global",
    deletable: true,
  }));

  const allRows = [...staticRows, ...globalRows];

  return (
    <div className="p-8">
      {/* En-tête */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Catalogue commun</h1>
          <p className="text-gray-400 text-sm mt-1">
            Ces équipements sont visibles par <strong className="text-gray-300">tous les utilisateurs</strong> dans leur bibliothèque matériel.
          </p>
          <div className="flex gap-4 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Star className="h-3 w-3 text-amber-400" />{CATALOG.length} refs statiques (non modifiables)</span>
            <span className="flex items-center gap-1"><Package className="h-3 w-3 text-blue-400" />{globalItems.length} ajoutés via superadmin</span>
          </div>
        </div>
        <FormAjoutMateriel
          apiUrl="/api/superadmin/catalogue"
          darkMode
        />
      </div>

      {/* Liste par catégorie */}
      <div className="space-y-6">
        {CATEGORIES.map((cat) => {
          const items = allRows.filter((i) => i.category === cat);
          if (!items.length) return null;
          return (
            <div key={cat}>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                {CATEGORY_LABELS[cat]}
                <Badge variant="secondary" className="bg-gray-800 text-gray-400 border-0 text-xs">{items.length}</Badge>
              </h2>
              <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="px-4 py-2.5 text-left text-xs text-gray-500 font-medium">Source</th>
                      <th className="px-4 py-2.5 text-left text-xs text-gray-500 font-medium">Marque</th>
                      <th className="px-4 py-2.5 text-left text-xs text-gray-500 font-medium">Modèle</th>
                      <th className="px-4 py-2.5 text-left text-xs text-gray-500 font-medium">Specs</th>
                      <th className="px-4 py-2.5 text-right text-xs text-gray-500 font-medium">Prix</th>
                      <th className="px-4 py-2.5 w-10" />
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/40">
                        <td className="px-4 py-2.5">
                          {item.source === "builtin" ? (
                            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-800/50">
                              <Star className="h-2.5 w-2.5" /> Statique
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-blue-900/40 text-blue-300 border border-blue-800/50">
                              <Package className="h-2.5 w-2.5" /> Commun
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-gray-400 text-xs">{item.brand}</td>
                        <td className="px-4 py-2.5 font-medium text-gray-200">{item.model}</td>
                        <td className="px-4 py-2.5 text-gray-500 text-xs max-w-xs truncate">{item.specs ?? "—"}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-gray-300 text-xs">{formatFcfa(item.unitPriceFcfa)}</td>
                        <td className="px-4 py-2.5 text-right">
                          {item.deletable && (
                            <BoutonSupprimerMateriel
                              id={item.id}
                              apiBase="/api/superadmin/catalogue"
                              darkMode
                            />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
