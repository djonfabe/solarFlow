"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ChevronDown, Loader2, BookOpen, Upload, Download } from "lucide-react";
import { calculerBilan, type ApplianceV2, type BilanCharges } from "@/lib/dimensionnement";

const CSV_HEADERS = ["Désignation", "Puissance_W", "Quantité", "Facteur_simultaneite", "Heures_jour", "Nb_appareils_nuit", "Heures_nuit"];
const CSV_TEMPLATE = [
  CSV_HEADERS.join(";"),
  "Ampoule LED 9W;9;4;1;6;2;4",
  "Réfrigérateur 150L;80;1;1;0;1;16",
  "Climatiseur split 1CV;900;1;0.8;6;0;0",
  "Téléviseur LCD 32\";60;2;1;4;0;0",
].join("\n");

// ── Bibliothèque d'appareils prédefinis ────────────────────────────────────────
const LIBRARY: Omit<ApplianceV2, "facteurSimultaneite" | "heuresJour" | "nbAppareilsNuit" | "heuresNuit">[] = [
  { label: "Ampoule LED 9W", powerWatts: 9, quantity: 1 },
  { label: "Ampoule LED 15W", powerWatts: 15, quantity: 1 },
  { label: "Téléviseur LCD 32\"", powerWatts: 60, quantity: 1 },
  { label: "Téléviseur LCD 43\"", powerWatts: 90, quantity: 1 },
  { label: "Réfrigérateur 150L", powerWatts: 80, quantity: 1 },
  { label: "Réfrigérateur 200L", powerWatts: 120, quantity: 1 },
  { label: "Climatiseur split 1CV", powerWatts: 900, quantity: 1 },
  { label: "Climatiseur split 1.5CV", powerWatts: 1300, quantity: 1 },
  { label: "Ventilateur plafond", powerWatts: 60, quantity: 1 },
  { label: "Ordinateur portable", powerWatts: 65, quantity: 1 },
  { label: "Pompe à eau 0.5CV", powerWatts: 370, quantity: 1 },
  { label: "Pompe immergée 1CV", powerWatts: 750, quantity: 1 },
  { label: "Routeur WiFi", powerWatts: 12, quantity: 1 },
  { label: "Machine à laver 5kg", powerWatts: 2000, quantity: 1 },
  { label: "Chargeur téléphone", powerWatts: 10, quantity: 1 },
];

// ── Types locaux ───────────────────────────────────────────────────────────────
interface AppRow extends ApplianceV2 {
  id: string;
  saving?: boolean;
}

interface Props {
  projetId: string;
  initialAppareils: {
    id: string;
    label: string;
    powerWatts: number;
    quantity: number;
    hoursPerDay: number;
    isNightUse: boolean;
    facteurSimultaneite: number;
    heuresJour: number;
    nbAppareilsNuit: number;
    heuresNuit: number;
  }[];
}

function num(v: string | number, decimals = 0): string {
  const n = typeof v === "string" ? parseFloat(v) : v;
  return isNaN(n) ? "—" : n.toFixed(decimals).replace(".", ",");
}

const thCls = "px-2 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap bg-gray-50 border-b border-gray-200 first:pl-3";
const tdCls = "px-1.5 py-1 align-middle";
const inputCls = "w-full h-7 px-1.5 rounded border border-transparent hover:border-gray-300 focus:border-[#145523] focus:outline-none text-sm bg-transparent focus:bg-white text-center tabular-nums";
const inputLabelCls = "w-full h-7 px-1.5 rounded border border-transparent hover:border-gray-300 focus:border-[#145523] focus:outline-none text-sm bg-transparent focus:bg-white";
const calcCls = "text-right text-xs font-mono text-gray-600 pr-2 tabular-nums";

