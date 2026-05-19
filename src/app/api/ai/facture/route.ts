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

  const body = await req.json();
  const { imageBase64, mimeType } = body as { imageBase64: string; mimeType: string };

  if (!imageBase64) return NextResponse.json({ error: "Image manquante" }, { status: 400 });

  try {
    const message = await anthropic.messages.create({
      model: HAIKU,
      max_tokens: 512,
      messages: [{
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: (mimeType || "image/jpeg") as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
              data: imageBase64,
            },
          },
          {
            type: "text",
            text: `Analyse cette facture d'électricité africaine (Burkina Faso, Côte d'Ivoire, Sénégal, Bénin, Mali, Niger, Togo ou pays UEMOA). Extrait les informations suivantes :

1. Consommation mensuelle en kWh (cherche : kWh, consommation, énergie active, KWH)
2. Montant total de la facture en FCFA ou XOF (cherche : montant, total, à payer, TTC)
3. Fournisseur d'électricité (SONABEL, CIE, SENELEC, SBEE, EDM, NIGELEC, CEET ou autre)
4. Puissance souscrite en kVA ou A (cherche : puissance, abonnement, tarif)

Si une information n'est pas visible ou lisible, mets null.

Retourne UNIQUEMENT ce JSON valide (sans texte, sans markdown) :
{"consommationKwh": number|null, "montantFcfa": number|null, "fournisseur": string|null, "puissanceSouscrite": string|null}`,
          },
        ],
      }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const match = text.match(/\{[\s\S]*\}/);
    const json = match ? match[0] : text;
    const data = JSON.parse(json);
    return NextResponse.json(data);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Impossible de lire la facture";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
