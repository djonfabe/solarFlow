"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, Save, Loader2, Sparkles, Upload, Download } from "lucide-react";

const CSV_HEADERS_DEVIS = ["Type", "Description", "Unité", "Quantité", "Prix_unitaire_HT"];
const CSV_TEMPLATE_DEVIS = [
  CSV_HEADERS_DEVIS.join(";"),
  "MATERIEL;Panneau solaire 550Wc;u;6;185000",
  "MATERIEL;Batterie lithium 100Ah 48V;u;4;420000",
  "MATERIEL;Onduleur hybride 5kVA;u;1;850000",
  "MATERIEL;Câble solaire PV 6mm²;ml;30;2400",
  "MAIN_OEUVRE;Pose câblage et mise en service;fft;1;200000",
  "TRANSPORT;Transport et livraison sur site;fft;1;50000",
].join("\n");
import {
  type Devis, type LigneDevis, type TypeLigne,
  calculerDevis, formatFcfa, newLigneId, DEVIS_DEFAUT,
} from "@/lib/devis";
// Seuls les champs effectivement utilisés pour le pré-remplissage
type DevisResultProps = Pick<import("@/lib/dimensionnement").DimensionnementResult,
  "panelWp" | "nbPanels" | "batteryCapacityKwh" | "inverterPowerKvaCommercial">;
import { CATALOG } from "@/lib/equipment-catalog";

const TYPE_LABELS: Record<TypeLigne, string> = {
  MATERIEL: "Matériel",
  MAIN_OEUVRE: "Main d'œuvre",
  TRANSPORT: "Transport",
  AUTRE: "Autre",
};

interface Props {
  projetId: string;
  devisInitial: Devis | null;
  result: DevisResultProps;
  onSaved?: () => void;
  projectContext?: { city?: string; projectType?: string; systemType?: string; result?: unknown };
}

// Suggestions auto depuis le dimensionnement
function getSuggestions(result: DevisResultProps): Partial<LigneDevis>[] {
  const panels = CATALOG.find((c) => c.category === "PANEL" && c.powerWp === result.panelWp)
    ?? CATALOG.find((c) => c.category === "PANEL");
  const battery = CATALOG.find((c) => c.category === "BATTERY");
  const inverter = CATALOG.find(
    (c) => c.category === "INVERTER" && c.unitPriceFcfa > 0
  );

  return [
    panels ? {
      type: "MATERIEL", description: `Panneau solaire ${panels.brand} ${panels.model}`,
      unite: "u", quantite: result.nbPanels, prixUnitaireHT: panels.unitPriceFcfa,
    } : null,
    battery ? {
      type: "MATERIEL",
      description: `Batterie ${battery.brand} ${battery.model} (${battery.capacityKwh} kWh)`,
      unite: "u",
      quantite: Math.max(1, Math.ceil(result.batteryCapacityKwh / (battery.capacityKwh ?? 3.5))),
      prixUnitaireHT: battery.unitPriceFcfa,
    } : null,
    inverter ? {
      type: "MATERIEL", description: `Onduleur hybride ${inverter.brand} ${inverter.model}`,
      unite: "u", quantite: 1, prixUnitaireHT: inverter.unitPriceFcfa,
    } : null,
    {
      type: "MATERIEL", description: "Structure de montage + visserie inox",
      unite: "u", quantite: Math.ceil(result.nbPanels / 2), prixUnitaireHT: 65_000,
    },
    {
      type: "MATERIEL", description: `Câble solaire PV 6mm² (rouge + noir)`,
      unite: "ml", quantite: 30, prixUnitaireHT: 2_400,
    },
    {
      type: "MATERIEL", description: "Coffret protection DC + parafoudre + disjoncteurs",
      unite: "ens", quantite: 1, prixUnitaireHT: 120_000,
    },
    {
      type: "MAIN_OEUVRE", description: "Pose, câblage et mise en service",
      unite: "fft", quantite: 1, prixUnitaireHT: 200_000,
    },
    {
      type: "TRANSPORT", description: "Transport et livraison sur site",
      unite: "fft", quantite: 1, prixUnitaireHT: 50_000,
    },
  ].filter(Boolean) as Partial<LigneDevis>[];
}

