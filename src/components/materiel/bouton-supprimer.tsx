"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";

export default function BoutonSupprimerMateriel({
  id,
  apiBase = "/api/materiel",
  darkMode = false,
}: {
  id: string;
  apiBase?: string;
  darkMode?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Supprimer cet équipement ?")) return;
    setLoading(true);
    await fetch(`${apiBase}/${id}`, { method: "DELETE" });
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      title="Supprimer"
      className={`p-1 rounded-lg transition-colors disabled:opacity-40 ${
        darkMode
          ? "text-gray-500 hover:text-red-400 hover:bg-gray-800"
          : "text-gray-400 hover:text-red-500 hover:bg-red-50"
      }`}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
    </button>
  );
}
