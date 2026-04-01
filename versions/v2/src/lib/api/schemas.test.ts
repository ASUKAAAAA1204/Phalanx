import { describe, expect, it } from "vitest";
import {
  groupPayloadSchema,
  invitePayloadSchema,
  loginPayloadSchema,
  runPayloadSchema,
  savePayloadSchema
} from "./schemas";

describe("api schemas", () => {
  it("accepts a valid login payload", () => {
    const result = loginPayloadSchema.safeParse({
      username: "commander",
      accessKey: "PHALANX-LOCAL-ADMIN"
    });

    expect(result.success).toBe(true);
  });

  it("rejects an invalid username", () => {
    const result = loginPayloadSchema.safeParse({
      username: "bad user",
      accessKey: "PHALANX-LOCAL-ADMIN"
    });

    expect(result.success).toBe(false);
  });

  it("accepts invite and group payloads", () => {
    expect(
      invitePayloadSchema.safeParse({ username: "ops_admin", displayName: "Ops", role: "admin" }).success
    ).toBe(true);
    expect(groupPayloadSchema.safeParse({ action: "create", name: "Model Team" }).success).toBe(true);
    expect(groupPayloadSchema.safeParse({ action: "join", groupId: "11111111-1111-1111-1111-111111111111" }).success).toBe(true);
  });

  it("locks optional and rerun module ids to the proper actions", () => {
    expect(runPayloadSchema.safeParse({ action: "run-optional", moduleId: "10" }).success).toBe(true);
    expect(runPayloadSchema.safeParse({ action: "run-optional", moduleId: "01" }).success).toBe(false);
    expect(runPayloadSchema.safeParse({ action: "rerun-from", moduleId: "06" }).success).toBe(true);
  });

  it("requires a minimal structured spine payload on save", () => {
    expect(
      savePayloadSchema.safeParse({
        spine: { projectId: "demo", currentStep: "01", selectedModule: "01" }
      }).success
    ).toBe(true);

    expect(
      savePayloadSchema.safeParse({
        spine: { projectId: "", currentStep: "01", selectedModule: "01" }
      }).success
    ).toBe(false);
  });
});
