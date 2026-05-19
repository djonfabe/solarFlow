import { calculerDimensionnementV2 } from "./dimensionnement";
import type { ApplianceV2 } from "./dimensionnement";
import { calculerDevis, formatFcfa, DEVIS_DEFAUT } from "./devis";
import type { Devis } from "./devis";

const SYSTEM_LABELS: Record<string, string> = {
  OFFGRID: "Système Off-Grid autonome",
  HYBRIDE_GROUPE: "Système Hybride PV + Groupe électrogène",
  HYBRIDE_RESEAU: "Système Hybride PV + Réseau intermittent",
};
const TYPE_LABELS: Record<string, string> = {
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

function escapeHtml(str: string | null | undefined): string {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function safeCssColor(color: string | null | undefined): string {
  if (!color) return "#145523";
  return /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : "#145523";
}

function n(v: number, d = 2) { return v.toFixed(d).replace(".", ","); }

export interface ApercuProjet {
  id: string;
  clientName: string;
  clientContact?: string | null;
  city: string;
  projectType: string;
  systemType: string;
  autonomyDays: number;
  devis?: unknown;
  batimentType?: string | null;
  toitureType?: string | null;
  surfaceDisponible?: number | null;
  sourceEnergie?: string | null;
  factureElectriqueFcfa?: number | null;
}

export interface ApercuOrg {
  name: string;
  logoUrl?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  rccm?: string | null;
  ifu?: string | null;
  legalFooter?: string | null;
  primaryColor?: string | null;
}

export function genererApercuHtml(
  projet: ApercuProjet,
  org: ApercuOrg,
  appareils: ApplianceV2[],
): string {
  const e = escapeHtml;
  const PRIMARY = safeCssColor(org.primaryColor);
  const safeLogoSrc = org.logoUrl?.startsWith("https://") ? org.logoUrl : null;
  const orgName = e(org.name);
  const orgAddress = e(org.address);
  const orgPhone = e(org.phone);
  const orgEmail = e(org.email);
  const orgRccm = e(org.rccm);
  const orgIfu = e(org.ifu);
  const orgLegalFooter = e(org.legalFooter);
  const clientName = e(projet.clientName);
  const clientContact = e(projet.clientContact);
  const city = e(projet.city);

  const result = calculerDimensionnementV2({
    appareils,
    autonomyDays: projet.autonomyDays,
    systemType: projet.systemType as "OFFGRID" | "HYBRIDE_GROUPE" | "HYBRIDE_RESEAU",
    city: projet.city,
    panelWp: 550,
    batteryChemistry: "LITHIUM",
  });

  const { bilan, protections: prot } = result;
  const devis: Devis = (projet.devis as Devis | null) ?? DEVIS_DEFAUT;
  const totaux = calculerDevis(devis);
  const dateStr = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  const bilanRows = bilan.lignes.map((l) => `
    <tr>
      <td>${e(l.label)}</td>
      <td class="num">${l.powerWatts}</td>
      <td class="num">${l.quantity}</td>
      <td class="num">${n(l.facteurSimultaneite, 2)}</td>
      <td class="num">${Math.round(l.puissanceTotCorrigee_W)}</td>
      <td class="num">${l.heuresJour > 0 ? n(l.heuresJour, 1) : "—"}</td>
      <td class="num">${l.energieJour_Wh > 0 ? Math.round(l.energieJour_Wh) : "—"}</td>
      <td class="num">${l.nbAppareilsNuit > 0 ? l.nbAppareilsNuit : "—"}</td>
      <td class="num">${l.heuresNuit > 0 ? n(l.heuresNuit, 1) : "—"}</td>
      <td class="num">${l.energieNuit_Wh > 0 ? Math.round(l.energieNuit_Wh) : "—"}</td>
      <td class="num bold">${Math.round(l.energieTotale_Wh)}</td>
    </tr>`).join("");

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Proposition Technique — ${clientName}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { background: #e5e7eb; }
  body {
    font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    font-size: 10pt; color: #1e293b; background: #fff;
    width: 210mm; min-height: 297mm;
    margin: 12mm auto; padding: 16mm 18mm;
  }
  @page { size: A4; margin: 16mm 18mm; }
  @media print {
    .no-print { display: none !important; }
    html { background: #fff; }
    body { margin: 0; padding: 16mm 18mm; width: 100%; box-shadow: none; }
  }
  .no-print { position: fixed; top: 14px; right: 14px; display: flex; gap: 8px; z-index: 100; }
  .btn-print {
    background: ${PRIMARY}; color: #fff; border: none;
    padding: 9px 18px; border-radius: 6px; font-size: 13px; cursor: pointer; font-weight: 600;
  }
  .btn-close {
    background: #fff; color: #64748b; border: 1px solid #e2e8f0;
    padding: 9px 18px; border-radius: 6px; font-size: 13px; cursor: pointer;
  }
  .header {
    display: flex; justify-content: space-between; align-items: flex-start;
    padding: 28px 0 20px; border-bottom: 1px solid #e2e8f0; margin-bottom: 0;
  }
  .header-left .org-name { font-size: 14pt; font-weight: 700; color: ${PRIMARY}; letter-spacing: -.3px; }
  .header-left .org-sub  { font-size: 8.5pt; color: #94a3b8; margin-top: 3px; line-height: 1.5; }
  .header-right { text-align: right; }
  .header-right .doc-title { font-size: 16pt; font-weight: 700; color: #0f172a; letter-spacing: -.5px; line-height: 1.1; }
  .header-right .doc-sub   { font-size: 9.5pt; color: ${PRIMARY}; font-weight: 600; margin-top: 3px; }
  .header-right .doc-ref   { font-size: 8pt; color: #94a3b8; margin-top: 6px; }
  .info-strip {
    display: grid; grid-template-columns: repeat(4,1fr);
    background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
    margin: 16px 0 28px; overflow: hidden;
  }
  .info-cell { padding: 12px 14px; border-right: 1px solid #e2e8f0; }
  .info-cell:last-child { border-right: none; }
  .info-cell .ic-label { font-size: 7pt; text-transform: uppercase; letter-spacing: .8px; color: #94a3b8; font-weight: 600; margin-bottom: 4px; }
  .info-cell .ic-val   { font-size: 9.5pt; font-weight: 600; color: #0f172a; }
  .info-cell .ic-sub   { font-size: 8pt; color: #64748b; margin-top: 1px; }
  .audit-band {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
    margin: 0 0 24px; overflow: hidden;
  }
  .audit-item { padding: 10px 14px; border-right: 1px solid #e2e8f0; }
  .audit-item:last-child { border-right: none; }
  .audit-item .ai-label { font-size: 7pt; text-transform: uppercase; letter-spacing: .8px; color: #94a3b8; font-weight: 600; margin-bottom: 4px; }
  .audit-item .ai-val   { font-size: 9.5pt; font-weight: 600; color: #0f172a; }
  .section { margin-bottom: 0; }
  .section-header {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 0 8px; border-bottom: 2px solid ${PRIMARY}; margin-bottom: 14px;
  }
  .section-num {
    width: 22px; height: 22px; border-radius: 50%;
    background: ${PRIMARY}; color: #fff;
    font-size: 8.5pt; font-weight: 700;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .section-title { font-size: 11pt; font-weight: 700; color: #0f172a; letter-spacing: -.2px; }
  .section-body  { padding: 0 0 24px; }
  .band { background: #f8fafc; border-radius: 8px; padding: 14px 16px; margin-bottom: 24px; }
  .energie-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 10px; margin-bottom: 14px; }
  .e-card { border-radius: 8px; padding: 14px 16px; display: flex; flex-direction: column; gap: 2px; }
  .e-jour  { background: #eff6ff; border-left: 4px solid #3b82f6; }
  .e-nuit  { background: #f5f3ff; border-left: 4px solid #7c3aed; }
  .e-total { background: #f0fdf4; border-left: 4px solid ${PRIMARY}; }
  .e-card .e-label { font-size: 7.5pt; text-transform: uppercase; letter-spacing: .6px; color: #64748b; font-weight: 600; }
  .e-card .e-val   { font-size: 18pt; font-weight: 700; line-height: 1.1; }
  .e-jour .e-val   { color: #2563eb; }
  .e-nuit .e-val   { color: #6d28d9; }
  .e-total .e-val  { color: ${PRIMARY}; }
  .e-card .e-det   { font-size: 7.5pt; color: #94a3b8; }
  table.bilan { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
  table.bilan thead th { background: ${PRIMARY}; color: #fff; font-weight: 600; padding: 7px 8px; text-align: left; font-size: 8pt; }
  table.bilan thead th.num { text-align: right; }
  table.bilan tbody td { padding: 5px 8px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; color: #334155; }
  table.bilan tbody tr:nth-child(even) td { background: #f8fafc; }
  table.bilan td.num  { text-align: right; font-variant-numeric: tabular-nums; }
  table.bilan td.bold { font-weight: 700; }
  table.bilan tfoot td { padding: 7px 8px; font-weight: 700; font-size: 8.5pt; border-top: 2px solid ${PRIMARY}; background: #fff !important; color: #0f172a; }
  table.bilan tfoot td.num { text-align: right; color: ${PRIMARY}; }
  /* ── Équipements dimensionnement ── */
  .equip-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; margin-bottom: 16px; }
  .equip-card { border-radius: 10px; padding: 16px 18px; border: 1px solid #e2e8f0; position: relative; overflow: hidden; }
  .equip-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; }
  .equip-pv  { background: linear-gradient(160deg, #fffbeb 0%, #fef9ee 100%); }
  .equip-pv::before  { background: linear-gradient(90deg, #f59e0b, #d97706); }
  .equip-bat { background: linear-gradient(160deg, #eff6ff 0%, #f0f7ff 100%); }
  .equip-bat::before { background: linear-gradient(90deg, #3b82f6, #2563eb); }
  .equip-inv { background: linear-gradient(160deg, #f5f3ff 0%, #f3f0ff 100%); }
  .equip-inv::before { background: linear-gradient(90deg, #7c3aed, #6d28d9); }
  .equip-card .eq-tag { font-size: 7pt; font-weight: 700; text-transform: uppercase; letter-spacing: .9px; margin-bottom: 10px; }
  .equip-pv .eq-tag  { color: #92400e; }
  .equip-bat .eq-tag { color: #1e3a8a; }
  .equip-inv .eq-tag { color: #4c1d95; }
  .equip-card .eq-val  { line-height: 1; margin-bottom: 12px; }
  .equip-card .eq-num  { font-size: 32pt; font-weight: 800; }
  .equip-card .eq-unit { font-size: 14pt; font-weight: 600; opacity: .65; margin-left: 2px; }
  .equip-pv .eq-num  { color: #b45309; }
  .equip-bat .eq-num { color: #1d4ed8; }
  .equip-inv .eq-num { color: #6d28d9; }
  .equip-card .eq-rows { border-top: 1px solid rgba(0,0,0,.06); }
  .equip-card .eq-row  { display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid rgba(0,0,0,.04); font-size: 8.5pt; }
  .equip-card .eq-row:last-child { border-bottom: none; }
  .equip-card .eq-lbl { opacity: .6; }
  .equip-pv .eq-row  { color: #78350f; }
  .equip-bat .eq-row { color: #1e3a8a; }
  .equip-inv .eq-row { color: #3b0764; }
  .equip-card .eq-row .eq-v { font-weight: 600; }
  /* ── Tableau hypothèses ── */
  table.hyp { width: 100%; border-collapse: collapse; font-size: 9pt; overflow: hidden; }
  table.hyp thead th { background: #0f172a; color: #fff; font-weight: 600; padding: 8px 12px; font-size: 8.5pt; text-align: left; }
  table.hyp thead th:last-child { text-align: right; }
  table.hyp tbody td { padding: 6px 12px; color: #334155; border-bottom: 1px solid #f1f5f9; }
  table.hyp tbody tr:nth-child(even) td { background: #f8fafc; }
  table.hyp tbody td:first-child { color: #64748b; }
  table.hyp tbody td:last-child { font-weight: 600; text-align: right; color: #0f172a; }
  .dim-badge {
    margin-left: auto; font-size: 7.5pt; font-weight: 600;
    color: ${PRIMARY}; background: rgba(20,85,35,.08);
    padding: 3px 11px; border-radius: 20px; border: 1px solid rgba(20,85,35,.15); white-space: nowrap;
  }
  .note-tech { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 9px 12px; font-size: 8pt; color: #64748b; line-height: 1.6; }
  .prot-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
  .prot-card { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
  .prot-card .pc-head { background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 8px 12px; font-size: 8.5pt; font-weight: 700; color: ${PRIMARY}; }
  .prot-card .pc-body { padding: 6px 12px 10px; }
  .prot-row { display: flex; justify-content: space-between; align-items: flex-end; padding: 5px 0; border-bottom: 1px solid #f1f5f9; gap: 6px; }
  .prot-row:last-child { border-bottom: none; }
  .prot-row .pr-info { flex: 1; }
  .prot-row .pr-lbl  { font-size: 8pt; color: #334155; font-weight: 500; }
  .prot-row .pr-note { font-size: 7pt; color: #94a3b8; margin-top: 1px; }
  .prot-row .pr-val  { font-size: 9.5pt; font-weight: 700; color: ${PRIMARY}; white-space: nowrap; }
  table.devis { width: 100%; border-collapse: collapse; font-size: 9pt; }
  table.devis thead th { background: #f8fafc; color: #334155; border-bottom: 2px solid ${PRIMARY}; font-weight: 700; padding: 8px 10px; text-align: left; font-size: 8.5pt; }
  table.devis thead th.num { text-align: right; }
  table.devis tbody td { padding: 6px 10px; border-bottom: 1px solid #f1f5f9; color: #334155; }
  table.devis tbody tr:nth-child(even) td { background: #f8fafc; }
  table.devis td.num { text-align: right; font-variant-numeric: tabular-nums; }
  .totaux-wrap { display: flex; justify-content: flex-end; margin-top: 12px; }
  .totaux-inner { width: 280px; }
  .totaux-row { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #f1f5f9; font-size: 9pt; }
  .totaux-row .t-lbl { color: #64748b; }
  .totaux-row .t-val { font-weight: 600; }
  .totaux-ttc { display: flex; justify-content: space-between; align-items: center; background: ${PRIMARY}; color: #fff; padding: 10px 14px; border-radius: 6px; margin-top: 8px; font-size: 10.5pt; font-weight: 700; }
  .totaux-ttc .t-lbl { color: rgba(255,255,255,0.8); font-weight: 600; }
  .sig-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: 14px; }
  .sig-box { border: 1.5px dashed #cbd5e1; border-radius: 6px; padding: 14px; min-height: 80px; }
  .sig-box .s-lbl  { font-size: 8.5pt; color: #64748b; margin-bottom: 4px; }
  .sig-box .s-name { font-size: 9.5pt; font-weight: 600; color: #0f172a; }
  .sig-box .s-hint { font-size: 7.5pt; color: #94a3b8; margin-top: 20px; font-style: italic; }
  footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 8pt; color: #94a3b8; text-align: center; line-height: 1.6; }
  footer .sf-brand { color: #cbd5e1; font-size: 7.5pt; margin-top: 2px; }
  /* ══ FACTURE PROFORMA ══ */
  .pf-page { page-break-before: always; }
  .pf-header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 18px; border-bottom: 1px solid #e2e8f0; }
  .pf-logo { max-height: 60px; max-width: 160px; object-fit: contain; margin-bottom: 8px; display: block; }
  .pf-co-name { font-size: 13pt; font-weight: 700; color: ${PRIMARY}; margin-bottom: 4px; }
  .pf-co-info { font-size: 8pt; color: #64748b; line-height: 1.6; }
  .pf-title-block { text-align: right; }
  .pf-title { font-size: 20pt; font-weight: 700; color: #0f172a; letter-spacing: -1px; line-height: 1; margin-bottom: 6px; }
  .pf-title span { color: ${PRIMARY}; }
  .pf-meta { display: inline-grid; grid-template-columns: auto auto; gap: 2px 14px; text-align: left; margin-top: 8px; }
  .pf-meta-row { display: contents; font-size: 9pt; }
  .pf-meta-row .pm-lbl { color: #94a3b8; font-size: 8pt; text-transform: uppercase; letter-spacing: .5px; }
  .pf-meta-row .pm-val { font-weight: 600; color: #0f172a; }
  .pf-accent { height: 5px; background: ${PRIMARY}; border-radius: 2px; margin: 16px 0; }
  .pf-parties { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
  .pf-party { padding: 14px 16px; border-radius: 8px; }
  .pf-party-from { background: #f8fafc; border: 1px solid #e2e8f0; }
  .pf-party-to   { background: ${PRIMARY}; }
  .pf-party-label { font-size: 7pt; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin-bottom: 7px; }
  .pf-party-from .pf-party-label { color: #94a3b8; }
  .pf-party-to   .pf-party-label { color: rgba(255,255,255,0.65); }
  .pf-party-name { font-size: 11pt; font-weight: 700; margin-bottom: 3px; }
  .pf-party-from .pf-party-name { color: #0f172a; }
  .pf-party-to   .pf-party-name { color: #fff; }
  .pf-party-info { font-size: 8.5pt; line-height: 1.6; }
  .pf-party-from .pf-party-info { color: #64748b; }
  .pf-party-to   .pf-party-info { color: rgba(255,255,255,0.8); }
  table.pf-table { width: 100%; border-collapse: collapse; font-size: 9pt; margin-bottom: 14px; }
  table.pf-table thead th { background: #0f172a; color: #fff; font-weight: 600; padding: 9px 10px; text-align: left; font-size: 8.5pt; }
  table.pf-table thead th.num    { text-align: right; }
  table.pf-table thead th.center { text-align: center; }
  table.pf-table tbody td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; color: #334155; vertical-align: middle; }
  table.pf-table tbody tr:nth-child(even) td { background: #f8fafc; }
  table.pf-table td.num    { text-align: right; font-variant-numeric: tabular-nums; }
  table.pf-table td.center { text-align: center; }
  table.pf-table td.idx    { color: #94a3b8; font-size: 8.5pt; text-align: center; }
  table.pf-table tfoot td  { padding: 8px 10px; font-weight: 700; border-top: 2px solid #0f172a; background: #f8fafc !important; }
  table.pf-table tfoot td.num { text-align: right; color: ${PRIMARY}; font-size: 10pt; }
  .pf-bottom { display: grid; grid-template-columns: 1fr auto; gap: 24px; margin: 16px 0 20px; align-items: start; }
  .pf-cond { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; }
  .pf-cond-title { font-size: 8.5pt; font-weight: 700; color: ${PRIMARY}; text-transform: uppercase; letter-spacing: .6px; margin-bottom: 9px; }
  .pf-cond-row { display: flex; gap: 8px; font-size: 8.5pt; padding: 4px 0; border-bottom: 1px solid #f1f5f9; }
  .pf-cond-row:last-of-type { border-bottom: none; }
  .pf-cond-row .cl { color: #94a3b8; min-width: 80px; font-size: 8pt; }
  .pf-cond-row .cv { color: #334155; font-weight: 500; }
  .pf-cond-note { margin-top: 10px; font-size: 7.5pt; color: #94a3b8; font-style: italic; line-height: 1.5; }
  .pf-totaux { min-width: 260px; }
  .pf-tot-row { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #f1f5f9; font-size: 9pt; }
  .pf-tot-row .tl { color: #64748b; }
  .pf-tot-row .tv { font-weight: 600; color: #0f172a; }
  .pf-tot-remise .tl, .pf-tot-remise .tv { color: #dc2626; }
  .pf-tot-ttc { display: flex; justify-content: space-between; align-items: center; background: ${PRIMARY}; color: #fff; padding: 12px 16px; border-radius: 8px; margin-top: 10px; font-size: 12pt; font-weight: 700; }
  .pf-tot-ttc .tl { font-size: 9pt; color: rgba(255,255,255,0.75); font-weight: 600; }
  .pf-sig { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 22px; }
  .pf-sig-box { border: 1.5px dashed #cbd5e1; border-radius: 8px; padding: 16px; min-height: 90px; background: #fafafa; }
  .pf-sig-label { font-size: 7.5pt; text-transform: uppercase; letter-spacing: .8px; color: #94a3b8; font-weight: 600; margin-bottom: 5px; }
  .pf-sig-name  { font-size: 10pt; font-weight: 700; color: #0f172a; margin-bottom: 2px; }
  .pf-sig-sub   { font-size: 8pt; color: #64748b; }
  .pf-sig-hint  { font-size: 7.5pt; color: #cbd5e1; margin-top: 22px; font-style: italic; }
  .pf-footer { margin-top: 20px; padding-top: 10px; border-top: 2px solid #f1f5f9; display: flex; justify-content: space-between; align-items: flex-end; font-size: 7.5pt; color: #94a3b8; }
  .pf-footer .pf-legal { line-height: 1.6; }
  .pf-footer .pf-brand { color: #cbd5e1; text-align: right; }
</style>
</head>
<body>

<div class="no-print">
  <button class="btn-close" onclick="window.close()">✕ Fermer</button>
  <button class="btn-print" onclick="window.print()">🖨 Imprimer / PDF</button>
</div>

<div class="header">
  <div class="header-left">
    ${org.logoUrl ? `<img src="${safeLogoSrc}" alt="${orgName}" style="max-height:52px;max-width:160px;object-fit:contain;display:block;margin-bottom:8px;">` : ""}
    <div class="org-name">${orgName}</div>
    <div class="org-sub">
      ${[orgAddress, orgPhone, orgEmail].filter(Boolean).join("  ·  ")}
      ${org.rccm ? `<br>RCCM : ${orgRccm}${org.ifu ? `  ·  IFU : ${orgIfu}` : ""}` : ""}
    </div>
  </div>
  <div class="header-right">
    <div class="doc-title">Proposition Technique</div>
    <div class="doc-sub">${SYSTEM_LABELS[projet.systemType] ?? projet.systemType}</div>
    <div class="doc-ref">Réf. SF-${projet.id.slice(-6).toUpperCase()}  ·  ${dateStr}</div>
  </div>
</div>

<div class="info-strip">
  <div class="info-cell">
    <div class="ic-label">Client</div>
    <div class="ic-val">${clientName}</div>
    ${projet.clientContact ? `<div class="ic-sub">${clientContact}</div>` : ""}
  </div>
  <div class="info-cell">
    <div class="ic-label">Lieu</div>
    <div class="ic-val">${city}</div>
  </div>
  <div class="info-cell">
    <div class="ic-label">Type de projet</div>
    <div class="ic-val">${TYPE_LABELS[projet.projectType] ?? projet.projectType}</div>
  </div>
  <div class="info-cell">
    <div class="ic-label">Autonomie</div>
    <div class="ic-val">${projet.autonomyDays} jour${projet.autonomyDays > 1 ? "s" : ""}</div>
    <div class="ic-sub">${SYSTEM_LABELS[projet.systemType] ?? ""}</div>
  </div>
</div>

${(projet.batimentType || projet.toitureType || projet.sourceEnergie || projet.surfaceDisponible || projet.factureElectriqueFcfa) ? `
<div class="audit-band">
  ${projet.batimentType ? `<div class="audit-item"><div class="ai-label">Bâtiment</div><div class="ai-val">${BATIMENT_LABELS[projet.batimentType] ?? projet.batimentType}</div></div>` : ""}
  ${projet.toitureType ? `<div class="audit-item"><div class="ai-label">Toiture</div><div class="ai-val">${TOITURE_LABELS[projet.toitureType] ?? projet.toitureType}</div></div>` : ""}
  ${projet.surfaceDisponible ? `<div class="audit-item"><div class="ai-label">Surface disponible</div><div class="ai-val">${projet.surfaceDisponible} m²</div></div>` : ""}
  ${projet.sourceEnergie ? `<div class="audit-item"><div class="ai-label">Source actuelle</div><div class="ai-val">${SOURCE_LABELS[projet.sourceEnergie] ?? projet.sourceEnergie}</div></div>` : ""}
  ${projet.factureElectriqueFcfa ? `<div class="audit-item"><div class="ai-label">Facture électrique</div><div class="ai-val">${formatFcfa(projet.factureElectriqueFcfa)} FCFA/mois</div></div>` : ""}
</div>` : ""}

${bilan.lignes.length > 0 ? `
<div class="section">
  <div class="section-header">
    <div class="section-num">1</div>
    <div class="section-title">Bilan des charges</div>
  </div>
  <div class="section-body">
    <div class="energie-grid">
      <div class="e-card e-jour">
        <div class="e-label">Énergie journée · 8h–16h</div>
        <div class="e-val">${n(bilan.energieJour_kWh)} kWh</div>
        <div class="e-det">P. corrigée : ${n(bilan.puissanceTotaleCorrigee_kW, 2)} kW</div>
      </div>
      <div class="e-card e-nuit">
        <div class="e-label">Énergie nuit · 16h–8h</div>
        <div class="e-val">${n(bilan.energieNuit_kWh)} kWh</div>
        <div class="e-det">Charge batterie minimale</div>
      </div>
      <div class="e-card e-total">
        <div class="e-label">Énergie totale journalière</div>
        <div class="e-val">${n(bilan.energieTotale_kWh)} kWh/j</div>
        <div class="e-det">Base de dimensionnement PV</div>
      </div>
    </div>
    <table class="bilan">
      <thead><tr>
        <th>Désignation</th><th class="num">P. unit. (W)</th><th class="num">Qté</th>
        <th class="num">Fs</th><th class="num">P. corr. (W)</th><th class="num">H. jour</th>
        <th class="num">E. jour (Wh)</th><th class="num">Nb nuit</th><th class="num">H. nuit</th>
        <th class="num">E. nuit (Wh)</th><th class="num">E. totale (Wh)</th>
      </tr></thead>
      <tbody>${bilanRows}</tbody>
      <tfoot><tr>
        <td colspan="4"><strong>TOTAUX</strong></td>
        <td class="num">${Math.round(bilan.puissanceTotaleCorrigee_W)} W</td>
        <td></td>
        <td class="num">${Math.round(bilan.energieJour_Wh)} Wh</td>
        <td></td><td></td>
        <td class="num">${Math.round(bilan.energieNuit_Wh)} Wh</td>
        <td class="num bold">${Math.round(bilan.energieTotale_Wh)} Wh</td>
      </tr></tfoot>
    </table>
  </div>
</div>` : ""}

<div class="section">
  <div class="section-header">
    <div class="section-num">${bilan.lignes.length > 0 ? "2" : "1"}</div>
    <div class="section-title">Résultats du dimensionnement</div>
    <span class="dim-badge">${SYSTEM_LABELS[projet.systemType] ?? projet.systemType}</span>
  </div>
  <div class="section-body">
    <div class="equip-grid">
      <div class="equip-card equip-pv">
        <div class="eq-tag">☀ Champ photovoltaïque</div>
        <div class="eq-val"><span class="eq-num">${n(result.pvPower_kWcReal)}</span><span class="eq-unit"> kWc</span></div>
        <div class="eq-rows">
          <div class="eq-row"><span class="eq-lbl">Panneaux</span><span class="eq-v">${result.nbPanels} × ${result.panelWp} Wc</span></div>
          <div class="eq-row"><span class="eq-lbl">Strings</span><span class="eq-v">${result.nbStrings} × ${result.nbPanelsParString} pan.</span></div>
          <div class="eq-row"><span class="eq-lbl">Production nette</span><span class="eq-v">${n(result.energieAvecPertes_kWh)} kWh/j</span></div>
        </div>
      </div>
      <div class="equip-card equip-bat">
        <div class="eq-tag">⚡ Banc de batteries</div>
        <div class="eq-val"><span class="eq-num">${n(result.batteryCapacity_kWh, 1)}</span><span class="eq-unit"> kWh</span></div>
        <div class="eq-rows">
          <div class="eq-row"><span class="eq-lbl">Capacité</span><span class="eq-v">≈ ${Math.round(result.batteryCapacity_Ah48V)} Ah @ 48V</span></div>
          <div class="eq-row"><span class="eq-lbl">Technologie</span><span class="eq-v">Lithium LFP</span></div>
          <div class="eq-row"><span class="eq-lbl">Autonomie</span><span class="eq-v">DoD ${result.dod * 100}% · ${projet.autonomyDays}j</span></div>
        </div>
      </div>
      <div class="equip-card equip-inv">
        <div class="eq-tag">⚙ Onduleur hybride</div>
        <div class="eq-val"><span class="eq-num">${result.inverterPower_kVACommercial}</span><span class="eq-unit"> kVA</span></div>
        <div class="eq-rows">
          <div class="eq-row"><span class="eq-lbl">Puissance réelle</span><span class="eq-v">${n(result.inverterPower_kW, 2)} kW</span></div>
          <div class="eq-row"><span class="eq-lbl">Facteur puissance</span><span class="eq-v">cos φ = 0,8</span></div>
          <div class="eq-row"><span class="eq-lbl">Rendement</span><span class="eq-v">${result.inverterEfficiency * 100}%</span></div>
        </div>
      </div>
    </div>
    <table class="hyp">
      <thead><tr><th>Hypothèse de calcul</th><th>Valeur</th></tr></thead>
      <tbody>
        <tr><td>Irradiance solaire — ${city}</td><td>${result.irradiancePsh} kWh/m²/j (PSH)</td></tr>
        <tr><td>Énergie totale journalière</td><td>${n(bilan.energieTotale_kWh)} kWh/j</td></tr>
        <tr><td>Production requise (avec pertes)</td><td>${n(result.energieAvecPertes_kWh)} kWh/j</td></tr>
        <tr><td>Rendement onduleur</td><td>${result.inverterEfficiency * 100}%</td></tr>
        <tr><td>Pertes câblage estimées</td><td>${result.cableLossPercent}%</td></tr>
        <tr><td>Marge système</td><td>${result.systemMarginPercent}%</td></tr>
        <tr><td>Autonomie batterie</td><td>${projet.autonomyDays} jour${projet.autonomyDays > 1 ? "s" : ""}</td></tr>
        <tr><td>Profondeur de décharge (DoD)</td><td>${result.dod * 100}% — Lithium LFP</td></tr>
      </tbody>
    </table>
  </div>
</div>

<div class="section">
  <div class="section-header">
    <div class="section-num">${bilan.lignes.length > 0 ? "3" : "2"}</div>
    <div class="section-title">Protections électriques &amp; câblage</div>
  </div>
  <div class="section-body">
    <div class="prot-grid">
      <div class="prot-card">
        <div class="pc-head">Sections de câbles</div>
        <div class="pc-body">
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Câbles PV (string → MPPT)</div><div class="pr-note">I = ${prot.courantPV_A} A · L = 20 m · ΔU ≤ 3%</div></div><div class="pr-val">${prot.cablePV_mm2} mm²</div></div>
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Câbles batterie (48V DC)</div><div class="pr-note">I = ${prot.courantBatterie_A} A · L = 3 m · ΔU ≤ 1%</div></div><div class="pr-val">${prot.cableBatterie_mm2} mm²</div></div>
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Câbles AC (onduleur → tableau)</div><div class="pr-note">I = ${prot.courantAC_A} A · L = 15 m · ΔU ≤ 3%</div></div><div class="pr-val">${prot.cableAC_mm2} mm²</div></div>
          <div style="margin-top:8px;padding-top:6px;border-top:1px solid #f1f5f9;font-size:7pt;color:#94a3b8;line-height:1.6">Cuivre · PVC/XLPE 90°C · ρ = 0,0225 Ω·mm²/m<br>Longueurs estimées standard</div>
        </div>
      </div>
      <div class="prot-card">
        <div class="pc-head">Protections DC</div>
        <div class="pc-body">
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Fusible string PV</div><div class="pr-note">${prot.nbStrings} string(s) · gPV 1 000V DC</div></div><div class="pr-val">${prot.fusibleStringPV_A} A</div></div>
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Disjoncteur DC principal</div><div class="pr-note">${prot.disjoncteurDC_V}V DC · array → onduleur</div></div><div class="pr-val">${prot.disjoncteurDC_A} A</div></div>
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Disjoncteur batterie</div><div class="pr-note">60V DC · batterie → onduleur</div></div><div class="pr-val">${prot.disjoncteurBatterie_A} A</div></div>
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Parafoudre DC</div><div class="pr-note">Type 2 · In = 20 kA · côté PV</div></div><div class="pr-val">${prot.parafoudreDC_Uc}V</div></div>
        </div>
      </div>
      <div class="prot-card">
        <div class="pc-head">Protections AC</div>
        <div class="pc-body">
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Disjoncteur AC (sortie onduleur)</div><div class="pr-note">230V AC · I = ${prot.courantAC_A} A</div></div><div class="pr-val">${prot.disjoncteurAC_A} A</div></div>
          <div class="prot-row"><div class="pr-info"><div class="pr-lbl">Parafoudre AC</div><div class="pr-note">Type 2 · In = 20 kA · tableau général</div></div><div class="pr-val">275V AC</div></div>
        </div>
      </div>
    </div>
  </div>
</div>

${devis.lignes.length > 0 ? `
<div class="pf-page">
  <div class="pf-header">
    <div>
      ${org.logoUrl ? `<img src="${safeLogoSrc}" alt="${orgName}" class="pf-logo">` : ""}
      <div class="pf-co-name">${orgName}</div>
      <div class="pf-co-info">
        ${[orgAddress, orgPhone, orgEmail].filter(Boolean).join("  ·  ")}
        ${org.rccm ? `<br>RCCM : ${orgRccm}${org.ifu ? `  &nbsp;·&nbsp;  IFU : ${orgIfu}` : ""}` : ""}
      </div>
    </div>
    <div class="pf-title-block">
      <div class="pf-title">FACTURE <span>PROFORMA</span></div>
      <div class="pf-meta">
        <div class="pf-meta-row"><span class="pm-lbl">N°</span><span class="pm-val">SF-${projet.id.slice(-6).toUpperCase()}</span></div>
        <div class="pf-meta-row"><span class="pm-lbl">Date</span><span class="pm-val">${dateStr}</span></div>
        <div class="pf-meta-row"><span class="pm-lbl">Validité</span><span class="pm-val">30 jours</span></div>
        <div class="pf-meta-row"><span class="pm-lbl">Monnaie</span><span class="pm-val">FCFA (XOF)</span></div>
      </div>
    </div>
  </div>
  <div class="pf-accent"></div>
  <div class="pf-parties">
    <div class="pf-party pf-party-from">
      <div class="pf-party-label">De</div>
      <div class="pf-party-name">${orgName}</div>
      ${org.address ? `<div class="pf-party-info">${orgAddress}</div>` : ""}
      ${org.phone   ? `<div class="pf-party-info">${orgPhone}</div>` : ""}
      ${org.email   ? `<div class="pf-party-info">${orgEmail}</div>` : ""}
      ${org.rccm    ? `<div class="pf-party-info" style="margin-top:4px;font-size:7.5pt">RCCM : ${orgRccm}${org.ifu ? ` · IFU : ${orgIfu}` : ""}</div>` : ""}
    </div>
    <div class="pf-party pf-party-to">
      <div class="pf-party-label">Facturé à</div>
      <div class="pf-party-name">${clientName}</div>
      ${projet.clientContact ? `<div class="pf-party-info">${clientContact}</div>` : ""}
      <div class="pf-party-info">${city}</div>
      <div class="pf-party-info" style="margin-top:4px;font-size:7.5pt;opacity:.75">
        ${TYPE_LABELS[projet.projectType] ?? projet.projectType}  ·  ${SYSTEM_LABELS[projet.systemType] ?? projet.systemType}
      </div>
    </div>
  </div>
  <table class="pf-table">
    <thead><tr>
      <th class="center" style="width:32px">#</th><th>Désignation</th>
      <th class="center" style="width:46px">Unité</th><th class="num" style="width:46px">Qté</th>
      <th class="num" style="width:120px">P.U. HT (FCFA)</th><th class="num" style="width:130px">Total HT (FCFA)</th>
    </tr></thead>
    <tbody>
      ${devis.lignes.map((l, i) => `
      <tr>
        <td class="idx">${i + 1}</td><td>${e(l.description)}</td>
        <td class="center">${e(l.unite)}</td><td class="num">${l.quantite}</td>
        <td class="num">${formatFcfa(l.prixUnitaireHT)}</td>
        <td class="num" style="font-weight:600">${formatFcfa(l.quantite * l.prixUnitaireHT)}</td>
      </tr>`).join("")}
    </tbody>
    <tfoot><tr>
      <td colspan="5" style="text-align:right;font-weight:700;font-size:9.5pt;color:#0f172a">SOUS-TOTAL HT</td>
      <td class="num">${formatFcfa(totaux.totalHT)}</td>
    </tr></tfoot>
  </table>
  <div class="pf-bottom">
    <div class="pf-cond">
      <div class="pf-cond-title">Conditions</div>
      ${devis.conditionsPaiement ? `<div class="pf-cond-row"><span class="cl">Paiement</span><span class="cv">${e(devis.conditionsPaiement)}</span></div>` : ""}
      <div class="pf-cond-row"><span class="cl">Validité</span><span class="cv">30 jours à compter du ${dateStr}</span></div>
      <div class="pf-cond-row"><span class="cl">Garantie MO</span><span class="cv">12 mois après réception des travaux</span></div>
      <div class="pf-cond-row"><span class="cl">Livraison</span><span class="cv">Sur site — ${city}</span></div>
      <div class="pf-cond-note">Ce document ne constitue pas une facture fiscale. Un bon de commande signé est requis pour valider la commande.</div>
    </div>
    <div class="pf-totaux">
      <div class="pf-tot-row"><span class="tl">Total HT</span><span class="tv">${formatFcfa(totaux.totalHT)}</span></div>
      ${totaux.remise > 0 ? `<div class="pf-tot-row pf-tot-remise"><span class="tl">Remise (${devis.remisePercent}%)</span><span class="tv">− ${formatFcfa(totaux.remise)}</span></div>` : ""}
      <div class="pf-tot-row"><span class="tl">TVA (${devis.tauxTVA}%)</span><span class="tv">${formatFcfa(totaux.tva)}</span></div>
      <div class="pf-tot-ttc"><span class="tl">TOTAL TTC</span><span>${formatFcfa(totaux.totalTTC)}</span></div>
    </div>
  </div>
  <div class="pf-sig">
    <div class="pf-sig-box">
      <div class="pf-sig-label">Cachet et signature du prestataire</div>
      <div class="pf-sig-name">${orgName}</div>
      <div class="pf-sig-sub">${dateStr}</div>
      <div class="pf-sig-hint">Signature et cachet obligatoires</div>
    </div>
    <div class="pf-sig-box">
      <div class="pf-sig-label">Bon pour accord — Client</div>
      <div class="pf-sig-name">${clientName}</div>
      ${projet.clientContact ? `<div class="pf-sig-sub">${clientContact}</div>` : ""}
      <div class="pf-sig-hint">Lu, approuvé et signé</div>
    </div>
  </div>
  <div class="pf-footer">
    <div class="pf-legal">
      <strong>${orgName}</strong>${org.phone ? `  ·  ${orgPhone}` : ""}${org.email ? `  ·  ${orgEmail}` : ""}${org.address ? `  ·  ${orgAddress}` : ""}
      ${org.rccm ? `<br>RCCM : ${orgRccm}${org.ifu ? `  ·  IFU : ${orgIfu}` : ""}` : ""}
      ${org.legalFooter ? `<br>${orgLegalFooter}` : ""}
    </div>
    <div class="pf-brand">Document généré par SolarFlow<br>solarflow.app</div>
  </div>
</div>` : `
<div class="section" style="page-break-before:always">
  <div class="section-header">
    <div class="section-num">${bilan.lignes.length > 0 ? "4" : "3"}</div>
    <div class="section-title">Bon pour accord</div>
  </div>
  <div class="section-body">
    <div class="sig-grid">
      <div class="sig-box"><div class="s-lbl">Pour le prestataire</div><div class="s-name">${orgName}</div><div class="s-hint">Signature et cachet</div></div>
      <div class="sig-box"><div class="s-lbl">Pour le client</div><div class="s-name">${clientName}</div><div class="s-hint">Lu et approuvé · Signature</div></div>
    </div>
  </div>
</div>
<footer>
  <div>${orgName}${org.phone ? `  ·  ${orgPhone}` : ""}${org.email ? `  ·  ${orgEmail}` : ""}${org.address ? `  ·  ${orgAddress}` : ""}</div>
  ${org.legalFooter ? `<div>${orgLegalFooter}</div>` : ""}
  <div class="sf-brand">Document généré par SolarFlow · solarflow.app</div>
</footer>`}

</body>
</html>`;
}
