import { createClient } from "@/lib/supabase/server";
import { anthropic, SONNET } from "@/lib/ai";
import { checkRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  if (!checkRateLimit(user.id, 5, 60_000)) {
    return NextResponse.json({ error: "Trop de requêtes. Réessayez dans une minute." }, { status: 429 });
  }

  const body = await req.json();
  const { projet, result, bilan } = body;

  const SYSTEM_LABELS: Record<string, string> = {
    OFFGRID: "hors réseau (off-grid) totalement autonome",
    HYBRIDE_GROUPE: "hybride PV + groupe électrogène",
    HYBRIDE_RESEAU: "hybride PV + réseau électrique intermittent",
  };
  const TYPE_LABELS: Record<string, string> = {
    RESIDENTIEL: "résidentiel", COMMERCIAL: "commercial",
    INDUSTRIEL: "industriel", INSTITUTIONNEL: "institutionnel", ONG: "ONG / Projet",
  };

  try {
    const message = await anthropic.messages.create({
      model: SONNET,
      max_tokens: 512,
      messages: [{
        role: "user",
        content: `Tu es un ingénieur-consultant en énergie solaire spécialisé en Afrique de l'Ouest. Rédige une note technique professionnelle et concise (3–4 phrases maximum) pour une proposition solaire destinée à un client.

Données du projet :
- Client : ${projet.clientName}
- Ville : ${projet.city}
- Type de projet : ${TYPE_LABELS[projet.projectType] ?? projet.projectType}
- Type de système : ${SYSTEM_LABELS[projet.systemType] ?? projet.systemType}
- Autonomie : ${projet.autonomyDays} jour(s)
- Consommation journalière : ${bilan.energieTotale_kWh?.toFixed(2)} kWh/j
- Énergie journée : ${bilan.energieJour_kWh?.toFixed(2)} kWh · Énergie nuit : ${bilan.energieNuit_kWh?.toFixed(2)} kWh
- Champ PV : ${result.pvPower_kWcReal?.toFixed(2)} kWc (${result.nbPanels} × ${result.panelWp} Wc)
- Batteries : ${result.batteryCapacity_kWh?.toFixed(1)} kWh Lithium LFP
- Onduleur hybride : ${result.inverterPower_kVACommercial} kVA
- Irradiance (${projet.city}) : ${result.irradiancePsh} kWh/m²/j

La note doit :
1. Présenter le système et son adéquation aux besoins du client
2. Mentionner les équipements principaux (PV, batteries, onduleur)
3. Souligner les avantages pour ce contexte africain spécifique (fiabilité, autonomie, ROI)
4. Conclure de façon professionnelle

Ton : professionnel, technique mais accessible. Langue : français. Pas de bullet points, pas de titres — texte continu.`,
      }],
    });

    const resume = message.content[0].type === "text" ? message.content[0].text.trim() : "";
    return NextResponse.json({ resume });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erreur IA";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
