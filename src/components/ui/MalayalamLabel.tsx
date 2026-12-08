import React from "react";
import type { MalayalamText } from "@/config/wedding.schema";
import { resolveMalayalam } from "@/lib/format";

interface MalayalamLabelProps {
  ml?: MalayalamText;
  className?: string;
}

export function MalayalamLabel({ ml, className = "" }: MalayalamLabelProps) {
  const resolved = resolveMalayalam(ml);
  if (!resolved.shouldRender) return null;

  return (
    <span
      lang="ml"
      className={`font-ml inline-block ${
        resolved.isUnverifiedDev
          ? "rounded px-1.5 py-0.5 outline-1 outline-dashed outline-[#651C27]"
          : ""
      } ${className}`}
      title={resolved.isUnverifiedDev ? "Unverified Malayalam (dev only)" : undefined}
    >
      {resolved.text}
      {resolved.isUnverifiedDev && (
        <span className="ml-1.5 font-sans text-[10px] uppercase tracking-wider opacity-75">
          (unverified)
        </span>
      )}
    </span>
  );
}
