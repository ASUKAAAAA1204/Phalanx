"use client";

import { LogOut, Play } from "lucide-react";
import { chipClass, ghostButtonClass, subtleButtonClass } from "./ui";

interface WorkspaceHeaderProps {
  activeGroupName?: string;
  busy: string;
  canRun: boolean;
  currentStep: string;
  mode: string;
  onAutoRun: () => void;
  onLogout: () => void;
  progress: number;
  projectId: string;
  userDisplayName: string;
}

export function WorkspaceHeader({
  activeGroupName,
  busy,
  canRun,
  currentStep,
  mode,
  onAutoRun,
  onLogout,
  progress,
  projectId,
  userDisplayName
}: WorkspaceHeaderProps) {
  return (
    <header className="panel-shell rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="panel-title text-xs text-phalanx-copper/80">Phalanx Control Spine</p>
          <h1 className="mt-2 font-display text-3xl text-white">AI Contest Assistant Workspace</h1>
          <p className="mt-2 text-sm text-slate-300">
            Project {projectId} | Current step Module-{currentStep}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className={`${chipClass} border-phalanx-cyan/20 bg-phalanx-cyan/10 text-phalanx-cyan`}>
              Operator {userDisplayName}
            </span>
            <span className={`${chipClass} border-phalanx-copper/20 bg-phalanx-copper/10 text-phalanx-copper`}>
              Mode {mode}
            </span>
            <span className={`${chipClass} border-white/10 bg-white/5 text-slate-200`}>
              Pause after every module
            </span>
            {activeGroupName ? (
              <span className={`${chipClass} border-white/10 bg-white/5 text-slate-200`}>
                Group {activeGroupName}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            className={subtleButtonClass}
            disabled={!canRun}
            onClick={onAutoRun}
            title={canRun ? "Run the current required checkpoint." : "Save or fix local edits before continuing."}
          >
            <Play className="mr-2 h-4 w-4" />
            {busy === "Running..." ? busy : "Auto run main flow"}
          </button>
          <button className={ghostButtonClass} disabled={Boolean(busy)} onClick={onLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            {busy === "Signing out..." ? busy : "Sign out"}
          </button>
        </div>
      </div>
      <div className="mt-4 h-3 rounded-full border border-phalanx-copper/20 bg-black/30 p-1">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,rgba(115,221,255,0.95),rgba(156,236,255,1),rgba(215,178,131,0.9))]"
          style={{ width: `${progress}%` }}
        />
      </div>
    </header>
  );
}
