"use client";

import { useState } from "react";
import { Loader2, X, UserPlus, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";

const PLANS = ["DECOUVERTE", "SOLO", "PRO", "EQUIPE", "ENTREPRISE"] as const;

const PLAN_COLORS: Record<string, string> = {
  DECOUVERTE: "bg-gray-700 text-gray-200",
  SOLO:       "bg-blue-900 text-blue-200",
  PRO:        "bg-green-900 text-green-200",
  EQUIPE:     "bg-purple-900 text-purple-200",
  ENTREPRISE: "bg-amber-900 text-amber-200",
};

export default function ModalAjoutUtilisateur() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPwd, setShowPwd] = useState(false);

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [orgName, setOrgName]   = useState("");
  const [plan, setPlan]         = useState<string>("DECOUVERTE");
  const [montant, setMontant]   = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  function reset() {
    setEmail(""); setPassword(""); setFullName(""); setOrgName("");
    setPlan("DECOUVERTE"); setMontant(""); setExpiresAt("");
    setError(null); setDone(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch("/api/superadmin/utilisateurs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        password,
        fullName: fullName.trim() || undefined,
        orgName: orgName.trim(),
        plan,
        planExpiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        montantAbonnementFcfa: montant ? Number(montant) : null,
      }),
    });

    setSaving(false);
    if (res.ok) {
      setDone(true);
      setTimeout(() => { setOpen(false); reset(); window.location.reload(); }, 1500);
    } else {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Erreur lors de la création");
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-[#145523] hover:bg-[#0f3d1a] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
      >
        <UserPlus className="h-4 w-4" />
        Ajouter un utilisateur
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />

          <div className="w-full max-w-md bg-gray-900 border-l border-gray-800 flex flex-col h-full shadow-2xl">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <div>
                <h2 className="text-white font-semibold text-base">Nouvel utilisateur</h2>
                <p className="text-gray-500 text-xs mt-0.5">Créer un compte manuellement</p>
              </div>
              <button onClick={() => { setOpen(false); reset(); }} className="text-gray-500 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Corps */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

              {error && (
                <div className="bg-red-900/30 border border-red-800 text-red-300 rounded-lg px-3 py-2.5 text-sm">
                  {error}
                </div>
              )}
              {done && (
                <div className="bg-green-900/30 border border-green-800 text-green-300 rounded-lg px-3 py-2.5 text-sm">
                  ✓ Compte créé avec succès
                </div>
              )}

              {/* Compte */}
              <section>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Compte</p>
                <div className="space-y-3">
                  <Field label="Nom complet">
                    <Input value={fullName} onChange={(e) => setFullName(e.target.value)}
                      placeholder="Pascal Ouédraogo"
                      className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                  </Field>
                  <Field label="Email *">
                    <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="pascal@entreprise.com"
                      className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                  </Field>
                  <Field label="Mot de passe *">
                    <div className="relative">
                      <Input
                        type={showPwd ? "text" : "password"}
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="8 caractères minimum"
                        className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm pr-9"
                      />
                      <button type="button" onClick={() => setShowPwd(!showPwd)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                        {showPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </Field>
                </div>
              </section>

              {/* Organisation */}
              <section>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Organisation</p>
                <Field label="Nom de l'entreprise *">
                  <Input required value={orgName} onChange={(e) => setOrgName(e.target.value)}
                    placeholder="Wiinon Energy SARL"
                    className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                </Field>
              </section>

              {/* Abonnement */}
              <section>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Abonnement</p>
                <div className="space-y-3">
                  <Field label="Plan">
                    <div className="grid grid-cols-3 gap-1.5">
                      {PLANS.map((p) => (
                        <button key={p} type="button" onClick={() => setPlan(p)}
                          className={`text-xs py-1.5 rounded-lg border font-medium transition-all ${
                            plan === p
                              ? `${PLAN_COLORS[p]} border-transparent`
                              : "border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300"
                          }`}>
                          {p}
                        </button>
                      ))}
                    </div>
                  </Field>

                  <Field label="Montant personnalisé (FCFA)">
                    <div className="relative">
                      <Input type="number" min={0} step={500} value={montant}
                        onChange={(e) => setMontant(e.target.value)}
                        placeholder="Laisser vide = tarif standard"
                        className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm pr-14" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">FCFA</span>
                    </div>
                  </Field>

                  <Field label="Accès jusqu'au">
                    <div className="flex gap-2 items-center">
                      <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)}
                        className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm flex-1" />
                    </div>
                    <div className="flex gap-1.5 mt-1.5">
                      {[{ label: "+30j", days: 30 }, { label: "+90j", days: 90 }, { label: "+1an", days: 365 }].map(({ label, days }) => (
                        <button key={days} type="button"
                          onClick={() => {
                            const base = new Date();
                            base.setDate(base.getDate() + days);
                            setExpiresAt(base.toISOString().split("T")[0]);
                          }}
                          className="text-xs px-2 py-1 rounded border border-gray-700 text-gray-400 hover:border-[#145523] hover:text-green-400 transition-colors">
                          {label}
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>
              </section>
            </form>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-800">
              <button onClick={handleSubmit as never} disabled={saving || done}
                className="w-full h-10 bg-[#145523] hover:bg-[#0f3d1a] disabled:opacity-60 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                {done ? "Créé ✓" : saving ? "Création…" : "Créer le compte"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
