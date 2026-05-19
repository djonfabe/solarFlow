"use client";

import { useState, useRef } from "react";
import { Sparkles, Loader2, Check, Plus, ChevronDown, ChevronUp, AlertCircle, Mic, MicOff } from "lucide-react";
import { useRouter } from "next/navigation";

interface SuggestedAppareil {
  label: string;
  powerWatts: number;
  quantity: number;
  facteurSimultaneite: number;
  heuresJour: number;
  nbAppareilsNuit: number;
  heuresNuit: number;
}

interface Props {
  projetId: string;
}

function n(v: number, d = 0) { return v.toFixed(d).replace(".", ","); }

export default function AssistantIaAppareils({ projetId }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestedAppareil[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [recording, setRecording] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  function toggleRecording() {
    if (recording) {
      recognitionRef.current?.stop();
      setRecording(false);
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) {
      setError("La reconnaissance vocale n'est pas disponible sur ce navigateur. Utilisez Chrome ou Edge.");
      return;
    }
    const recognition = new SR();
    recognition.lang = "fr-FR";
    recognition.continuous = true;
    recognition.interimResults = true;
    let final = description;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) { final += (final ? " " : "") + t; }
        else { interim = t; }
      }
      setDescription(final + (interim ? " " + interim : ""));
    };
    recognition.onerror = () => { setRecording(false); };
    recognition.onend = () => { setRecording(false); setDescription(final); };
    recognitionRef.current = recognition;
    recognition.start();
    setRecording(true);
    setError(null);
  }

  async function analyser() {
    if (!description.trim()) return;
    setLoading(true);
    setError(null);
    setSuggestions(null);
    setAdded(false);
    try {
      const res = await fetch("/api/ai/appareils", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur IA");
      setSuggestions(data.appareils);
      setSelected(new Set(data.appareils.map((_: SuggestedAppareil, i: number) => i)));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function ajouterSelectionnes() {
    if (!suggestions) return;
    setAdding(true);
    const toAdd = suggestions.filter((_, i) => selected.has(i));
    for (const a of toAdd) {
      await fetch(`/api/projets/${projetId}/appareils`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: a.label,
          powerWatts: a.powerWatts,
          quantity: a.quantity,
          facteurSimultaneite: Math.min(1, Math.max(0.1, a.facteurSimultaneite)),
          heuresJour: a.heuresJour,
          nbAppareilsNuit: a.nbAppareilsNuit,
          heuresNuit: a.heuresNuit,
        }),
      });
    }
    setAdded(true);
    setAdding(false);
    setSuggestions(null);
    setDescription("");
    router.refresh();
  }

  function toggleItem(i: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) { next.delete(i); } else { next.add(i); }
      return next;
    });
  }

  return (
    <div className="mb-4 rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-purple-50/40 overflow-hidden">
      {/* En-tête cliquable */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-violet-50/60 transition-colors"
      >
        <div className="p-1.5 rounded-lg bg-violet-100">
          <Sparkles className="h-4 w-4 text-violet-600" />
        </div>
        <div className="flex-1">
          <span className="text-sm font-semibold text-violet-900">Assistant IA — Génération d&apos;appareils</span>
          <p className="text-xs text-violet-500 mt-0.5">Décrivez le site en français, l&apos;IA génère la liste technique</p>
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-violet-400" /> : <ChevronDown className="h-4 w-4 text-violet-400" />}
      </button>

      {open && (
        <div className="px-4 pb-4 border-t border-violet-100">
          {/* Zone de saisie */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-violet-800">
                Décrivez les équipements électriques du site
              </label>
              <button
                type="button"
                onClick={toggleRecording}
                title={recording ? "Arrêter la dictée" : "Dicter oralement"}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors border ${
                  recording
                    ? "bg-red-500 border-red-500 text-white animate-pulse"
                    : "border-violet-300 text-violet-600 hover:bg-violet-100"
                }`}
              >
                {recording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                {recording ? "Arrêter" : "Dicter"}
              </button>
            </div>
            <textarea
              className={`w-full rounded-lg border bg-white/80 px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 resize-none transition-colors ${
                recording
                  ? "border-red-400 focus:border-red-400 focus:ring-red-300 ring-1 ring-red-200"
                  : "border-violet-200 focus:border-violet-400 focus:ring-violet-300"
              }`}
              rows={3}
              placeholder="Dictez ou tapez : ex. une villa avec 3 climatiseurs split 1.5CV, 20 ampoules LED 9W, 2 réfrigérateurs 200L…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) analyser(); }}
            />
            {recording && (
              <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-red-500 animate-ping" />
                Enregistrement en cours — parlez maintenant…
              </p>
            )}
            <div className="flex items-center justify-between mt-2 gap-3">
              <p className="text-[11px] text-violet-400">Ctrl+Entrée pour analyser</p>
              <button
                onClick={analyser}
                disabled={loading || !description.trim() || recording}
                className="inline-flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                {loading ? "Analyse en cours…" : "Analyser avec l'IA"}
              </button>
            </div>
          </div>

          {/* Erreur */}
          {error && (
            <div className="mt-3 flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
            </div>
          )}

          {/* Résultats */}
          {suggestions && suggestions.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-violet-800">{suggestions.length} appareil(s) suggéré(s) — cochez ceux à ajouter</p>
                <div className="flex gap-2">
                  <button onClick={() => setSelected(new Set(suggestions.map((_, i) => i)))} className="text-[11px] text-violet-600 hover:underline">Tout sélectionner</button>
                  <span className="text-violet-300">|</span>
                  <button onClick={() => setSelected(new Set())} className="text-[11px] text-violet-600 hover:underline">Tout désélectionner</button>
                </div>
              </div>
              <div className="rounded-lg border border-violet-200 overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-violet-100/60">
                      <th className="w-8 px-2 py-2"></th>
                      <th className="text-left px-2 py-2 font-semibold text-violet-700">Appareil</th>
                      <th className="text-right px-2 py-2 font-semibold text-violet-700">P. (W)</th>
                      <th className="text-right px-2 py-2 font-semibold text-violet-700">Qté</th>
                      <th className="text-right px-2 py-2 font-semibold text-violet-700">Fs</th>
                      <th className="text-right px-2 py-2 font-semibold text-violet-700">H.jour</th>
                      <th className="text-right px-2 py-2 font-semibold text-violet-700">Nb nuit</th>
                      <th className="text-right px-2 py-2 font-semibold text-violet-700">H.nuit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suggestions.map((a, i) => (
                      <tr
                        key={i}
                        onClick={() => toggleItem(i)}
                        className={`border-t border-violet-100 cursor-pointer transition-colors ${selected.has(i) ? "bg-white" : "bg-gray-50/80 opacity-60"}`}
                      >
                        <td className="px-2 py-2 text-center">
                          <div className={`h-4 w-4 mx-auto rounded border-2 flex items-center justify-center ${selected.has(i) ? "bg-violet-600 border-violet-600" : "border-gray-300"}`}>
                            {selected.has(i) && <Check className="h-2.5 w-2.5 text-white" />}
                          </div>
                        </td>
                        <td className="px-2 py-2 font-medium text-gray-800">{a.label}</td>
                        <td className="px-2 py-2 text-right tabular-nums">{a.powerWatts}</td>
                        <td className="px-2 py-2 text-right tabular-nums">{a.quantity}</td>
                        <td className="px-2 py-2 text-right tabular-nums">{n(a.facteurSimultaneite, 2)}</td>
                        <td className="px-2 py-2 text-right tabular-nums">{a.heuresJour > 0 ? n(a.heuresJour, 1) : "—"}</td>
                        <td className="px-2 py-2 text-right tabular-nums">{a.nbAppareilsNuit > 0 ? a.nbAppareilsNuit : "—"}</td>
                        <td className="px-2 py-2 text-right tabular-nums">{a.heuresNuit > 0 ? n(a.heuresNuit, 1) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between mt-3">
                <p className="text-[11px] text-violet-500">{selected.size} / {suggestions.length} sélectionné(s)</p>
                <button
                  onClick={ajouterSelectionnes}
                  disabled={adding || selected.size === 0 || added}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#145523] hover:bg-[#0f3d1a] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  {adding ? "Ajout en cours…" : added ? "Ajoutés !" : `Ajouter ${selected.size} appareil(s)`}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
