"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Pencil, Trash2, Loader2 } from "lucide-react";

export default function ProjetCardActions({ projetId }: { projetId: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm) { setConfirm(true); return; }
    setLoading(true);
    await fetch(`/api/projets/${projetId}`, { method: "DELETE" });
    router.refresh();
  }

  function handleCancelConfirm(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setConfirm(false);
  }

  return (
    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.preventDefault()}>
      <Link
        href={`/dashboard/projets/${projetId}/edit`}
        onClick={(e) => e.stopPropagation()}
        className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        title="Modifier"
      >
        <Pencil className="h-3.5 w-3.5" />
      </Link>

      {confirm ? (
        <div className="flex items-center gap-1">
          <button
            onClick={handleDelete}
            disabled={loading}
            className="px-2 py-1 text-xs font-medium rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Confirmer"}
          </button>
          <button
            onClick={handleCancelConfirm}
            className="px-2 py-1 text-xs font-medium rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
        </div>
      ) : (
        <button
          onClick={handleDelete}
          className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          title="Supprimer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
