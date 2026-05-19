"use client";

import Link from "next/link";
import { CheckCircle2, Circle, ChevronRight } from "lucide-react";

interface Step {
  label: string;
  description: string;
  href: string;
  done: boolean;
}

export default function ChecklistDemarrage({ steps }: { steps: Step[] }) {
  const allDone = steps.every((s) => s.done);
  if (allDone) return null;

  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="mb-8 border border-[#145523]/20 rounded-xl bg-gradient-to-br from-green-50 to-white p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-gray-900">Démarrez avec SolarFlow</h2>
          <p className="text-xs text-gray-500 mt-0.5">{doneCount}/{steps.length} étapes complétées</p>
        </div>
        <div className="flex gap-1">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-8 rounded-full transition-colors ${steps[i].done ? "bg-[#145523]" : "bg-gray-200"}`}
            />
          ))}
        </div>
      </div>
      <div className="space-y-2">
        {steps.map((step, i) => (
          <Link
            key={i}
            href={step.done ? "#" : step.href}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
              step.done
                ? "border-transparent bg-transparent opacity-60 cursor-default"
                : "border-gray-100 bg-white hover:border-[#145523]/30 hover:shadow-sm"
            }`}
          >
            {step.done ? (
              <CheckCircle2 className="h-5 w-5 text-[#145523] shrink-0" />
            ) : (
              <Circle className="h-5 w-5 text-gray-300 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${step.done ? "line-through text-gray-400" : "text-gray-800"}`}>
                {step.label}
              </p>
              {!step.done && (
                <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
              )}
            </div>
            {!step.done && <ChevronRight className="h-4 w-4 text-gray-300 shrink-0" />}
          </Link>
        ))}
      </div>
    </div>
  );
}
