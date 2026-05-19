import { prisma } from "@/lib/prisma";
import { genererApercuHtml } from "@/lib/apercu-html";
import type { ApplianceV2 } from "@/lib/dimensionnement";
import { NextResponse } from "next/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_req: Request, { params }: { params: { token: string } }) {
  if (!UUID_RE.test(params.token)) {
    return NextResponse.json({ error: "Lien invalide ou expiré" }, { status: 404 });
  }

  const rows = await prisma.$queryRaw<
    { id: string; shareTokenExpiresAt: Date | null }[]
  >`SELECT id, "shareTokenExpiresAt" FROM "Project" WHERE "shareToken" = ${params.token} LIMIT 1`;

  if (!rows.length) return NextResponse.json({ error: "Lien invalide ou expiré" }, { status: 404 });

  const { id, shareTokenExpiresAt } = rows[0];

  if (shareTokenExpiresAt && shareTokenExpiresAt < new Date()) {
    return new Response(pageLienExpire(), {
      status: 410,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const projet = await prisma.project.findUnique({
    where: { id },
    include: { appliances: true, organization: true },
  });
  if (!projet) return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });

  const org = projet.organization;
  const appareils: ApplianceV2[] = projet.appliances.map((a) => ({
    label: a.label,
    powerWatts: a.powerWatts,
    quantity: a.quantity,
    facteurSimultaneite: a.facteurSimultaneite,
    heuresJour: a.heuresJour,
    nbAppareilsNuit: a.nbAppareilsNuit,
    heuresNuit: a.heuresNuit,
    hoursPerDay: a.hoursPerDay,
    isNightUse: a.isNightUse,
  }));

  const html = genererApercuHtml(projet, org, appareils);
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

function pageLienExpire(): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lien expiré — SolarFlow</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px; }
  .card { background: #fff; border-radius: 16px; padding: 48px 40px; text-align: center; max-width: 420px; box-shadow: 0 4px 24px rgba(0,0,0,.08); }
  .icon { font-size: 48px; margin-bottom: 16px; }
  h1 { font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
  p { font-size: 14px; color: #64748b; line-height: 1.6; }
  .brand { margin-top: 32px; font-size: 12px; color: #cbd5e1; }
</style>
</head>
<body>
  <div class="card">
    <div class="icon">⏳</div>
    <h1>Lien expiré</h1>
    <p>Ce lien de partage n'est plus valide. Demandez à l'installateur de générer un nouveau lien depuis son application SolarFlow.</p>
    <div class="brand">SolarFlow · solarflow.app</div>
  </div>
</body>
</html>`;
}
