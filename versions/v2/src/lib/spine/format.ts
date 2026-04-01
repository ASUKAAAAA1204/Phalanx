import { defaultModelConfig, MODULE_MAP } from "@/lib/modules/definitions";
import {
  ModuleId,
  OptionalModuleId,
  OPTIONAL_MODULES,
  REQUIRED_SEQUENCE,
  RequiredModuleId,
  SpineData
} from "@/lib/spine/types";

const START_MARKER = "<!-- PHALANX_DATA_START";
const END_MARKER = "PHALANX_DATA_END -->";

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

  const moduleSections = Object.fromEntries(
    moduleIds.map((id) => [id, "Waiting to run."])
  ) as Record<ModuleId, string>;

  const thoughtSummaries = Object.fromEntries(
    moduleIds.map((id) => [
      id,
      {
        brief: "No reasoning summary yet.",
        detail: "This module has not been executed. The system will read contest_main.md before running it."
      }
    ])
  ) as SpineData["thoughtSummaries"];

  const modelConfigs = Object.fromEntries(
    moduleIds.map((id) => [id, defaultModelConfig()])
  ) as SpineData["modelConfigs"];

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

export function parseSpineMarkdown(raw: string): SpineData {
  const embeddedJson = extractEmbeddedJson(raw);
  if (!embeddedJson) {
    return createDefaultSpine();
  }

  try {
    const parsed = JSON.parse(embeddedJson) as SpineData;
    return normalizeSpine(parsed);
  } catch {
    return createDefaultSpine();
  }
}

export function serializeSpineMarkdown(spine: SpineData): string {
  const safeSpine = normalizeSpine(spine);
  const summaries = [...REQUIRED_SEQUENCE, ...OPTIONAL_MODULES]
    .map((moduleId) => {
      const summary = safeSpine.moduleSummaries[moduleId];
      return `- Module-${moduleId}: ${summary.summary}`;
    })
    .join("\n");

  const moduleSections = [...REQUIRED_SEQUENCE, ...OPTIONAL_MODULES]
    .map((moduleId) => {
      const moduleDefinition = MODULE_MAP[moduleId];
      return [
        `### Module-${moduleId} ${moduleDefinition.shortName}`,
        safeSpine.moduleSections[moduleId].trim() || "No content."
      ].join("\n");
    })
    .join("\n\n");

  const thoughtSections = [...REQUIRED_SEQUENCE, ...OPTIONAL_MODULES]
    .map((moduleId) => {
      const thought = safeSpine.thoughtSummaries[moduleId];
      return [
        `### Module-${moduleId}`,
        `- Brief: ${thought.brief}`,
        "<details>",
        "<summary>Expand detail</summary>",
        "",
        thought.detail,
        "",
        "</details>"
      ].join("\n");
    })
    .join("\n\n");

  const assumptionLines = safeSpine.coreAssumptions.map((entry) => `- ${entry}`).join("\n");
  const innovationLines = safeSpine.innovations.map((entry) => `- ${entry}`).join("\n");
  const historyLines = safeSpine.history.slice(0, 16).map((entry) => `- ${entry}`).join("\n");

  return [
    "# AI Contest Assistant - Main Spine",
    `Project ID: ${safeSpine.projectId}`,
    `Current Step: ${safeSpine.currentStep}`,
    `Last Modified: ${formatHistoryTimestamp(safeSpine.lastModified)}`,
    "",
    `${START_MARKER}`,
    JSON.stringify(safeSpine, null, 2),
    `${END_MARKER}`,
    "",
    "## Global Variables",
    "```json",
    JSON.stringify(safeSpine.globalVariables, null, 2),
    "```",
    "",
    "## Core Assumptions",
    assumptionLines || "- None",
    "",
    "## Innovations and Quantified Claims",
    innovationLines || "- None",
    "",
    "## Module Summary",
    summaries,
    "",
    "## Full Paper Content",
    safeSpine.paperContent.trim(),
    "",
    "## Module Detailed Output",
    moduleSections,
    "",
    "## AI Reasoning Summary",
    thoughtSections,
    "",
    "## Change History",
    historyLines || "- None"
  ].join("\n");
}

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
      moduleIds.map((moduleId) => [
        moduleId,
        raw.moduleSummaries?.[moduleId] ?? base.moduleSummaries[moduleId]
      ])
    ) as SpineData["moduleSummaries"],
    moduleSections: Object.fromEntries(
      moduleIds.map((moduleId) => [
        moduleId,
        raw.moduleSections?.[moduleId] ?? base.moduleSections[moduleId]
      ])
    ) as SpineData["moduleSections"],
    thoughtSummaries: Object.fromEntries(
      moduleIds.map((moduleId) => [
        moduleId,
        raw.thoughtSummaries?.[moduleId] ?? base.thoughtSummaries[moduleId]
      ])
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

function extractEmbeddedJson(raw: string): string | null {
  const startIndex = raw.indexOf(START_MARKER);
  const endIndex = raw.indexOf(END_MARKER);

  if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
    return null;
  }

  return raw.slice(startIndex + START_MARKER.length, endIndex).trim();
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function isKnownModule(value: string | undefined): value is ModuleId {
  return Boolean(value) && [...REQUIRED_SEQUENCE, ...OPTIONAL_MODULES].includes(value as ModuleId);
}

function isRequiredModule(value: string | undefined): value is RequiredModuleId {
  return Boolean(value) && REQUIRED_SEQUENCE.includes(value as RequiredModuleId);
}
