"use client";

import { useState } from "react";
import { Loader2, X, Save, Building2, CreditCard, Calendar, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";

const PLANS = ["DECOUVERTE", "SOLO", "PRO", "EQUIPE", "ENTREPRISE"] as const;

const PLAN_COLORS: Record<string, string> = {
  DECOUVERTE: "bg-gray-700 text-gray-200",
  SOLO:       "bg-blue-900 text-blue-200",
  PRO:        "bg-green-900 text-green-200",
  EQUIPE:     "bg-purple-900 text-purple-200",
  ENTREPRISE: "bg-amber-900 text-amber-200",
};

const STATUS_STYLES: Record<string, string> = {
  EN_ATTENTE: "bg-amber-900 text-amber-200 border-amber-700",
  ACTIVE:     "bg-green-900 text-green-200 border-green-700",
  SUSPENDU:   "bg-red-900 text-red-200 border-red-700",
};
const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  ACTIVE:     "Actif",
  SUSPENDU:   "Suspendu",
};

interface OrgData {
  id: string;
  name: string;
  plan: string;
  planExpiresAt: string | null;
  status: string;
  montantAbonnementFcfa: number | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  rccm: string | null;
  ifu: string | null;
}

export default function ModalEditionOrg({ org }: { org: OrgData }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName]         = useState(org.name);
  const [plan, setPlan]         = useState(org.plan);
  const [status, setStatus]     = useState(org.status);
  const [montant, setMontant]   = useState(org.montantAbonnementFcfa?.toString() ?? "");
  const [expiresAt, setExpiresAt] = useState(
    org.planExpiresAt ? org.planExpiresAt.split("T")[0] : ""
  );
  const [email, setEmail]       = useState(org.email ?? "");
  const [phone, setPhone]       = useState(org.phone ?? "");
  const [address, setAddress]   = useState(org.address ?? "");
  const [rccm, setRccm]         = useState(org.rccm ?? "");
  const [ifu, setIfu]           = useState(org.ifu ?? "");

  async function handleSave() {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/superadmin/organisations/${org.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name:         name.trim() || undefined,
        plan:         plan || undefined,
        planExpiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        status:       status || undefined,
        montantAbonnementFcfa: montant ? Number(montant) : null,
        email:        email.trim() || null,
        phone:        phone.trim() || null,
        address:      address.trim() || null,
        rccm:         rccm.trim() || null,
        ifu:          ifu.trim() || null,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      setTimeout(() => { setSaved(false); setOpen(false); window.location.reload(); }, 1200);
    } else {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Erreur lors de la sauvegarde");
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-700 text-gray-300 hover:border-[#145523] hover:text-white hover:bg-[#145523]/20 transition-colors"
      >
        Éditer
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />

          <div className="w-full max-w-md bg-gray-900 border-l border-gray-800 flex flex-col h-full shadow-2xl">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <div>
                <h2 className="text-white font-semibold text-base">{org.name}</h2>
                <p className="text-gray-500 text-xs mt-0.5">Modifier l&apos;organisation</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Corps */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

              {error && (
                <div className="bg-red-900/30 border border-red-800 text-red-300 rounded-lg px-3 py-2.5 text-sm">
                  {error}
                </div>
              )}

              {/* Statut */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="h-4 w-4 text-gray-500" />
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Statut du compte</span>
                </div>
                <div className="flex gap-2">
                  {(["EN_ATTENTE", "ACTIVE", "SUSPENDU"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`flex-1 text-xs py-2 rounded-lg border font-medium transition-all ${
                        status === s
                          ? STATUS_STYLES[s]
                          : "border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300"
                      }`}
                    >
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Informations */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="h-4 w-4 text-gray-500" />
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Informations</span>
                </div>
                <div className="space-y-3">
                  <Field label="Nom de l'organisation">
                    <Input value={name} onChange={(e) => setName(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                  </Field>
                  <Field label="Email de contact">
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="contact@entreprise.com"
                      className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                  </Field>
                  <Field label="Téléphone">
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)}
                      placeholder="+226 70 00 00 00"
                      className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                  </Field>
                  <Field label="Adresse">
                    <Input value={address} onChange={(e) => setAddress(e.target.value)}
                      placeholder="Rue, Ville, Pays"
                      className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="RCCM">
                      <Input value={rccm} onChange={(e) => setRccm(e.target.value)}
                        className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                    </Field>
                    <Field label="IFU / NIF">
                      <Input value={ifu} onChange={(e) => setIfu(e.target.value)}
                        className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                    </Field>
                  </div>
                </div>
              </div>

              {/* Abonnement */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <CreditCard className="h-4 w-4 text-gray-500" />
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Abonnement</span>
                </div>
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
                      <Input
                        type="number"
                        min={0}
                        step={500}
                        value={montant}
                        onChange={(e) => setMontant(e.target.value)}
                        placeholder="Laisser vide = tarif standard"
                        className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm pr-16"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">FCFA</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">Remplace le tarif du plan pour cette organisation.</p>
                  </Field>

                  <Field label="Expiration du plan">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)}
                        className="bg-gray-800 border-gray-700 text-gray-100 focus:border-[#145523] h-9 text-sm" />
                    </div>
                    <div className="flex gap-1.5 mt-1.5">
                      {[{ label: "+30j", days: 30 }, { label: "+90j", days: 90 }, { label: "+1an", days: 365 }].map(({ label, days }) => (
                        <button key={days} type="button"
                          onClick={() => {
                            const base = expiresAt && new Date(expiresAt) > new Date() ? new Date(expiresAt) : new Date();
                            base.setDate(base.getDate() + days);
                            setExpiresAt(base.toISOString().split("T")[0]);
                          }}
                          className="text-xs px-2 py-1 rounded border border-gray-700 text-gray-400 hover:border-[#145523] hover:text-green-400 transition-colors">
                          {label}
                        </button>
                      ))}
                      <button type="button" onClick={() => setExpiresAt("")}
                        className="text-xs px-2 py-1 rounded border border-gray-700 text-gray-500 hover:border-red-700 hover:text-red-400 transition-colors">
                        Aucune
                      </button>
                    </div>
                  </Field>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-800">
              <button onClick={handleSave} disabled={saving || saved}
                className="w-full h-10 bg-[#145523] hover:bg-[#0f3d1a] disabled:opacity-60 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saved ? "Enregistré ✓" : saving ? "Enregistrement…" : "Enregistrer les modifications"}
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
