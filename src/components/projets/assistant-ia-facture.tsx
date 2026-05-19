"use client";

import { useState, useRef } from "react";
import { Sparkles, Loader2, Upload, Zap, AlertCircle } from "lucide-react";

interface FactureResult {
  consommationKwh: number | null;
  montantFcfa: number | null;
  fournisseur: string | null;
  puissanceSouscrite: string | null;
}

interface Props {
  onResult?: (data: FactureResult) => void;
}

function formatFcfa(n: number) { return n.toLocaleString("fr-FR") + " FCFA"; }

export default function AssistantIaFacture({ onResult }: Props) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FactureResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setPreview(dataUrl);

      const [meta, base64] = dataUrl.split(",");
      const mimeType = meta.split(";")[0].replace("data:", "");

      setLoading(true);
      try {
        const res = await fetch("/api/ai/facture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mimeType }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Erreur d'analyse");
        setResult(data);
        onResult?.(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-purple-50/40 p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-violet-100">
          <Sparkles className="h-4 w-4 text-violet-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-violet-900">Analyse de facture électricité</p>
          <p className="text-xs text-violet-500">Uploadez une photo ou scan de la facture — l&apos;IA extrait les données</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      {!preview ? (
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full border-2 border-dashed border-violet-200 rounded-xl py-8 flex flex-col items-center gap-3 hover:border-violet-400 hover:bg-white/50 transition-colors cursor-pointer"
        >
          <div className="p-3 bg-violet-100 rounded-full">
            <Upload className="h-5 w-5 text-violet-600" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-violet-800">Cliquer pour importer la facture</p>
            <p className="text-xs text-violet-400 mt-1">JPG, PNG, PDF — photo prise avec téléphone acceptée</p>
          </div>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <img src={preview} alt="Facture" className="h-24 w-20 object-cover rounded-lg border border-violet-200 shrink-0" />
            <div className="flex-1">
              {loading && (
                <div className="flex items-center gap-2 text-sm text-violet-700">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyse de la facture en cours…
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
                </div>
              )}
              {result && (
                <div className="grid grid-cols-2 gap-2">
                  {result.fournisseur && (
                    <div className="bg-white/80 border border-violet-100 rounded-lg px-3 py-2">
                      <p className="text-[10px] text-violet-400 uppercase font-semibold mb-0.5">Fournisseur</p>
                      <p className="text-sm font-bold text-gray-800">{result.fournisseur}</p>
                    </div>
                  )}
                  {result.consommationKwh !== null && result.consommationKwh !== undefined && (
                    <div className="bg-white/80 border border-violet-100 rounded-lg px-3 py-2">
                      <p className="text-[10px] text-violet-400 uppercase font-semibold mb-0.5">Consommation</p>
                      <p className="text-sm font-bold text-gray-800">{result.consommationKwh} kWh/mois</p>
                    </div>
                  )}
                  {result.montantFcfa !== null && result.montantFcfa !== undefined && (
                    <div className="bg-white/80 border border-violet-100 rounded-lg px-3 py-2">
                      <p className="text-[10px] text-violet-400 uppercase font-semibold mb-0.5">Montant</p>
                      <p className="text-sm font-bold text-gray-800">{formatFcfa(result.montantFcfa)}</p>
                    </div>
                  )}
                  {result.puissanceSouscrite && (
                    <div className="bg-white/80 border border-violet-100 rounded-lg px-3 py-2">
                      <p className="text-[10px] text-violet-400 uppercase font-semibold mb-0.5">Puissance</p>
                      <p className="text-sm font-bold text-gray-800">{result.puissanceSouscrite}</p>
                    </div>
                  )}
                </div>
              )}
              {result && (result.consommationKwh ?? 0) > 0 && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#145523] font-medium">
                  <Zap className="h-3.5 w-3.5" />
                  Conso. journalière estimée : ≈ {((result.consommationKwh ?? 0) / 30).toFixed(1)} kWh/j
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => { setPreview(null); setResult(null); setError(null); }}
            className="text-xs text-violet-500 hover:text-violet-700 underline"
          >
            Changer de facture
          </button>
        </div>
      )}
    </div>
  );
}
