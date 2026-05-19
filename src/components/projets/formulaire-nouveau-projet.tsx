"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { VILLES_UEMOA, getIrradiance } from "@/lib/irradiance";
import { ChevronRight, ChevronLeft, Loader2, CheckCircle, ClipboardList } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
interface ProjetForm {
  // Étape 1 — Audit
  batimentType: string;
  toitureType: string;
  toitureOrientation: string;
  surfaceDisponible: number | "";
  sourceEnergie: string[]; // tableau de clés : "RESEAU" | "GROUPE" | "AUCUNE"
  reseauAmpere: number | "";
  reseauPhase: string;
  groupePuissanceKva: number | "";
  salleTechnique: boolean | null;
  salleTechniqueDetails: string;
  factureElectriqueFcfa: number | "";
  // Étape 2 — Infos client
  clientName: string;
  clientContact: string;
  city: string;
  projectType: string;
  systemType: string;
  notes: string;
}

const INITIAL_FORM: ProjetForm = {
  batimentType: "",
  toitureType: "",
  toitureOrientation: "",
  surfaceDisponible: "",
  sourceEnergie: [],
  reseauAmpere: "",
  reseauPhase: "",
  groupePuissanceKva: "",
  salleTechnique: null,
  salleTechniqueDetails: "",
  factureElectriqueFcfa: "",
  clientName: "",
  clientContact: "",
  city: "",
  projectType: "RESIDENTIEL",
  systemType: "OFFGRID",
  notes: "",
};

