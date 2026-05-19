import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { CATALOG, CATEGORY_LABELS, type EquipmentCategory } from "@/lib/equipment-catalog";
import { Badge } from "@/components/ui/badge";
import FormAjoutMateriel from "@/components/materiel/form-ajout-materiel";
import BoutonSupprimerMateriel from "@/components/materiel/bouton-supprimer";
import { Package, Star, Building2 } from "lucide-react";

const CATEGORIES: EquipmentCategory[] = ["PANEL", "BATTERY", "INVERTER", "STRUCTURE", "CABLE", "ACCESSORY"];

function formatFcfa(n: number) {
  return n.toLocaleString("fr-FR") + " FCFA";
}

function SourceBadge({ source }: { source: "builtin" | "global" | "custom" }) {
  if (source === "builtin") return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
      <Star className="h-2.5 w-2.5" /> SolarFlow
    </span>
  );
  if (source === "global") return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
      <Package className="h-2.5 w-2.5" /> Catalogue commun
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-green-50 text-green-700 border border-green-200">
      <Building2 className="h-2.5 w-2.5" /> Mon catalogue
    </span>
  );
}

export default async function MaterielPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const org = await getOrCreateOrg(user.id, user.email!);

  const dbItems = await prisma.equipment.findMany({
    where: {
      OR: [
        { organizationId: null, isBuiltIn: true },
        { organizationId: org.id },
      ],
    },
    orderBy: [{ isBuiltIn: "desc" }, { brand: "asc" }],
  });

  // Fusion : CATALOG statique + items DB
  type MergedItem = {
    id: string;
    category: EquipmentCategory;
    brand: string;
    model: string;
    powerWp?: number | null;
    capacityKwh?: number | null;
    voltage?: number | null;
    unitPriceFcfa: number;
    specs?: string | null;
    source: "builtin" | "global" | "custom";
    deletable: boolean;
  };

  const staticItems: MergedItem[] = CATALOG.map((c) => ({
    id: c.id,
    category: c.category as EquipmentCategory,
    brand: c.brand,
    model: c.model,
    powerWp: c.powerWp,
    capacityKwh: c.capacityKwh,
    voltage: undefined,
    unitPriceFcfa: c.unitPriceFcfa,
    specs: c.specs,
    source: "builtin",
    deletable: false,
  }));

  const dbMapped: MergedItem[] = dbItems.map((d) => ({
    id: d.id,
    category: d.category as EquipmentCategory,
    brand: d.brand,
    model: d.model,
    powerWp: d.powerWp,
    capacityKwh: d.capacityKwh,
    voltage: d.voltage,
    unitPriceFcfa: d.unitPriceFcfa,
    specs: d.specs,
    source: d.organizationId === null ? "global" : "custom",
    deletable: d.organizationId === org.id,
  }));

  const allItems = [...staticItems, ...dbMapped];
  const customCount = dbMapped.filter((d) => d.source === "custom").length;
  const globalCount = dbMapped.filter((d) => d.source === "global").length;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* En-tête */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bibliothèque matériel</h1>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
            <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-500" /> {CATALOG.length} refs SolarFlow</span>
            {globalCount > 0 && <span className="flex items-center gap-1"><Package className="h-3.5 w-3.5 text-blue-500" /> {globalCount} catalogue commun</span>}
            <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5 text-green-600" /> {customCount} de mon entreprise</span>
          </div>
        </div>
        <FormAjoutMateriel />
      </div>

      {/* Légende */}
      <div className="flex flex-wrap gap-2 mb-6">
        <SourceBadge source="builtin" />
        {globalCount > 0 && <SourceBadge source="global" />}
        <SourceBadge source="custom" />
        <span className="text-xs text-gray-400 self-center ml-1">— sources des équipements</span>
      </div>

      {/* Liste par catégorie */}
      <div className="space-y-8">
        {CATEGORIES.map((cat) => {
          const items = allItems.filter((i) => i.category === cat);
          if (!items.length) return null;
          return (
            <div key={cat}>
              <h2 className="text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
                {CATEGORY_LABELS[cat]}
                <Badge variant="secondary" className="text-xs">{items.length}</Badge>
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`relative rounded-xl border p-4 transition-shadow hover:shadow-sm ${
                      item.source === "custom"
                        ? "border-green-200 bg-green-50/30"
                        : item.source === "global"
                        ? "border-blue-200 bg-blue-50/20"
                        : "border-gray-200 bg-white"
                    }`}
                  >
                    {/* Actions */}
                    {item.deletable && (
                      <div className="absolute top-2.5 right-2.5">
                        <BoutonSupprimerMateriel id={item.id} />
                      </div>
                    )}

                    {/* Source badge */}
                    <div className="mb-2">
                      <SourceBadge source={item.source} />
                    </div>

                    <p className="text-[10px] text-gray-400 uppercase tracking-wide font-medium">{item.brand}</p>
                    <p className="font-semibold text-gray-900 text-sm leading-snug mt-0.5 pr-6">{item.model}</p>

                    {(item.powerWp || item.capacityKwh) && (
                      <p className="text-xs text-gray-500 mt-1">
                        {item.powerWp ? `${item.powerWp} Wc` : ""}
                        {item.capacityKwh ? `${item.capacityKwh} kWh` : ""}
                        {item.voltage ? ` · ${item.voltage}V` : ""}
                      </p>
                    )}

                    {item.specs && (
                      <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{item.specs}</p>
                    )}

                    <p className="text-sm font-bold text-[#145523] mt-2">{formatFcfa(item.unitPriceFcfa)}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
