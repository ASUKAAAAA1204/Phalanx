"use client";

import { ModuleDefinition } from "@/lib/spine/types";
import { areaClass, boxClass, chipClass, helperTextClass, labelClass } from "./ui";

interface ModuleContentCardProps {
  isDirty: boolean;
  moduleText: string;
  paperText: string;
  selectedDefinition: ModuleDefinition;
  onModuleTextChange: (value: string) => void;
  onPaperTextChange: (value: string) => void;
}

export function ModuleContentCard({
  isDirty,
  moduleText,
  paperText,
  selectedDefinition,
  onModuleTextChange,
  onPaperTextChange
}: ModuleContentCardProps) {
  return (
    <div className={boxClass}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`${chipClass} border-phalanx-copper/20 bg-phalanx-copper/10 text-phalanx-copper`}>
          {selectedDefinition.optional ? "Optional module" : "Required checkpoint"}
        </span>
        <span
          className={`${chipClass} ${
            isDirty
              ? "border-amber-400/25 bg-amber-400/10 text-amber-200"
              : "border-phalanx-cyan/20 bg-phalanx-cyan/10 text-phalanx-cyan"
          }`}
        >
          {isDirty ? "Local edits pending save" : "Main file synced"}
        </span>
      </div>

      <h2 className="mt-4 font-display text-2xl text-white">
        Module-{selectedDefinition.id} | {selectedDefinition.name}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">{selectedDefinition.description}</p>

      <div className="mt-4">
        <label className={labelClass} htmlFor="module-output">
          Current module output
        </label>
        <textarea
          id="module-output"
          className={`${areaClass} min-h-[320px]`}
          value={moduleText}
          onChange={(event) => onModuleTextChange(event.target.value)}
        />
        <p className={helperTextClass}>Edit the active module draft here, then save it back into contest_main.md.</p>
      </div>

      <div className="mt-4">
        <label className={labelClass} htmlFor="paper-content">
          Full paper content
        </label>
        <textarea
          id="paper-content"
          className={`${areaClass} min-h-[280px]`}
          value={paperText}
          onChange={(event) => onPaperTextChange(event.target.value)}
        />
        <p className={helperTextClass}>
          The paper body stays in the same spine file so every module can read the latest version.
        </p>
      </div>
    </div>
  );
}