export default function TableauCharges({ projetId, initialAppareils }: Props) {
  const router = useRouter();
  const [rows, setRows] = useState<AppRow[]>(() =>
    initialAppareils.map((a) => ({ ...a }))
  );
  const [showLib, setShowLib] = useState(false);
  const [addingRow, setAddingRow] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  function telechargerTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_bilan_charges.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importerCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportError(null);
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const [header, ...dataLines] = lines;
      const sep = header.includes(";") ? ";" : ",";
      const cols = header.split(sep).map((c) => c.trim());
      const idx = (name: string) => cols.findIndex((c) => c === name);
      const iLabel = idx("Désignation");
      const iPw = idx("Puissance_W");
      const iQty = idx("Quantité");
      const iFs = idx("Facteur_simultaneite");
      const iHj = idx("Heures_jour");
      const iNn = idx("Nb_appareils_nuit");
      const iHn = idx("Heures_nuit");
      if (iLabel < 0 || iPw < 0) {
        setImportError("Colonnes manquantes. Télécharge le template pour voir le format attendu.");
        return;
      }
      const newRows: AppRow[] = [];
      for (const line of dataLines) {
        if (!line.trim()) continue;
        const cols = line.split(sep);
        const body = {
          label: cols[iLabel]?.trim() || "Appareil",
          powerWatts: parseFloat(cols[iPw]) || 0,
          quantity: parseInt(cols[iQty] ?? "1") || 1,
          facteurSimultaneite: parseFloat(cols[iFs] ?? "1") || 1,
          heuresJour: parseFloat(cols[iHj] ?? "0") || 0,
          nbAppareilsNuit: parseInt(cols[iNn] ?? "0") || 0,
          heuresNuit: parseFloat(cols[iHn] ?? "0") || 0,
          hoursPerDay: 0,
          isNightUse: false,
        };
        const res = await fetch(`/api/projets/${projetId}/appareils`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        newRows.push({ ...body, id: data.id, saving: false });
      }
      setRows((prev) => [...prev, ...newRows]);
      router.refresh();
    } catch {
      setImportError("Erreur lors de la lecture du fichier.");
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  // ── Bilan calculé en temps réel ───────────────────────────────────────────
  const bilan: BilanCharges = calculerBilan(rows);

  // ── Save debouncé par appareil ────────────────────────────────────────────
  const scheduleSave = useCallback((row: AppRow) => {
    clearTimeout(saveTimers.current[row.id]);
    saveTimers.current[row.id] = setTimeout(async () => {
      setRows((prev) => prev.map((r) => r.id === row.id ? { ...r, saving: true } : r));
      await fetch(`/api/projets/${projetId}/appareils/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: row.label,
          powerWatts: row.powerWatts,
          quantity: row.quantity,
          facteurSimultaneite: row.facteurSimultaneite,
          heuresJour: row.heuresJour,
          nbAppareilsNuit: row.nbAppareilsNuit,
          heuresNuit: row.heuresNuit,
        }),
      });
      setRows((prev) => prev.map((r) => r.id === row.id ? { ...r, saving: false } : r));
      router.refresh();
    }, 700);
  }, [projetId, router]);

  function update(id: string, field: keyof AppRow, value: string | number) {
    setRows((prev) => {
      const updated = prev.map((r) => {
        if (r.id !== id) return r;
        const newRow = { ...r, [field]: typeof value === "string" && field !== "label" ? parseFloat(value) || 0 : value };
        scheduleSave(newRow);
        return newRow;
      });
      return updated;
    });
  }

  async function addRow(preset?: Partial<AppRow>) {
    setAddingRow(true);
    const res = await fetch(`/api/projets/${projetId}/appareils`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: preset?.label ?? "Nouvel appareil",
        powerWatts: preset?.powerWatts ?? 100,
        quantity: preset?.quantity ?? 1,
        facteurSimultaneite: 1.0,
        heuresJour: 0,
        nbAppareilsNuit: 0,
        heuresNuit: 0,
      }),
    });
    const data = await res.json();
    setRows((prev) => [...prev, {
      id: data.id,
      label: data.label,
      powerWatts: data.powerWatts,
      quantity: data.quantity,
      hoursPerDay: data.hoursPerDay,
      isNightUse: data.isNightUse,
      facteurSimultaneite: data.facteurSimultaneite,
      heuresJour: data.heuresJour,
      nbAppareilsNuit: data.nbAppareilsNuit,
      heuresNuit: data.heuresNuit,
    }]);
    setAddingRow(false);
    setShowLib(false);
  }

  async function deleteRow(id: string) {
    if (!confirm("Supprimer cet appareil ?")) return;
    await fetch(`/api/projets/${projetId}/appareils/${id}`, { method: "DELETE" });
    setRows((prev) => prev.filter((r) => r.id !== id));
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {/* Tableau principal — scrollable horizontalement */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
        <table className="min-w-[1100px] w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className={thCls} style={{ minWidth: 180 }}>Désignation</th>
              <th className={thCls} style={{ minWidth: 80 }}>P. unit. (W)</th>
              <th className={thCls} style={{ minWidth: 60 }}>Qté</th>
              <th className={thCls} style={{ minWidth: 60 }}>Fs</th>
              <th className={`${thCls} bg-amber-50 text-amber-700`} style={{ minWidth: 100 }}>P. corrigée (W)</th>
              <th className={thCls} style={{ minWidth: 80 }}>H. jour<br/><span className="font-normal normal-case">(8h–16h)</span></th>
              <th className={`${thCls} bg-blue-50 text-blue-700`} style={{ minWidth: 90 }}>E. jour (Wh)</th>
              <th className={thCls} style={{ minWidth: 80 }}>Nb. nuit</th>
              <th className={thCls} style={{ minWidth: 80 }}>H. nuit<br/><span className="font-normal normal-case">(16h–8h)</span></th>
              <th className={`${thCls} bg-indigo-50 text-indigo-700`} style={{ minWidth: 90 }}>E. nuit (Wh)</th>
              <th className={`${thCls} bg-green-50 text-green-700`} style={{ minWidth: 90 }}>E. totale (Wh)</th>
              <th className={thCls} style={{ minWidth: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const ligne = calculerBilan([row]).lignes[0];
              return (
                <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50/60 group">
                  {/* Désignation */}
                  <td className={`${tdCls} pl-3`}>
                    <div className="flex items-center gap-1">
                      <input
                        className={inputLabelCls}
                        value={row.label}
                        onChange={(e) => update(row.id, "label", e.target.value)}
                      />
                      {row.saving && <Loader2 className="h-3 w-3 animate-spin text-gray-400 shrink-0" />}
                    </div>
                  </td>
                  {/* P. unit */}
                  <td className={tdCls}>
                    <input type="number" min={0} className={inputCls} value={row.powerWatts}
                      onChange={(e) => update(row.id, "powerWatts", e.target.value)} />
                  </td>
                  {/* Qté */}
                  <td className={tdCls}>
                    <input type="number" min={1} step={1} className={inputCls} value={row.quantity}
                      onChange={(e) => update(row.id, "quantity", e.target.value)} />
                  </td>
                  {/* Fs */}
                  <td className={tdCls}>
                    <input type="number" min={0} max={1} step={0.05} className={inputCls}
                      value={row.facteurSimultaneite}
                      onChange={(e) => update(row.id, "facteurSimultaneite", e.target.value)} />
                  </td>
                  {/* P. corrigée — calculée */}
                  <td className="px-2 py-1 bg-amber-50/50">
                    <div className="flex flex-col items-end">
                      <span className={calcCls}>{Math.round(ligne.puissanceTotCorrigee_W)} W</span>
                      <span className="text-[10px] text-gray-400">{Math.round(ligne.puissanceCorrigee_W)} W/u</span>
                    </div>
                  </td>
                  {/* H. jour */}
                  <td className={tdCls}>
                    <input type="number" min={0} max={16} step={0.5} className={inputCls} value={row.heuresJour}
                      onChange={(e) => update(row.id, "heuresJour", e.target.value)} />
                  </td>
                  {/* E. jour — calculée */}
                  <td className="px-2 py-1 bg-blue-50/40">
                    <span className={calcCls}>{Math.round(ligne.energieJour_Wh)}</span>
                  </td>
                  {/* Nb nuit */}
                  <td className={tdCls}>
                    <input type="number" min={0} max={row.quantity} step={1} className={inputCls}
                      value={row.nbAppareilsNuit}
                      onChange={(e) => update(row.id, "nbAppareilsNuit", e.target.value)} />
                  </td>
                  {/* H. nuit */}
                  <td className={tdCls}>
                    <input type="number" min={0} max={16} step={0.5} className={inputCls} value={row.heuresNuit}
                      onChange={(e) => update(row.id, "heuresNuit", e.target.value)} />
                  </td>
                  {/* E. nuit — calculée */}
                  <td className="px-2 py-1 bg-indigo-50/40">
                    <span className={calcCls}>{Math.round(ligne.energieNuit_Wh)}</span>
                  </td>
                  {/* E. totale — calculée */}
                  <td className="px-2 py-1 bg-green-50/40">
                    <span className={`${calcCls} font-semibold text-[#145523]`}>{Math.round(ligne.energieTotale_Wh)}</span>
                  </td>
                  {/* Delete */}
                  <td className="px-2 py-1 text-center">
                    <button onClick={() => deleteRow(row.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity p-1 rounded">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}

            {rows.length === 0 && (
              <tr>
                <td colSpan={12} className="py-10 text-center text-gray-400 text-sm">
                  Aucun appareil. Ajoutez votre premier appareil ci-dessous.
                </td>
              </tr>
            )}

            {/* Ligne totaux */}
            {rows.length > 0 && (
              <tr className="border-t-2 border-gray-300 bg-gray-50 font-semibold">
                <td className="pl-3 py-2 text-sm text-gray-700" colSpan={4}>TOTAUX</td>
                <td className="px-2 py-2 text-right text-xs font-mono bg-amber-100">
                  <div>{Math.round(bilan.puissanceTotaleCorrigee_W)} W</div>
                  <div className="font-bold text-amber-800">{num(bilan.puissanceTotaleCorrigee_kW, 2)} kW</div>
                </td>
                <td />
                <td className="px-2 py-2 text-right text-xs font-mono bg-blue-100 text-blue-800">
                  {Math.round(bilan.energieJour_Wh)} Wh<br/>
                  <span className="font-bold">{num(bilan.energieJour_kWh, 2)} kWh</span>
                </td>
                <td /><td />
                <td className="px-2 py-2 text-right text-xs font-mono bg-indigo-100 text-indigo-800">
                  {Math.round(bilan.energieNuit_Wh)} Wh<br/>
                  <span className="font-bold">{num(bilan.energieNuit_kWh, 2)} kWh</span>
                </td>
                <td className="px-2 py-2 text-right text-xs font-mono bg-green-100 text-green-800">
                  {Math.round(bilan.energieTotale_Wh)} Wh<br/>
                  <span className="font-bold">{num(bilan.energieTotale_kWh, 2)} kWh</span>
                </td>
                <td />
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Boutons d'ajout */}
      <div className="flex flex-wrap gap-2 items-center">
        <button
          onClick={() => addRow()}
          disabled={addingRow}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#145523] hover:bg-[#0f3d1a] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60 shadow-sm"
        >
          {addingRow ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Ajouter un appareil
        </button>

        <div className="relative">
          <button
            onClick={() => setShowLib((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium rounded-lg transition-colors"
          >
            <BookOpen className="h-4 w-4" />
            Depuis la bibliothèque
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showLib ? "rotate-180" : ""}`} />
          </button>
          {showLib && (
            <div className="absolute left-0 top-full mt-1 z-30 w-64 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
              <div className="max-h-64 overflow-y-auto">
                {LIBRARY.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => addRow({ ...item, facteurSimultaneite: 1, heuresJour: 0, nbAppareilsNuit: 0, heuresNuit: 0 })}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm text-left hover:bg-gray-50 border-b border-gray-100 last:border-0"
                  >
                    <span className="text-gray-800">{item.label}</span>
                    <span className="text-xs text-gray-400">{item.powerWatts} W</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Import CSV */}
        <div className="flex items-center gap-2">
          <button
            onClick={telechargerTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium rounded-lg transition-colors"
          >
            <Download className="h-4 w-4" />
            Template CSV
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#145523] text-[#145523] hover:bg-green-50 text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
          >
            {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {importing ? "Importation…" : "Importer CSV"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={importerCSV}
          />
        </div>

        <p className="text-xs text-gray-400 ml-2">
          Fs = facteur de simultanéité (0–1) · Les cases colorées sont calculées automatiquement
        </p>
      </div>

      {importError && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {importError}
        </p>
      )}
    </div>
  );
}
