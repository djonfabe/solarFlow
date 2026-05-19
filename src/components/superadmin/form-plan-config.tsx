"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PlanConfigData } from "@/lib/plan-config";

function champ(label: string, children: React.ReactNode) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-400 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "bg-gray-800 border border-gray-700 text-gray-100 text-sm rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-1 focus:ring-[#145523]";

export default function FormPlanConfig({ config }: { config: PlanConfigData }) {
  const router = useRouter();
  const [form, setForm] = useState({ ...config });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function set(key: keyof PlanConfigData, value: string | number | boolean) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/superadmin/tarifs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setSaved(true);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const PLAN_COLORS: Record<string, string> = {
    SOLO: "text-blue-300",
    PRO: "text-green-300",
    EQUIPE: "text-purple-300",
    ENTREPRISE: "text-amber-300",
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      {/* En-tête plan */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className={`text-lg font-bold ${PLAN_COLORS[config.plan] ?? "text-white"}`}>
            {config.plan}
          </span>
          <input
            value={form.label}
            onChange={(e) => set("label", e.target.value)}
            className="bg-gray-800 border border-gray-700 text-gray-200 text-sm rounded px-2 py-1 w-32 focus:outline-none focus:ring-1 focus:ring-[#145523]"
            placeholder="Label affiché"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.actif}
            onChange={(e) => set("actif", e.target.checked)}
            className="w-4 h-4 accent-[#145523]"
          />
          Actif
        </label>
      </div>

      {/* Grille des champs */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        {champ("Prix mensuel (FCFA)",
          <input type="number" min={0} step={500} value={form.prixMensuelFcfa}
            onChange={(e) => set("prixMensuelFcfa", Number(e.target.value))}
            className={inputCls} />
        )}
        {champ("Prix annuel (FCFA)",
          <div className="relative">
            <input type="number" min={0} step={1000} value={form.prixAnnuelFcfa}
              onChange={(e) => set("prixAnnuelFcfa", Number(e.target.value))}
              className={inputCls} />
            {form.prixMensuelFcfa > 0 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                {Math.round((1 - form.prixAnnuelFcfa / (form.prixMensuelFcfa * 12)) * 100)}% remise
              </span>
            )}
          </div>
        )}
        {champ("Durée abonnement mensuel (jours)",
          <input type="number" min={1} max={365} value={form.dureeJoursMensuel}
            onChange={(e) => set("dureeJoursMensuel", Number(e.target.value))}
            className={inputCls} />
        )}
        {champ("Durée abonnement annuel (jours)",
          <input type="number" min={1} max={730} value={form.dureeJoursAnnuel}
            onChange={(e) => set("dureeJoursAnnuel", Number(e.target.value))}
            className={inputCls} />
        )}
      </div>

      {/* Récap rapide */}
      <div className="bg-gray-800 rounded-lg px-4 py-2.5 mb-4 text-xs text-gray-400 flex gap-6">
        <span>Mensuel : <strong className="text-gray-200">{form.prixMensuelFcfa.toLocaleString("fr-FR")} FCFA</strong> · {form.dureeJoursMensuel}j</span>
        <span>Annuel : <strong className="text-gray-200">{form.prixAnnuelFcfa.toLocaleString("fr-FR")} FCFA</strong> · {form.dureeJoursAnnuel}j</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="bg-[#145523] hover:bg-[#0f3d1a] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? "Enregistrement…" : "Enregistrer"}
        </button>
        {saved && <span className="text-xs text-green-400">✓ Sauvegardé</span>}
      </div>
    </form>
  );
}
