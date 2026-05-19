"use client";

import { useState } from "react";
import { Share2, MessageCircle, Mail, Copy, Check, Loader2, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  projetId: string;
  clientName: string;
}

function formatExpiration(date: Date): string {
  const now = new Date();
  const diff = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "Expiré";
  if (diff === 1) return "Expire demain";
  if (diff <= 7) return `Expire dans ${diff} jours`;
  return `Expire le ${date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`;
}

export default function BoutonPartager({ projetId, clientName }: Props) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);

  async function getShareUrl(): Promise<string> {
    const res = await fetch(`/api/projets/${projetId}/share`, { method: "POST" });
    if (!res.ok) throw new Error("Erreur lors de la génération du lien");
    const data = await res.json();
    if (data.expiresAt) setExpiresAt(new Date(data.expiresAt));
    return `${window.location.origin}/api/share/${data.token}`;
  }

  async function handleWhatsApp() {
    setLoading(true);
    try {
      const url = await getShareUrl();
      const message = encodeURIComponent(
        `Bonjour,\n\nVeuillez trouver ci-joint votre proposition technique SolarFlow pour le projet "${clientName}".\n\nConsultez le document ici : ${url}\n\nCordialement`
      );
      window.open(`https://wa.me/?text=${message}`, "_blank");
    } finally {
      setLoading(false);
    }
  }

  async function handleEmail() {
    setLoading(true);
    try {
      const url = await getShareUrl();
      const subject = encodeURIComponent(`Proposition technique SolarFlow — ${clientName}`);
      const body = encodeURIComponent(
        `Bonjour,\n\nVeuillez trouver votre proposition technique SolarFlow pour le projet "${clientName}".\n\nConsultez le document ici :\n${url}\n\nCordialement`
      );
      window.open(`mailto:?subject=${subject}&body=${body}`, "_self");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    setLoading(true);
    try {
      const url = await getShareUrl();
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger disabled={loading} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50">
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Share2 className="h-3.5 w-3.5" />}
        Partager
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={handleWhatsApp} className="gap-2 cursor-pointer">
          <MessageCircle className="h-4 w-4 text-green-600" />
          WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEmail} className="gap-2 cursor-pointer">
          <Mail className="h-4 w-4 text-blue-600" />
          Email
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleCopy} className="gap-2 cursor-pointer">
          {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-gray-500" />}
          {copied ? "Copié !" : "Copier le lien"}
        </DropdownMenuItem>
        {expiresAt && (
          <>
            <DropdownMenuSeparator />
            <div className="flex items-center gap-1.5 px-2 py-1.5">
              <Clock className="h-3 w-3 text-gray-400 shrink-0" />
              <span className="text-[11px] text-gray-400">{formatExpiration(expiresAt)}</span>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
