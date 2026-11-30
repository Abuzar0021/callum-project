import Link from "next/link";

type Common = {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
};

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`btn ${variant === "primary" ? "btn-primary" : "btn-ghost"} pressable ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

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
