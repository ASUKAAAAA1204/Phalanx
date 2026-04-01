import { describe, expect, it } from "vitest";
import { createDefaultSpine } from "@/lib/spine/format";
import {
  buildDraftSpine,
  canRerunFromSelected,
  getDraftDirty,
  getMessageIsError,
  getRunDisableReason,
  getSelectedDefinition,
  getVariablesError,
  splitLines
} from "./workspace-logic";

describe("workspace-logic", () => {
  it("returns the configured module definition", () => {
    expect(getSelectedDefinition("13").shortName).toBe("Review");
  });

  it("detects invalid variables json", () => {
    expect(getVariablesError("{bad}")).not.toBe("");
    expect(getVariablesError("{\"ok\":true}")).toBe("");
  });

  it("detects dirty draft state", () => {
    const spine = createDefaultSpine();
    expect(
      getDraftDirty({
        assumptions: spine.coreAssumptions.join("\n"),
        baseAssumptions: spine.coreAssumptions.join("\n"),
        baseInnovations: spine.innovations.join("\n"),
        baseVariables: JSON.stringify(spine.globalVariables, null, 2),
        innovations: spine.innovations.join("\n"),
        moduleText: `${spine.moduleSections["01"]}\nnew line`,
        paperText: spine.paperContent,
        selected: "01",
        spine,
        variables: JSON.stringify(spine.globalVariables, null, 2)
      })
    ).toBe(true);
  });

  it("builds the updated spine draft", () => {
    const spine = createDefaultSpine();
    const draft = buildDraftSpine({
      assumptions: "A\nB",
      innovations: "C",
      moduleText: "updated",
      paperText: "paper",
      selected: "01",
      spine,
      variables: "{\"alpha\":\"1\"}"
    });

    expect(draft.selectedModule).toBe("01");
    expect(draft.moduleSections["01"]).toBe("updated");
    expect(draft.coreAssumptions).toEqual(["A", "B"]);
    expect(draft.innovations).toEqual(["C"]);
    expect(draft.globalVariables).toEqual({ alpha: "1" });
  });

  it("builds run disable reasons in the expected order", () => {
    expect(getRunDisableReason("bad json", false)).toContain("bad json");
    expect(getRunDisableReason("", true)).toContain("Save local edits");
    expect(getRunDisableReason("", false)).toBe("");
  });

  it("computes rerun availability for required and optional modules", () => {
    expect(canRerunFromSelected("01", "", false)).toBe(true);
    expect(canRerunFromSelected("10", "", false)).toBe(false);
    expect(canRerunFromSelected("01", "Running...", false)).toBe(false);
  });

  it("identifies error-toned messages", () => {
    expect(getMessageIsError("Save local edits to contest_main.md before continuing.")).toBe(true);
    expect(getMessageIsError("contest_main.md updated.")).toBe(false);
  });

  it("splits and trims multiline values", () => {
    expect(splitLines(" a \n\n b ")).toEqual(["a", "b"]);
  });
});
