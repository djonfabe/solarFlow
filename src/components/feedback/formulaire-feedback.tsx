"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Loader2, Send } from "lucide-react";

const NPS_LABELS: Record<number, string> = {
  0: "Très improbable", 5: "Neutre", 10: "Très probable",
};

const QUESTIONS = [
  "L'interface est claire et facile à utiliser",
  "Le dimensionnement correspond à ma pratique terrain",
  "Le DOCX généré est professionnel et utilisable directement",
  "Je recommanderais SolarFlow à un collègue installateur",
];

export default function FormulaireFeedback() {
  const [nps, setNps] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nps: nps ?? undefined, message: message.trim(), page: window.location.pathname }),
      });
      if (!res.ok) throw new Error("Erreur lors de l'envoi");
      setDone(true);
    } catch {
      setError("Une erreur s'est produite. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <CheckCircle2 className="h-12 w-12 text-[#145523] mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Merci pour votre retour !</h2>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            Votre feedback a été enregistré et sera lu avec attention. Il nous aide directement à prioriser les améliorations.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* NPS */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm font-medium text-gray-800 mb-4">
            Quelle est la probabilité que vous recommandiez SolarFlow à un collègue installateur ?
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {Array.from({ length: 11 }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setNps(i)}
                className={`w-10 h-10 rounded-lg text-sm font-medium border transition-colors ${
                  nps === i
                    ? i >= 9
                      ? "bg-[#145523] text-white border-[#145523]"
                      : i >= 7
                        ? "bg-amber-500 text-white border-amber-500"
                        : "bg-red-500 text-white border-red-500"
                    : "border-gray-200 text-gray-600 hover:border-gray-400"
                }`}
              >
                {i}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2 px-1">
            <span>Très improbable</span>
            <span>Très probable</span>
          </div>
          {NPS_LABELS[nps ?? -1] && (
            <p className="text-xs text-[#145523] mt-2 font-medium">{NPS_LABELS[nps!]}</p>
          )}
        </CardContent>
      </Card>

      {/* Retour libre */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-800 mb-1">
              Ce qui fonctionne bien / ce qui vous bloque / ce que vous aimeriez voir
            </p>
            <p className="text-xs text-gray-400 mb-3">Soyez aussi précis que possible — exemples concrets bienvenus.</p>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ex : Le dimensionnement est bon mais je ne trouve pas comment modifier le prix unitaire des panneaux..."
              rows={6}
              maxLength={2000}
              required
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#145523]/30 resize-none"
            />
            <p className="text-xs text-gray-400 text-right mt-1">{message.length}/2000</p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Évaluations rapides (optionnel)</p>
            <div className="space-y-2">
              {QUESTIONS.map((q) => (
                <div key={q} className="flex items-start gap-3 text-xs text-gray-600">
                  <span className="mt-0.5 text-gray-300">▸</span>
                  {q}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">Mentionnez-les dans votre message si vous souhaitez les noter.</p>
          </div>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button
        type="submit"
        disabled={loading || !message.trim()}
        className="w-full bg-[#145523] hover:bg-[#0f3d1a] text-white"
        size="lg"
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
        {loading ? "Envoi…" : "Envoyer mon feedback"}
      </Button>
    </form>
  );
}
