import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { DimensionnementV2Result } from "./dimensionnement";
import type { Devis } from "./devis";
import { calculerDevis, formatFcfa } from "./devis";

// ── Helpers ───────────────────────────────────────────────────────────────────

function hex(color: string) {
  return color.replace("#", "");
}

function pt(n: number) {
  return n * 20; // twips (1pt = 20 twips)
}

function n2(v: number, d = 2) {
  return v.toFixed(d).replace(".", ",");
}

function texte(text: string, opts?: {
  bold?: boolean;
  size?: number;
  color?: string;
  italics?: boolean;
}) {
  return new TextRun({
    text,
    bold: opts?.bold,
    size: opts?.size ? pt(opts.size) : undefined,
    color: opts?.color ? hex(opts.color) : undefined,
    italics: opts?.italics,
    font: "Segoe UI",
  });
}

function para(runs: TextRun[], opts?: {
  align?: (typeof AlignmentType)[keyof typeof AlignmentType];
  spaceBefore?: number;
  spaceAfter?: number;
  shading?: string;
  borderLeft?: string;
}) {
  return new Paragraph({
    children: runs,
    alignment: opts?.align ?? AlignmentType.LEFT,
    spacing: {
      before: opts?.spaceBefore !== undefined ? pt(opts.spaceBefore) : undefined,
      after:  opts?.spaceAfter  !== undefined ? pt(opts.spaceAfter)  : undefined,
    },
    shading: opts?.shading
      ? { type: ShadingType.CLEAR, fill: hex(opts.shading), color: "auto" }
      : undefined,
    border: opts?.borderLeft
      ? { left: { style: BorderStyle.SINGLE, size: 24, color: hex(opts.borderLeft) } }
      : undefined,
    indent: opts?.borderLeft ? { left: pt(6) } : undefined,
  });
}

function hrLine(color = "E2E8F0") {
  return new Paragraph({
    children: [],
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color } },
    spacing: { after: pt(8) },
  });
}

// En-tête de section style Modern Épuré :  ● N  TITRE
function sectionHeader(num: string, title: string, PRIMARY: string): Paragraph[] {
  return [
    new Paragraph({
      children: [
        new TextRun({ text: `${num}  `, bold: true, size: pt(13), color: hex(PRIMARY), font: "Segoe UI" }),
        new TextRun({ text: title.toUpperCase(), bold: true, size: pt(13), color: "0F172A", font: "Segoe UI" }),
      ],
      spacing: { before: pt(20), after: pt(4) },
      border: { bottom: { style: BorderStyle.THICK, size: 8, color: hex(PRIMARY) } },
    }),
    new Paragraph({ children: [], spacing: { after: pt(8) } }),
  ];
}

// Cellule standard dans un tableau
function cell(
  text: string,
  opts?: {
    width?: number;
    bold?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    header?: boolean;
    bg?: string;
    color?: string;
    size?: number;
  },
  PRIMARY = "#145523",
) {
  const isHeader = opts?.header ?? false;
  return new TableCell({
    width: opts?.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
    shading: isHeader
      ? { type: ShadingType.CLEAR, fill: hex(PRIMARY), color: "auto" }
      : opts?.bg
        ? { type: ShadingType.CLEAR, fill: hex(opts.bg), color: "auto" }
        : undefined,
    margins: { top: pt(3), bottom: pt(3), left: pt(6), right: pt(6) },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold: opts?.bold ?? isHeader,
            color: isHeader ? "FFFFFF" : opts?.color ? hex(opts.color) : undefined,
            size: pt(opts?.size ?? 9.5),
            font: "Segoe UI",
          }),
        ],
        alignment: opts?.align ?? AlignmentType.LEFT,
        spacing: { before: pt(2), after: pt(2) },
      }),
    ],
  });
}

function tRow(cells: TableCell[]) {
  return new TableRow({ children: cells });
}

// Tableau simple avec lignes alternées
function simpleTable(
  headers: { text: string; width?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType] }[],
  rows: { text: string; align?: (typeof AlignmentType)[keyof typeof AlignmentType] }[][],
  PRIMARY: string,
): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      tRow(headers.map((h) => cell(h.text, { header: true, width: h.width, align: h.align }, PRIMARY))),
      ...rows.map((r, i) =>
        tRow(r.map((c, j) =>
          cell(c.text, {
            width: headers[j]?.width,
            align: c.align ?? headers[j]?.align,
            bg: i % 2 === 1 ? "F8FAFC" : undefined,
          }, PRIMARY)
        ))
      ),
    ],
  });
}

