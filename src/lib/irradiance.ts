// Irradiance solaire (PSH — Peak Sun Hours, kWh/m²/jour)
// Source : données NASA/PVGIS moyennées pour les capitales UEMOA

export const IRRADIANCE_PAR_VILLE: Record<string, number> = {
  // Burkina Faso
  ouagadougou: 5.8,
  bobo: 5.6,
  "bobo-dioulasso": 5.6,
  koudougou: 5.7,
  // Mali
  bamako: 5.6,
  sikasso: 5.3,
  mopti: 5.8,
  tombouctou: 6.2,
  timbuktu: 6.2,
  gao: 6.3,
  // Sénégal
  dakar: 5.2,
  thiès: 5.3,
  thies: 5.3,
  saint: 5.4,
  "saint-louis": 5.4,
  ziguinchor: 5.0,
  // Côte d'Ivoire
  abidjan: 4.8,
  bouaké: 5.1,
  bouake: 5.1,
  yamoussoukro: 5.0,
  san: 5.3,
  // Bénin
  cotonou: 4.7,
  parakou: 5.2,
  abomey: 4.9,
  // Togo
  lomé: 4.9,
  lome: 4.9,
  kara: 5.1,
  // Niger
  niamey: 6.2,
  agadez: 6.5,
  maradi: 6.1,
  // Guinée
  conakry: 4.5,
  kindia: 4.8,
  kankan: 5.2,
};

export function getIrradiance(city: string): number {
  const key = city.toLowerCase().trim();
  // Exact match first
  if (IRRADIANCE_PAR_VILLE[key] !== undefined) return IRRADIANCE_PAR_VILLE[key];
  // Partial match fallback (city contains a known key, or vice versa)
  for (const [ville, psh] of Object.entries(IRRADIANCE_PAR_VILLE)) {
    if (key.includes(ville) || ville.includes(key)) return psh;
  }
  return 5.0; // valeur par défaut UEMOA
}

export const VILLES_UEMOA = [
  // Burkina Faso
  { label: "Ouagadougou (BF)", value: "Ouagadougou", pays: "Burkina Faso" },
  { label: "Bobo-Dioulasso (BF)", value: "Bobo-Dioulasso", pays: "Burkina Faso" },
  { label: "Koudougou (BF)", value: "Koudougou", pays: "Burkina Faso" },
  // Mali
  { label: "Bamako (Mali)", value: "Bamako", pays: "Mali" },
  { label: "Sikasso (Mali)", value: "Sikasso", pays: "Mali" },
  { label: "Mopti (Mali)", value: "Mopti", pays: "Mali" },
  { label: "Tombouctou (Mali)", value: "Tombouctou", pays: "Mali" },
  { label: "Gao (Mali)", value: "Gao", pays: "Mali" },
  // Sénégal
  { label: "Dakar (Sénégal)", value: "Dakar", pays: "Sénégal" },
  { label: "Thiès (Sénégal)", value: "Thiès", pays: "Sénégal" },
  { label: "Saint-Louis (Sénégal)", value: "Saint-Louis", pays: "Sénégal" },
  { label: "Ziguinchor (Sénégal)", value: "Ziguinchor", pays: "Sénégal" },
  // Côte d'Ivoire
  { label: "Abidjan (CI)", value: "Abidjan", pays: "Côte d'Ivoire" },
  { label: "Bouaké (CI)", value: "Bouaké", pays: "Côte d'Ivoire" },
  { label: "Yamoussoukro (CI)", value: "Yamoussoukro", pays: "Côte d'Ivoire" },
  // Bénin
  { label: "Cotonou (Bénin)", value: "Cotonou", pays: "Bénin" },
  { label: "Parakou (Bénin)", value: "Parakou", pays: "Bénin" },
  // Togo
  { label: "Lomé (Togo)", value: "Lomé", pays: "Togo" },
  { label: "Kara (Togo)", value: "Kara", pays: "Togo" },
  // Niger
  { label: "Niamey (Niger)", value: "Niamey", pays: "Niger" },
  { label: "Agadez (Niger)", value: "Agadez", pays: "Niger" },
  { label: "Maradi (Niger)", value: "Maradi", pays: "Niger" },
  // Guinée
  { label: "Conakry (Guinée)", value: "Conakry", pays: "Guinée" },
  { label: "Kankan (Guinée)", value: "Kankan", pays: "Guinée" },
];
