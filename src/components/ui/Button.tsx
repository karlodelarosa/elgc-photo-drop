import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "lg" | "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 select-none active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600";

const variants: Record<Variant, string> = {
  primary:
    "bg-terracotta-600 text-cream shadow-[0_10px_30px_-8px_rgba(162,74,38,0.55)] hover:bg-terracotta-700 hover:shadow-[0_14px_34px_-6px_rgba(162,74,38,0.6)]",
  secondary:
    "bg-green-900 text-cream shadow-[0_8px_24px_-8px_rgba(31,58,46,0.5)] hover:bg-green-800",
  ghost:
    "bg-transparent text-green-900 border-2 border-green-900/25 hover:border-green-900/50 hover:bg-green-900/5",
  danger: "bg-accent-red text-cream hover:brightness-110",
};

const sizes: Record<Size, string> = {
  lg: "text-base md:text-lg px-8 py-4 min-h-14",
  md: "text-sm md:text-base px-6 py-3 min-h-12",
  sm: "text-sm px-4 py-2 min-h-10",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ variant = "primary", size = "md", className = "", children, ...rest }: ButtonProps) {
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

interface LinkButtonProps extends CommonProps {
  to: string;
}

export function LinkButton({ variant = "primary", size = "md", className = "", children, to }: LinkButtonProps) {
  return (
    <Link to={to} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </Link>
  );
}
