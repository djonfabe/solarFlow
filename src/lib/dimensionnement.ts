import { getIrradiance } from "./irradiance";

// ─── Types legacy (backward compat) ──────────────────────────────────────────
export type SystemType = "OFFGRID" | "HYBRIDE_GROUPE" | "HYBRIDE_RESEAU";
export type BatteryChemistry = "LITHIUM" | "LEAD_ACID";

export interface DimensionnementParams {
  dailyEnergyKwh: number;
  peakPowerKw?: number;
  autonomyDays: number;
  systemType: SystemType;
  city: string;
  panelWp: number;
  batteryChemistry: BatteryChemistry;
  inverterEfficiency?: number;
  cableLossPercent?: number;
  systemMarginPercent?: number;
}

export interface DimensionnementResult {
  irradiancePsh: number;
  dailyEnergyKwh: number;
  energyWithMarginKwh: number;
  pvPowerKwc: number;
  pvPowerKwcReal: number;
  nbPanels: number;
  panelWp: number;
  batteryCapacityKwh: number;
  batteryCapacityAh48v: number;
  dod: number;
  batteryChemistry: BatteryChemistry;
  inverterPowerKva: number;
  inverterPowerKvaCommercial: number;
  dcCableSection: string;
  acCableSection: string;
  inverterEfficiency: number;
  cableLossPercent: number;
  systemMarginPercent: number;
}

// ─── Types V2 ─────────────────────────────────────────────────────────────────
export interface ApplianceV2 {
  label: string;
  powerWatts: number;
  quantity: number;
  facteurSimultaneite: number; // 0.0–1.0
  heuresJour: number;          // heures de fonct. jour (plage 8h-16h)
  nbAppareilsNuit: number;     // nombre d'appareils fonctionnant la nuit
  heuresNuit: number;          // heures de fonct. nuit (plage 16h-8h)
  // legacy fallback
  hoursPerDay?: number;
  isNightUse?: boolean;
}

export interface LigneCharge {
  label: string;
  powerWatts: number;
  quantity: number;
  facteurSimultaneite: number;
  puissanceInstallee_W: number;
  puissanceCorrigee_W: number;    // par unité corrigée
  puissanceTotCorrigee_W: number; // total corrigé (toutes unités jour)
  heuresJour: number;
  energieJour_Wh: number;
  nbAppareilsNuit: number;
  heuresNuit: number;
  energieNuit_Wh: number;
  energieTotale_Wh: number;
}

export interface BilanCharges {
  lignes: LigneCharge[];
  puissanceTotaleInstallee_W: number;
  puissanceTotaleCorrigee_W: number;
  puissanceTotaleCorrigee_kW: number;
  energieJour_Wh: number;
  energieJour_kWh: number;
  energieNuit_Wh: number;
  energieNuit_kWh: number;
  energieTotale_Wh: number;
  energieTotale_kWh: number;
}

export interface ProtectionsElectriques {
  // Câbles (mm²)
  cablePV_mm2: number;
  cableBatterie_mm2: number;
  cableAC_mm2: number;
  // Courants de calcul (A)
  courantPV_A: number;
  courantBatterie_A: number;
  courantAC_A: number;
  // Fusibles PV
  fusibleStringPV_A: number;
  nbStrings: number;
  // Disjoncteurs
  disjoncteurDC_A: number;
  disjoncteurDC_V: number;
  disjoncteurAC_A: number;
  disjoncteurBatterie_A: number;
  // Parafoudres
  parafoudreDC_Uc: number; // tension Uc en V
  parafoudreAC_label: string;
}