// ── Composant principal ───────────────────────────────────────────────────────
export default function FormulaireNouveauProjet() {
  const router = useRouter();
  const [etape, setEtape] = useState(1);
  const [form, setForm] = useState<ProjetForm>(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (field: keyof ProjetForm) => (val: unknown) =>
    setForm((f) => ({ ...f, [field]: val }));

  // ── Validation étapes ────────────────────────────────────────────────────────
  const etape1Valide = form.batimentType && form.toitureType && form.sourceEnergie.length > 0;

  function toggleSource(value: string) {
    if (value === "AUCUNE") {
      setForm((f) => ({ ...f, sourceEnergie: ["AUCUNE"] }));
      return;
    }
    setForm((f) => {
      const sans_aucune = f.sourceEnergie.filter((s) => s !== "AUCUNE");
      const existe = sans_aucune.includes(value);
      return { ...f, sourceEnergie: existe ? sans_aucune.filter((s) => s !== value) : [...sans_aucune, value] };
    });
  }
  const etape2Valide = form.clientName.trim() && form.city && form.projectType && form.systemType;

  // ── Enregistrement ────────────────────────────────────────────────────────────
  async function enregistrer() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/projets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: form.clientName,
          clientContact: form.clientContact || undefined,
          city: form.city,
          projectType: form.projectType,
          systemType: form.systemType,
          notes: form.notes || undefined,
          dailyConsumption: 0.001,
          autonomyDays: 1,
          appliances: [],
          batimentType: form.batimentType || undefined,
          toitureType: form.toitureType || undefined,
          toitureOrientation: form.toitureOrientation || undefined,
          surfaceDisponible: form.surfaceDisponible !== "" ? Number(form.surfaceDisponible) : undefined,
          sourceEnergie: form.sourceEnergie.length > 0 ? form.sourceEnergie.join(",") : undefined,
          reseauAmpere: form.reseauAmpere !== "" ? Number(form.reseauAmpere) : undefined,
          reseauPhase: form.reseauPhase || undefined,
          groupePuissanceKva: form.groupePuissanceKva !== "" ? Number(form.groupePuissanceKva) : undefined,
          salleTechnique: form.salleTechnique ?? undefined,
          salleTechniqueDetails: form.salleTechniqueDetails || undefined,
          factureElectriqueFcfa: form.factureElectriqueFcfa !== "" ? Number(form.factureElectriqueFcfa) : undefined,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error ?? "Erreur lors de la création du projet");
      }

      const { projet } = await res.json();
      router.push(`/dashboard/projets/${projet.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
      setSaving(false);
    }
  }

  // ── Rendu ─────────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto">
      {/* Indicateur d'étapes */}
      <div className="flex items-center gap-2 mb-8">
        {[
          { n: 1, label: "Audit du site" },
          { n: 2, label: "Informations client" },
        ].map(({ n, label }) => (
          <div key={n} className="flex items-center gap-2">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors ${
              etape === n ? "bg-[#145523] text-white" :
              etape > n ? "bg-green-100 text-[#145523]" :
              "bg-gray-100 text-gray-400"
            }`}>
              {etape > n ? <CheckCircle className="h-4 w-4" /> : n}
            </div>
            <span className={`text-sm ${etape >= n ? "text-gray-900 font-medium" : "text-gray-400"}`}>
              {label}
            </span>
            {n < 2 && <ChevronRight className="h-4 w-4 text-gray-300" />}
          </div>
        ))}
      </div>

      {/* ─── ÉTAPE 1 : Audit du site ─────────────────────────────────────────── */}
      {etape === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-[#145523]" />
              Audit du site
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type de bâtiment *</Label>
                <Select value={form.batimentType} onValueChange={set("batimentType")}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VILLA">Villa / Maison individuelle</SelectItem>
                    <SelectItem value="IMMEUBLE">Immeuble / Appartement</SelectItem>
                    <SelectItem value="COMMERCE">Commerce / Boutique</SelectItem>
                    <SelectItem value="BUREAU">Bureau / Administration</SelectItem>
                    <SelectItem value="HANGAR">Hangar / Entrepôt</SelectItem>
                    <SelectItem value="ÉCOLE">École / Institution</SelectItem>
                    <SelectItem value="CLINIQUE">Clinique / Hôpital</SelectItem>
                    <SelectItem value="AUTRE">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Type de toiture *</Label>
                <Select value={form.toitureType} onValueChange={set("toitureType")}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TOLE">Tôle / Métal</SelectItem>
                    <SelectItem value="BETON">Dalle béton</SelectItem>
                    <SelectItem value="TUILE">Tuile</SelectItem>
                    <SelectItem value="CHAUME">Chaume / Paillote</SelectItem>
                    <SelectItem value="SOL">Au sol</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Surface disponible (m²)</Label>
              <Input
                type="number" min="1" step="0.5"
                placeholder="ex : 20"
                value={form.surfaceDisponible}
                onChange={(e) => set("surfaceDisponible")(e.target.value === "" ? "" : Number(e.target.value))}
              />
              <p className="text-xs text-gray-500">Surface de toiture ou au sol disponible pour les panneaux.</p>
            </div>

            <div className="space-y-2">
              <Label>Source(s) d&apos;énergie existante *</Label>
              <p className="text-xs text-gray-400">Sélectionnez une ou plusieurs sources (cumul possible)</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "RESEAU", label: "Réseau électrique", desc: "SONABEL / SENELEC / CIE…" },
                  { value: "GROUPE", label: "Groupe électrogène", desc: "Groupe diesel / essence" },
                  { value: "AUCUNE", label: "Aucune source", desc: "Site non électrifié" },
                ].map(({ value, label, desc }) => {
                  const actif = form.sourceEnergie.includes(value);
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => toggleSource(value)}
                      className={`relative text-left p-3 rounded-lg border text-sm transition-all ${
                        actif
                          ? "border-[#145523] bg-green-50 text-[#145523]"
                          : "border-gray-200 hover:border-gray-300 text-gray-700"
                      }`}
                    >
                      {actif && (
                        <span className="absolute top-2 right-2 h-4 w-4 rounded-full bg-[#145523] flex items-center justify-center">
                          <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 10 10"><path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </span>
                      )}
                      <p className="font-medium pr-5">{label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Détails réseau électrique */}
            {form.sourceEnergie.includes("RESEAU") && (
              <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-blue-50/60 border border-blue-100">
                <div className="space-y-2">
                  <Label className="text-blue-800">Ampérage du compteur (A)</Label>
                  <Input
                    type="number" min="1" step="1"
                    placeholder="ex : 15"
                    value={form.reseauAmpere}
                    onChange={(e) => set("reseauAmpere")(e.target.value === "" ? "" : Number(e.target.value))}
                  />
                  <p className="text-xs text-gray-500">Valeur inscrite sur le compteur SONABEL/CIE…</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-blue-800">Type de branchement</Label>
                  <div className="flex gap-2 pt-1">
                    {[
                      { value: "MONOPHASE", label: "Monophasé", desc: "1 phase · standard résidentiel" },
                      { value: "TRIPHASE", label: "Triphasé", desc: "3 phases · industrie / commerce" },
                    ].map(({ value, label, desc }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => set("reseauPhase")(value)}
                        className={`flex-1 text-left p-2.5 rounded-lg border text-sm transition-all ${
                          form.reseauPhase === value
                            ? "border-blue-600 bg-blue-100 text-blue-800"
                            : "border-gray-200 hover:border-gray-300 text-gray-700"
                        }`}
                      >
                        <p className="font-medium text-xs">{label}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">{desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Détails groupe électrogène */}
            {form.sourceEnergie.includes("GROUPE") && (
              <div className="p-3 rounded-lg bg-orange-50/60 border border-orange-100">
                <Label className="text-orange-800">Puissance du groupe électrogène (kVA)</Label>
                <Input
                  className="mt-2"
                  type="number" min="0.5" step="0.5"
                  placeholder="ex : 5"
                  value={form.groupePuissanceKva}
                  onChange={(e) => set("groupePuissanceKva")(e.target.value === "" ? "" : Number(e.target.value))}
                />
                <p className="text-xs text-gray-500 mt-1">Puissance nominale indiquée sur le groupe.</p>
              </div>
            )}

            {/* Orientation toiture */}
            <div className="space-y-2">
              <Label>Orientation de la toiture</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "SUD", label: "Sud", icon: "↑" },
                  { value: "SUD_EST", label: "Sud-Est", icon: "↗" },
                  { value: "SUD_OUEST", label: "Sud-Ouest", icon: "↖" },
                  { value: "EST", label: "Est", icon: "→" },
                  { value: "OUEST", label: "Ouest", icon: "←" },
                  { value: "NORD", label: "Nord", icon: "↓" },
                ].map(({ value, label, icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => set("toitureOrientation")(form.toitureOrientation === value ? "" : value)}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border text-sm transition-all ${
                      form.toitureOrientation === value
                        ? "border-[#145523] bg-green-50 text-[#145523] font-semibold"
                        : "border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}
                  >
                    <span className="text-base leading-none">{icon}</span>
                    <span className="text-xs">{label}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500">L&apos;orientation sud est optimale pour l&apos;Afrique de l&apos;Ouest.</p>
            </div>

            {/* Salle technique */}
            <div className="space-y-3 p-3 rounded-lg border border-gray-200 bg-gray-50/60">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">Salle technique disponible</p>
                  <p className="text-xs text-gray-500">Local dédié pour les batteries et l&apos;onduleur</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => set("salleTechnique")(true)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors ${form.salleTechnique === true ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-600 border-gray-300 hover:border-green-400"}`}
                  >
                    Oui
                  </button>
                  <button
                    type="button"
                    onClick={() => set("salleTechnique")(false)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors ${form.salleTechnique === false ? "bg-red-500 text-white border-red-500" : "bg-white text-gray-600 border-gray-300 hover:border-red-300"}`}
                  >
                    Non
                  </button>
                </div>
              </div>
              {form.salleTechnique !== null && (
                <div className="space-y-1">
                  <Label className="text-xs text-gray-600">
                    {form.salleTechnique ? "Détails" : "Détail"}
                  </Label>
                  <Textarea
                    placeholder={form.salleTechnique ? "Dimensions, emplacement, accès…" : "Raison, contraintes…"}
                    value={form.salleTechniqueDetails}
                    onChange={(e) => set("salleTechniqueDetails")(e.target.value)}
                    rows={2}
                    className="text-sm resize-none"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Facture électrique mensuelle (FCFA)</Label>
              <Input
                type="number" min="0" step="500"
                placeholder="ex : 25 000"
                value={form.factureElectriqueFcfa}
                onChange={(e) => set("factureElectriqueFcfa")(e.target.value === "" ? "" : Number(e.target.value))}
              />
              <p className="text-xs text-gray-500">Montant moyen de la facture mensuelle actuelle.</p>
            </div>

            <div className="flex justify-end pt-2">
              <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white" disabled={!etape1Valide} onClick={() => setEtape(2)}>
                Suivant — Informations client
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ─── ÉTAPE 2 : Infos client ───────────────────────────────────────────── */}
      {etape === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Informations client & installation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nom du client *</Label>
                <Input placeholder="M. Kaboré / Clinique du Sahel" value={form.clientName} onChange={(e) => set("clientName")(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Contact (téléphone / email)</Label>
                <Input placeholder="+226 70 XX XX XX" value={form.clientContact} onChange={(e) => set("clientContact")(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Ville d&apos;installation *</Label>
              <Select value={form.city} onValueChange={set("city")}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une ville" />
                </SelectTrigger>
                <SelectContent>
                  {VILLES_UEMOA.map((v) => (
                    <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.city && (
                <p className="text-xs text-gray-500">
                  Irradiance retenue : <strong>{getIrradiance(form.city)} kWh/m²/jour</strong>
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type de projet *</Label>
                <Select value={form.projectType} onValueChange={set("projectType")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RESIDENTIEL">Résidentiel</SelectItem>
                    <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                    <SelectItem value="INDUSTRIEL">Industriel</SelectItem>
                    <SelectItem value="INSTITUTIONNEL">Institutionnel</SelectItem>
                    <SelectItem value="ONG">ONG / Projet</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Type de système *</Label>
                <Select value={form.systemType} onValueChange={set("systemType")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OFFGRID">Off-grid (autonome)</SelectItem>
                    <SelectItem value="HYBRIDE_GROUPE">Hybride PV + Groupe</SelectItem>
                    <SelectItem value="HYBRIDE_RESEAU">Hybride PV + Réseau</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Notes libres</Label>
              <Textarea placeholder="Contraintes site, demandes spécifiques du client…" value={form.notes} onChange={(e) => set("notes")(e.target.value)} rows={3} />
            </div>

            {error && <p className="text-red-600 text-sm">{error}</p>}
            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setEtape(1)}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Retour
              </Button>
              <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white" disabled={!etape2Valide || saving} onClick={enregistrer}>
                {saving ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enregistrement…</>
                ) : (
                  <><CheckCircle className="mr-2 h-4 w-4" /> Créer le projet</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
