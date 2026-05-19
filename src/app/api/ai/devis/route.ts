import { createClient } from "@/lib/supabase/server";
import { anthropic, HAIKU } from "@/lib/ai";
import { checkRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  if (!checkRateLimit(user.id, 5, 60_000)) {
    return NextResponse.json({ error: "Trop de requêtes. Réessayez dans une minute." }, { status: 429 });
  }

  const { result, projet } = await req.json();

  try {
    const message = await anthropic.messages.create({
      model: HAIKU,
      max_tokens: 2048,
      messages: [{
        role: "user",
        content: `Tu es un expert en installations solaires en Afrique de l'Ouest (UEMOA). Génère un bordereau des prix détaillé pour une installation solaire basé sur les résultats de dimensionnement.

Résultats du dimensionnement :
- Champ PV : ${result.pvPower_kWcReal?.toFixed(2)} kWc — ${result.nbPanels} panneaux × ${result.panelWp} Wc
- Batteries Lithium LFP : ${result.batteryCapacity_kWh?.toFixed(1)} kWh (${Math.round(result.batteryCapacity_Ah48V)} Ah @ 48V)
- Onduleur hybride : ${result.inverterPower_kVACommercial} kVA
- Strings : ${result.nbStrings} × ${result.nbPanelsParString} panneaux
- Section câble PV : ${result.protections?.cablePV_mm2 ?? 6} mm²
- Section câble AC : ${result.protections?.cableAC_mm2 ?? 6} mm²
- Ville : ${projet?.city ?? "Ouagadougou"}
- Type : ${projet?.projectType ?? "RESIDENTIEL"}
- Système : ${projet?.systemType ?? "OFFGRID"}

Génère un bordereau complet avec des prix réalistes du marché UEMOA 2024–2025 en FCFA. Inclus :
1. Panneaux solaires (marque générique de qualité : JA Solar, Jinko Solar ou équivalent)
2. Batteries Lithium LFP (marque : PYLONTECH, HUBBLE ou équivalent) — adapte la quantité à la capacité totale
3. Onduleur hybride MPPT (marque : DEYE, GROWATT, MUST ou équivalent)
4. Structure de montage aluminium + visserie inox
5. Câble solaire PV 6mm² rouge + noir
6. Câble DC batterie 25–35mm²
7. Coffret protection DC (fusibles string, disjoncteur DC, parafoudre DC)
8. Tableau protection AC (disjoncteur AC, parafoudre AC, disjoncteurs terminaux)
9. Pose, câblage et mise en service (tarif journalier techniciens)
10. Transport et livraison sur site
11. Formation client (1 journée)
12. Garantie SAV 1 an (provision)

Pour chaque ligne retourne :
- type : "MATERIEL" | "MAIN_OEUVRE" | "TRANSPORT" | "AUTRE"
- description : désignation précise avec marque/modèle/spec
- unite : "u" | "ml" | "fft" | "j" | "ens"
- quantite : nombre (entier ou décimal selon le cas)
- prixUnitaireHT : prix en FCFA (entier)

IMPORTANT : Retourne UNIQUEMENT un JSON valide sous forme de tableau, sans texte ni markdown.`,
      }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const match = text.match(/\[[\s\S]*\]/);
    const json = match ? match[0] : text;
    const lignes = JSON.parse(json);
    return NextResponse.json({ lignes });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erreur IA";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
