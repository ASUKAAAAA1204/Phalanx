import { ModuleStatus } from "@/lib/spine/types";

export const boxClass = "rounded-3xl border border-phalanx-copper/10 bg-black/20 p-4";
export const inputClass =
  "w-full rounded-2xl border border-phalanx-copper/15 bg-black/40 px-3 py-2 text-sm text-white outline-none transition focus:border-phalanx-cyan/50";
export const areaClass = `${inputClass} min-h-[140px]`;
export const labelClass = "mb-2 block text-xs font-display tracking-[0.16em] uppercase text-phalanx-copper/80";
export const helperTextClass = "mt-2 text-xs leading-5 text-slate-400";
export const chipClass =
  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-display uppercase tracking-[0.14em]";

const buttonBaseClass =
  "inline-flex items-center justify-center rounded-2xl px-4 py-3 font-display text-sm transition disabled:cursor-not-allowed disabled:opacity-40";

export const cyanButtonClass = `${buttonBaseClass} bg-phalanx-cyan/90 text-black shadow-cyan`;
export const copperButtonClass = `${buttonBaseClass} bg-phalanx-copper/90 text-black shadow-copper`;
export const ghostButtonClass = `${buttonBaseClass} border border-phalanx-copper/20 bg-black/30 text-white`;
export const subtleButtonClass = `${buttonBaseClass} border border-phalanx-cyan/30 bg-phalanx-cyan/10 text-phalanx-cyan`;

export function statusChipClass(status: ModuleStatus) {
  switch (status) {
    case "completed":
      return `${chipClass} border-phalanx-cyan/25 bg-phalanx-cyan/10 text-phalanx-cyan`;
    case "running":
      return `${chipClass} border-amber-400/25 bg-amber-400/10 text-amber-200`;
    case "optional":
      return `${chipClass} border-phalanx-copper/25 bg-phalanx-copper/10 text-phalanx-copper`;
    case "idle":
    default:
      return `${chipClass} border-white/10 bg-white/5 text-slate-300`;
  }
}

export function statusLabel(status: ModuleStatus) {
  switch (status) {
    case "completed":
      return "Completed";
    case "running":
      return "Running";
    case "optional":
      return "Optional";
    case "idle":
    default:
      return "Idle";
  }
}
