import React from "react";
import { weddingConfig } from "@/config/wedding.config";

export function GlobalDemoBanner() {
  if (weddingConfig.schedule.mode !== "demo") return null;
  return (
    <div
      role="note"
      aria-label="Demonstration data notice"
      className="fixed left-3 top-3 z-40 rounded-full border border-[#C49A45] bg-[#310E17]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#FFF8E9] shadow-sm backdrop-blur-sm"
    >
      DEMO DATA
    </div>
  );
}

export function InlineDemoChip({ label = "Demo" }: { label?: string }) {
  if (weddingConfig.schedule.mode !== "demo") return null;
  return (
    <span className="ml-2 inline-flex items-center rounded border border-[#C49A45] bg-[#D9C5A0]/50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#310E17]">
      {label}
    </span>
  );
}

export function PlaceholderChip({
  show,
  label = "Placeholder",
}: {
  show?: boolean;
  label?: string;
}) {
  if (!show) return null;
  return (
    <span className="ml-2 inline-flex items-center rounded border border-[#651C27]/40 bg-[#FFF8E9] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#651C27]">
      {label}
    </span>
  );
}
