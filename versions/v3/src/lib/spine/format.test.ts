import { describe, expect, it } from "vitest";
import { createDefaultSpine, normalizeSpine, parseSpineMarkdown, serializeSpineMarkdown } from "./format";

describe("spine format", () => {
  it("creates a valid default spine", () => {
    const spine = createDefaultSpine();

    expect(spine.currentStep).toBe("01");
    expect(spine.selectedModule).toBe("01");
    expect(spine.moduleOrder).toEqual(["01", "02", "03", "04", "05", "06", "07", "08", "13", "09"]);
  });

  it("roundtrips markdown with embedded JSON", () => {
    const spine = createDefaultSpine();
    spine.moduleSections["01"] = "Custom section";
    spine.paperContent = "# Paper";

    const markdown = serializeSpineMarkdown(spine);
    const parsed = parseSpineMarkdown(markdown);

    expect(markdown).toContain("PHALANX_DATA_START");
    expect(parsed.moduleSections["01"]).toBe("Custom section");
    expect(parsed.paperContent).toBe("# Paper");
  });

  it("normalizes missing fields from partial data", () => {
    const normalized = normalizeSpine({
      ...createDefaultSpine(),
      moduleSections: { "01": "Only one value" } as never,
      thoughtSummaries: {} as never,
      modelConfigs: {} as never
    });

    expect(normalized.moduleSections["01"]).toBe("Only one value");
    expect(normalized.moduleSections["09"]).toBeTruthy();
    expect(normalized.thoughtSummaries["03"].brief).toBeTruthy();
    expect(normalized.modelConfigs["08"].model).toBeTruthy();
  });
});
