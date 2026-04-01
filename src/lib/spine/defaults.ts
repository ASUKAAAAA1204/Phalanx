import { defaultModelConfig } from "@/lib/modules/definitions";
import {
  ModuleId,
  OptionalModuleId,
  OPTIONAL_MODULES,
  REQUIRED_SEQUENCE,
  SpineData
} from "@/lib/spine/types";
import { formatHistoryTimestamp } from "./normalize";

export function createDefaultSpine(): SpineData {
  const now = new Date().toISOString();
  const moduleIds = [...REQUIRED_SEQUENCE, ...OPTIONAL_MODULES];

  const moduleSummaries = Object.fromEntries(
    moduleIds.map((id) => [
      id,
      {
        status: OPTIONAL_MODULES.includes(id as OptionalModuleId) ? "optional" : "idle",
        summary: "Waiting to run.",
        updatedAt: now
      }
    ])
  ) as SpineData["moduleSummaries"];

  const moduleSections = Object.fromEntries(moduleIds.map((id) => [id, "Waiting to run."])) as Record<ModuleId, string>;
  const thoughtSummaries = Object.fromEntries(
    moduleIds.map((id) => [
      id,
      {
        brief: "No reasoning summary yet.",
        detail: "This module has not been executed. The system will read contest_main.md before running it."
      }
    ])
  ) as SpineData["thoughtSummaries"];
  const modelConfigs = Object.fromEntries(moduleIds.map((id) => [id, defaultModelConfig()])) as SpineData["modelConfigs"];

  return {
    projectId: "2025_CUMCM_C_001",
    contestName: "CUMCM",
    contestTrack: "Track C / Data-driven Modeling",
    currentStep: "01",
    selectedModule: "01",
    lastModified: now,
    mode: "quick",
    moduleOrder: [...REQUIRED_SEQUENCE],
    modelConfigs,
    moduleSummaries,
    moduleSections,
    thoughtSummaries,
    globalVariables: {
      demand_i: "Demand at station i",
      supply_j: "Available resource at warehouse j",
      cost_ij: "Dispatch cost from j to i"
    },
    coreAssumptions: [
      "The main flow remains strictly serial and manually controlled.",
      "contest_main.md is the only authoritative spine for all module outputs.",
      "Fast mode is the default operating mode unless quality review is explicitly enabled."
    ],
    innovations: [
      "Waiting for Module-07 to extract innovation points."
    ],
    paperContent: [
      "# Paper Draft",
      "",
      "## Abstract",
      "Waiting for Module-08 to assemble the paper draft."
    ].join("\n"),
    history: [
      `${formatHistoryTimestamp(now)} System initialized contest_main.md`
    ]
  };
}