export default function BordereauDevis({ projetId, devisInitial, result, onSaved, projectContext }: Props) {
  const [devis, setDevis] = useState<Devis>(devisInitial ?? DEVIS_DEFAUT);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function telechargerTemplate() {
    const blob = new Blob([CSV_TEMPLATE_DEVIS], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_bordereau_prix.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importerCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const lines = text.split(/\r?\n/).filter((l) => l.trim());
        const [header, ...dataLines] = lines;
        const sep = header.includes(";") ? ";" : ",";
        const cols = header.split(sep).map((c) => c.trim());
        const idx = (name: string) => cols.findIndex((c) => c === name);
        const iType = idx("Type");
        const iDesc = idx("Description");
        const iUnite = idx("Unité");
        const iQty = idx("Quantité");
        const iPrix = idx("Prix_unitaire_HT");
        if (iDesc < 0 || iPrix < 0) {
          setImportError("Colonnes manquantes. Télécharge le template pour voir le format attendu.");
          return;
        }
        const VALID_TYPES = ["MATERIEL", "MAIN_OEUVRE", "TRANSPORT", "AUTRE"];
        const lignes: LigneDevis[] = dataLines
          .filter((l) => l.trim())
          .map((line) => {
            const c = line.split(sep);
            const rawType = c[iType]?.trim().toUpperCase() ?? "MATERIEL";
            return {
              id: newLigneId(),
              type: (VALID_TYPES.includes(rawType) ? rawType : "MATERIEL") as TypeLigne,
              description: c[iDesc]?.trim() ?? "",
              unite: c[iUnite]?.trim() ?? "u",
              quantite: parseFloat(c[iQty] ?? "1") || 1,
              prixUnitaireHT: parseFloat(c[iPrix] ?? "0") || 0,
            };
          });
        setDevis((d) => ({ ...d, lignes: [...d.lignes, ...lignes] }));
      } catch {
        setImportError("Erreur lors de la lecture du fichier.");
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  }

  const totaux = calculerDevis(devis);

  function addLigne(partial: Partial<LigneDevis> = {}) {
    const ligne: LigneDevis = {
      id: newLigneId(),
      type: "MATERIEL",
      description: "",
      unite: "u",
      quantite: 1,
      prixUnitaireHT: 0,
      ...partial,
    };
    setDevis((d) => ({ ...d, lignes: [...d.lignes, ligne] }));
  }

  function updateLigne(id: string, field: keyof LigneDevis, value: unknown) {
    setDevis((d) => ({
      ...d,
      lignes: d.lignes.map((l) => l.id === id ? { ...l, [field]: value } : l),
    }));
  }

  function removeLigne(id: string) {
    setDevis((d) => ({ ...d, lignes: d.lignes.filter((l) => l.id !== id) }));
  }

  async function loadAiDevis() {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ result: projectContext?.result ?? result, projet: projectContext }),
      });
      const data = await res.json();
      if (data.lignes) {
        const lignes: LigneDevis[] = data.lignes.map((l: Partial<LigneDevis>) => ({
          id: newLigneId(),
          type: (l.type ?? "MATERIEL") as TypeLigne,
          description: l.description ?? "",
          unite: l.unite ?? "u",
          quantite: Number(l.quantite) || 1,
          prixUnitaireHT: Number(l.prixUnitaireHT) || 0,
        }));
        setDevis((d) => ({ ...d, lignes }));
      }
    } finally {
      setAiLoading(false);
    }
  }

  function loadSuggestions() {
    const suggestions = getSuggestions(result).map((s) => ({
      id: newLigneId(),
      type: "MATERIEL" as TypeLigne,
      description: "",
      unite: "u",
      quantite: 1,
      prixUnitaireHT: 0,
      ...s,
    }));
    setDevis((d) => ({ ...d, lignes: suggestions }));
  }

  async function saveDevis() {
    setSaving(true);
    try {
      await fetch(`/api/projets/${projetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          devis,
          totalAmount: totaux.totalTTC,
        }),
      });
      setSaved(true);
      onSaved?.();
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => addLigne()}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Ajouter une ligne
          </Button>
          {devis.lignes.length === 0 && (
            <>
              <Button variant="outline" size="sm" onClick={loadSuggestions} className="border-gray-300 text-gray-600">
                Pré-remplir (catalogue)
              </Button>
              <Button variant="outline" size="sm" onClick={loadAiDevis} disabled={aiLoading}
                className="border-violet-300 text-violet-700 hover:bg-violet-50">
                {aiLoading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-1.5 h-3.5 w-3.5" />}
                Devis intelligent IA
              </Button>
            </>
          )}
          <Button variant="outline" size="sm" onClick={telechargerTemplate} className="border-gray-300 text-gray-600">
            <Download className="mr-1.5 h-3.5 w-3.5" />
            Template CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}
            className="border-[#145523] text-[#145523] hover:bg-green-50">
            <Upload className="mr-1.5 h-3.5 w-3.5" />
            Importer CSV
          </Button>
          <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={importerCSV} />
        </div>
        <Button size="sm" className="bg-[#145523] hover:bg-[#0f3d1a] text-white" onClick={saveDevis} disabled={saving}>
          {saving ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-1.5 h-3.5 w-3.5" />}
          {saved ? "Sauvegardé" : "Enregistrer"}
        </Button>
      </div>
      {importError && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{importError}</p>
      )}

      {/* Tableau lignes */}
      {devis.lignes.length > 0 ? (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-2 font-medium text-gray-600 w-24">Type</th>
                <th className="text-left p-2 font-medium text-gray-600">Description</th>
                <th className="text-center p-2 font-medium text-gray-600 w-16">Unité</th>
                <th className="text-right p-2 font-medium text-gray-600 w-16">Qté</th>
                <th className="text-right p-2 font-medium text-gray-600 w-32">Prix unit. HT</th>
                <th className="text-right p-2 font-medium text-gray-600 w-32">Total HT</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {devis.lignes.map((l) => (
                <tr key={l.id} className="border-t hover:bg-gray-50/50">
                  <td className="p-1">
                    <Select value={l.type} onValueChange={(v) => updateLigne(l.id, "type", v as TypeLigne)}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(TYPE_LABELS).map(([k, v]) => (
                          <SelectItem key={k} value={k}>{v}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="p-1">
                    <Input className="h-8 text-sm" value={l.description}
                      onChange={(e) => updateLigne(l.id, "description", e.target.value)}
                      placeholder="Description…" />
                  </td>
                  <td className="p-1">
                    <Input className="h-8 text-sm text-center w-16" value={l.unite}
                      onChange={(e) => updateLigne(l.id, "unite", e.target.value)} />
                  </td>
                  <td className="p-1">
                    <Input className="h-8 text-sm text-right w-16" type="number" min="0" step="1"
                      value={l.quantite}
                      onChange={(e) => updateLigne(l.id, "quantite", Number(e.target.value))} />
                  </td>
                  <td className="p-1">
                    <Input className="h-8 text-sm text-right" type="number" min="0"
                      value={l.prixUnitaireHT}
                      onChange={(e) => updateLigne(l.id, "prixUnitaireHT", Number(e.target.value))} />
                  </td>
                  <td className="p-2 text-right font-mono text-xs text-gray-700">
                    {formatFcfa(l.quantite * l.prixUnitaireHT)}
                  </td>
                  <td className="p-1">
                    <button onClick={() => removeLigne(l.id)} className="text-gray-400 hover:text-red-500 p-1">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed rounded-lg py-10 text-center text-gray-400 text-sm">
          Aucune ligne. Cliquez &quot;Pré-remplir&quot; pour charger les équipements du dimensionnement.
        </div>
      )}

      {/* Totaux */}
      {devis.lignes.length > 0 && (
        <div className="flex justify-end">
          <div className="w-72 space-y-1.5 text-sm">
            <Separator />
            <div className="flex justify-between">
              <span className="text-gray-600">Total HT</span>
              <span className="font-medium">{formatFcfa(totaux.totalHT)}</span>
            </div>
            {(devis.remisePercent ?? 0) > 0 && (
              <div className="flex justify-between text-red-600">
                <span>Remise ({devis.remisePercent}%)</span>
                <span>- {formatFcfa(totaux.remise)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">TVA ({devis.tauxTVA}%)</span>
              <span>{formatFcfa(totaux.tva)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-bold text-[#145523]">
              <span>TOTAL TTC</span>
              <span>{formatFcfa(totaux.totalTTC)}</span>
            </div>

            {/* Options */}
            <div className="pt-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 w-28">Remise globale (%)</span>
                <Input
                  type="number" min="0" max="50" className="h-7 text-xs w-16"
                  value={devis.remisePercent ?? 0}
                  onChange={(e) => setDevis((d) => ({ ...d, remisePercent: Number(e.target.value) }))}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 w-28">TVA (%)</span>
                <Input
                  type="number" min="0" max="30" className="h-7 text-xs w-16"
                  value={devis.tauxTVA}
                  onChange={(e) => setDevis((d) => ({ ...d, tauxTVA: Number(e.target.value) }))}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
