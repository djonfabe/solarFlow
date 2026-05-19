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
import { Loader2, Save, Trash2, AlertTriangle, User, Sun, ClipboardList } from "lucide-react";

interface ProjetEditable {
  id: string;
  clientName: string;
  clientContact: string | null;
  city: string;
  projectType: string;
  systemType: string;
  autonomyDays: number;
  notes: string | null;
  panelWp: number;
  batteryChemistry: string;
  batimentType: string | null;
  toitureType: string | null;
  toitureOrientation: string | null;
  surfaceDisponible: number | null;
  sourceEnergie: string | null; // string CSV ou "MIXTE" (legacy)
  reseauAmpere: number | null;
  reseauPhase: string | null;
  groupePuissanceKva: number | null;
  salleTechnique: boolean | null;
  salleTechniqueDetails: string | null;
  factureElectriqueFcfa: number | null;
}

function parseSourceEnergie(value: string | null): string[] {
  if (!value) return [];
  if (value === "MIXTE") return ["RESEAU", "GROUPE"];
  return value.split(",").filter(Boolean);
}

export default function FormulaireEditionProjet({ projet }: { projet: ProjetEditable }) {
  const router = useRouter();

  const [form, setForm] = useState({
    clientName: projet.clientName,
    clientContact: projet.clientContact ?? "",
    city: projet.city,
    projectType: projet.projectType,
    systemType: projet.systemType,
    autonomyDays: projet.autonomyDays,
    notes: projet.notes ?? "",
    panelWp: projet.panelWp,
    batteryChemistry: projet.batteryChemistry,
    batimentType: projet.batimentType ?? "",
    toitureType: projet.toitureType ?? "",
    toitureOrientation: projet.toitureOrientation ?? "",
    surfaceDisponible: projet.surfaceDisponible as number | "",
    sourceEnergie: parseSourceEnergie(projet.sourceEnergie),
    reseauAmpere: projet.reseauAmpere as number | "",
    reseauPhase: projet.reseauPhase ?? "",
    groupePuissanceKva: projet.groupePuissanceKva as number | "",
    salleTechnique: projet.salleTechnique as boolean | null,
    salleTechniqueDetails: projet.salleTechniqueDetails ?? "",
    factureElectriqueFcfa: projet.factureElectriqueFcfa as number | "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const set = (field: keyof typeof form) => (val: unknown) =>
    setForm((f) => ({ ...f, [field]: val }));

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

  async function sauvegarder() {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch(`/api/projets/${projet.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: form.clientName,
          clientContact: form.clientContact || null,
          city: form.city,
          projectType: form.projectType,
          systemType: form.systemType,
          autonomyDays: Number(form.autonomyDays),
          notes: form.notes || null,
          panelWp: Number(form.panelWp),
          batteryChemistry: form.batteryChemistry,
          batimentType: form.batimentType || null,
          toitureType: form.toitureType || null,
          toitureOrientation: form.toitureOrientation || null,
          surfaceDisponible: form.surfaceDisponible !== "" ? Number(form.surfaceDisponible) : null,
          sourceEnergie: form.sourceEnergie.length > 0 ? form.sourceEnergie.join(",") : null,
          reseauAmpere: form.reseauAmpere !== "" ? Number(form.reseauAmpere) : null,
          reseauPhase: form.reseauPhase || null,
          groupePuissanceKva: form.groupePuissanceKva !== "" ? Number(form.groupePuissanceKva) : null,
          salleTechnique: form.salleTechnique,
          salleTechniqueDetails: form.salleTechniqueDetails || null,
          factureElectriqueFcfa: form.factureElectriqueFcfa !== "" ? Number(form.factureElectriqueFcfa) : null,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Erreur lors de la sauvegarde");
      }
      setSuccess(true);
      router.refresh();
      setTimeout(() => router.push(`/dashboard/projets/${projet.id}`), 800);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setSaving(false);
    }
  }

  async function supprimerProjet() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/projets/${projet.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur lors de la suppression");
      router.push("/dashboard/projets");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  const valide = form.clientName.trim() && form.city && form.projectType && form.systemType;

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* ── 1. Infos client & système ──────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <User className="h-4 w-4" /> Informations client
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nom du client *</Label>
              <Input value={form.clientName} onChange={(e) => set("clientName")(e.target.value)} placeholder="M. Kaboré / Clinique du Sahel" />
            </div>
            <div className="space-y-2">
              <Label>Contact (téléphone / email)</Label>
              <Input value={form.clientContact} onChange={(e) => set("clientContact")(e.target.value)} placeholder="+226 70 XX XX XX" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Ville d&apos;installation *</Label>
            <Select value={form.city} onValueChange={set("city")}>
              <SelectTrigger><SelectValue placeholder="Sélectionner une ville" /></SelectTrigger>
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
            <Textarea value={form.notes} onChange={(e) => set("notes")(e.target.value)} rows={3} placeholder="Contraintes site, demandes spécifiques…" />
          </div>
        </CardContent>
      </Card>

      {/* ── 2. Configuration du dimensionnement ───────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <Sun className="h-4 w-4" /> Configuration du dimensionnement
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Autonomie (jours)</Label>
              <Input
                type="number" min="0.5" max="30" step="0.5"
                value={form.autonomyDays}
                onChange={(e) => set("autonomyDays")(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Puissance panneau (Wc)</Label>
              <Select value={String(form.panelWp)} onValueChange={(v) => set("panelWp")(Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="300">300 Wc</SelectItem>
                  <SelectItem value="350">350 Wc</SelectItem>
                  <SelectItem value="400">400 Wc</SelectItem>
                  <SelectItem value="450">450 Wc</SelectItem>
                  <SelectItem value="500">500 Wc</SelectItem>
                  <SelectItem value="550">550 Wc</SelectItem>
                  <SelectItem value="600">600 Wc</SelectItem>
                  <SelectItem value="650">650 Wc</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Technologie batterie</Label>
              <Select value={form.batteryChemistry} onValueChange={set("batteryChemistry")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="LITHIUM">Lithium LFP</SelectItem>
                  <SelectItem value="LEAD_ACID">Plomb-acide (AGM/GEL)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs text-gray-400">
            LFP : DoD 80% · Plomb-acide : DoD 50%. Ces valeurs affectent la capacité batterie calculée.
          </p>
        </CardContent>
      </Card>

      {/* ── 3. Audit du site ──────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <ClipboardList className="h-4 w-4" /> Audit du site
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type de bâtiment</Label>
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
              <Label>Type de toiture</Label>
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
                <button key={value} type="button"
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
          </div>

          <div className="space-y-2">
            <Label>Surface disponible (m²)</Label>
            <Input type="number" min="1" step="0.5" placeholder="ex : 20"
              value={form.surfaceDisponible}
              onChange={(e) => set("surfaceDisponible")(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label>Source(s) d&apos;énergie existante</Label>
            <p className="text-xs text-gray-400">Sélectionnez une ou plusieurs sources (cumul possible)</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "RESEAU", label: "Réseau électrique", desc: "SONABEL / SENELEC / CIE…" },
                { value: "GROUPE", label: "Groupe électrogène", desc: "Groupe diesel / essence" },
                { value: "AUCUNE", label: "Aucune source", desc: "Site non électrifié" },
              ].map(({ value, label, desc }) => {
                const actif = form.sourceEnergie.includes(value);
                return (
                  <button key={value} type="button" onClick={() => toggleSource(value)}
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

          {form.sourceEnergie.includes("RESEAU") && (
            <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-blue-50/60 border border-blue-100">
              <div className="space-y-2">
                <Label className="text-blue-800">Ampérage du compteur (A)</Label>
                <Input type="number" min="1" step="1" placeholder="ex : 15"
                  value={form.reseauAmpere}
                  onChange={(e) => set("reseauAmpere")(e.target.value === "" ? "" : Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-blue-800">Type de branchement</Label>
                <div className="flex gap-2 pt-1">
                  {[
                    { value: "MONOPHASE", label: "Monophasé", desc: "1 phase · standard" },
                    { value: "TRIPHASE", label: "Triphasé", desc: "3 phases · industrie" },
                  ].map(({ value, label, desc }) => (
                    <button key={value} type="button" onClick={() => set("reseauPhase")(value)}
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

          {form.sourceEnergie.includes("GROUPE") && (
            <div className="p-3 rounded-lg bg-orange-50/60 border border-orange-100">
              <Label className="text-orange-800">Puissance du groupe électrogène (kVA)</Label>
              <Input className="mt-2" type="number" min="0.5" step="0.5" placeholder="ex : 5"
                value={form.groupePuissanceKva}
                onChange={(e) => set("groupePuissanceKva")(e.target.value === "" ? "" : Number(e.target.value))}
              />
            </div>
          )}

          <div className="space-y-3 p-3 rounded-lg border border-gray-200 bg-gray-50/60">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800">Salle technique disponible</p>
                <p className="text-xs text-gray-500">Local dédié pour les batteries et l&apos;onduleur</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => set("salleTechnique")(true)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors ${form.salleTechnique === true ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-600 border-gray-300 hover:border-green-400"}`}>
                  Oui
                </button>
                <button type="button" onClick={() => set("salleTechnique")(false)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors ${form.salleTechnique === false ? "bg-red-500 text-white border-red-500" : "bg-white text-gray-600 border-gray-300 hover:border-red-300"}`}>
                  Non
                </button>
              </div>
            </div>
            {form.salleTechnique !== null && (
              <Textarea
                placeholder={form.salleTechnique ? "Dimensions, emplacement, accès…" : "Raison, contraintes…"}
                value={form.salleTechniqueDetails}
                onChange={(e) => set("salleTechniqueDetails")(e.target.value)}
                rows={2} className="text-sm resize-none"
              />
            )}
          </div>

          <div className="space-y-2">
            <Label>Facture électrique mensuelle (FCFA)</Label>
            <Input type="number" min="0" step="500" placeholder="ex : 25 000"
              value={form.factureElectriqueFcfa}
              onChange={(e) => set("factureElectriqueFcfa")(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Erreur / succès ───────────────────────────────────────────────────── */}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{error}</p>
      )}
      {success && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
          Projet mis à jour. Redirection…
        </p>
      )}

      {/* ── Actions ───────────────────────────────────────────────────────────── */}
      <div className="flex justify-between gap-3">
        <Button variant="outline" onClick={() => router.push(`/dashboard/projets/${projet.id}`)}>
          Annuler
        </Button>
        <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white" disabled={!valide || saving} onClick={sauvegarder}>
          {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sauvegarde…</> : <><Save className="mr-2 h-4 w-4" />Enregistrer</>}
        </Button>
      </div>

      {/* ── Zone danger ───────────────────────────────────────────────────────── */}
      <Card className="border-red-200">
        <CardHeader className="pb-3 border-b border-red-100">
          <CardTitle className="text-sm font-semibold text-red-600 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" /> Zone danger
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {!confirmDelete ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800">Supprimer ce projet</p>
                <p className="text-xs text-gray-500 mt-0.5">Action irréversible. Tous les appareils et versions seront effacés.</p>
              </div>
              <Button variant="outline" size="sm" className="border-red-300 text-red-600 hover:bg-red-50"
                onClick={() => setConfirmDelete(true)}>
                <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Supprimer
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-red-700">
                Confirmer la suppression de &quot;{projet.clientName}&quot; ?
              </p>
              <p className="text-xs text-gray-500">Cette action est définitive et supprimera tous les appareils et versions associés.</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                  Annuler
                </Button>
                <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white" onClick={supprimerProjet} disabled={deleting}>
                  {deleting ? <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />Suppression…</> : <><Trash2 className="mr-1.5 h-3.5 w-3.5" />Oui, supprimer définitivement</>}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
