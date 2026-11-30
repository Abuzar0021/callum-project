"use client";

import Link from "next/link";
import { forwardRef } from "react";

type Common = {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
};

export const Button = forwardRef<
  HTMLButtonElement,
  Common & React.ButtonHTMLAttributes<HTMLButtonElement>
>(function Button(
  { children, variant = "primary", className = "", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={`btn ${variant === "primary" ? "btn-primary" : "btn-ghost"} pressable ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: Common & { href: string }) {
  return (
    <Link
      href={href}
      className={`btn ${variant === "primary" ? "btn-primary" : "btn-ghost"} pressable ${className}`.trim()}
    >
      {children}
    </Link>
  );
}
