import { createClient } from "@/lib/supabase/server";
import { anthropic, HAIKU } from "@/lib/ai";
import { checkRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  if (!checkRateLimit(user.id, 10, 60_000)) {
    return NextResponse.json({ error: "Trop de requêtes. Réessayez dans une minute." }, { status: 429 });
  }

  const { description } = await req.json();
  const safeDescription = String(description ?? "").slice(0, 1000);
  if (!safeDescription.trim()) return NextResponse.json({ error: "Description vide" }, { status: 400 });

  try {
    const message = await anthropic.messages.create({
      model: HAIKU,
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: `Tu es un expert en énergie solaire pour l'Afrique de l'Ouest (UEMOA). L'installateur décrit les charges électriques d'un site en français. Analyse la description et retourne un tableau JSON d'appareils.

Pour chaque appareil détermine :
- label : nom de l'appareil en français (ex: "Climatiseur split 1.5CV")
- powerWatts : puissance nominale en watts (entier)
- quantity : nombre d'unités (entier ≥ 1)
- facteurSimultaneite : facteur de simultanéité 0.1–1.0 (AC = 0.8, éclairage = 0.9, frigo = 1.0)
- heuresJour : heures de fonctionnement en journée 8h–16h (0 si pas utilisé le jour)
- nbAppareilsNuit : nombre d'unités actives la nuit (0 si pas de nuit)
- heuresNuit : heures de fonctionnement la nuit 16h–8h (0 si pas la nuit)

Puissances de référence (Afrique de l'Ouest) :
- Climatiseur 1CV = 800W, 1.5CV = 1300W, 2CV = 1800W, 2.5CV = 2300W
- Frigo 150L = 80W, 200L = 120W, 400L = 200W
- TV LED 32" = 50W, 43" = 80W, 55" = 120W
- Ampoule LED = 9–15W
- Ventilateur plafond = 60W, sur pied = 40W
- Pompe 0.5CV = 370W, 1CV = 750W, 1.5CV = 1100W
- Ordinateur portable = 65W, PC bureau = 200W
- Chargeur téléphone = 10W
- Machine à laver = 2000W
- Fer à repasser = 1000W
- Micro-onde = 1000W

IMPORTANT : Retourne UNIQUEMENT un JSON valide, sans texte avant ou après, sans markdown.

<description_site>
${safeDescription}
</description_site>`,
      }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";

    const match = text.match(/\[[\s\S]*\]/);
    const json = match ? match[0] : text;
    const appareils = JSON.parse(json);
    return NextResponse.json({ appareils });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erreur IA";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
