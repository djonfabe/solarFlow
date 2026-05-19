"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Sun, Loader2, Zap, FileText, TrendingUp } from "lucide-react";

const STATS = [
  { icon: Zap, label: "Dimensionnement solaire en 2 minutes" },
  { icon: FileText, label: "Propositions PDF prêtes à envoyer" },
  { icon: TrendingUp, label: "Suivi de vos projets et devis" },
];

export default function ConnexionPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError("Email ou mot de passe incorrect.");
      setLoading(false);
    } else {
      window.location.href = "/dashboard";
    }
  }

  async function handleGoogleLogin() {
    setLoadingGoogle(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError("Erreur de connexion Google.");
      setLoadingGoogle(false);
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Panneau gauche ── */}
      <div className="hidden lg:flex lg:w-[52%] relative bg-[#0d3d1a] flex-col justify-between p-12 overflow-hidden">

        {/* Cercles décoratifs */}
        <div className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-[#145523]/60 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-[360px] h-[360px] rounded-full bg-[#D4A017]/10 blur-2xl" />

        {/* Grille solaire stylisée */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Logo */}
        <div className="relative flex items-center gap-2.5">
          <div className="bg-[#D4A017] rounded-xl p-2">
            <Sun className="h-6 w-6 text-white fill-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">SolarFlow</span>
        </div>

        {/* Contenu central */}
        <div className="relative space-y-10">
          {/* Grand soleil décoratif */}
          <div className="relative w-36 h-36">
            <div className="absolute inset-0 rounded-full bg-[#D4A017]/20 animate-ping" style={{ animationDuration: "3s" }} />
            <div className="absolute inset-3 rounded-full bg-[#D4A017]/30" />
            <div className="absolute inset-6 rounded-full bg-[#D4A017] flex items-center justify-center shadow-2xl">
              <Sun className="h-12 w-12 text-white fill-white" />
            </div>
          </div>

          <div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              L&apos;outil des<br />
              <span className="text-[#D4A017]">installateurs solaires</span><br />
              en Afrique de l&apos;Ouest
            </h1>
            <p className="text-green-200/70 text-base max-w-sm leading-relaxed">
              Dimensionnez vos systèmes, générez vos propositions techniques et pilotez vos projets depuis une seule plateforme.
            </p>
          </div>

          <ul className="space-y-3">
            {STATS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-green-100/80">
                <span className="flex-shrink-0 bg-[#D4A017]/20 rounded-lg p-1.5">
                  <Icon className="h-4 w-4 text-[#D4A017]" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Citation bêta */}
        <div className="relative bg-white/5 border border-white/10 rounded-2xl p-5">
          <p className="text-green-100/80 text-sm italic leading-relaxed mb-3">
            &ldquo;Avant SolarFlow, je perdais 2 heures par proposition. Maintenant c&apos;est 10 minutes, chrono.&rdquo;
          </p>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#D4A017] flex items-center justify-center text-white font-bold text-sm">K</div>
            <div>
              <p className="text-white text-xs font-semibold">Kofi A.</p>
              <p className="text-green-300/60 text-xs">Installateur solaire · Abidjan</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Panneau droit (formulaire) ── */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 xl:px-24 bg-white">

        {/* Logo mobile */}
        <div className="lg:hidden flex items-center gap-2 mb-10">
          <div className="bg-[#D4A017] rounded-xl p-2">
            <Sun className="h-5 w-5 text-white fill-white" />
          </div>
          <span className="text-xl font-bold text-[#145523]">SolarFlow</span>
        </div>

        <div className="max-w-sm w-full mx-auto lg:mx-0">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Bon retour 👋</h2>
            <p className="text-gray-500 text-sm">Connectez-vous pour accéder à votre espace</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 text-sm mb-6">
              {error}
            </div>
          )}

          {/* Google */}
          <button
            onClick={handleGoogleLogin}
            disabled={loadingGoogle}
            className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-60 mb-5 shadow-sm"
          >
            {loadingGoogle ? (
              <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
            )}
            Continuer avec Google
          </button>

          {/* Séparateur */}
          <div className="relative flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 uppercase tracking-widest">ou</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Formulaire email */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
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

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Mot de passe
                </label>
                <Link href="/reinitialisation" className="text-xs text-[#145523] hover:underline">
                  Mot de passe oublié ?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 rounded-xl border-gray-200 focus:ring-[#145523] focus:border-[#145523]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#145523] hover:bg-[#0f3d1a] text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-2 shadow-md shadow-green-900/20"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Se connecter
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Pas encore de compte ?{" "}
            <Link href="/inscription" className="text-[#145523] font-semibold hover:underline">
              S&apos;inscrire gratuitement
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center lg:text-left text-xs text-gray-400 mt-12 max-w-sm mx-auto lg:mx-0">
          En vous connectant, vous acceptez nos{" "}
          <Link href="/mentions-legales" className="hover:underline">conditions d&apos;utilisation</Link>
          {" "}et notre{" "}
          <Link href="/mentions-legales" className="hover:underline">politique de confidentialité</Link>.
        </p>
      </div>
    </div>
  );
}
