"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Sun, Loader2, CheckCircle2, Shield, Clock, Star } from "lucide-react";

const AVANTAGES = [
  { icon: Clock, label: "Opérationnel en moins de 5 minutes" },
  { icon: Shield, label: "Plan Découverte gratuit, sans carte bancaire" },
  { icon: Star, label: "Propositions professionnelles en FCFA" },
];

export default function InscriptionPage() {
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();
  const router = useRouter();

  async function handleGoogleSignup() {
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

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: { full_name: name, org_name: orgName },
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    } else if (data.session) {
      // Email confirmation désactivée — session créée directement
      router.push("/dashboard");
    } else {
      // Email confirmation activée — afficher l'écran de vérification
      setSuccess(true);
    }
  }

  // ── État succès ──
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d3d1a] to-[#145523] p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
          <div className="flex justify-center mb-5">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle2 className="h-10 w-10 text-[#145523]" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Vérifiez votre email</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-6">
            Un lien de confirmation a été envoyé à{" "}
            <strong className="text-gray-900">{email}</strong>.<br />
            Cliquez sur le lien pour activer votre compte SolarFlow.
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
    <div className="min-h-screen flex">

      {/* ── Panneau gauche ── */}
      <div className="hidden lg:flex lg:w-[48%] relative bg-[#0d3d1a] flex-col justify-between p-12 overflow-hidden">

        {/* Décors */}
        <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-[#145523]/70 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[#D4A017]/8 blur-2xl" />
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
        <div className="relative space-y-8">
          {/* Panneaux solaires stylisés */}
          <div className="grid grid-cols-3 gap-2 w-44 opacity-80">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-10 rounded-md border border-[#D4A017]/40 bg-[#D4A017]/10"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>

          <div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Rejoignez les<br />
              <span className="text-[#D4A017]">installateurs</span><br />
              qui font confiance<br />à SolarFlow
            </h1>
            <p className="text-green-200/70 text-sm max-w-xs leading-relaxed">
              Créez votre compte en 30 secondes et générez votre première proposition technique aujourd&apos;hui.
            </p>
          </div>

          <ul className="space-y-3">
            {AVANTAGES.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-green-100/80">
                <span className="flex-shrink-0 bg-[#D4A017]/20 rounded-lg p-1.5">
                  <Icon className="h-4 w-4 text-[#D4A017]" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Compteur fictif */}
        <div className="relative flex items-center gap-4">
          <div className="flex -space-x-2">
            {["A", "K", "M", "S"].map((l, i) => (
              <div
                key={l}
                className="w-8 h-8 rounded-full border-2 border-[#0d3d1a] flex items-center justify-center text-xs font-bold text-white"
                style={{ background: ["#145523", "#D4A017", "#1a6b30", "#b88a12"][i] }}
              >
                {l}
              </div>
            ))}
          </div>
          <p className="text-green-200/70 text-xs">
            <strong className="text-white">+200 installateurs</strong> déjà inscrits en UEMOA
          </p>
        </div>
      </div>

      {/* ── Panneau droit (formulaire) ── */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-14 xl:px-20 bg-white">

        {/* Logo mobile */}
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <div className="bg-[#D4A017] rounded-xl p-2">
            <Sun className="h-5 w-5 text-white fill-white" />
          </div>
          <span className="text-xl font-bold text-[#145523]">SolarFlow</span>
        </div>

        <div className="max-w-sm w-full mx-auto lg:mx-0">
          <div className="mb-7">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Créer mon compte</h2>
            <p className="text-gray-500 text-sm">Gratuit · Sans carte bancaire · Prêt en 30 secondes</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 text-sm mb-5">
              {error}
            </div>
          )}

          {/* Google */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={loadingGoogle}
            className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-60 mb-5 shadow-sm"
          >
            {loadingGoogle ? (
              <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            )}
            S&apos;inscrire avec Google
          </button>

          {/* Séparateur */}
          <div className="relative flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 uppercase tracking-widest">ou</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Votre nom
                </label>
                <Input
                  id="name"
                  placeholder="Pascal Ouédraogo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-11 rounded-xl border-gray-200 focus:ring-[#145523] focus:border-[#145523]"
                />
              </div>
              <div>
                <label htmlFor="orgName" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Entreprise
                </label>
                <Input
                  id="orgName"
                  placeholder="Wiinon Energy"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  required
                  className="h-11 rounded-xl border-gray-200 focus:ring-[#145523] focus:border-[#145523]"
                />
              </div>
            </div>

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
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Mot de passe
              </label>
              <Input
                id="password"
                type="password"
                placeholder="8 caractères minimum"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                className="h-11 rounded-xl border-gray-200 focus:ring-[#145523] focus:border-[#145523]"
              />
              <p className="text-xs text-gray-400 mt-1.5">Minimum 8 caractères</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#145523] hover:bg-[#0f3d1a] text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-1 shadow-md shadow-green-900/20"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Créer mon compte gratuitement
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Déjà un compte ?{" "}
            <Link href="/connexion" className="text-[#145523] font-semibold hover:underline">
              Se connecter
            </Link>
          </p>
        </div>

        <p className="text-center lg:text-left text-xs text-gray-400 mt-10 max-w-sm mx-auto lg:mx-0">
          En créant un compte, vous acceptez nos{" "}
          <Link href="/mentions-legales" className="hover:underline">conditions d&apos;utilisation</Link>
          {" "}et notre{" "}
          <Link href="/mentions-legales" className="hover:underline">politique de confidentialité</Link>.
        </p>
      </div>
    </div>
  );
}
