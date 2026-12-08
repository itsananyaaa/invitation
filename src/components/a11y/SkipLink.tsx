"use client";

import React from "react";

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only-focusable fixed left-4 top-4 z-50 rounded-md bg-[#310E17] px-4 py-2.5 text-sm font-semibold text-[#FFF8E9] shadow-lg ring-2 ring-[#C49A45]"
    >
      Skip to invitation content
    </a>
  );
}
