"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Zap } from "lucide-react";
import type { PlanPayant, Periode } from "@/lib/cinetpay";

interface Props {
  plan: PlanPayant;
  periode?: Periode;
  label?: string;
  className?: string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline";
}

export default function BoutonUpgrade({
  plan,
  periode = "MENSUEL",
  label,
  className,
  size = "default",
  variant = "default",
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpgrade() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/paiement/initier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, periode }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur lors de l'initialisation du paiement");

      window.location.href = data.paymentUrl;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
      setLoading(false);
    }
  }

  const defaultLabel = `Passer au plan ${plan.charAt(0) + plan.slice(1).toLowerCase()}`;

  return (
    <div className="flex flex-col gap-1">
      <Button
        onClick={handleUpgrade}
        disabled={loading}
        size={size}
        variant={variant}
        className={className}
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Zap className="mr-2 h-4 w-4" />
        )}
        {loading ? "Redirection…" : (label ?? defaultLabel)}
      </Button>
      {error && <p className="text-xs text-red-600 max-w-xs">{error}</p>}
    </div>
  );
}
