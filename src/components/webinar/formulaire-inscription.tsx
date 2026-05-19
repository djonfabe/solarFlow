"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Loader2 } from "lucide-react";

export default function FormulaireInscriptionWebinar() {
  const [form, setForm] = useState({ nom: "", whatsapp: "", email: "", ville: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Envoi via WhatsApp pré-rempli (pas de backend nécessaire pour le MVP)
    const msg = encodeURIComponent(
      `Bonjour Pascal ! Je voudrais réserver ma place pour le webinar SolarFlow.\n\n` +
      `Nom : ${form.nom}\nVille : ${form.ville}\nEmail : ${form.email}\nWhatsApp : ${form.whatsapp}`
    );
    // Simule un court délai avant la redirection
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setDone(true);
    setTimeout(() => {
      window.open(`https://wa.me/22670000000?text=${msg}`, "_blank");
    }, 300);
  }

  if (done) {
    return (
      <div className="text-center py-6">
        <CheckCircle2 className="h-12 w-12 text-[#145523] mx-auto mb-4" />
        <h3 className="font-semibold text-gray-900 mb-2">Inscription enregistrée !</h3>
        <p className="text-sm text-gray-500">
          WhatsApp s&apos;ouvre pour confirmer votre inscription. Vous recevrez la date et le lien dans les prochains jours.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="nom">Nom complet *</Label>
        <Input id="nom" name="nom" placeholder="Pascal Ouédraogo" value={form.nom} onChange={handleChange} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="whatsapp">Numéro WhatsApp *</Label>
        <Input id="whatsapp" name="whatsapp" placeholder="+226 70 00 00 00" value={form.whatsapp} onChange={handleChange} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="vous@entreprise.com" value={form.email} onChange={handleChange} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ville">Ville *</Label>
        <Input id="ville" name="ville" placeholder="Ouagadougou, Dakar, Abidjan…" value={form.ville} onChange={handleChange} required />
      </div>
      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-[#145523] hover:bg-[#0f3d1a] text-white"
        size="lg"
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {loading ? "Envoi…" : "Réserver ma place gratuitement"}
      </Button>
      <p className="text-xs text-gray-400 text-center">
        En cliquant, WhatsApp s&apos;ouvrira avec votre inscription pré-remplie.
      </p>
    </form>
  );
}