// Rangée de KPI (4 colonnes)
function kpiRow(
  kpis: { label: string; val: string; det?: string }[],
  PRIMARY: string,
): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      tRow(
        kpis.map(() =>
          cell(" ", { width: 25, bg: PRIMARY, bold: true }, PRIMARY)
        )
      ),
      tRow(
        kpis.map((k) =>
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.CLEAR, fill: "F8FAFC", color: "auto" },
            margins: { top: pt(6), bottom: pt(6), left: pt(8), right: pt(8) },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: hex(PRIMARY) },
              left: { style: BorderStyle.SINGLE, size: 1, color: "E2E8F0" },
              right: { style: BorderStyle.SINGLE, size: 1, color: "E2E8F0" },
              bottom: { style: BorderStyle.SINGLE, size: 1, color: "E2E8F0" },
            },
            children: [
              new Paragraph({
                children: [new TextRun({ text: k.label.toUpperCase(), size: pt(8), color: "64748B", font: "Segoe UI" })],
                spacing: { after: pt(4) },
              }),
              new Paragraph({
                children: [new TextRun({ text: k.val, bold: true, size: pt(18), color: hex(PRIMARY), font: "Segoe UI" })],
                spacing: { after: pt(3) },
              }),
              ...(k.det ? [new Paragraph({
                children: [new TextRun({ text: k.det, size: pt(8.5), color: "94A3B8", font: "Segoe UI" })],
                spacing: { after: pt(2) },
              })] : []),
            ],
          })
        )
      ),
    ],
  });
}

type DocChild = Paragraph | Table;

// ── Types entrée ──────────────────────────────────────────────────────────────

export interface DocxOrgInfo {
  name: string;
  logoBase64?: string | null;
  logoMimeType?: string;
  primaryColor: string;
  secondaryColor: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  rccm?: string | null;
  ifu?: string | null;
  legalFooter?: string | null;
}

export interface DocxProjectInfo {
  id: string;
  clientName: string;
  clientContact?: string | null;
  city: string;
  projectType: string;
  systemType: string;
  notes?: string | null;
  autonomyDays: number;
  batimentType?: string | null;
  toitureType?: string | null;
  surfaceDisponible?: number | null;
  sourceEnergie?: string | null;
  factureElectriqueFcfa?: number | null;
}

export interface DocxAppliance {
  label: string;
  powerWatts: number;
  quantity: number;
  facteurSimultaneite: number;
  heuresJour: number;
  nbAppareilsNuit: number;
  heuresNuit: number;
}

