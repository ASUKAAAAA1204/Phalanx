import { formatHistoryTimestamp } from "@/lib/spine/format";
import { ModuleId, RequiredModuleId, SpineData } from "@/lib/spine/types";
import { applyModuleSideEffects, formatRunHistoryEntry, generateModuleResult } from "./result-builder";

export async function runModule(spine: SpineData, moduleId: ModuleId): Promise<SpineData> {
  const now = new Date().toISOString();
  const next = structuredClone(spine);
  const result = await generateModuleResult(next, moduleId);

  next.moduleSections[moduleId] = result.section;
  next.moduleSummaries[moduleId] = {
    status: "completed",
    summary: result.summary,
    updatedAt: now
  };
  next.thoughtSummaries[moduleId] = result.thought;
  next.selectedModule = moduleId;
  next.lastCompletedModule = moduleId;
  next.lastModified = now;
  next.history = [
    `${formatHistoryTimestamp(now)} Module-${moduleId} ${formatRunHistoryEntry(now, moduleId)}`,
    ...next.history
  ].slice(0, 24);
  applyModuleSideEffects(next, moduleId, result.summary);

  return next;
}

export function rerunFrom(spine: SpineData, startModule: RequiredModuleId): SpineData {
  const next = structuredClone(spine);
  const index = next.moduleOrder.indexOf(startModule);
  const downstream = next.moduleOrder.slice(index);
  const now = new Date().toISOString();

  downstream.forEach((moduleId) => {
    next.moduleSummaries[moduleId] = {
      status: "idle",
      summary: "Waiting for rerun.",
      updatedAt: now
    };
    next.moduleSections[moduleId] = "Waiting for rerun.";
    next.thoughtSummaries[moduleId] = {
      brief: "Reset completed.",
      detail: "This module and all downstream required modules were cleared and are waiting for rerun."
    };
  });

  next.currentStep = startModule;
  next.selectedModule = startModule;
  next.lastModified = now;
  next.history = [
    `${formatHistoryTimestamp(now)} Reset downstream flow from Module-${startModule}`,
    ...next.history
  ].slice(0, 24);

  return next;
}
