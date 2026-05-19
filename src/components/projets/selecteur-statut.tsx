"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const OPTIONS = [
  { value: "BROUILLON", label: "Brouillon", className: "bg-gray-100 text-gray-700" },
  { value: "ENVOYE", label: "Envoyé", className: "bg-blue-100 text-blue-700" },
  { value: "SIGNE", label: "Signé", className: "bg-green-100 text-green-700" },
  { value: "PERDU", label: "Perdu", className: "bg-red-100 text-red-600" },
];

export default function SelecteurStatut({ projetId, statusActuel }: { projetId: string; statusActuel: string }) {
  const [status, setStatus] = useState(statusActuel);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const current = OPTIONS.find((o) => o.value === status) ?? OPTIONS[0];

  async function changerStatut(newStatus: string) {
    if (newStatus === status) { setOpen(false); return; }
    setSaving(true);
    setOpen(false);
    try {
      await fetch(`/api/projets/${projetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      setStatus(newStatus);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={saving}
        className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity ${current.className}`}
      >
        {saving ? "…" : current.label} ▾
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[130px]">
            {OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => changerStatut(opt.value)}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 flex items-center gap-2 ${opt.value === status ? "font-semibold" : ""}`}
              >
                <span className={`w-2 h-2 rounded-full inline-block ${opt.className.replace("text-", "bg-").split(" ")[0]}`} />
                {opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