export interface DimensionnementV2Result {
  bilan: BilanCharges;
  // PV
  irradiancePsh: number;
  energieAvecPertes_kWh: number;
  pvPower_kWc: number;
  pvPower_kWcReal: number;
  nbPanels: number;
  panelWp: number;
  nbStrings: number;
  nbPanelsParString: number;
  // Batterie
  batteryCapacity_kWh: number;
  batteryCapacity_Ah48V: number;
  dod: number;
  autonomyDays: number;
  // Onduleur
  inverterPower_kW: number;
  inverterPower_kVA: number;
  inverterPower_kVACommercial: number;
  // Protections
  protections: ProtectionsElectriques;
  // Hypothèses
  inverterEfficiency: number;
  cableLossPercent: number;
  systemMarginPercent: number;
  systemType: SystemType;
}

// ─── Constantes ───────────────────────────────────────────────────────────────
const COMMERCIAL_INVERTER_KVA = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30];
const STANDARD_SECTIONS_MM2 = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150];
const COMM_PROTECTIONS_A = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400];
const COMM_DC_SPD_V = [150, 200, 400, 600, 1000];

function roundUpInverter(kva: number): number {
  return COMMERCIAL_INVERTER_KVA.find((s) => s >= kva) ?? COMMERCIAL_INVERTER_KVA[COMMERCIAL_INVERTER_KVA.length - 1];
}

function nextSection(calc_mm2: number): number {
  return STANDARD_SECTIONS_MM2.find((s) => s >= calc_mm2) ?? 150;
}

function nextProtection(I: number): number {
  return COMM_PROTECTIONS_A.find((v) => v >= I) ?? 400;
}

function nextSpd(Uc: number): number {
  return COMM_DC_SPD_V.find((v) => v >= Uc) ?? 1000;
}

// Section câble (formule chute de tension)
// S = (2 × ρ × L × I) / (ΔU% × V)    ρ_cu = 0.0225 Ω·mm²/m à 70°C
function calcSection(I_A: number, L_m: number, V_nom: number, dU_pct: number): number {
  const rho = 0.0225;
  const S = (2 * rho * L_m * I_A) / ((dU_pct / 100) * V_nom);
  return nextSection(Math.max(S, 1.5));
}

// ─── Bilan des charges ────────────────────────────────────────────────────────
export function calculerBilan(appareils: ApplianceV2[]): BilanCharges {
  const lignes: LigneCharge[] = appareils.map((a) => {
    const fs = Math.min(Math.max(a.facteurSimultaneite, 0), 1);
    // Fallback legacy
    const hJour = a.heuresJour > 0 || a.heuresNuit > 0
      ? a.heuresJour
      : (!a.isNightUse ? (a.hoursPerDay ?? 0) : 0);
    const hNuit = a.heuresJour > 0 || a.heuresNuit > 0
      ? a.heuresNuit
      : (a.isNightUse ? (a.hoursPerDay ?? 0) : 0);
    const nbNuit = a.heuresJour > 0 || a.heuresNuit > 0
      ? a.nbAppareilsNuit
      : (a.isNightUse ? a.quantity : 0);

    const puissanceInstallee_W = a.powerWatts * a.quantity;
    const puissanceCorrigee_W = a.powerWatts * 1.10 * fs;
    const puissanceTotCorrigee_W = puissanceCorrigee_W * a.quantity;
    const energieJour_Wh = puissanceTotCorrigee_W * hJour;
    const energieNuit_Wh = puissanceCorrigee_W * nbNuit * hNuit;
    const energieTotale_Wh = energieJour_Wh + energieNuit_Wh;

    return {
      label: a.label,
      powerWatts: a.powerWatts,
      quantity: a.quantity,
      facteurSimultaneite: fs,
      puissanceInstallee_W,
      puissanceCorrigee_W,
      puissanceTotCorrigee_W,
      heuresJour: hJour,
      energieJour_Wh,
      nbAppareilsNuit: nbNuit,
      heuresNuit: hNuit,
      energieNuit_Wh,
      energieTotale_Wh,
    };
  });

  const puissanceTotaleInstallee_W = lignes.reduce((s, l) => s + l.puissanceInstallee_W, 0);
  const puissanceTotaleCorrigee_W = lignes.reduce((s, l) => s + l.puissanceTotCorrigee_W, 0);
  const energieJour_Wh = lignes.reduce((s, l) => s + l.energieJour_Wh, 0);
  const energieNuit_Wh = lignes.reduce((s, l) => s + l.energieNuit_Wh, 0);
  const energieTotale_Wh = energieJour_Wh + energieNuit_Wh;

  return {
    lignes,
    puissanceTotaleInstallee_W,
    puissanceTotaleCorrigee_W,
    puissanceTotaleCorrigee_kW: puissanceTotaleCorrigee_W / 1000,
    energieJour_Wh,
    energieJour_kWh: energieJour_Wh / 1000,
    energieNuit_Wh,
    energieNuit_kWh: energieNuit_Wh / 1000,
    energieTotale_Wh,
    energieTotale_kWh: energieTotale_Wh / 1000,
  };
}

