"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Sun, Loader2, CheckCircle2, Eye, EyeOff } from "lucide-react";

export default function NouveauMotDePassePage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.updateUser({ password });

    setLoading(false);
    if (error) {
      setError("Impossible de mettre à jour le mot de passe. Le lien a peut-être expiré.");
    } else {
      setDone(true);
      setTimeout(() => router.push("/dashboard"), 2000);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d3d1a] to-[#145523] p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
          <div className="flex justify-center mb-5">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle2 className="h-10 w-10 text-[#145523]" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Mot de passe mis à jour</h2>
          <p className="text-gray-500 text-sm">Redirection vers votre tableau de bord…</p>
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

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Nouveau mot de passe</h2>
        <p className="text-gray-500 text-sm mb-7">Choisissez un nouveau mot de passe sécurisé.</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 text-sm mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nouveau mot de passe
            </label>
            <div className="relative">
              <Input
                type={showPwd ? "text" : "password"}
                placeholder="8 caractères minimum"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="h-11 rounded-xl border-gray-200 focus:ring-[#145523] focus:border-[#145523] pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Confirmer le mot de passe
            </label>
            <Input
              type="password"
              placeholder="Répétez le mot de passe"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              className="h-11 rounded-xl border-gray-200 focus:ring-[#145523] focus:border-[#145523]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#145523] hover:bg-[#0f3d1a] text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 shadow-md shadow-green-900/20 mt-2"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Mettre à jour le mot de passe
          </button>
        </form>
      </div>
    </div>
  );
}
