"use client";

import { useState } from "react";
import { Sparkles, Loader2, Copy, Check, Save } from "lucide-react";

interface Props {
  projetId: string;
  projet: {
    clientName: string;
    city: string;
    projectType: string;
    systemType: string;
    autonomyDays: number;
  };
  result: {
    pvPower_kWcReal: number;
    nbPanels: number;
    panelWp: number;
    batteryCapacity_kWh: number;
    inverterPower_kVACommercial: number;
    irradiancePsh: number;
  };
  bilan: {
    energieTotale_kWh: number;
    energieJour_kWh: number;
    energieNuit_kWh: number;
  };
}

export default function AssistantIaResume({ projetId, projet, result, bilan }: Props) {
  const [loading, setLoading] = useState(false);
  const [resume, setResume] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function generer() {
    setLoading(true);
    setResume(null);
    setSaved(false);
    try {
      const res = await fetch("/api/ai/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projet, result, bilan }),
      });
      const data = await res.json();
      setResume(data.resume ?? null);
    } finally {
      setLoading(false);
    }
  }

  async function copier() {
    if (!resume) return;
    await navigator.clipboard.writeText(resume);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function sauvegarder() {
    if (!resume) return;
    setSaving(true);
    await fetch(`/api/projets/${projetId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: resume }),
    });
    setSaving(false);
    setSaved(true);
  }

  return (
    <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-purple-50/40 p-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-violet-100">
            <Sparkles className="h-4 w-4 text-violet-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-violet-900">Note technique IA</p>
            <p className="text-xs text-violet-500">Résumé professionnel pour votre proposition</p>
          </div>
        </div>
        <button
          onClick={generer}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {loading ? "Génération…" : resume ? "Regénérer" : "Générer"}
        </button>
      </div>

      {resume && (
        <div className="mt-2">
          <div className="bg-white/80 border border-violet-100 rounded-lg p-4 text-sm text-gray-700 leading-relaxed italic">
            &ldquo;{resume}&rdquo;
          </div>
          <div className="flex items-center gap-2 mt-2 justify-end">
            <button
              onClick={copier}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copié !" : "Copier"}
            </button>
            <button
              onClick={sauvegarder}
              disabled={saving || saved}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#145523] hover:bg-[#0f3d1a] disabled:opacity-60 text-white transition-colors"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              {saved ? "Sauvegardé !" : "Sauvegarder dans les notes"}
            </button>
          </div>
        </div>
      )}

      {!resume && !loading && (
        <p className="text-xs text-violet-400 text-center py-2">
          Cliquez sur &quot;Générer&quot; pour créer une note technique professionnelle basée sur le dimensionnement
        </p>
      )}
    </div>
  );
}
