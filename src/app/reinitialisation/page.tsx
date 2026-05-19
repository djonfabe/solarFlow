"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Sun, Loader2, CheckCircle2, ArrowLeft } from "lucide-react";

export default function ReinitialisationPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reinitialisation/nouveau`,
    });

    setLoading(false);
    if (error) {
      setError("Impossible d'envoyer le lien. Vérifiez l'adresse email.");
    } else {
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d3d1a] to-[#145523] p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
          <div className="flex justify-center mb-5">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle2 className="h-10 w-10 text-[#145523]" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Email envoyé</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-6">
            Un lien de réinitialisation a été envoyé à{" "}
            <strong className="text-gray-900">{email}</strong>.<br />
            Cliquez sur le lien dans l&apos;email pour choisir un nouveau mot de passe.
          </p>
          <Link
            href="/connexion"
            className="inline-block w-full py-3 bg-[#145523] hover:bg-[#0f3d1a] text-white font-semibold rounded-xl text-sm transition-colors"
          >
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d3d1a] to-[#145523] p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full">

        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-8">
          <div className="bg-[#D4A017] rounded-xl p-2">
            <Sun className="h-5 w-5 text-white fill-white" />
          </div>
          <span className="text-xl font-bold text-[#145523]">SolarFlow</span>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Mot de passe oublié</h2>
        <p className="text-gray-500 text-sm mb-7">
          Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 text-sm mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
              Adresse email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="vous@entreprise.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 rounded-xl border-gray-200 focus:ring-[#145523] focus:border-[#145523]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#145523] hover:bg-[#0f3d1a] text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 shadow-md shadow-green-900/20"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Envoyer le lien de réinitialisation
          </button>
        </form>

        <Link
          href="/connexion"
          className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-[#145523] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
}
