"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, CheckCircle, Upload, Sun } from "lucide-react";

interface OrgData {
  id: string;
  name: string;
  logoUrl?: string | null;
  primaryColor: string;
  secondaryColor: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  rccm?: string | null;
  ifu?: string | null;
  legalFooter?: string | null;
}

export default function FormulaireProfilOrg({ org: initialOrg }: { org: OrgData }) {
  const [org, setOrg] = useState<OrgData>(initialOrg);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (field: keyof OrgData) => (val: string) =>
    setOrg((o) => ({ ...o, [field]: val }));

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 150_000) {
      setError("Logo trop volumineux (max 150 Ko). Compressez l'image d'abord.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setOrg((o) => ({ ...o, logoUrl: dataUrl }));
    };
    reader.readAsDataURL(file);
  }

  async function save() {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/organisations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: org.name,
          logoUrl: org.logoUrl ?? null,
          primaryColor: org.primaryColor,
          secondaryColor: org.secondaryColor,
          address: org.address ?? null,
          phone: org.phone ?? null,
          email: org.email ?? null,
          rccm: org.rccm ?? null,
          ifu: org.ifu ?? null,
          legalFooter: org.legalFooter ?? null,
        }),
      });
      if (!res.ok) throw new Error("Erreur lors de la sauvegarde.");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Identité */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Identité de l&apos;entreprise</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Nom de l&apos;entreprise *</Label>
            <Input value={org.name} onChange={(e) => set("name")(e.target.value)} placeholder="Wiinon Energy" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>RCCM</Label>
              <Input value={org.rccm ?? ""} onChange={(e) => set("rccm")(e.target.value)} placeholder="BF-OUA-01-2024-B14-00xxx" />
            </div>
            <div className="space-y-2">
              <Label>IFU</Label>
              <Input value={org.ifu ?? ""} onChange={(e) => set("ifu")(e.target.value)} placeholder="00000000000000" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Branding */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Branding & couleurs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Logo */}
          <div className="space-y-2">
            <Label>Logo (PNG ou JPG, max 150 Ko)</Label>
            <div className="flex items-center gap-4">
              <div className="w-32 h-14 border rounded-lg flex items-center justify-center bg-gray-50 overflow-hidden">
                {org.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={org.logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <Sun className="h-6 w-6" />
                    <span className="text-xs mt-1">Aucun logo</span>
                  </div>
                )}
              </div>
              <div>
                <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                  <Upload className="mr-2 h-4 w-4" />
                  Télécharger un logo
                </Button>
                {org.logoUrl && (
                  <button
                    className="ml-2 text-xs text-red-500 hover:underline"
                    onClick={() => setOrg((o) => ({ ...o, logoUrl: null }))}
                  >
                    Supprimer
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={handleLogoUpload} />
                <p className="text-xs text-gray-400 mt-1">Fond transparent recommandé. Ratio 3:1 idéal.</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Couleurs */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Couleur primaire</Label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={org.primaryColor}
                  onChange={(e) => set("primaryColor")(e.target.value)}
                  className="w-12 h-10 rounded cursor-pointer border border-gray-200"
                />
                <Input
                  value={org.primaryColor}
                  onChange={(e) => set("primaryColor")(e.target.value)}
                  className="font-mono uppercase w-28"
                  maxLength={7}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Couleur secondaire / accent</Label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={org.secondaryColor}
                  onChange={(e) => set("secondaryColor")(e.target.value)}
                  className="w-12 h-10 rounded cursor-pointer border border-gray-200"
                />
                <Input
                  value={org.secondaryColor}
                  onChange={(e) => set("secondaryColor")(e.target.value)}
                  className="font-mono uppercase w-28"
                  maxLength={7}
                />
              </div>
            </div>
          </div>

          {/* Aperçu */}
          <div className="rounded-lg overflow-hidden border">
            <div
              className="px-4 py-3 text-white text-sm font-semibold"
              style={{ backgroundColor: org.primaryColor }}
            >
              {org.name || "Votre entreprise"}
            </div>
            <div className="px-4 py-2 flex items-center gap-2">
              <div className="h-1 flex-1 rounded" style={{ backgroundColor: org.secondaryColor }} />
              <span className="text-xs text-gray-400">Aperçu DOCX</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Coordonnées */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Coordonnées</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Adresse</Label>
            <Input value={org.address ?? ""} onChange={(e) => set("address")(e.target.value)} placeholder="01 BP 1234, Ouagadougou 01" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input value={org.phone ?? ""} onChange={(e) => set("phone")(e.target.value)} placeholder="+226 25 XX XX XX" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={org.email ?? ""} onChange={(e) => set("email")(e.target.value)} placeholder="contact@wiinon.com" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Mentions légales / pied de page DOCX</Label>
            <Textarea
              value={org.legalFooter ?? ""}
              onChange={(e) => set("legalFooter")(e.target.value)}
              rows={2}
              placeholder="SARL au capital de 5 000 000 FCFA — RCCM BF-OUA-..."
            />
          </div>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <Button
          className="bg-[#145523] hover:bg-[#0f3d1a] text-white"
          onClick={save}
          disabled={saving}
        >
          {saving ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enregistrement…</>
          ) : saved ? (
            <><CheckCircle className="mr-2 h-4 w-4" /> Sauvegardé</>
          ) : (
            "Enregistrer le profil"
          )}
        </Button>
        {saved && <span className="text-sm text-green-600">Profil mis à jour. Le prochain DOCX utilisera ce branding.</span>}
      </div>
    </div>
  );
}
