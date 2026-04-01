"use client";

import { ModuleDefinition, ModuleId, ModuleSummary, RequiredModuleId } from "@/lib/spine/types";
import { statusChipClass, statusLabel } from "./ui";

interface ModuleSidebarProps {
  currentStep: RequiredModuleId;
  optionalModules: ModuleDefinition[];
  requiredModules: ModuleDefinition[];
  selected: ModuleId;
  summaries: Record<ModuleId, ModuleSummary>;
  onSelect: (moduleId: ModuleId) => void;
}

export function ModuleSidebar({
  currentStep,
  optionalModules,
  requiredModules,
  selected,
  summaries,
  onSelect
}: ModuleSidebarProps) {
  return (
    <aside className="panel-shell rounded-3xl p-4">
      <p className="panel-title mb-3 text-xs text-phalanx-copper/80">Required</p>
      <div className="space-y-2">
        {requiredModules.map((module) => (
          <ModuleCard
            key={module.id}
            currentStep={currentStep}
            module={module}
            selected={selected}
            summary={summaries[module.id]}
            onSelect={onSelect}
          />
        ))}
      </div>

      <p className="panel-title mb-3 mt-6 text-xs text-phalanx-copper/80">Optional</p>
      <div className="space-y-2">
        {optionalModules.map((module) => (
          <ModuleCard
            key={module.id}
            currentStep={currentStep}
            module={module}
            selected={selected}
            summary={summaries[module.id]}
            onSelect={onSelect}
          />
        ))}
      </div>
    </aside>
  );
}

interface ModuleCardProps {
  currentStep: RequiredModuleId;
  module: ModuleDefinition;
  selected: ModuleId;
  summary: ModuleSummary;
  onSelect: (moduleId: ModuleId) => void;
}

function ModuleCard({ currentStep, module, selected, summary, onSelect }: ModuleCardProps) {
  const isSelected = selected === module.id;
  const isCurrent = currentStep === module.id;

  return (
    <button
      className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
        isSelected
          ? "border-phalanx-cyan/60 bg-phalanx-cyan/10 shadow-cyan"
          : "border-phalanx-copper/12 bg-black/20 hover:border-phalanx-copper/30"
      }`}
      onClick={() => onSelect(module.id)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-display text-white">
          {module.id} | {module.shortName}
        </div>
        <span className={statusChipClass(summary.status)}>{statusLabel(summary.status)}</span>
      </div>
      <div className="mt-1 flex flex-wrap gap-2">
        {isCurrent ? (
          <span className="rounded-full border border-phalanx-cyan/20 bg-phalanx-cyan/10 px-2 py-1 text-[10px] font-display uppercase tracking-[0.18em] text-phalanx-cyan">
            Current step
          </span>
        ) : null}
        {module.optional ? (
          <span className="rounded-full border border-phalanx-copper/20 bg-phalanx-copper/10 px-2 py-1 text-[10px] font-display uppercase tracking-[0.18em] text-phalanx-copper">
            On demand
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-400">{summary.summary || module.description}</p>
    </button>
  );
}
