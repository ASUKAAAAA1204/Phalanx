import { createDefaultSpine } from "./defaults";
import { extractEmbeddedJson, serializeSpineMarkdown } from "./markdown";
import { formatHistoryTimestamp, normalizeSpine } from "./normalize";
import { SpineData } from "./types";

export { createDefaultSpine, formatHistoryTimestamp, normalizeSpine, serializeSpineMarkdown };

export function parseSpineMarkdown(raw: string): SpineData {
  const embeddedJson = extractEmbeddedJson(raw);
  if (!embeddedJson) {
    return createDefaultSpine();
  }

  try {
    return normalizeSpine(JSON.parse(embeddedJson) as SpineData);
  } catch {
    return createDefaultSpine();
  }
}
