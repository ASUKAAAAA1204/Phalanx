import * as React from "react";

import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "min-h-[160px] w-full rounded-2xl border border-stone-700 bg-stone-900/80 px-3 py-3 text-sm text-stone-100 outline-none placeholder:text-stone-500 focus:border-cyan-300",
        className
      )}
      {...props}
    />
  );
});
