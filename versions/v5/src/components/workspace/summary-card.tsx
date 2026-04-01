"use client";

import { ModuleSummary, ThoughtSummary } from "@/lib/spine/types";
import { boxClass, chipClass } from "./ui";

interface SummaryCardProps {
  activeGroupName?: string;
  currentStep: string;
  summary: ModuleSummary;
  thought: ThoughtSummary;
}

export function SummaryCard({ activeGroupName, currentStep, summary, thought }: SummaryCardProps) {
  return (
    <>
      <div className={boxClass}>
        <p className="panel-title text-xs text-phalanx-copper/80">Spine summary</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className={`${chipClass} border-phalanx-cyan/20 bg-phalanx-cyan/10 text-phalanx-cyan`}>
            Step Module-{currentStep}
          </span>
          {activeGroupName ? (
            <span className={`${chipClass} border-white/10 bg-white/5 text-slate-200`}>
              Group {activeGroupName}
            </span>
          ) : null}
        </div>
        <p className="mt-3 text-sm text-slate-200">Summary: {summary.summary}</p>
      </div>

      <div className={boxClass}>
        <p className="panel-title text-xs text-phalanx-copper/80">AI thought snapshot</p>
        <p className="mt-3 text-sm leading-6 text-slate-200">{thought.brief}</p>
        <details className="mt-3 rounded-2xl border border-phalanx-copper/12 bg-black/20 p-3">
          <summary className="cursor-pointer text-sm text-phalanx-cyan">Expand detail</summary>
          <p className="mt-3 text-xs leading-6 text-slate-400">{thought.detail}</p>
        </details>
      </div>
    </>
  );
}
