"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Loader2, ChevronDown, ChevronUp } from "lucide-react";

export default function BoutonDocx({ projetId }: { projetId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState("");

  async function generer() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/projets/${projetId}/docx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note.trim() || undefined }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? "Erreur lors de la génération");
      }

      const blob = await res.blob();
      const filename = res.headers.get("Content-Disposition")
        ?.split("filename=")[1]
        ?.replace(/"/g, "") ?? "proposition.docx";

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      setNote("");
      setShowNote(false);
      setTimeout(() => window.location.reload(), 500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1">
        <Button
          className="bg-[#145523] hover:bg-[#0f3d1a] text-white"
          size="sm"
          onClick={generer}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <FileText className="mr-2 h-4 w-4" />
          )}
          {loading ? "Génération…" : "Générer DOCX"}
        </Button>
        <button
          type="button"
          onClick={() => setShowNote((v) => !v)}
          disabled={loading}
          className="p-1.5 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          title="Ajouter une note de version"
        >
          {showNote ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {showNote && (
        <div className="flex flex-col gap-1 w-64">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note de version (optionnel)"
            className="text-xs border border-gray-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#145523] bg-white"
            maxLength={120}
          />
          <p className="text-[11px] text-gray-400 text-right">Ex : Révision après visite client</p>
        </div>
      )}

      {error && <p className="text-xs text-red-600 max-w-48 text-right">{error}</p>}
    </div>
  );
}
