"use client";

import { ModuleDefinition, ModuleId } from "@/lib/spine/types";
import { boxClass, ghostButtonClass } from "./ui";

interface OptionalActionsCardProps {
  optionalModules: ModuleDefinition[];
  runDisabled: boolean;
  runDisableReason?: string;
  onRunOptional: (moduleId: ModuleId) => void;
}

export function OptionalActionsCard({
  optionalModules,
  runDisabled,
  runDisableReason,
  onRunOptional
}: OptionalActionsCardProps) {
  return (
    <div className={boxClass}>
      <div className="flex items-center justify-between gap-3">
        <p className="panel-title text-xs text-phalanx-copper/80">Optional actions</p>
        {runDisableReason ? <span className="text-[11px] text-slate-400">{runDisableReason}</span> : null}
      </div>
      <div className="mt-3 space-y-2">
        {optionalModules.map((module) => (
          <button
            key={module.id}
            className={ghostButtonClass}
            disabled={runDisabled}
            onClick={() => onRunOptional(module.id)}
            title={runDisabled ? runDisableReason : `Run Module-${module.id}`}
          >
            Module-{module.id} | {module.shortName}
          </button>
        ))}
      </div>
    </div>
  );
}
