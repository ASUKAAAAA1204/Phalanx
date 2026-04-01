"use client";

import { ArrowRight, RotateCcw, Save } from "lucide-react";
import { chipClass, copperButtonClass, cyanButtonClass, ghostButtonClass } from "./ui";

interface WorkspaceFooterProps {
  busy: string;
  canContinue: boolean;
  canRerun: boolean;
  canSave: boolean;
  displayName: string;
  isDirty: boolean;
  message: string;
  messageIsError: boolean;
  selectedModule: string;
  onContinue: () => void;
  onRerun: () => void;
  onSave: () => void;
}

export function WorkspaceFooter({
  busy,
  canContinue,
  canRerun,
  canSave,
  displayName,
  isDirty,
  message,
  messageIsError,
  selectedModule,
  onContinue,
  onRerun,
  onSave
}: WorkspaceFooterProps) {
  return (
    <footer className="panel-shell sticky bottom-4 rounded-3xl px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-200">
            {displayName} | Module-{selectedModule}
          </span>
          <span
            className={`${chipClass} ${
              isDirty
                ? "border-amber-400/25 bg-amber-400/10 text-amber-200"
                : "border-phalanx-cyan/20 bg-phalanx-cyan/10 text-phalanx-cyan"
            }`}
          >
            {isDirty ? "Unsaved edits" : "Saved to spine"}
          </span>
          <span className={`${chipClass} border-white/10 bg-white/5 text-slate-300`}>
            Ctrl/Cmd + S
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            className={copperButtonClass}
            disabled={!canSave}
            onClick={onSave}
            title={canSave ? "Write local edits back to contest_main.md." : "Fix JSON errors or wait for the current action."}
          >
            <Save className="mr-2 h-4 w-4" />
            {busy === "Saving..." ? busy : "Save to main file"}
          </button>
          <button
            className={cyanButtonClass}
            disabled={!canContinue}
            onClick={onContinue}
            title={canContinue ? "Advance to the next required checkpoint." : "Save local edits before continuing."}
          >
            <ArrowRight className="mr-2 h-4 w-4" />
            {busy === "Running..." ? busy : "Continue next step"}
          </button>
          <button
            className={ghostButtonClass}
            disabled={!canRerun}
            onClick={onRerun}
            title={canRerun ? "Reset the required flow from this module." : "Optional modules cannot rerun the required flow."}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Rerun from here
          </button>
        </div>
      </div>
      {message ? (
        <p
          aria-live="polite"
          className={`mt-3 text-sm ${messageIsError ? "text-rose-300" : "text-phalanx-cyan"}`}
        >
          {message}
        </p>
      ) : null}
    </footer>
  );
}
