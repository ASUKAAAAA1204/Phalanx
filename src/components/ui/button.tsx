import * as React from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const variantMap: Record<ButtonVariant, string> = {
  primary: "bg-cyan-300 text-stone-950 hover:bg-cyan-200",
  secondary: "bg-stone-900 text-stone-100 hover:bg-stone-800 border border-stone-700",
  ghost: "bg-transparent text-stone-200 hover:bg-stone-900/70 border border-stone-700",
  danger: "bg-rose-500 text-white hover:bg-rose-400"
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variantMap[variant],
        className
      )}
      {...props}
    />
  );
});
