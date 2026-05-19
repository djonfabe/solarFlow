import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculerDimensionnementV2 } from "@/lib/dimensionnement";
import type { ApplianceV2 } from "@/lib/dimensionnement";
import type { Devis } from "@/lib/devis";
import { Sun, Battery, Cpu, Zap, MapPin, User, FileText, ArrowLeft, Shield, Cable, ClipboardList, Sparkles, History, Pencil } from "lucide-react";
import Link from "next/link";
import BordereauDevis from "@/components/projets/bordereau-devis";
import BoutonDocx from "@/components/projets/bouton-docx";
import BoutonPartager from "@/components/projets/bouton-partager";
import SelecteurStatut from "@/components/projets/selecteur-statut";
import TableauCharges from "@/components/projets/tableau-charges";
import AssistantIaAppareils from "@/components/projets/assistant-ia-appareils";
import AssistantIaResume from "@/components/projets/assistant-ia-resume";
import AssistantIaFacture from "@/components/projets/assistant-ia-facture";

const SYSTEM_LABELS: Record<string, string> = {
  OFFGRID: "Off-grid autonome",
  HYBRIDE_GROUPE: "Hybride PV + Groupe",
  HYBRIDE_RESEAU: "Hybride PV + Réseau",
};
const PROJECT_TYPE_LABELS: Record<string, string> = {
  RESIDENTIEL: "Résidentiel", COMMERCIAL: "Commercial",
  INDUSTRIEL: "Industriel", INSTITUTIONNEL: "Institutionnel", ONG: "ONG / Projet",
};
const BATIMENT_LABELS: Record<string, string> = {
  VILLA: "Villa / Maison individuelle", IMMEUBLE: "Immeuble / Appartement",
  COMMERCE: "Commerce / Boutique", BUREAU: "Bureau / Administration",
  HANGAR: "Hangar / Entrepôt", ÉCOLE: "École / Institution",
  CLINIQUE: "Clinique / Hôpital", AUTRE: "Autre",
};
const TOITURE_LABELS: Record<string, string> = {
  TOLE: "Tôle / Métal", BETON: "Dalle béton",
  TUILE: "Tuile", CHAUME: "Chaume / Paillote", SOL: "Au sol",
};
const SOURCE_LABELS: Record<string, string> = {
  RESEAU: "Réseau électrique", GROUPE: "Groupe électrogène",
  MIXTE: "Réseau + Groupe", AUCUNE: "Aucune source",
};
const ORIENTATION_LABELS: Record<string, string> = {
  SUD: "Sud ↑", NORD: "Nord ↓", EST: "Est →", OUEST: "Ouest ←",
  SUD_EST: "Sud-Est ↗", SUD_OUEST: "Sud-Ouest ↖",
};
const PHASE_LABELS: Record<string, string> = {
  MONOPHASE: "Monophasé", TRIPHASE: "Triphasé",
};

function n(v: number, d = 2) { return v.toFixed(d).replace(".", ","); }

function KpiCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div className={`rounded-xl border p-4 ${color}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
      {sub && <p className="text-xs opacity-60 mt-0.5">{sub}</p>}
    </div>
  );
}

function ProtRow({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex items-start justify-between py-2 border-b border-gray-100 last:border-0 gap-4">
      <span className="text-sm text-gray-600">{label}</span>
      <div className="text-right">
        <span className="text-sm font-bold text-gray-900">{value}</span>
        {note && <p className="text-[10px] text-gray-400">{note}</p>}
      </div>
    </div>
  );
}

export default async function ProjetDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const org = await getOrCreateOrg(user.id, user.email!);
  const projet = await prisma.project.findFirst({
    where: { id: params.id, organizationId: org.id },
    include: { appliances: true, versions: { orderBy: { versionNumber: "desc" } } },
  });
  if (!projet) notFound();

  // Convertir les appareils au format V2
  const appareils: ApplianceV2[] = projet.appliances.map((a) => ({
    label: a.label,
    powerWatts: a.powerWatts,
    quantity: a.quantity,
    facteurSimultaneite: a.facteurSimultaneite,
    heuresJour: a.heuresJour,
    nbAppareilsNuit: a.nbAppareilsNuit,
    heuresNuit: a.heuresNuit,
    hoursPerDay: a.hoursPerDay,
    isNightUse: a.isNightUse,
  }));

  const result = calculerDimensionnementV2({
    appareils,
    autonomyDays: projet.autonomyDays,
    systemType: projet.systemType as "OFFGRID" | "HYBRIDE_GROUPE" | "HYBRIDE_RESEAU",
    city: projet.city,
    panelWp: projet.panelWp,
    batteryChemistry: projet.batteryChemistry as "LITHIUM" | "LEAD_ACID",
  });

  const { bilan, protections: prot } = result;
  const devisData = (projet.devis as Devis | null) ?? null;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* En-tête */}
      <div className="mb-6">
        <Link href="/dashboard/projets" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4" /> Retour aux projets
        </Link>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{projet.clientName}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{projet.city}</span>
              <span className="text-gray-300">·</span>
              <span>{PROJECT_TYPE_LABELS[projet.projectType]}</span>
              <span className="text-gray-300">·</span>
              <span>{SYSTEM_LABELS[projet.systemType]}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SelecteurStatut projetId={projet.id} statusActuel={projet.status} />
            <Link href={`/dashboard/projets/${projet.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              <Pencil className="h-3.5 w-3.5" /> Modifier
            </Link>
            <a href={`/api/projets/${projet.id}/apercu`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              <FileText className="h-3.5 w-3.5" /> Aperçu PDF
            </a>
            <BoutonDocx projetId={projet.id} />
            <BoutonPartager projetId={projet.id} clientName={projet.clientName} />
          </div>
        </div>
      </div>

      {/* Navigation rapide par ancres */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-gray-200 -mx-6 lg:-mx-8 px-6 lg:px-8 py-2.5 mb-8">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[
            { href: "#client", icon: <User className="h-3.5 w-3.5 shrink-0" />, label: "Information client" },
            { href: "#audit", icon: <ClipboardList className="h-3.5 w-3.5 shrink-0" />, label: "Audit du site" },
            { href: "#charges", icon: <Zap className="h-3.5 w-3.5 shrink-0" />, label: "Bilan des charges" },
            { href: "#dimensionnement", icon: <Sun className="h-3.5 w-3.5 shrink-0" />, label: "Dimensionnement" },
            { href: "#propositions", icon: <FileText className="h-3.5 w-3.5 shrink-0" />, label: "Propositions" },
            ...(projet.versions.length > 0 ? [{ href: "#versions", icon: <History className="h-3.5 w-3.5 shrink-0" />, label: `Versions (${projet.versions.length})` }] : []),
          ].map(({ href, icon, label }) => (
            <a key={href} href={href}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-[#145523] hover:bg-green-50 transition-colors">
              {icon}{label}
            </a>
          ))}
        </div>
      </div>

      <div className="space-y-12">

        {/* ── 1. Information client ── */}
        <section id="client" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl font-extrabold text-gray-100 leading-none select-none">01</span>
            <h2 className="text-base font-bold text-gray-700 flex items-center gap-2">
              <User className="h-4 w-4 text-[#145523]" /> Information client
            </h2>
          </div>

          {/* Bandeau identité client */}
          <div className="rounded-2xl bg-gradient-to-r from-[#145523] to-[#1e7a32] p-6 flex items-center gap-5 shadow-sm">
            <div className="h-16 w-16 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <span className="text-2xl font-bold text-white">
                {projet.clientName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2)}
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-green-200 uppercase tracking-widest mb-0.5">Client</p>
              <h2 className="text-2xl font-bold text-white">{projet.clientName}</h2>
              <div className="flex flex-wrap items-center gap-3 mt-1">
                <span className="flex items-center gap-1.5 text-sm text-green-100">
                  <MapPin className="h-3.5 w-3.5" />{projet.city}
                </span>
                {projet.clientContact && (
                  <span className="text-sm text-green-100">{projet.clientContact}</span>
                )}
              </div>
            </div>
          </div>

          {/* Informations client — pleine largeur */}
          <Card>
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                <User className="h-4 w-4" /> Informations client
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Nom complet</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">{projet.clientName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Contact</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">{projet.clientContact || <span className="text-gray-300 font-normal text-sm">—</span>}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Ville</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-[#145523] shrink-0" />{projet.city}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Type de projet</p>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-50 text-[#145523] border border-green-200">
                    {PROJECT_TYPE_LABELS[projet.projectType] ?? projet.projectType}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Paramètres du projet — pleine largeur */}
          <Card>
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                <Battery className="h-4 w-4" /> Paramètres du projet
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Type de système</p>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {SYSTEM_LABELS[projet.systemType]}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Autonomie</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">{projet.autonomyDays} <span className="text-sm font-normal text-gray-500">jour(s)</span></p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Consommation/jour</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">{n(bilan.energieTotale_kWh, 2)} <span className="text-sm font-normal text-gray-500">kWh</span></p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Irradiance</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">{result.irradiancePsh} <span className="text-sm font-normal text-gray-500">kWh/m²/j</span></p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {projet.notes && (
            <Card className="border-dashed">
              <CardContent className="pt-4 pb-4 flex gap-3">
                <div className="shrink-0 mt-0.5 h-5 w-5 rounded-full bg-gray-100 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-gray-400">N</span>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Notes</p>
                  <p className="text-sm text-gray-700">{projet.notes}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </section>

        {/* Séparateur */}
        <hr className="border-gray-100" />

        {/* ── 2. Audit du site ── */}
        <section id="audit" className="scroll-mt-20 space-y-4">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl font-extrabold text-gray-100 leading-none select-none">02</span>
            <h2 className="text-base font-bold text-gray-700 flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#145523]" /> Audit du site
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Bâtiment & Toiture */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-green-50"><ClipboardList className="h-4 w-4 text-[#145523]" /></div>
                  Bâtiment &amp; Toiture
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-0 divide-y divide-gray-100">
                {[
                  { label: "Type de bâtiment", value: projet.batimentType ? (BATIMENT_LABELS[projet.batimentType] ?? projet.batimentType) : null },
                  { label: "Type de toiture", value: projet.toitureType ? (TOITURE_LABELS[projet.toitureType] ?? projet.toitureType) : null },
                  { label: "Orientation", value: projet.toitureOrientation ? (ORIENTATION_LABELS[projet.toitureOrientation] ?? projet.toitureOrientation) : null },
                  { label: "Surface disponible", value: projet.surfaceDisponible ? `${projet.surfaceDisponible} m²` : null },
                ].filter(r => r.value).map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between py-3">
                    <span className="text-sm text-gray-500">{label}</span>
                    <span className="text-sm font-semibold text-gray-800">{value}</span>
                  </div>
                ))}
                {projet.salleTechnique !== null && projet.salleTechnique !== undefined && (
                  <div className="py-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Salle technique</span>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${projet.salleTechnique ? "bg-green-100 text-green-700" : "bg-red-50 text-red-500"}`}>
                        {projet.salleTechnique ? "Oui" : "Non"}
                      </span>
                    </div>
                    {projet.salleTechniqueDetails && (
                      <p className="text-xs text-gray-500 pl-1 pt-0.5">
                        <span className="font-medium text-gray-600">{projet.salleTechnique ? "Détails" : "Détail"} : </span>
                        {projet.salleTechniqueDetails}
                      </p>
                    )}
                  </div>
                )}
                {!projet.batimentType && !projet.toitureType && !projet.toitureOrientation && !projet.surfaceDisponible && projet.salleTechnique === null && (
                  <p className="py-4 text-xs text-gray-400 italic text-center">Aucune information saisie</p>
                )}
              </CardContent>
            </Card>

            {/* Source d'énergie */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-50"><Zap className="h-4 w-4 text-amber-600" /></div>
                  Source d&apos;énergie existante
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-0 divide-y divide-gray-100">
                {(() => {
                  // Rétro-compat : "MIXTE" → ["RESEAU","GROUPE"]
                  const sources = !projet.sourceEnergie ? [] :
                    projet.sourceEnergie === "MIXTE" ? ["RESEAU", "GROUPE"] :
                    projet.sourceEnergie.split(",").filter(Boolean);
                  return sources.length > 0 ? (
                    <div className="flex items-start justify-between py-3 gap-3">
                      <span className="text-sm text-gray-500 shrink-0">Source(s)</span>
                      <div className="flex flex-wrap gap-1.5 justify-end">
                        {sources.map((s) => (
                          <span key={s} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            {SOURCE_LABELS[s] ?? s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null;
                })()}
                {projet.reseauAmpere && (
                  <div className="flex items-center justify-between py-3">
                    <span className="text-sm text-gray-500">Compteur réseau</span>
                    <span className="text-sm font-semibold text-gray-800">
                      {projet.reseauAmpere} A{projet.reseauPhase ? ` · ${PHASE_LABELS[projet.reseauPhase]}` : ""}
                    </span>
                  </div>
                )}
                {!projet.reseauAmpere && projet.reseauPhase && (
                  <div className="flex items-center justify-between py-3">
                    <span className="text-sm text-gray-500">Branchement</span>
                    <span className="text-sm font-semibold text-gray-800">{PHASE_LABELS[projet.reseauPhase] ?? projet.reseauPhase}</span>
                  </div>
                )}
                {projet.groupePuissanceKva && (
                  <div className="flex items-center justify-between py-3">
                    <span className="text-sm text-gray-500">Groupe électrogène</span>
                    <span className="text-sm font-semibold text-gray-800">{projet.groupePuissanceKva} kVA</span>
                  </div>
                )}
                {projet.factureElectriqueFcfa && (
                  <div className="flex items-center justify-between py-3">
                    <span className="text-sm text-gray-500">Facture mensuelle</span>
                    <span className="text-sm font-semibold text-gray-800">{projet.factureElectriqueFcfa.toLocaleString("fr-FR")} FCFA</span>
                  </div>
                )}
                {!projet.sourceEnergie && !projet.reseauAmpere && !projet.groupePuissanceKva && !projet.factureElectriqueFcfa && (
                  <p className="py-4 text-xs text-gray-400 italic text-center">Aucune information saisie</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* IA analyse facture */}
          <Card className="border-violet-200 bg-violet-50/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-violet-100"><Sparkles className="h-4 w-4 text-violet-600" /></div>
                Analyse de facture électricité IA
              </CardTitle>
              <p className="text-xs text-gray-400">Uploadez la facture du client pour extraire automatiquement sa consommation mensuelle</p>
            </CardHeader>
            <CardContent>
              <AssistantIaFacture />
            </CardContent>
          </Card>
        </section>

        <hr className="border-gray-100" />

        {/* ── 3. Bilan des charges ── */}
        <section id="charges" className="scroll-mt-20">
          <div className="flex items-center gap-3 mb-5">
            <span className="text-3xl font-extrabold text-gray-100 leading-none select-none">03</span>
            <h2 className="text-base font-bold text-gray-700 flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#145523]" /> Bilan des charges
            </h2>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-[#145523]" /> Bilan des charges
              </CardTitle>
              <p className="text-xs text-gray-500">
                Saisissez la puissance, la quantité et les durées de fonctionnement jour/nuit.
                Fs = facteur de simultanéité (1.0 = tous en marche simultanément).
                Les colonnes colorées sont calculées automatiquement.
              </p>
            </CardHeader>
            <CardContent>
              <AssistantIaAppareils projetId={projet.id} />
              <TableauCharges
                projetId={projet.id}
                initialAppareils={projet.appliances.map((a) => ({
                  id: a.id,
                  label: a.label,
                  powerWatts: a.powerWatts,
                  quantity: a.quantity,
                  hoursPerDay: a.hoursPerDay,
                  isNightUse: a.isNightUse,
                  facteurSimultaneite: a.facteurSimultaneite,
                  heuresJour: a.heuresJour,
                  nbAppareilsNuit: a.nbAppareilsNuit,
                  heuresNuit: a.heuresNuit,
                }))}
              />

              {/* Récap bilan */}
              {bilan.lignes.length > 0 && (
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <KpiCard label="Puissance corrigée" value={`${n(bilan.puissanceTotaleCorrigee_kW, 2)} kW`}
                    sub={`Installée : ${n(bilan.puissanceTotaleInstallee_W / 1000, 2)} kW`}
                    color="bg-amber-50 border-amber-200 text-amber-900" />
                  <KpiCard label="Énergie journée" value={`${n(bilan.energieJour_kWh, 2)} kWh`}
                    sub="Plage 8h–16h"
                    color="bg-blue-50 border-blue-200 text-blue-900" />
                  <KpiCard label="Énergie nuit" value={`${n(bilan.energieNuit_kWh, 2)} kWh`}
                    sub="Plage 16h–8h (batterie)"
                    color="bg-indigo-50 border-indigo-200 text-indigo-900" />
                  <KpiCard label="Énergie totale/jour" value={`${n(bilan.energieTotale_kWh, 2)} kWh`}
                    sub="Base de dimensionnement PV"
                    color="bg-green-50 border-green-200 text-green-900" />
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <hr className="border-gray-100" />

        {/* ── 4. Dimensionnement ── */}
        <section id="dimensionnement" className="scroll-mt-20 space-y-6">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl font-extrabold text-gray-100 leading-none select-none">04</span>
            <h2 className="text-base font-bold text-gray-700 flex items-center gap-2">
              <Sun className="h-4 w-4 text-[#145523]" /> Dimensionnement
            </h2>
          </div>

          {/* Récap bilan des charges */}
          <Card className="border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#145523]" /> Bilan des charges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <KpiCard label="Puissance corrigée" value={`${n(bilan.puissanceTotaleCorrigee_kW, 2)} kW`}
                  sub={`Installée : ${n(bilan.puissanceTotaleInstallee_W / 1000, 2)} kW`}
                  color="bg-amber-50 border-amber-200 text-amber-900" />
                <KpiCard label="Énergie journée" value={`${n(bilan.energieJour_kWh, 2)} kWh`}
                  sub="Plage 8h–16h"
                  color="bg-blue-50 border-blue-200 text-blue-900" />
                <KpiCard label="Énergie nuit" value={`${n(bilan.energieNuit_kWh, 2)} kWh`}
                  sub="Plage 16h–8h (batterie)"
                  color="bg-indigo-50 border-indigo-200 text-indigo-900" />
                <KpiCard label="Énergie totale/jour" value={`${n(bilan.energieTotale_kWh, 2)} kWh`}
                  sub="Base de dimensionnement PV"
                  color="bg-green-50 border-green-200 text-green-900" />
              </div>
            </CardContent>
          </Card>

          {/* Résultats du dimensionnement */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <CardTitle className="text-[#145523] flex items-center gap-2">
                  <Sun className="h-5 w-5" /> Résultats du dimensionnement
                </CardTitle>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#145523]/8 text-[#145523] border border-[#145523]/15">
                  {SYSTEM_LABELS[projet.systemType]}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Irradiance {projet.city} : {result.irradiancePsh} kWh/m²/j · Production requise : {n(result.energieAvecPertes_kWh)} kWh/j
              </p>
            </CardHeader>
            <CardContent className="space-y-5">

              {/* 3 cartes équipements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* PV */}
                <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/60 p-5">
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 to-orange-400 rounded-t-xl" />
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 bg-amber-100 rounded-lg"><Sun className="h-3.5 w-3.5 text-amber-600" /></div>
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-widest">Champ photovoltaïque</span>
                  </div>
                  <p className="text-4xl font-extrabold text-amber-900 leading-none mb-1">
                    {n(result.pvPower_kWcReal)}<span className="text-xl font-semibold opacity-60 ml-1">kWc</span>
                  </p>
                  <div className="mt-4 space-y-1.5 border-t border-amber-200/60 pt-3">
                    {[
                      ["Panneaux",  `${result.nbPanels} × ${result.panelWp} Wc`],
                      ["Strings",   `${result.nbStrings} × ${result.nbPanelsParString} pan.`],
                      ["Production",`${n(result.energieAvecPertes_kWh)} kWh/j`],
                    ].map(([l, v]) => (
                      <div key={l} className="flex justify-between text-xs text-amber-900">
                        <span className="opacity-60">{l}</span><span className="font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Batterie */}
                <div className="relative overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50/60 p-5">
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-t-xl" />
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 bg-blue-100 rounded-lg"><Battery className="h-3.5 w-3.5 text-blue-600" /></div>
                    <span className="text-[10px] font-bold text-blue-800 uppercase tracking-widest">Banc de batteries</span>
                  </div>
                  <p className="text-4xl font-extrabold text-blue-900 leading-none mb-1">
                    {n(result.batteryCapacity_kWh, 1)}<span className="text-xl font-semibold opacity-60 ml-1">kWh</span>
                  </p>
                  <div className="mt-4 space-y-1.5 border-t border-blue-200/60 pt-3">
                    {[
                      ["Capacité",    `≈ ${Math.round(result.batteryCapacity_Ah48V)} Ah @ 48V`],
                      ["Technologie", "Lithium LFP"],
                      ["Autonomie",   `DoD ${result.dod * 100}% · ${projet.autonomyDays}j`],
                    ].map(([l, v]) => (
                      <div key={l} className="flex justify-between text-xs text-blue-900">
                        <span className="opacity-60">{l}</span><span className="font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Onduleur */}
                <div className="relative overflow-hidden rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50 to-violet-50/60 p-5">
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-400 to-violet-400 rounded-t-xl" />
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 bg-purple-100 rounded-lg"><Cpu className="h-3.5 w-3.5 text-purple-600" /></div>
                    <span className="text-[10px] font-bold text-purple-800 uppercase tracking-widest">Onduleur hybride</span>
                  </div>
                  <p className="text-4xl font-extrabold text-purple-900 leading-none mb-1">
                    {result.inverterPower_kVACommercial}<span className="text-xl font-semibold opacity-60 ml-1">kVA</span>
                  </p>
                  <div className="mt-4 space-y-1.5 border-t border-purple-200/60 pt-3">
                    {[
                      ["Puissance réelle",  `${n(result.inverterPower_kW, 2)} kW`],
                      ["Facteur puissance", "cos φ = 0,8"],
                      ["Rendement",         `${result.inverterEfficiency * 100}%`],
                    ].map(([l, v]) => (
                      <div key={l} className="flex justify-between text-xs text-purple-900">
                        <span className="opacity-60">{l}</span><span className="font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hypothèses de calcul */}
              <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-slate-800 px-4 py-2.5 flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-white tracking-wider uppercase">Hypothèses de calcul</h4>
                  <span className="text-xs text-slate-400">{projet.city}</span>
                </div>
                <div className="divide-y divide-gray-100">
                  {[
                    ["Irradiance solaire",          `${result.irradiancePsh} kWh/m²/j (PSH)`],
                    ["Énergie journalière requise", `${n(bilan.energieTotale_kWh)} kWh/j`],
                    ["Production avec pertes",      `${n(result.energieAvecPertes_kWh)} kWh/j`],
                    ["Rendement onduleur",          `${result.inverterEfficiency * 100}%`],
                    ["Pertes câblage",              `${result.cableLossPercent}%`],
                    ["Marge système",               `${result.systemMarginPercent}%`],
                    ["Profondeur de décharge",      `${result.dod * 100}% — LFP`],
                  ].map(([label, val], i) => (
                    <div key={label} className={`flex items-center justify-between px-4 py-2.5 ${i % 2 === 1 ? "bg-gray-50/70" : ""}`}>
                      <span className="text-sm text-gray-500">{label}</span>
                      <span className="text-sm font-semibold text-gray-900">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

            </CardContent>
          </Card>

          {/* Résumé technique IA */}
          <AssistantIaResume
            projetId={projet.id}
            projet={{ clientName: projet.clientName, city: projet.city, projectType: projet.projectType, systemType: projet.systemType, autonomyDays: projet.autonomyDays }}
            result={{ pvPower_kWcReal: result.pvPower_kWcReal, nbPanels: result.nbPanels, panelWp: result.panelWp, batteryCapacity_kWh: result.batteryCapacity_kWh, inverterPower_kVACommercial: result.inverterPower_kVACommercial, irradiancePsh: result.irradiancePsh }}
            bilan={{ energieTotale_kWh: bilan.energieTotale_kWh, energieJour_kWh: bilan.energieJour_kWh, energieNuit_kWh: bilan.energieNuit_kWh }}
          />

          {/* Protections électriques */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Câbles */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Cable className="h-4 w-4 text-[#145523]" /> Sections de câbles
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ProtRow label="Câbles PV (string → MPPT)"
                  value={`${prot.cablePV_mm2} mm²`}
                  note={`I = ${prot.courantPV_A} A · L = 20m · ΔU ≤ 3%`} />
                <ProtRow label="Câbles batterie (48V)"
                  value={`${prot.cableBatterie_mm2} mm²`}
                  note={`I = ${prot.courantBatterie_A} A · L = 3m · ΔU ≤ 1%`} />
                <ProtRow label="Câbles AC (onduleur → tableau)"
                  value={`${prot.cableAC_mm2} mm²`}
                  note={`I = ${prot.courantAC_A} A · L = 15m · ΔU ≤ 3%`} />
              </CardContent>
            </Card>

            {/* Fusibles & Disjoncteurs DC */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4 text-amber-600" /> Protections DC
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ProtRow label="Fusible string PV"
                  value={`${prot.fusibleStringPV_A} A`}
                  note={`${prot.nbStrings} string(s) · DC gPV 1000V`} />
                <ProtRow label="Disjoncteur DC principal"
                  value={`${prot.disjoncteurDC_A} A`}
                  note={`${prot.disjoncteurDC_V}V DC · entre array et onduleur`} />
                <ProtRow label="Disjoncteur batterie"
                  value={`${prot.disjoncteurBatterie_A} A`}
                  note={`DC 60V · entre batterie et onduleur`} />
                <ProtRow label="Parafoudre DC"
                  value={`${prot.parafoudreDC_Uc}V DC`}
                  note="Type 2 · In = 20kA · côté PV" />
              </CardContent>
            </Card>

            {/* Protections AC */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-600" /> Protections AC
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ProtRow label="Disjoncteur AC (sortie onduleur)"
                  value={`${prot.disjoncteurAC_A} A`}
                  note="230V AC · entre onduleur et tableau" />
                <ProtRow label="Parafoudre AC"
                  value="275V AC"
                  note="Type 2 · In = 20kA · tableau général" />
                <div className="mt-3 p-3 bg-gray-50 rounded-lg text-[11px] text-gray-500 space-y-1">
                  <p><strong>Hypothèses câblage :</strong> cuivre, isolant PVC/XLPE 90°C</p>
                  <p>Longueurs estimées : PV 20m · Batt. 3m · AC 15m</p>
                  <p>ρ copper = 0,0225 Ω·mm²/m à 70°C</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <hr className="border-gray-100" />

        {/* ── 5. Propositions ── */}
        <section id="propositions" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl font-extrabold text-gray-100 leading-none select-none">05</span>
            <h2 className="text-base font-bold text-gray-700 flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#145523]" /> Propositions
            </h2>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#145523]" /> Bordereau des prix
              </CardTitle>
              <p className="text-xs text-gray-500">
                TVA UEMOA 18% par défaut · Cliquez &quot;Pré-remplir&quot; pour charger les équipements du dimensionnement
              </p>
            </CardHeader>
            <CardContent>
              <BordereauDevis projetId={projet.id} devisInitial={devisData}
                result={{
                  nbPanels: result.nbPanels,
                  panelWp: result.panelWp,
                  batteryCapacityKwh: result.batteryCapacity_kWh,
                  inverterPowerKvaCommercial: result.inverterPower_kVACommercial,
                }}
                projectContext={{ city: projet.city, projectType: projet.projectType, systemType: projet.systemType, result }} />
            </CardContent>
          </Card>
        </section>

        {/* ── Versions (si présentes) ── */}
        {projet.versions.length > 0 && (
          <>
            <hr className="border-gray-100" />
            <section id="versions" className="scroll-mt-20">
              <div className="flex items-center gap-3 mb-5">
                <span className="text-3xl font-extrabold text-gray-100 leading-none select-none">06</span>
                <h2 className="text-base font-bold text-gray-700 flex items-center gap-2">
                  <History className="h-4 w-4 text-[#145523]" /> Versions
                  <span className="ml-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">{projet.versions.length}</span>
                </h2>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-[#145523]" /> Historique des propositions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left pb-3 font-medium text-gray-600">Version</th>
                        <th className="text-left pb-3 font-medium text-gray-600">Note</th>
                        <th className="text-left pb-3 font-medium text-gray-600">Générée le</th>
                        <th className="text-right pb-3 font-medium text-gray-600">Télécharger</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projet.versions.map((v) => (
                        <tr key={v.id} className="border-b last:border-0">
                          <td className="py-3"><Badge variant="outline" className="font-mono">v{v.versionNumber}</Badge></td>
                          <td className="py-3 text-gray-600">{v.note ?? "—"}</td>
                          <td className="py-3 text-gray-500">
                            {new Date(v.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                          </td>
                          <td className="py-3 text-right">
                            <a href={`/api/projets/${projet.id}/docx?version=${v.id}`} className="text-[#145523] hover:underline text-xs font-medium">.docx ↓</a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </section>
          </>
        )}

      </div>
    </div>
  );
}
