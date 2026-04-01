import { MODULE_MAP } from "@/lib/modules/definitions";
import { OPTIONAL_MODULES, REQUIRED_SEQUENCE, SpineData } from "@/lib/spine/types";
import { normalizeSpine } from "./normalize";
import { formatHistoryTimestamp } from "./normalize";

export const START_MARKER = "<!-- PHALANX_DATA_START";
export const END_MARKER = "PHALANX_DATA_END -->";

export function extractEmbeddedJson(raw: string) {
  const startIndex = raw.indexOf(START_MARKER);
  const endIndex = raw.indexOf(END_MARKER);

  if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
    return null;
  }

  return raw.slice(startIndex + START_MARKER.length, endIndex).trim();
}

export function serializeSpineMarkdown(spine: SpineData): string {
  const safeSpine = normalizeSpine(spine);
  const moduleIds = [...REQUIRED_SEQUENCE, ...OPTIONAL_MODULES];
  const summaries = moduleIds
    .map((moduleId) => `- Module-${moduleId}: ${safeSpine.moduleSummaries[moduleId].summary}`)
    .join("\n");

  const moduleSections = moduleIds
    .map((moduleId) => {
      const moduleDefinition = MODULE_MAP[moduleId];
      return [
        `### Module-${moduleId} ${moduleDefinition.shortName}`,
        safeSpine.moduleSections[moduleId].trim() || "No content."
      ].join("\n");
    })
    .join("\n\n");

  const thoughtSections = moduleIds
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
