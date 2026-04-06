import { PropsWithChildren } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, children }: PropsWithChildren<{ className?: string }>) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-stone-800/80 bg-stone-950/70 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur",
        className
      )}
    >
      {children}
    </section>
  );
}
