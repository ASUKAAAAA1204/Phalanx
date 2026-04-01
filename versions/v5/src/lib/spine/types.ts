export const REQUIRED_SEQUENCE = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "13",
  "09"
] as const;

export const OPTIONAL_MODULES = [
  "10",
  "11",
  "12",
  "14",
  "15"
] as const;

export type RequiredModuleId = (typeof REQUIRED_SEQUENCE)[number];
export type OptionalModuleId = (typeof OPTIONAL_MODULES)[number];
export type ModuleId = RequiredModuleId | OptionalModuleId;
export type RunQuality = "quick" | "quality";
export type ModuleStatus = "idle" | "running" | "completed" | "optional";
export type ModelProvider = "local" | "gemini" | "openai-compatible";

export interface ModelConfig {
  provider: ModelProvider;
  model: string;
  baseUrl?: string;
  apiKey?: string;
  temperature: number;
}

export interface ModuleSummary {
  status: ModuleStatus;
  summary: string;
  updatedAt?: string;
}

export interface ThoughtSummary {
  brief: string;
  detail: string;
}

export interface ModuleDefinition {
  id: ModuleId;
  name: string;
  shortName: string;
  description: string;
  optional?: boolean;
}

export interface SpineData {
  projectId: string;
  contestName: string;
  contestTrack: string;
  currentStep: RequiredModuleId;
  selectedModule: ModuleId;
  lastCompletedModule?: ModuleId;
  lastModified: string;
  mode: RunQuality;
  moduleOrder: RequiredModuleId[];
  groupId?: string;
  modelConfigs: Record<ModuleId, ModelConfig>;
  moduleSummaries: Record<ModuleId, ModuleSummary>;
  moduleSections: Record<ModuleId, string>;
  thoughtSummaries: Record<ModuleId, ThoughtSummary>;
  globalVariables: Record<string, string>;
  coreAssumptions: string[];
  innovations: string[];
  paperContent: string;
  history: string[];
}

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  role: "admin" | "member";
}

export interface GroupRecord {
  id: string;
  name: string;
  ownerUsername: string;
  members: string[];
  linkedProjectId?: string;
}

export interface SessionUser extends PublicUser {
  activeGroupId?: string;
}

export interface AppState {
  spine: SpineData;
  sessionUser: SessionUser | null;
  groups: GroupRecord[];
  users: PublicUser[];
}
