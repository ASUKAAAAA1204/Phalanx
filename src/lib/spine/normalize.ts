import { defaultModelConfig } from "@/lib/modules/definitions";
import {
  ModuleId,
  OPTIONAL_MODULES,
  REQUIRED_SEQUENCE,
  RequiredModuleId,
  SpineData
} from "@/lib/spine/types";
import { createDefaultSpine } from "./defaults";

export function normalizeSpine(raw: SpineData): SpineData {
  const base = createDefaultSpine();
  const moduleIds = [...REQUIRED_SEQUENCE, ...OPTIONAL_MODULES];
  const currentStep = isRequiredModule(raw.currentStep) ? raw.currentStep : base.currentStep;
  const selectedModule = isKnownModule(raw.selectedModule) ? raw.selectedModule : currentStep;

  return {
    ...base,
    ...raw,
    currentStep,
    selectedModule,
    moduleOrder: [...REQUIRED_SEQUENCE],
    moduleSummaries: Object.fromEntries(
      moduleIds.map((moduleId) => [moduleId, raw.moduleSummaries?.[moduleId] ?? base.moduleSummaries[moduleId]])
    ) as SpineData["moduleSummaries"],
    moduleSections: Object.fromEntries(
      moduleIds.map((moduleId) => [moduleId, raw.moduleSections?.[moduleId] ?? base.moduleSections[moduleId]])
    ) as SpineData["moduleSections"],
    thoughtSummaries: Object.fromEntries(
      moduleIds.map((moduleId) => [moduleId, raw.thoughtSummaries?.[moduleId] ?? base.thoughtSummaries[moduleId]])
    ) as SpineData["thoughtSummaries"],
    modelConfigs: Object.fromEntries(
      moduleIds.map((moduleId) => [
        moduleId,
        {
          ...defaultModelConfig(),
          ...raw.modelConfigs?.[moduleId]
        }
      ])
    ) as SpineData["modelConfigs"],
    globalVariables: raw.globalVariables ?? base.globalVariables,
    coreAssumptions: Array.isArray(raw.coreAssumptions) ? raw.coreAssumptions : base.coreAssumptions,
    innovations: Array.isArray(raw.innovations) ? raw.innovations : base.innovations,
    paperContent: raw.paperContent ?? base.paperContent,
    history: Array.isArray(raw.history) ? raw.history : base.history
  };
}

export function formatHistoryTimestamp(value: string): string {
  const date = new Date(value);
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join("-") +
    " " +
    [pad(date.getHours()), pad(date.getMinutes())].join(":");
}

function isKnownModule(value: string | undefined): value is ModuleId {
  return Boolean(value) && [...REQUIRED_SEQUENCE, ...OPTIONAL_MODULES].includes(value as ModuleId);
}

function isRequiredModule(value: string | undefined): value is RequiredModuleId {
  return Boolean(value) && REQUIRED_SEQUENCE.includes(value as RequiredModuleId);
}

function pad(value: number) {
  return value.toString().padStart(2, "0");
}
