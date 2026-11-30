"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";

export type CodeSample = { label: string; code: string };

export function CodeTabs({ samples }: { samples: CodeSample[] }) {
  const [active, setActive] = useState(0);
  const current = samples[active] ?? samples[0];
  if (!current) return null;

  return (
    <div className="overflow-hidden rounded-xl bg-nuit text-white">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-2 py-1.5">
        {samples.length > 1 ? (
          <div role="tablist" className="flex">
            {samples.map((sample, index) => (
              <button
                key={sample.label}
                type="button"
                role="tab"
                aria-selected={index === active}
                onClick={() => setActive(index)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  index === active ? "bg-white/15 text-white" : "text-white/60 hover:text-white"
                }`}
              >
                {sample.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="px-3 text-sm text-white/60">{current.label}</span>
        )}
        <CopyButton value={current.code} label="Copier" />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>{current.code}</code>
      </pre>
    </div>
  );
}
