import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { genererDocx } from "@/lib/docx-generator";
import type { DocxAppliance } from "@/lib/docx-generator";
import { calculerDimensionnementV2 } from "@/lib/dimensionnement";
import type { ApplianceV2, DimensionnementV2Result } from "@/lib/dimensionnement";
import { DEVIS_DEFAUT, type Devis } from "@/lib/devis";
import { verifierLimiteDocx, needsWatermark } from "@/lib/plan-limits";
import { NextResponse } from "next/server";

function toDocxAppliance(a: ApplianceV2): DocxAppliance {
  return {
    label: a.label,
    powerWatts: a.powerWatts,
    quantity: a.quantity,
    facteurSimultaneite: a.facteurSimultaneite,
    heuresJour: a.heuresJour,
    nbAppareilsNuit: a.nbAppareilsNuit,
    heuresNuit: a.heuresNuit,
  };
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);

  const url = new URL(req.url);
  const versionId = url.searchParams.get("version");
  if (!versionId) return NextResponse.json({ error: "Paramètre version manquant" }, { status: 400 });

  const version = await prisma.projectVersion.findFirst({
    where: { id: versionId, project: { id: params.id, organizationId: org.id } },
  });
  if (!version) return NextResponse.json({ error: "Version introuvable" }, { status: 404 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const snap = version.snapshot as any;
  const snapProject = snap.project as {
    clientName: string; city: string; projectType: string;
    systemType: string; autonomyDays: number;
  };
  const snapResult = snap.result as DimensionnementV2Result;
  const snapDevis: Devis = snap.devis ?? DEVIS_DEFAUT;
  const snapAppliances: ApplianceV2[] = snap.appliances ?? [];

  let logoBase64: string | null = null;
  let logoMimeType: string | undefined;
  if (org.logoUrl?.startsWith("data:")) {
    const [meta, data] = org.logoUrl.split(",");
    logoBase64 = data;
    logoMimeType = meta.split(";")[0].replace("data:", "");
  }

  const buffer = await genererDocx(
    { name: org.name, logoBase64, logoMimeType, primaryColor: org.primaryColor, secondaryColor: org.secondaryColor, address: org.address, phone: org.phone, email: org.email, rccm: org.rccm, ifu: org.ifu, legalFooter: org.legalFooter },
    { id: params.id, clientName: snapProject.clientName, clientContact: null, city: snapProject.city, projectType: snapProject.projectType, systemType: snapProject.systemType, notes: null, autonomyDays: snapProject.autonomyDays },
    snapResult,
    snapDevis,
    snapAppliances.map(toDocxAppliance),
    version.versionNumber,
  );

  const filename = `SolarFlow_Proposition_${snapProject.clientName.replace(/\s+/g, "_")}_v${version.versionNumber}.docx`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);

  const projet = await prisma.project.findFirst({
    where: { id: params.id, organizationId: org.id },
    include: {
      appliances: true,
      versions: { select: { versionNumber: true }, orderBy: { versionNumber: "desc" }, take: 1 },
    },
  });
  if (!projet) return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });

  const limiteDocx = await verifierLimiteDocx(org);
  if (!limiteDocx.allowed) {
    return NextResponse.json({ error: limiteDocx.message, code: limiteDocx.code }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const note: string | undefined = body.note;
  const watermark = needsWatermark(org.plan);

  // Mapper les appareils en ApplianceV2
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

  const result = calculerDimensionnementV2({
    appareils,
    autonomyDays: projet.autonomyDays,
    systemType: projet.systemType as "OFFGRID" | "HYBRIDE_GROUPE" | "HYBRIDE_RESEAU",
    city: projet.city,
    panelWp: 550,
    batteryChemistry: "LITHIUM",
  });

  const devis: Devis = (projet.devis as Devis | null) ?? DEVIS_DEFAUT;

  let logoBase64: string | null = null;
  let logoMimeType: string | undefined;
  if (org.logoUrl?.startsWith("data:")) {
    const [meta, data] = org.logoUrl.split(",");
    logoBase64 = data;
    logoMimeType = meta.split(";")[0].replace("data:", "");
  }

  const versionNumber = (projet.versions[0]?.versionNumber ?? 0) + 1;

  const buffer = await genererDocx(
    { name: org.name, logoBase64, logoMimeType, primaryColor: org.primaryColor, secondaryColor: org.secondaryColor, address: org.address, phone: org.phone, email: org.email, rccm: org.rccm, ifu: org.ifu, legalFooter: org.legalFooter },
    { id: projet.id, clientName: projet.clientName, clientContact: projet.clientContact, city: projet.city, projectType: projet.projectType, systemType: projet.systemType, notes: projet.notes, autonomyDays: projet.autonomyDays, batimentType: projet.batimentType, toitureType: projet.toitureType, surfaceDisponible: projet.surfaceDisponible, sourceEnergie: projet.sourceEnergie, factureElectriqueFcfa: projet.factureElectriqueFcfa },
    result,
    devis,
    appareils.map(toDocxAppliance),
    versionNumber,
    { watermark },
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const snapshot: any = {
    result,
    devis,
    project: {
      clientName: projet.clientName,
      city: projet.city,
      projectType: projet.projectType,
      systemType: projet.systemType,
      autonomyDays: projet.autonomyDays,
    },
    appliances: appareils,
    generatedAt: new Date().toISOString(),
  };

  const version = await prisma.projectVersion.create({
    data: {
      projectId: projet.id,
      versionNumber,
      note: note ?? null,
      docxUrl: `/api/projets/${projet.id}/docx/${versionNumber}`,
      snapshot,
      createdBy: user.id,
    },
  });

  const filename = `SolarFlow_Proposition_${projet.clientName.replace(/\s+/g, "_")}_v${versionNumber}.docx`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Version-Id": version.id,
      "X-Version-Number": String(versionNumber),
    },
  });
}
