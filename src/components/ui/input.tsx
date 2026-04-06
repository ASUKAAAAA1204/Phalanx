import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-xl border border-stone-700 bg-stone-900/80 px-3 text-sm text-stone-100 outline-none placeholder:text-stone-500 focus:border-cyan-300",
        className
      )}
      {...props}
    />
  );
});
