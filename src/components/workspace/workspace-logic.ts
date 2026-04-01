import { MODULE_MAP, REQUIRED_MODULES } from "@/lib/modules/definitions";
import { ModuleId, OPTIONAL_MODULES, SpineData } from "@/lib/spine/types";

export function getBootCredential(seedValue: string) {
  return process.env.NODE_ENV !== "production" ? seedValue : "";
}

export function getSelectedDefinition(moduleId: ModuleId) {
  return MODULE_MAP[moduleId];
}

export function getProgress(summaries: SpineData["moduleSummaries"]) {
  const done = REQUIRED_MODULES.filter((item) => summaries[item.id].status === "completed").length;
  return Math.round((done / REQUIRED_MODULES.length) * 100);
}

export function getVariablesError(value: string) {
  try {
    JSON.parse(value);
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : "Invalid JSON";
  }
}

export function getDraftDirty({
  assumptions,
  baseAssumptions,
  baseInnovations,
  baseVariables,
  innovations,
  moduleText,
  paperText,
  selected,
  spine,
  variables
}: {
  assumptions: string;
  baseAssumptions: string;
  baseInnovations: string;
  baseVariables: string;
  innovations: string;
  moduleText: string;
  paperText: string;
  selected: ModuleId;
  spine: SpineData;
  variables: string;
}) {
  return (
    moduleText !== spine.moduleSections[selected] ||
    paperText !== spine.paperContent ||
    assumptions !== baseAssumptions ||
    innovations !== baseInnovations ||
    variables !== baseVariables
  );
}

export function buildDraftSpine({
  assumptions,
  innovations,
  moduleText,
  paperText,
  selected,
  spine,
  variables
}: {
  assumptions: string;
  innovations: string;
  moduleText: string;
  paperText: string;
  selected: ModuleId;
  spine: SpineData;
  variables: string;
}) {
  const draft = structuredClone(spine);
  draft.selectedModule = selected;
  draft.moduleSections[selected] = moduleText;
  draft.paperContent = paperText;
  draft.coreAssumptions = splitLines(assumptions);
  draft.innovations = splitLines(innovations);
  draft.globalVariables = JSON.parse(variables) as Record<string, string>;
  return draft;
}

export function getRunDisableReason(variablesError: string, isDirty: boolean) {
  if (variablesError) {
    return `Fix variable JSON before continuing: ${variablesError}`;
  }

  if (isDirty) {
    return "Save local edits to contest_main.md before continuing.";
  }

  return "";
}

export function canRerunFromSelected(selected: ModuleId, busy: string, isDirty: boolean) {
  return !busy && !OPTIONAL_MODULES.includes(selected as (typeof OPTIONAL_MODULES)[number]) && !isDirty;
}

export function getMessageIsError(message: string) {
  return /failed|error|invalid|save local edits/i.test(message);
}

export function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
