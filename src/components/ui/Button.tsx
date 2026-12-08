"use client";

import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "dark";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", className = "", type = "button", children, ...props },
  ref
) {
  const base =
    "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-50";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[#651C27] text-[#FFF8E9] border border-[#C49A45] hover:bg-[#4e141e] active:bg-[#310E17]",
    secondary:
      "bg-[#FFF8E9] text-[#310E17] border border-[#C49A45] hover:bg-[#D9C5A0]/40",
    ghost:
      "bg-transparent text-[#310E17] border border-transparent hover:bg-[#D9C5A0]/30",
    dark:
      "bg-[#310E17]/90 text-[#FFF8E9] border border-[#C49A45]/80 hover:bg-[#651C27]",
  };

  return (
    <button
      ref={ref}
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});
