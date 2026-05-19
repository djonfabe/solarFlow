"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

const CATEGORIES = [
  { value: "PANEL", label: "Panneau solaire" },
  { value: "BATTERY", label: "Batterie" },
  { value: "INVERTER", label: "Onduleur / Hybride" },
  { value: "STRUCTURE", label: "Structure / Fixation" },
  { value: "CABLE", label: "Câblage" },
  { value: "ACCESSORY", label: "Accessoire" },
];

const selectCls = "h-10 w-full rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#145523] bg-white";
const inputCls = "h-10 rounded-xl border-gray-200 focus:ring-[#145523] focus:border-[#145523]";
const labelCls = "block text-xs font-medium text-gray-600 mb-1";

interface Props {
  apiUrl?: string;       // default /api/materiel
  darkMode?: boolean;    // pour le superadmin
  onSuccess?: () => void;
}

export default function FormAjoutMateriel({ apiUrl = "/api/materiel", darkMode = false, onSuccess }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    category: "PANEL",
    brand: "",
    model: "",
    powerWp: "",
    capacityKwh: "",
    voltage: "",
    unitPriceFcfa: "",
    specs: "",
  });

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: form.category,
          brand: form.brand.trim(),
          model: form.model.trim(),
          powerWp: form.powerWp ? Number(form.powerWp) : undefined,
          capacityKwh: form.capacityKwh ? Number(form.capacityKwh) : undefined,
          voltage: form.voltage ? Number(form.voltage) : undefined,
          unitPriceFcfa: Number(form.unitPriceFcfa),
          specs: form.specs.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Erreur");
      setForm({ category: "PANEL", brand: "", model: "", powerWp: "", capacityKwh: "", voltage: "", unitPriceFcfa: "", specs: "" });
      setOpen(false);
      onSuccess?.();
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const bg = darkMode ? "bg-gray-900 border-gray-800 text-gray-100" : "bg-white border-gray-200 text-gray-900";
  const inputDark = darkMode ? "bg-gray-800 border-gray-700 text-gray-100 placeholder:text-gray-500" : "";

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
          darkMode
            ? "bg-[#145523] hover:bg-[#0f3d1a] text-white"
            : "bg-[#145523] hover:bg-[#0f3d1a] text-white shadow-sm shadow-green-900/20"
        }`}
      >
        {open ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        {open ? "Annuler" : "Ajouter un équipement"}
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className={`mt-4 border rounded-2xl p-5 ${bg}`}
        >
          <h3 className={`font-semibold mb-4 ${darkMode ? "text-white" : "text-gray-900"}`}>
            Nouvel équipement
          </h3>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2 text-sm">{error}</div>
          )}

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="col-span-2">
              <label className={labelCls}>Catégorie *</label>
              <select value={form.category} onChange={(e) => set("category", e.target.value)} className={`${selectCls} ${darkMode ? "bg-gray-800 border-gray-700 text-gray-100" : ""}`}>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Marque *</label>
              <Input value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Jinko Solar" required className={`${inputCls} ${inputDark}`} />
            </div>
            <div>
              <label className={labelCls}>Modèle *</label>
              <Input value={form.model} onChange={(e) => set("model", e.target.value)} placeholder="Tiger Neo 550W" required className={`${inputCls} ${inputDark}`} />
            </div>
            <div>
              <label className={labelCls}>Prix unitaire (FCFA) *</label>
              <Input type="number" min={0} value={form.unitPriceFcfa} onChange={(e) => set("unitPriceFcfa", e.target.value)} placeholder="145000" required className={`${inputCls} ${inputDark}`} />
            </div>
            <div>
              <label className={labelCls}>Puissance (Wc) — panneaux</label>
              <Input type="number" min={0} value={form.powerWp} onChange={(e) => set("powerWp", e.target.value)} placeholder="550" className={`${inputCls} ${inputDark}`} />
            </div>
            <div>
              <label className={labelCls}>Capacité (kWh) — batteries</label>
              <Input type="number" min={0} step="0.1" value={form.capacityKwh} onChange={(e) => set("capacityKwh", e.target.value)} placeholder="3.5" className={`${inputCls} ${inputDark}`} />
            </div>
            <div>
              <label className={labelCls}>Tension (V)</label>
              <Input type="number" min={0} value={form.voltage} onChange={(e) => set("voltage", e.target.value)} placeholder="48" className={`${inputCls} ${inputDark}`} />
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Spécifications / notes</label>
              <Input value={form.specs} onChange={(e) => set("specs", e.target.value)} placeholder="LFP, DoD 80%, 6000 cycles..." className={`${inputCls} ${inputDark}`} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#145523] hover:bg-[#0f3d1a] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Enregistrer
          </button>
        </form>
      )}
    </div>
  );
}