// ─── Dimensionnement V2 complet ───────────────────────────────────────────────
export function calculerDimensionnementV2(params: {
  appareils: ApplianceV2[];
  autonomyDays: number;
  systemType: SystemType;
  city: string;
  panelWp?: number;
  batteryChemistry?: BatteryChemistry;
  inverterEfficiency?: number;
  cableLossPercent?: number;
  systemMarginPercent?: number;
}): DimensionnementV2Result {
  const {
    appareils,
    autonomyDays,
    systemType,
    city,
  } = params;

  const panelWp = params.panelWp ?? 550;
  const battChem: BatteryChemistry = params.batteryChemistry ?? "LITHIUM";
  const inverterEfficiency = params.inverterEfficiency ?? 0.95;
  const cableLossPercent = params.cableLossPercent ?? 3;
  const systemMarginPercent = params.systemMarginPercent ?? 20;

  const bilan = calculerBilan(appareils);
  const irradiancePsh = getIrradiance(city);

  // ── PV ──────────────────────────────────────────────────────────────────────
  const cableLossFactor = 1 - cableLossPercent / 100;
  const marginFactor = 1 + systemMarginPercent / 100;
  const energieAvecPertes_kWh =
    (bilan.energieTotale_kWh * marginFactor) / (inverterEfficiency * cableLossFactor);

  const pvPower_kWc = energieAvecPertes_kWh / irradiancePsh;
  const nbPanels = Math.ceil((pvPower_kWc * 1000) / panelWp);
  const pvPower_kWcReal = (nbPanels * panelWp) / 1000;

  // Configuration strings (MPPT 48V → 2 panneaux min en série pour Vmpp ≈ 88V)
  const nbPanelsParString = 2;
  const nbStrings = Math.ceil(nbPanels / nbPanelsParString);

  // ── Batterie ─────────────────────────────────────────────────────────────────
  const dod = battChem === "LITHIUM" ? 0.8 : 0.5;
  const effectiveAutonomy = systemType === "HYBRIDE_RESEAU" ? Math.min(autonomyDays, 0.5) : autonomyDays;
  const batteryCapacity_kWh = (bilan.energieTotale_kWh * effectiveAutonomy) / dod;
  const batteryCapacity_Ah48V = (batteryCapacity_kWh * 1000) / 48;

  // ── Onduleur ─────────────────────────────────────────────────────────────────
  // La puissance de l'onduleur ≥ puissance totale corrigée / cos_phi (0.8)
  const inverterPower_kW = bilan.puissanceTotaleCorrigee_kW;
  const inverterPower_kVA = inverterPower_kW / 0.8;
  const inverterPower_kVACommercial = roundUpInverter(inverterPower_kVA * 1.25);

  const inverterPower_VA = inverterPower_kVACommercial * 1000;
  const inverterPower_W = inverterPower_kVACommercial * 800; // cos phi 0.8

  // ── Câbles ───────────────────────────────────────────────────────────────────
  // Paramètres panneau 550W (typiques)
  const Voc_panel = panelWp * 0.09;     // ≈ 49.5V pour 550W
  const Isc_panel = panelWp * 0.0245;   // ≈ 13.5A pour 550W
  const Vmpp_panel = panelWp * 0.08;    // ≈ 44V pour 550W
  const Vmpp_string = nbPanelsParString * Vmpp_panel;

  // Câble PV (panneau → MPPT) : courant = Isc × 1.25, L=20m, ΔU=3%
  const courantPV_A = Isc_panel * 1.25;
  const cablePV_mm2 = calcSection(courantPV_A, 20, Vmpp_string, 3);

  // Câble batterie (batterie → onduleur) : L=3m, ΔU=1%, V=48V
  const courantBatterie_A = inverterPower_W / 48;
  const cableBatterie_mm2 = calcSection(courantBatterie_A * 1.25, 3, 48, 1);

  // Câble AC (onduleur → tableau) : L=15m, ΔU=3%, V=230V
  const courantAC_A = inverterPower_VA / 230;
  const cableAC_mm2 = calcSection(courantAC_A * 1.25, 15, 230, 3);

  // ── Protections ──────────────────────────────────────────────────────────────
  // Fusible string PV : 1.5 × Isc (par string)
  const fusibleStringPV_A = nextProtection(Isc_panel * 1.5);

  // Disjoncteur DC principal : 1.25 × Isc total, tension ≥ 1.2 × Voc_string_max
  const Isc_total_A = Isc_panel * nbStrings;
  const disjoncteurDC_A = nextProtection(Isc_total_A * 1.25);
  const Voc_string = nbPanelsParString * Voc_panel;
  const disjoncteurDC_V = Voc_string * 1.2 <= 250 ? 250 : Voc_string * 1.2 <= 600 ? 600 : 1000;

  // Disjoncteur AC : 1.25 × I_AC
  const disjoncteurAC_A = nextProtection(courantAC_A * 1.25);

  // Disjoncteur batterie DC : 1.5 × I_batterie
  const disjoncteurBatterie_A = nextProtection(courantBatterie_A * 1.5);

  // Parafoudre DC : Uc ≥ 1.1 × Voc_string × 1.15 (correction température)
  const parafoudreDC_Uc = nextSpd(Voc_string * 1.1 * 1.15);

  const protections: ProtectionsElectriques = {
    cablePV_mm2,
    cableBatterie_mm2,
    cableAC_mm2,
    courantPV_A: Math.round(courantPV_A * 10) / 10,
    courantBatterie_A: Math.round(courantBatterie_A),
    courantAC_A: Math.round(courantAC_A * 10) / 10,
    fusibleStringPV_A,
    nbStrings,
    disjoncteurDC_A,
    disjoncteurDC_V,
    disjoncteurAC_A,
    disjoncteurBatterie_A,
    parafoudreDC_Uc,
    parafoudreAC_label: "275V AC Type 2 — 20kA",
  };

  return {
    bilan,
    irradiancePsh,
    energieAvecPertes_kWh,
    pvPower_kWc,
    pvPower_kWcReal,
    nbPanels,
    panelWp,
    nbStrings,
    nbPanelsParString,
    batteryCapacity_kWh,
    batteryCapacity_Ah48V,
    dod,
    autonomyDays,
    inverterPower_kW,
    inverterPower_kVA,
    inverterPower_kVACommercial,
    protections,
    inverterEfficiency,
    cableLossPercent,
    systemMarginPercent,
    systemType,
  };
}

