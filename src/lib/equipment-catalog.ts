// Catalogue statique pré-rempli — 30 références courantes marché UEMOA

export type EquipmentCategory = "PANEL" | "BATTERY" | "INVERTER" | "STRUCTURE" | "CABLE" | "ACCESSORY";

export interface CatalogItem {
  id: string;
  category: EquipmentCategory;
  brand: string;
  model: string;
  powerWp?: number;
  capacityKwh?: number;
  voltage?: number;
  unitPriceFcfa: number;
  specs: string;
  isBuiltIn: true;
}

export const CATALOG: CatalogItem[] = [
  // ── PANNEAUX ──────────────────────────────────────────────────────────────
  {
    id: "panel-jinko-450",
    category: "PANEL",
    brand: "Jinko Solar",
    model: "Tiger Neo N-type 450W",
    powerWp: 450,
    unitPriceFcfa: 120_000,
    specs: "Mono PERC, Voc 41.7V, Isc 13.6A, Eff. 21.3%",
    isBuiltIn: true,
  },
  {
    id: "panel-jinko-550",
    category: "PANEL",
    brand: "Jinko Solar",
    model: "Tiger Neo N-type 550W",
    powerWp: 550,
    unitPriceFcfa: 145_000,
    specs: "Mono PERC, Voc 49.5V, Isc 13.9A, Eff. 21.4%",
    isBuiltIn: true,
  },
  {
    id: "panel-longi-545",
    category: "PANEL",
    brand: "LONGi Solar",
    model: "Hi-MO6 545W",
    powerWp: 545,
    unitPriceFcfa: 140_000,
    specs: "Bifacial HPBC, Voc 50.4V, Eff. 22.0%",
    isBuiltIn: true,
  },
  {
    id: "panel-longi-610",
    category: "PANEL",
    brand: "LONGi Solar",
    model: "Hi-MO X6 610W",
    powerWp: 610,
    unitPriceFcfa: 165_000,
    specs: "Bifacial, Voc 53.1V, Eff. 22.6%",
    isBuiltIn: true,
  },
  {
    id: "panel-canadian-460",
    category: "PANEL",
    brand: "Canadian Solar",
    model: "HiKu6 460W",
    powerWp: 460,
    unitPriceFcfa: 125_000,
    specs: "Mono PERC, Voc 41.4V, Eff. 21.1%",
    isBuiltIn: true,
  },
  {
    id: "panel-risen-550",
    category: "PANEL",
    brand: "Risen Energy",
    model: "Titan 550W",
    powerWp: 550,
    unitPriceFcfa: 132_000,
    specs: "Mono PERC, Voc 49.9V, Eff. 21.0%",
    isBuiltIn: true,
  },

  // ── BATTERIES ─────────────────────────────────────────────────────────────
  {
    id: "battery-pylontech-us3000",
    category: "BATTERY",
    brand: "Pylontech",
    model: "US3000C 3.5kWh",
    capacityKwh: 3.5,
    voltage: 48,
    unitPriceFcfa: 750_000,
    specs: "LFP, 48V, DoD 80%, 6000 cycles, BMS intégré",
    isBuiltIn: true,
  },
  {
    id: "battery-pylontech-us5000",
    category: "BATTERY",
    brand: "Pylontech",
    model: "US5000 4.8kWh",
    capacityKwh: 4.8,
    voltage: 48,
    unitPriceFcfa: 980_000,
    specs: "LFP, 48V, DoD 80%, 6000 cycles, BMS intégré",
    isBuiltIn: true,
  },
  {
    id: "battery-byd-hvs",
    category: "BATTERY",
    brand: "BYD",
    model: "Battery-Box HVS 5.1kWh",
    capacityKwh: 5.1,
    voltage: 48,
    unitPriceFcfa: 1_100_000,
    specs: "LFP HV, 200-800V, DoD 80%, compatible Victron/SMA",
    isBuiltIn: true,
  },
  {
    id: "battery-victron-agm-200ah",
    category: "BATTERY",
    brand: "Victron Energy",
    model: "AGM Super Cycle 200Ah 12V",
    capacityKwh: 2.4,
    voltage: 12,
    unitPriceFcfa: 420_000,
    specs: "VRLA AGM, 12V 200Ah, DoD 50%, 500 cycles",
    isBuiltIn: true,
  },
  {
    id: "battery-trojan-t105",
    category: "BATTERY",
    brand: "Trojan",
    model: "T-105 225Ah 6V",
    capacityKwh: 1.35,
    voltage: 6,
    unitPriceFcfa: 185_000,
    specs: "Gel profonde décharge, 6V 225Ah, DoD 50%, 750 cycles",
    isBuiltIn: true,
  },

  // ── ONDULEURS / CHARGEURS ─────────────────────────────────────────────────
  {
    id: "inverter-victron-5000",
    category: "INVERTER",
    brand: "Victron Energy",
    model: "Multiplus-II 5000VA/48V",
    unitPriceFcfa: 1_850_000,
    specs: "Hybride 5kVA, 48V, MPPT 450V/100A, ESS, RS485",
    isBuiltIn: true,
  },
  {
    id: "inverter-victron-3000",
    category: "INVERTER",
    brand: "Victron Energy",
    model: "Multiplus-II 3000VA/48V",
    unitPriceFcfa: 1_250_000,
    specs: "Hybride 3kVA, 48V, MPPT 450V/70A",
    isBuiltIn: true,
  },
  {
    id: "inverter-deye-5000",
    category: "INVERTER",
    brand: "Deye",
    model: "SUN-5K-SG03LP1 5kW",
    unitPriceFcfa: 950_000,
    specs: "Hybride 5kW, 48V, MPPT 500V/100A, réseau + hors réseau",
    isBuiltIn: true,
  },
  {
    id: "inverter-deye-8000",
    category: "INVERTER",
    brand: "Deye",
    model: "SUN-8K-SG03LP1 8kW",
    unitPriceFcfa: 1_350_000,
    specs: "Hybride 8kW, 48V, MPPT 500V/160A, 3-phase option",
    isBuiltIn: true,
  },
  {
    id: "inverter-growatt-5000",
    category: "INVERTER",
    brand: "Growatt",
    model: "SPF 5000ES 5kVA",
    unitPriceFcfa: 820_000,
    specs: "Off-grid 5kVA, 48V, MPPT 500V/80A, affichage LCD",
    isBuiltIn: true,
  },
  {
    id: "inverter-growatt-3000",
    category: "INVERTER",
    brand: "Growatt",
    model: "SPF 3000TL LVM 3kVA",
    unitPriceFcfa: 580_000,
    specs: "Off-grid 3kVA, 24V, MPPT 145V/60A",
    isBuiltIn: true,
  },
  {
    id: "inverter-sma-5000",
    category: "INVERTER",
    brand: "SMA",
    model: "Sunny Boy Storage 5.0",
    unitPriceFcfa: 2_100_000,
    specs: "Hybride 5kW, HV batterie, monitoring SMA Home",
    isBuiltIn: true,
  },
  {
    id: "inverter-srne-3000",
    category: "INVERTER",
    brand: "SRNE",
    model: "HF2430U60-100 3kW",
    unitPriceFcfa: 450_000,
    specs: "Hybride 3kW, 24V, MPPT 100A, entrée groupe",
    isBuiltIn: true,
  },

  // ── STRUCTURES ────────────────────────────────────────────────────────────
  {
    id: "struct-alu-toit-2p",
    category: "STRUCTURE",
    brand: "Generic",
    model: "Structure aluminium toit incliné 2 panneaux",
    unitPriceFcfa: 65_000,
    specs: "Alu anodisé, kit complet vis inox, inclinaison 15-35°",
    isBuiltIn: true,
  },
  {
    id: "struct-alu-sol-4p",
    category: "STRUCTURE",
    brand: "Generic",
    model: "Structure aluminium au sol 4 panneaux",
    unitPriceFcfa: 120_000,
    specs: "Alu + acier galvanisé, fixation béton, inclinaison réglable",
    isBuiltIn: true,
  },
  {
    id: "struct-galva-toit-plat-2p",
    category: "STRUCTURE",
    brand: "Generic",
    model: "Support lest toit plat 2 panneaux",
    unitPriceFcfa: 55_000,
    specs: "Acier galvanisé + béton de lest, sans perçage",
    isBuiltIn: true,
  },

  // ── CÂBLES ────────────────────────────────────────────────────────────────
  {
    id: "cable-pv-6mm-rouge",
    category: "CABLE",
    brand: "Generic",
    model: "Câble PV 6mm² rouge (par mètre)",
    unitPriceFcfa: 1_200,
    specs: "Double isolation, UV résistant, TUV 1500V DC",
    isBuiltIn: true,
  },
  {
    id: "cable-pv-6mm-noir",
    category: "CABLE",
    brand: "Generic",
    model: "Câble PV 6mm² noir (par mètre)",
    unitPriceFcfa: 1_200,
    specs: "Double isolation, UV résistant, TUV 1500V DC",
    isBuiltIn: true,
  },
  {
    id: "cable-baterie-50mm",
    category: "CABLE",
    brand: "Generic",
    model: "Câble batterie 50mm² (par mètre)",
    unitPriceFcfa: 4_500,
    specs: "Cuivre souple, isolation 105°C, 250A continu",
    isBuiltIn: true,
  },

  // ── ACCESSOIRES ───────────────────────────────────────────────────────────
  {
    id: "acc-mc4-connecteur",
    category: "ACCESSORY",
    brand: "Stäubli",
    model: "Connecteurs MC4 (paire)",
    unitPriceFcfa: 3_500,
    specs: "IP68, 30A max, compatible tous câbles PV",
    isBuiltIn: true,
  },
  {
    id: "acc-disjoncteur-dc-32a",
    category: "ACCESSORY",
    brand: "Generic",
    model: "Disjoncteur DC 32A 2P",
    unitPriceFcfa: 18_000,
    specs: "DC 1000V, protection court-circuit PV",
    isBuiltIn: true,
  },
  {
    id: "acc-disjoncteur-ac-63a",
    category: "ACCESSORY",
    brand: "Legrand",
    model: "Disjoncteur AC 63A 2P",
    unitPriceFcfa: 22_000,
    specs: "230V AC, pouvoir de coupure 6kA, courbe C",
    isBuiltIn: true,
  },
  {
    id: "acc-parafoudre-dc",
    category: "ACCESSORY",
    brand: "Generic",
    model: "Parafoudre DC Type 2",
    unitPriceFcfa: 45_000,
    specs: "DC 1000V, 40kA, protection surtension PV",
    isBuiltIn: true,
  },
  {
    id: "acc-coffret-pv",
    category: "ACCESSORY",
    brand: "Generic",
    model: "Coffret de protection PV IP65",
    unitPriceFcfa: 35_000,
    specs: "Plastique IP65, diodes bypass, pour 4 strings max",
    isBuiltIn: true,
  },
];

export function getCatalogByCategory(category: EquipmentCategory): CatalogItem[] {
  return CATALOG.filter((item) => item.category === category);
}

export const CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  PANEL: "Panneaux solaires",
  BATTERY: "Batteries",
  INVERTER: "Onduleurs / Hybrides",
  STRUCTURE: "Structures de montage",
  CABLE: "Câbles",
  ACCESSORY: "Accessoires & Protection",
};
