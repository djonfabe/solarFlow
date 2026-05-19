export type TypeLigne = "MATERIEL" | "MAIN_OEUVRE" | "TRANSPORT" | "AUTRE";

export interface LigneDevis {
  id: string;
  type: TypeLigne;
  description: string;
  unite: string;
  quantite: number;
  prixUnitaireHT: number;
}

export interface Devis {
  lignes: LigneDevis[];
  tauxTVA: number;        // % ex: 18
  remisePercent?: number; // % remise globale
  conditionsPaiement: string;
}

export const DEVIS_DEFAUT: Devis = {
  lignes: [],
  tauxTVA: 18,
  remisePercent: 0,
  conditionsPaiement: "30% à la commande, 70% à la livraison et réception.",
};

export function calculerDevis(devis: Devis) {
  const totalHT = devis.lignes.reduce(
    (s, l) => s + l.quantite * l.prixUnitaireHT,
    0
  );
  const remise = (totalHT * (devis.remisePercent ?? 0)) / 100;
  const baseImposable = totalHT - remise;
  const tva = (baseImposable * devis.tauxTVA) / 100;
  const totalTTC = baseImposable + tva;
  return { totalHT, remise, baseImposable, tva, totalTTC };
}

export function formatFcfa(n: number): string {
  return Math.round(n).toLocaleString("fr-FR") + " FCFA";
}

export function newLigneId(): string {
  return Math.random().toString(36).slice(2, 9);
}