// ─── Fonctions legacy (backward compat) ──────────────────────────────────────
const COMMERCIAL_INVERTER_SIZES = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30];

function cableSectionDC(currentA: number): string {
  if (currentA <= 20) return "4 mm²";
  if (currentA <= 32) return "6 mm²";
  if (currentA <= 50) return "10 mm²";
  if (currentA <= 70) return "16 mm²";
  if (currentA <= 95) return "25 mm²";
  return "35 mm²";
}

function cableSectionAC(currentA: number): string {
  if (currentA <= 16) return "2.5 mm²";
  if (currentA <= 25) return "4 mm²";
  if (currentA <= 32) return "6 mm²";
  if (currentA <= 50) return "10 mm²";
  if (currentA <= 63) return "16 mm²";
  return "25 mm²";
}

function roundUpCommercialLegacy(kva: number): number {
  return COMMERCIAL_INVERTER_SIZES.find((s) => s >= kva) ?? COMMERCIAL_INVERTER_SIZES[COMMERCIAL_INVERTER_SIZES.length - 1];
}

export function calculerDimensionnement(params: DimensionnementParams): DimensionnementResult {
  const { dailyEnergyKwh, peakPowerKw, autonomyDays, city, panelWp, batteryChemistry, systemType } = params;
  const inverterEfficiency = params.inverterEfficiency ?? 0.95;
  const cableLossPercent = params.cableLossPercent ?? 3;
  const systemMarginPercent = params.systemMarginPercent ?? 25;
  const irradiancePsh = getIrradiance(city);
  const cableLossFactor = 1 - cableLossPercent / 100;
  const marginFactor = 1 + systemMarginPercent / 100;
  const energyWithMarginKwh = (dailyEnergyKwh * marginFactor) / (inverterEfficiency * cableLossFactor);
  const pvPowerKwc = energyWithMarginKwh / irradiancePsh;
  const nbPanels = Math.ceil((pvPowerKwc * 1000) / panelWp);
  const pvPowerKwcReal = (nbPanels * panelWp) / 1000;
  const dod = batteryChemistry === "LITHIUM" ? 0.8 : 0.5;
  const effectiveAutonomy = systemType === "HYBRIDE_RESEAU" ? Math.min(autonomyDays, 0.5) : autonomyDays;
  const batteryCapacityKwh = (dailyEnergyKwh * effectiveAutonomy) / dod;
  const batteryCapacityAh48v = (batteryCapacityKwh * 1000) / 48;
  const estimatedPeakKw = peakPowerKw && peakPowerKw > 0 ? peakPowerKw : dailyEnergyKwh / 4;
  const inverterPowerKva = estimatedPeakKw * 1.25;
  const inverterPowerKvaCommercial = roundUpCommercialLegacy(inverterPowerKva);
  const systemVoltage = 48;
  const dcCurrentA = (pvPowerKwcReal * 1000) / systemVoltage;
  const dcCableSection = cableSectionDC(dcCurrentA);
  const acCurrentA = (inverterPowerKvaCommercial * 1000) / (230 * 0.9);
  const acCableSection = cableSectionAC(acCurrentA);

  return {
    irradiancePsh, dailyEnergyKwh, energyWithMarginKwh,
    pvPowerKwc, pvPowerKwcReal, nbPanels, panelWp,
    batteryCapacityKwh, batteryCapacityAh48v, dod, batteryChemistry,
    inverterPowerKva, inverterPowerKvaCommercial,
    dcCableSection, acCableSection,
    inverterEfficiency, cableLossPercent, systemMarginPercent,
  };
}

export function calculerDepuisAppareils(
  appareils: { powerWatts: number; quantity: number; hoursPerDay: number }[]
): { dailyEnergyKwh: number; peakPowerKw: number } {
  let dailyWh = 0, peakW = 0;
  for (const a of appareils) {
    dailyWh += a.powerWatts * a.quantity * a.hoursPerDay;
    peakW += a.powerWatts * a.quantity;
  }
  return { dailyEnergyKwh: dailyWh / 1000, peakPowerKw: peakW / 1000 };
}

export function formatKwh(kwh: number): string {
  return kwh.toFixed(2).replace(".", ",") + " kWh";
}
export function formatKwc(kwc: number): string {
  return kwc.toFixed(2).replace(".", ",") + " kWc";
}
export function formatKva(kva: number): string {
  return `${kva} kVA`;
}
