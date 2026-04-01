import { z } from "zod";

const usernamePattern = /^[A-Za-z0-9_-]+$/;
const requiredModuleIds = ["01", "02", "03", "04", "05", "06", "07", "08", "13", "09"] as const;
const optionalModuleIds = ["10", "11", "12", "14", "15"] as const;
const allModuleIds = [...requiredModuleIds, ...optionalModuleIds] as const;

export const moduleIdSchema = z.enum(allModuleIds);
export const requiredModuleIdSchema = z.enum(requiredModuleIds);
export const optionalModuleIdSchema = z.enum(optionalModuleIds);

export const loginPayloadSchema = z.object({
  username: z.string().trim().min(1).max(40).regex(usernamePattern),
  accessKey: z.string().trim().min(8).max(128)
});

export const invitePayloadSchema = z.object({
  username: z.string().trim().min(1).max(40).regex(usernamePattern),
  displayName: z.string().trim().min(1).max(60).optional(),
  role: z.enum(["admin", "member"]).default("member")
});

export const runPayloadSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("run-current") }),
  z.object({ action: z.literal("run-optional"), moduleId: optionalModuleIdSchema }),
  z.object({ action: z.literal("rerun-from"), moduleId: requiredModuleIdSchema })
]);

export const groupPayloadSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), name: z.string().trim().min(2).max(60) }),
  z.object({ action: z.literal("join"), groupId: z.string().uuid() })
]);

export const savePayloadSchema = z.object({
  spine: z
    .object({
      projectId: z.string().min(1).max(120),
      currentStep: requiredModuleIdSchema,
      selectedModule: moduleIdSchema
    })
    .passthrough()
});
