import { describe, expect, it } from "vitest";
import { createDefaultSpine } from "@/lib/spine/format";
import { rerunFrom, runModule } from "./runner";

describe("module runner", () => {
  it("advances the required flow after a required module runs", async () => {
    const spine = createDefaultSpine();
    const next = await runModule(spine, "01");

    expect(next.currentStep).toBe("02");
    expect(next.lastCompletedModule).toBe("01");
    expect(next.moduleSummaries["01"].status).toBe("completed");
  });

  it("updates assumptions after module 02", async () => {
    const spine = createDefaultSpine();
    const next = await runModule(spine, "02");

    expect(next.globalVariables.lambda_t).toBeTruthy();
    expect(next.coreAssumptions.length).toBeGreaterThanOrEqual(3);
  });

  it("builds the paper draft at module 08", async () => {
    const spine = createDefaultSpine();
    spine.moduleSections["02"] = "Problem draft";
    const next = await runModule(spine, "08");

    expect(next.paperContent).toContain("Problem draft");
    expect(next.paperContent).toContain("# Paper Draft");
  });

  it("does not change the required pointer for optional modules", async () => {
    const spine = createDefaultSpine();
    const next = await runModule(spine, "10");

    expect(next.currentStep).toBe("01");
    expect(next.moduleSummaries["10"].status).toBe("completed");
  });

  it("resets downstream modules when rerunFrom is called", () => {
    const spine = createDefaultSpine();
    spine.currentStep = "09";
    spine.moduleSummaries["06"] = { status: "completed", summary: "done", updatedAt: new Date().toISOString() };
    spine.moduleSections["06"] = "ready";

    const reset = rerunFrom(spine, "06");

    expect(reset.currentStep).toBe("06");
    expect(reset.moduleSummaries["06"].summary).toBe("Waiting for rerun.");
    expect(reset.moduleSections["09"]).toBe("Waiting for rerun.");
  });
});
