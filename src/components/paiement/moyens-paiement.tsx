import { Smartphone } from "lucide-react";

const MOYENS = [
  { label: "Orange Money", color: "bg-orange-100 text-orange-700 border-orange-200" },
  { label: "Wave", color: "bg-blue-100 text-blue-700 border-blue-200" },
  { label: "Moov Money", color: "bg-teal-100 text-teal-700 border-teal-200" },
  { label: "MTN MoMo", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  { label: "Carte bancaire", color: "bg-gray-100 text-gray-700 border-gray-200" },
];

export default function MoyensPaiement({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <p className="text-xs text-gray-500 flex items-center gap-1.5">
        <Smartphone className="h-3.5 w-3.5" /> Moyens de paiement acceptés
      </p>
      <div className="flex flex-wrap gap-1.5">
        {MOYENS.map((m) => (
          <span
            key={m.label}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border ${m.color}`}
          >
            {m.label}
          </span>
        ))}
      </div>
    </div>
  );
}