const SYSTEM_LABELS: Record<string, string> = {
  OFFGRID: "Système Off-Grid autonome",
  HYBRIDE_GROUPE: "Système Hybride PV + Groupe électrogène",
  HYBRIDE_RESEAU: "Système Hybride PV + Réseau intermittent",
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

// ── Générateur principal ──────────────────────────────────────────────────────

export async function genererDocx(
  org: DocxOrgInfo,
  projet: DocxProjectInfo,
  result: DimensionnementV2Result,
  devis: Devis,
  _appareils: DocxAppliance[],
  versionNumber: number,
  options?: { watermark?: boolean }
): Promise<Buffer> {
  const PRIMARY   = org.primaryColor   || "#145523";
  const SECONDARY = org.secondaryColor || "#D4A017";
  const dateStr   = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const { bilan, protections: prot } = result;

  // Logo
  let logoRun: ImageRun | null = null;
  if (org.logoBase64) {
    try {
      logoRun = new ImageRun({
        data: Buffer.from(org.logoBase64, "base64"),
        transformation: { width: 150, height: 55 },
        type: (org.logoMimeType?.includes("png") ? "png" : "jpg") as "png" | "jpg",
      });
    } catch { logoRun = null; }
  }

  const { totalHT, tva, totalTTC, remise } = calculerDevis(devis);

  // ── Footer ────────────────────────────────────────────────────────────────
  const footer = new Footer({
    children: [
      hrLine("E2E8F0"),
      new Paragraph({
        children: [
          texte(org.name, { bold: true, size: 8.5, color: PRIMARY }),
          texte(
            [org.phone, org.email, org.address].filter(Boolean).map((s) => `  ·  ${s}`).join(""),
            { size: 8.5, color: "#94A3B8" }
          ),
          texte("   |   SolarFlow · solarflow.app", { size: 8, color: "#CBD5E1" }),
        ],
        alignment: AlignmentType.CENTER,
      }),
    ],
  });

  // ── Watermark ─────────────────────────────────────────────────────────────
  const watermarkBanner: Paragraph[] = options?.watermark
    ? [
        new Paragraph({
          children: [texte("⚡ Document généré avec SolarFlow — Plan Découverte · Passez au plan Pro pour supprimer cette mention · solarflow.app", { size: 9, color: "#7C6A00" })],
          alignment: AlignmentType.CENTER,
          shading: { type: ShadingType.CLEAR, fill: "FFF8E1", color: "auto" },
          spacing: { before: pt(4), after: pt(4) },
          border: {
            top:    { style: BorderStyle.SINGLE, size: 4, color: hex(SECONDARY) },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: hex(SECONDARY) },
          },
        }),
      ]
    : [];

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE DE GARDE — style Modern Épuré
  // ══════════════════════════════════════════════════════════════════════════
  const coverChildren: DocChild[] = [];

  // Bloc en-tête haut : société (gauche) | titre (droite)
  coverChildren.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL }, insideHorizontal: { style: BorderStyle.NIL }, insideVertical: { style: BorderStyle.NIL } },
    rows: [
      tRow([
        // Colonne gauche : logo + nom société
        new TableCell({
          width: { size: 50, type: WidthType.PERCENTAGE },
          children: [
            ...(logoRun
              ? [new Paragraph({ children: [logoRun], spacing: { after: pt(6) } })]
              : []),
            new Paragraph({
              children: [new TextRun({ text: org.name, bold: true, size: pt(14), color: hex(PRIMARY), font: "Segoe UI" })],
              spacing: { after: pt(3) },
            }),
            new Paragraph({
              children: [new TextRun({
                text: [org.address, org.phone, org.email].filter(Boolean).join("  ·  "),
                size: pt(9), color: "94A3B8", font: "Segoe UI",
              })],
              spacing: { after: pt(2) },
            }),
            ...(org.rccm ? [new Paragraph({
              children: [new TextRun({
                text: `RCCM : ${org.rccm}${org.ifu ? `  ·  IFU : ${org.ifu}` : ""}`,
                size: pt(8.5), color: "94A3B8", font: "Segoe UI",
              })],
            })] : []),
          ],
          borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL } },
        }),
        // Colonne droite : titre
        new TableCell({
          width: { size: 50, type: WidthType.PERCENTAGE },
          children: [
            new Paragraph({
              children: [new TextRun({ text: "Proposition Technique", bold: true, size: pt(20), color: "0F172A", font: "Segoe UI" })],
              alignment: AlignmentType.RIGHT,
              spacing: { after: pt(4) },
            }),
            new Paragraph({
              children: [new TextRun({ text: SYSTEM_LABELS[projet.systemType] ?? projet.systemType, bold: true, size: pt(11), color: hex(PRIMARY), font: "Segoe UI" })],
              alignment: AlignmentType.RIGHT,
              spacing: { after: pt(3) },
            }),
            new Paragraph({
              children: [new TextRun({ text: `Réf. SF-${projet.id.slice(-6).toUpperCase()}-v${versionNumber}  ·  ${dateStr}`, size: pt(9), color: "94A3B8", font: "Segoe UI" })],
              alignment: AlignmentType.RIGHT,
            }),
          ],
          borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL } },
        }),
      ]),
    ],
  }));

  // Trait accent PRIMARY
  coverChildren.push(new Paragraph({
    children: [],
    border: { bottom: { style: BorderStyle.THICK, size: 12, color: hex(PRIMARY) } },
    spacing: { before: pt(10), after: pt(16) },
  }));

  // Fiche projet — 4 colonnes
  coverChildren.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      // Labels
      tRow([
        cell("CLIENT",       { header: true, width: 25, size: 8.5 }, PRIMARY),
        cell("LIEU",         { header: true, width: 25, size: 8.5 }, PRIMARY),
        cell("TYPE",         { header: true, width: 25, size: 8.5 }, PRIMARY),
        cell("AUTONOMIE",    { header: true, width: 25, size: 8.5 }, PRIMARY),
      ]),
      // Valeurs
      tRow([
        new TableCell({
          width: { size: 25, type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, fill: "F8FAFC", color: "auto" },
          margins: { top: pt(6), bottom: pt(6), left: pt(8), right: pt(8) },
          children: [
            new Paragraph({ children: [new TextRun({ text: projet.clientName, bold: true, size: pt(10.5), font: "Segoe UI" })], spacing: { after: pt(2) } }),
            ...(projet.clientContact ? [new Paragraph({ children: [new TextRun({ text: projet.clientContact, size: pt(9), color: "64748B", font: "Segoe UI" })] })] : []),
          ],
          borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.SINGLE, size: 2, color: "E2E8F0" }, left: { style: BorderStyle.SINGLE, size: 2, color: "E2E8F0" }, right: { style: BorderStyle.SINGLE, size: 2, color: "E2E8F0" } },
        }),
        cell(projet.city, { width: 25, size: 10.5, bg: "F8FAFC" }, PRIMARY),
        cell(PROJECT_TYPE_LABELS[projet.projectType] ?? projet.projectType, { width: 25, size: 10.5, bg: "F8FAFC" }, PRIMARY),
        cell(`${projet.autonomyDays} jour${projet.autonomyDays > 1 ? "s" : ""}`, { width: 25, size: 10.5, bg: "F8FAFC" }, PRIMARY),
      ]),
    ],
  }));

  // Audit du site (conditionnel)
  const auditFields = [
    projet.batimentType ? { label: "BÂTIMENT", val: BATIMENT_LABELS[projet.batimentType] ?? projet.batimentType } : null,
    projet.toitureType  ? { label: "TOITURE",  val: TOITURE_LABELS[projet.toitureType]  ?? projet.toitureType  } : null,
    projet.surfaceDisponible   ? { label: "SURFACE",          val: `${projet.surfaceDisponible} m²` } : null,
    projet.sourceEnergie       ? { label: "SOURCE ACTUELLE",  val: SOURCE_LABELS[projet.sourceEnergie] ?? projet.sourceEnergie } : null,
    projet.factureElectriqueFcfa ? { label: "FACTURE ÉLEC.",  val: `${formatFcfa(projet.factureElectriqueFcfa)} FCFA/mois` } : null,
  ].filter(Boolean) as { label: string; val: string }[];

  if (auditFields.length > 0) {
    const pct = Math.floor(100 / auditFields.length);
    coverChildren.push(new Paragraph({ children: [], spacing: { after: pt(8) } }));
    coverChildren.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        tRow(auditFields.map((f) => cell(f.label, { header: true, width: pct, size: 8 }, PRIMARY))),
        tRow(auditFields.map((f) => cell(f.val,   { width: pct, size: 10, bg: "F8FAFC" }, PRIMARY))),
      ],
    }));
  }

  if (projet.notes) {
    coverChildren.push(
      para([texte(projet.notes, { size: 10.5, italics: true, color: "#64748B" })],
        { spaceBefore: 12, spaceAfter: 0, borderLeft: PRIMARY })
    );
  }

  coverChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 1 — BILAN DES CHARGES
  // ══════════════════════════════════════════════════════════════════════════
  const bilanChildren: DocChild[] = [...sectionHeader("01", "Bilan des charges", PRIMARY)];

  if (bilan.lignes.length > 0) {
    // Récap énergie (3 cases)
    bilanChildren.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        tRow([
          new TableCell({
            width: { size: 33, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.CLEAR, fill: "EFF6FF", color: "auto" },
            borders: { top: { style: BorderStyle.THICK, size: 8, color: "3B82F6" }, bottom: { style: BorderStyle.SINGLE, size: 2, color: "BFDBFE" }, left: { style: BorderStyle.SINGLE, size: 2, color: "BFDBFE" }, right: { style: BorderStyle.SINGLE, size: 2, color: "BFDBFE" } },
            margins: { top: pt(8), bottom: pt(8), left: pt(10), right: pt(10) },
            children: [
              new Paragraph({ children: [new TextRun({ text: "ÉNERGIE JOURNÉE · 8H–16H", size: pt(8), color: "64748B", font: "Segoe UI" })], spacing: { after: pt(3) } }),
              new Paragraph({ children: [new TextRun({ text: `${n2(bilan.energieJour_kWh)} kWh`, bold: true, size: pt(18), color: "2563EB", font: "Segoe UI" })], spacing: { after: pt(3) } }),
              new Paragraph({ children: [new TextRun({ text: `P. corrigée : ${n2(bilan.puissanceTotaleCorrigee_kW, 2)} kW`, size: pt(8.5), color: "94A3B8", font: "Segoe UI" })] }),
            ],
          }),
          new TableCell({
            width: { size: 33, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.CLEAR, fill: "F5F3FF", color: "auto" },
            borders: { top: { style: BorderStyle.THICK, size: 8, color: "7C3AED" }, bottom: { style: BorderStyle.SINGLE, size: 2, color: "C4B5FD" }, left: { style: BorderStyle.SINGLE, size: 2, color: "C4B5FD" }, right: { style: BorderStyle.SINGLE, size: 2, color: "C4B5FD" } },
            margins: { top: pt(8), bottom: pt(8), left: pt(10), right: pt(10) },
            children: [
              new Paragraph({ children: [new TextRun({ text: "ÉNERGIE NUIT · 16H–8H", size: pt(8), color: "64748B", font: "Segoe UI" })], spacing: { after: pt(3) } }),
              new Paragraph({ children: [new TextRun({ text: `${n2(bilan.energieNuit_kWh)} kWh`, bold: true, size: pt(18), color: "6D28D9", font: "Segoe UI" })], spacing: { after: pt(3) } }),
              new Paragraph({ children: [new TextRun({ text: "Charge batterie minimale", size: pt(8.5), color: "94A3B8", font: "Segoe UI" })] }),
            ],
          }),
          new TableCell({
            width: { size: 34, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.CLEAR, fill: "F0FDF4", color: "auto" },
            borders: { top: { style: BorderStyle.THICK, size: 8, color: hex(PRIMARY) }, bottom: { style: BorderStyle.SINGLE, size: 2, color: "BBF7D0" }, left: { style: BorderStyle.SINGLE, size: 2, color: "BBF7D0" }, right: { style: BorderStyle.SINGLE, size: 2, color: "BBF7D0" } },
            margins: { top: pt(8), bottom: pt(8), left: pt(10), right: pt(10) },
            children: [
              new Paragraph({ children: [new TextRun({ text: "ÉNERGIE TOTALE JOURNALIÈRE", size: pt(8), color: "64748B", font: "Segoe UI" })], spacing: { after: pt(3) } }),
              new Paragraph({ children: [new TextRun({ text: `${n2(bilan.energieTotale_kWh)} kWh/j`, bold: true, size: pt(18), color: hex(PRIMARY), font: "Segoe UI" })], spacing: { after: pt(3) } }),
              new Paragraph({ children: [new TextRun({ text: "Base de dimensionnement PV", size: pt(8.5), color: "94A3B8", font: "Segoe UI" })] }),
            ],
          }),
        ]),
      ],
    }));

    bilanChildren.push(new Paragraph({ children: [], spacing: { after: pt(10) } }));

    // Tableau 11 colonnes
    bilanChildren.push(simpleTable(
      [
        { text: "Désignation", width: 18 },
        { text: "P. unit. (W)", width: 9, align: AlignmentType.RIGHT },
        { text: "Qté", width: 5, align: AlignmentType.RIGHT },
        { text: "Fs", width: 6, align: AlignmentType.RIGHT },
        { text: "P. corr. (W)", width: 9, align: AlignmentType.RIGHT },
        { text: "H. jour", width: 7, align: AlignmentType.RIGHT },
        { text: "E. jour (Wh)", width: 10, align: AlignmentType.RIGHT },
        { text: "Nb nuit", width: 7, align: AlignmentType.RIGHT },
        { text: "H. nuit", width: 7, align: AlignmentType.RIGHT },
        { text: "E. nuit (Wh)", width: 10, align: AlignmentType.RIGHT },
        { text: "E. totale (Wh)", width: 12, align: AlignmentType.RIGHT },
      ],
      bilan.lignes.map((l) => [
        { text: l.label },
        { text: String(l.powerWatts), align: AlignmentType.RIGHT },
        { text: String(l.quantity), align: AlignmentType.RIGHT },
        { text: n2(l.facteurSimultaneite, 2), align: AlignmentType.RIGHT },
        { text: String(Math.round(l.puissanceTotCorrigee_W)), align: AlignmentType.RIGHT },
        { text: l.heuresJour > 0 ? n2(l.heuresJour, 1) : "—", align: AlignmentType.RIGHT },
        { text: l.energieJour_Wh > 0 ? String(Math.round(l.energieJour_Wh)) : "—", align: AlignmentType.RIGHT },
        { text: l.nbAppareilsNuit > 0 ? String(l.nbAppareilsNuit) : "—", align: AlignmentType.RIGHT },
        { text: l.heuresNuit > 0 ? n2(l.heuresNuit, 1) : "—", align: AlignmentType.RIGHT },
        { text: l.energieNuit_Wh > 0 ? String(Math.round(l.energieNuit_Wh)) : "—", align: AlignmentType.RIGHT },
        { text: String(Math.round(l.energieTotale_Wh)), align: AlignmentType.RIGHT },
      ]),
      PRIMARY,
    ));

    // Ligne totaux
    bilanChildren.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        tRow([
          cell("TOTAUX", { bold: true, width: 38, bg: "F8FAFC", size: 9.5 }, PRIMARY),
          cell(`${Math.round(bilan.puissanceTotaleCorrigee_W)} W`, { bold: true, width: 9, align: AlignmentType.RIGHT, bg: "F8FAFC", color: PRIMARY, size: 9.5 }, PRIMARY),
          cell("", { width: 6, bg: "F8FAFC" }, PRIMARY),
          cell(`${Math.round(bilan.energieJour_Wh)} Wh`, { bold: true, width: 10, align: AlignmentType.RIGHT, bg: "EFF6FF", color: "#2563EB", size: 9.5 }, PRIMARY),
          cell("", { width: 14, bg: "F8FAFC" }, PRIMARY),
          cell(`${Math.round(bilan.energieNuit_Wh)} Wh`, { bold: true, width: 10, align: AlignmentType.RIGHT, bg: "F5F3FF", color: "#6D28D9", size: 9.5 }, PRIMARY),
          cell(`${Math.round(bilan.energieTotale_Wh)} Wh`, { bold: true, width: 13, align: AlignmentType.RIGHT, bg: "F0FDF4", color: PRIMARY, size: 9.5 }, PRIMARY),
        ]),
      ],
    }));
  } else {
    bilanChildren.push(para([texte("Aucun appareil saisi — le bilan des charges n'est pas disponible.", { size: 10.5, italics: true, color: "#64748B" })], { spaceBefore: 8 }));
  }

  bilanChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 2 — DIMENSIONNEMENT
  // ══════════════════════════════════════════════════════════════════════════
  const dimChildren: DocChild[] = [...sectionHeader("02", "Résultats du dimensionnement", PRIMARY)];

  // 4 KPI cards
  dimChildren.push(kpiRow([
    {
      label: "Puissance PV",
      val: `${n2(result.pvPower_kWcReal)} kWc`,
      det: `${result.nbPanels} pan. × ${result.panelWp} Wc — ${result.nbStrings} string(s)`,
    },
    {
      label: "Batterie",
      val: `${n2(result.batteryCapacity_kWh, 1)} kWh`,
      det: `≈ ${Math.round(result.batteryCapacity_Ah48V)} Ah à 48V · DoD ${result.dod * 100}%`,
    },
    {
      label: "Onduleur hybride",
      val: `${result.inverterPower_kVACommercial} kVA`,
      det: `Demande : ${n2(result.inverterPower_kW, 2)} kW · cos φ = 0,8`,
    },
    {
      label: `Irradiance · ${projet.city}`,
      val: `${result.irradiancePsh} PSH`,
      det: `Prod. : ${n2(result.energieAvecPertes_kWh)} kWh/j`,
    },
  ], PRIMARY));

  dimChildren.push(new Paragraph({ children: [], spacing: { after: pt(12) } }));

  // Tableau hypothèses
  dimChildren.push(simpleTable(
    [
      { text: "Hypothèse de calcul", width: 60 },
      { text: "Valeur", width: 40, align: AlignmentType.RIGHT },
    ],
    [
      [{ text: `Irradiance solaire — ${projet.city}` }, { text: `${result.irradiancePsh} kWh/m²/jour (PSH)`, align: AlignmentType.RIGHT }],
      [{ text: "Énergie totale journalière" }, { text: `${n2(bilan.energieTotale_kWh)} kWh/jour`, align: AlignmentType.RIGHT }],
      [{ text: "Énergie avec pertes (production requise)" }, { text: `${n2(result.energieAvecPertes_kWh)} kWh/jour`, align: AlignmentType.RIGHT }],
      [{ text: "Rendement onduleur" }, { text: `${result.inverterEfficiency * 100} %`, align: AlignmentType.RIGHT }],
      [{ text: "Pertes câblage estimées" }, { text: `${result.cableLossPercent} %`, align: AlignmentType.RIGHT }],
      [{ text: "Marge système" }, { text: `${result.systemMarginPercent} %`, align: AlignmentType.RIGHT }],
      [{ text: "Autonomie batterie" }, { text: `${projet.autonomyDays} jour${projet.autonomyDays > 1 ? "s" : ""}`, align: AlignmentType.RIGHT }],
      [{ text: "Profondeur de décharge (DoD)" }, { text: `${result.dod * 100} % — Lithium LFP`, align: AlignmentType.RIGHT }],
      [{ text: "Configuration strings PV" }, { text: `${result.nbStrings} string(s) × ${result.nbPanelsParString} panneaux`, align: AlignmentType.RIGHT }],
    ],
    PRIMARY,
  ));

  dimChildren.push(
    para([texte("Ce dimensionnement est réalisé conformément aux bonnes pratiques de l'installation solaire en zone UEMOA et aux recommandations UTE C15-712. Les valeurs sont indicatives à ±5% selon les conditions réelles.", { size: 9, color: "#64748B", italics: true })],
      { spaceBefore: 8, spaceAfter: 0, borderLeft: "#94A3B8" })
  );

  dimChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 3 — PROTECTIONS ÉLECTRIQUES
  // ══════════════════════════════════════════════════════════════════════════
  const protChildren: DocChild[] = [...sectionHeader("03", "Protections électriques & câblage", PRIMARY)];

  // 3 sous-tableaux côte à côte via une table wrapper
  protChildren.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL }, insideHorizontal: { style: BorderStyle.NIL }, insideVertical: { style: BorderStyle.NIL } },
    rows: [
      tRow([
        // Câbles
        new TableCell({
          width: { size: 33, type: WidthType.PERCENTAGE },
          borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL } },
          children: [
            new Paragraph({ children: [new TextRun({ text: "SECTIONS DE CÂBLES", bold: true, size: pt(9.5), color: hex(PRIMARY), font: "Segoe UI" })], spacing: { after: pt(6) }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" } } }),
            ...[
              { lbl: "Câbles PV (string → MPPT)", val: `${prot.cablePV_mm2} mm²`, note: `I = ${prot.courantPV_A} A · L = 20 m · ΔU ≤ 3%` },
              { lbl: "Câbles batterie (48V DC)", val: `${prot.cableBatterie_mm2} mm²`, note: `I = ${prot.courantBatterie_A} A · L = 3 m · ΔU ≤ 1%` },
              { lbl: "Câbles AC (onduleur → tableau)", val: `${prot.cableAC_mm2} mm²`, note: `I = ${prot.courantAC_A} A · L = 15 m · ΔU ≤ 3%` },
            ].flatMap(({ lbl, val, note }) => [
              new Paragraph({
                children: [
                  new TextRun({ text: lbl, size: pt(9), color: "334155", font: "Segoe UI" }),
                  new TextRun({ text: `  ${val}`, bold: true, size: pt(10), color: hex(PRIMARY), font: "Segoe UI" }),
                ],
                spacing: { before: pt(5), after: pt(1) },
              }),
              new Paragraph({ children: [new TextRun({ text: note, size: pt(8), color: "94A3B8", font: "Segoe UI" })], spacing: { after: pt(4) } }),
            ]),
            new Paragraph({ children: [new TextRun({ text: "Cuivre · PVC/XLPE 90°C · ρ = 0,0225 Ω·mm²/m", size: pt(7.5), color: "94A3B8", italics: true, font: "Segoe UI" })], spacing: { before: pt(6) } }),
          ],
          margins: { top: pt(8), bottom: pt(8), left: pt(0), right: pt(10) },
        }),
        // Protections DC
        new TableCell({
          width: { size: 33, type: WidthType.PERCENTAGE },
          borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.SINGLE, size: 2, color: "E2E8F0" }, right: { style: BorderStyle.SINGLE, size: 2, color: "E2E8F0" } },
          children: [
            new Paragraph({ children: [new TextRun({ text: "PROTECTIONS DC", bold: true, size: pt(9.5), color: hex(PRIMARY), font: "Segoe UI" })], spacing: { after: pt(6) }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" } } }),
            ...[
              { lbl: "Fusible string PV (gPV 1000V DC)", val: `${prot.fusibleStringPV_A} A`, note: `${prot.nbStrings} string(s)` },
              { lbl: "Disjoncteur DC principal", val: `${prot.disjoncteurDC_A} A`, note: `${prot.disjoncteurDC_V}V DC · array → onduleur` },
              { lbl: "Disjoncteur batterie", val: `${prot.disjoncteurBatterie_A} A`, note: "60V DC · batterie → onduleur" },
              { lbl: "Parafoudre DC (Type 2)", val: `${prot.parafoudreDC_Uc}V`, note: "In = 20 kA · côté PV" },
            ].flatMap(({ lbl, val, note }) => [
              new Paragraph({
                children: [
                  new TextRun({ text: lbl, size: pt(9), color: "334155", font: "Segoe UI" }),
                  new TextRun({ text: `  ${val}`, bold: true, size: pt(10), color: hex(PRIMARY), font: "Segoe UI" }),
                ],
                spacing: { before: pt(5), after: pt(1) },
              }),
              new Paragraph({ children: [new TextRun({ text: note, size: pt(8), color: "94A3B8", font: "Segoe UI" })], spacing: { after: pt(4) } }),
            ]),
          ],
          margins: { top: pt(8), bottom: pt(8), left: pt(10), right: pt(10) },
        }),
        // Protections AC
        new TableCell({
          width: { size: 34, type: WidthType.PERCENTAGE },
          borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL } },
          children: [
            new Paragraph({ children: [new TextRun({ text: "PROTECTIONS AC", bold: true, size: pt(9.5), color: hex(PRIMARY), font: "Segoe UI" })], spacing: { after: pt(6) }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" } } }),
            ...[
              { lbl: "Disjoncteur AC (sortie onduleur)", val: `${prot.disjoncteurAC_A} A`, note: `230V AC · I = ${prot.courantAC_A} A` },
              { lbl: "Parafoudre AC (Type 2)", val: "275V AC", note: "In = 20 kA · tableau général" },
            ].flatMap(({ lbl, val, note }) => [
              new Paragraph({
                children: [
                  new TextRun({ text: lbl, size: pt(9), color: "334155", font: "Segoe UI" }),
                  new TextRun({ text: `  ${val}`, bold: true, size: pt(10), color: hex(PRIMARY), font: "Segoe UI" }),
                ],
                spacing: { before: pt(5), after: pt(1) },
              }),
              new Paragraph({ children: [new TextRun({ text: note, size: pt(8), color: "94A3B8", font: "Segoe UI" })], spacing: { after: pt(4) } }),
            ]),
          ],
          margins: { top: pt(8), bottom: pt(8), left: pt(10), right: pt(0) },
        }),
      ]),
    ],
  }));

  protChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 4 — BORDEREAU DES PRIX
  // ══════════════════════════════════════════════════════════════════════════
  const devisChildren: DocChild[] = [...sectionHeader("04", "Bordereau des prix", PRIMARY)];

  if (devis.lignes.length > 0) {
    devisChildren.push(simpleTable(
      [
        { text: "Désignation", width: 45 },
        { text: "Unité", width: 10, align: AlignmentType.CENTER },
        { text: "Qté", width: 10, align: AlignmentType.CENTER },
        { text: "P.U. HT (FCFA)", width: 17, align: AlignmentType.RIGHT },
        { text: "Total HT (FCFA)", width: 18, align: AlignmentType.RIGHT },
      ],
      devis.lignes.map((l) => [
        { text: l.description },
        { text: l.unite, align: AlignmentType.CENTER },
        { text: String(l.quantite), align: AlignmentType.CENTER },
        { text: formatFcfa(l.prixUnitaireHT), align: AlignmentType.RIGHT },
        { text: formatFcfa(l.quantite * l.prixUnitaireHT), align: AlignmentType.RIGHT },
      ]),
      PRIMARY,
    ));

    // Totaux
    const totauxRows: TableRow[] = [];
    totauxRows.push(tRow([
      cell("Total HT", { width: 82, align: AlignmentType.RIGHT, bg: "F8FAFC", size: 10 }, PRIMARY),
      cell(formatFcfa(totalHT), { width: 18, align: AlignmentType.RIGHT, bg: "F8FAFC", size: 10 }, PRIMARY),
    ]));
    if (remise > 0) {
      totauxRows.push(tRow([
        cell(`Remise (${devis.remisePercent}%)`, { width: 82, align: AlignmentType.RIGHT, bg: "FEF2F2", color: "#DC2626", size: 10 }, PRIMARY),
        cell(`− ${formatFcfa(remise)}`, { width: 18, align: AlignmentType.RIGHT, bg: "FEF2F2", color: "#DC2626", size: 10 }, PRIMARY),
      ]));
    }
    totauxRows.push(tRow([
      cell(`TVA (${devis.tauxTVA}%)`, { width: 82, align: AlignmentType.RIGHT, bg: "F8FAFC", size: 10 }, PRIMARY),
      cell(formatFcfa(tva), { width: 18, align: AlignmentType.RIGHT, bg: "F8FAFC", size: 10 }, PRIMARY),
    ]));
    // Ligne TOTAL TTC
    totauxRows.push(new TableRow({
      children: [
        new TableCell({
          width: { size: 82, type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, fill: hex(PRIMARY), color: "auto" },
          margins: { top: pt(5), bottom: pt(5), left: pt(8), right: pt(8) },
          children: [new Paragraph({ children: [new TextRun({ text: "TOTAL TTC", bold: true, color: "FFFFFF", size: pt(11), font: "Segoe UI" })], alignment: AlignmentType.RIGHT })],
        }),
        new TableCell({
          width: { size: 18, type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, fill: hex(SECONDARY), color: "auto" },
          margins: { top: pt(5), bottom: pt(5), left: pt(8), right: pt(8) },
          children: [new Paragraph({ children: [new TextRun({ text: formatFcfa(totalTTC), bold: true, color: "FFFFFF", size: pt(11), font: "Segoe UI" })], alignment: AlignmentType.RIGHT })],
        }),
      ],
    }));

    devisChildren.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: totauxRows }));

    if (devis.conditionsPaiement) {
      devisChildren.push(para([texte(`Conditions de paiement : ${devis.conditionsPaiement}`, { size: 9.5, italics: true, color: "#64748B" })], { spaceBefore: 8 }));
    }
  } else {
    devisChildren.push(para([texte("Le bordereau des prix sera complété selon les équipements retenus.", { size: 10.5, italics: true, color: "#64748B" })], { spaceBefore: 8 }));
  }

  devisChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 5 — CONDITIONS GÉNÉRALES & BON POUR ACCORD
  // ══════════════════════════════════════════════════════════════════════════
  const cgChildren: DocChild[] = [...sectionHeader("05", "Conditions générales & Bon pour accord", PRIMARY)];

  const cgItems: [string, string][] = [
    ["Garanties", "Les équipements fournis bénéficient de la garantie fabricant. La main d'œuvre est garantie 12 mois contre tout défaut d'installation. La garantie ne couvre pas les dommages liés à une utilisation non conforme ou à des causes extérieures (foudre, inondation, vandalisme)."],
    ["Validité de l'offre", "Cette proposition est valable 30 jours à compter de la date d'émission. Au-delà, les prix pourront être révisés en fonction des fluctuations du marché."],
    ["Clause de propriété", `Le matériel livré reste la propriété de ${org.name} jusqu'au paiement intégral du montant de la facture.`],
  ];
  cgItems.forEach(([titre, contenu]) => {
    cgChildren.push(
      para([texte(titre, { bold: true, size: 11, color: "#0F172A" })], { spaceBefore: 10, spaceAfter: 3 }),
      para([texte(contenu, { size: 10.5, color: "#334155" })], { spaceAfter: 0 }),
    );
  });

  if (org.legalFooter || org.rccm || org.ifu) {
    cgChildren.push(hrLine());
    cgChildren.push(
      para([texte(org.legalFooter ?? [org.rccm ? `RCCM : ${org.rccm}` : "", org.ifu ? `IFU : ${org.ifu}` : ""].filter(Boolean).join("  ·  "), { size: 9, italics: true, color: "#64748B" })],
        { spaceBefore: 4, align: AlignmentType.CENTER })
    );
  }

  // Zone de signature
  cgChildren.push(new Paragraph({ children: [], spacing: { before: pt(28) } }));
  cgChildren.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL }, insideHorizontal: { style: BorderStyle.NIL }, insideVertical: { style: BorderStyle.NIL } },
    rows: [
      tRow([
        new TableCell({
          width: { size: 48, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.DASHED, size: 4, color: "CBD5E1" },
            bottom: { style: BorderStyle.DASHED, size: 4, color: "CBD5E1" },
            left: { style: BorderStyle.DASHED, size: 4, color: "CBD5E1" },
            right: { style: BorderStyle.DASHED, size: 4, color: "CBD5E1" },
          },
          margins: { top: pt(10), bottom: pt(40), left: pt(12), right: pt(12) },
          children: [
            new Paragraph({ children: [new TextRun({ text: "Pour le prestataire", size: pt(8.5), color: "64748B", font: "Segoe UI" })], spacing: { after: pt(4) } }),
            new Paragraph({ children: [new TextRun({ text: org.name, bold: true, size: pt(10.5), font: "Segoe UI" })], spacing: { after: pt(20) } }),
            new Paragraph({ children: [new TextRun({ text: "Signature et cachet", size: pt(8), italics: true, color: "94A3B8", font: "Segoe UI" })] }),
          ],
        }),
        new TableCell({ width: { size: 4, type: WidthType.PERCENTAGE }, borders: { top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL }, left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL } }, children: [new Paragraph({ children: [] })] }),
        new TableCell({
          width: { size: 48, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.DASHED, size: 4, color: "CBD5E1" },
            bottom: { style: BorderStyle.DASHED, size: 4, color: "CBD5E1" },
            left: { style: BorderStyle.DASHED, size: 4, color: "CBD5E1" },
            right: { style: BorderStyle.DASHED, size: 4, color: "CBD5E1" },
          },
          margins: { top: pt(10), bottom: pt(40), left: pt(12), right: pt(12) },
          children: [
            new Paragraph({ children: [new TextRun({ text: "Pour le client", size: pt(8.5), color: "64748B", font: "Segoe UI" })], spacing: { after: pt(4) } }),
            new Paragraph({ children: [new TextRun({ text: projet.clientName, bold: true, size: pt(10.5), font: "Segoe UI" })], spacing: { after: pt(20) } }),
            new Paragraph({ children: [new TextRun({ text: "Lu et approuvé · Signature", size: pt(8), italics: true, color: "94A3B8", font: "Segoe UI" })] }),
          ],
        }),
      ]),
    ],
  }));

  // ── Assemblage final ──────────────────────────────────────────────────────
  const doc = new Document({
    creator: org.name,
    title: `Proposition technique — ${projet.clientName}`,
    description: `Dimensionnement solaire ${projet.city} — généré par SolarFlow`,
    sections: [{
      footers: { default: footer },
      children: [
        ...watermarkBanner,
        ...coverChildren,
        ...bilanChildren,
        ...dimChildren,
        ...protChildren,
        ...devisChildren,
        ...cgChildren,
      ],
    }],
  });

  return Packer.toBuffer(doc);
}
