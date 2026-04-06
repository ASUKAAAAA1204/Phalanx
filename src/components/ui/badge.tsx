import { cn } from "@/lib/utils";

export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-stone-700 px-2.5 py-1 text-xs font-medium text-stone-200",
        className
      )}
    >
      {children}
    </span>
  );
}
