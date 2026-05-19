"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const PLANS = ["DECOUVERTE", "SOLO", "PRO", "EQUIPE", "ENTREPRISE"];

export default function SelecteurPlan({ orgId, planActuel }: { orgId: string; planActuel: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function changerPlan(e: React.ChangeEvent<HTMLSelectElement>) {
    const plan = e.target.value;
    if (plan === planActuel) return;
    setLoading(true);
    try {
      const expiresAt = plan === "DECOUVERTE"
        ? null
        : new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
      await fetch(`/api/superadmin/organisations/${orgId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, planExpiresAt: expiresAt }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <select
      defaultValue={planActuel}
      onChange={changerPlan}
      disabled={loading}
      className="bg-gray-800 border border-gray-700 text-gray-200 text-xs rounded px-2 py-1 cursor-pointer disabled:opacity-50"
    >
      {PLANS.map((p) => (
        <option key={p} value={p}>{p}</option>
      ))}
    </select>
  );
}
