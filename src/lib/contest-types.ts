export type ModuleId = string;
export type RunMode = "quick" | "quality";
export type Role = "admin" | "member";
export type ModuleStatus = "idle" | "running" | "completed" | "optional";
export type Provider = "mock" | "gemini" | "openai-compatible";

export interface ModelConfig {
  provider: Provider;
  model: string;
  base_url?: string | null;
  temperature: number;
}

export interface ModuleRecord {
  module_id: ModuleId;
  name: string;
  short_name: string;
  description: string;
  optional: boolean;
  status: ModuleStatus;
  summary: string;
  content: string;
  thought_brief: string;
  thought_detail: string;
  updated_at?: string | null;
}

export interface ContestDocument {
  project_id: string;
  last_modified_at: string;
  contest_profile: {
    contest_name: string;
    contest_track: string;
    workspace_title: string;
  };
  workflow: {
    current_step: ModuleId;
    selected_module: ModuleId;
    last_completed_module?: ModuleId | null;
    mode: RunMode;
    auto_run_armed: boolean;
    required_sequence: ModuleId[];
    optional_modules: ModuleId[];
  };
  global_variables: Record<string, string>;
  assumptions: string[];
  innovation_points: string[];
  modules: Record<ModuleId, ModuleRecord>;
  paper_content: string;
  history: string[];
  access: {
    users: Array<{
      username: string;
      display_name: string;
      role: Role;
      created_at: string;
      last_login_at: string;
    }>;
    invites: Array<{
      code: string;
      role: Role;
      label: string;
      created_by: string;
      created_at: string;
      active: boolean;
      uses: number;
    }>;
  };
  model_configs: Record<ModuleId, ModelConfig>;
}

export interface SessionUser {
  username: string;
  display_name: string;
  role: Role;
}

export interface WorkspaceResponse {
  document: ContestDocument;
  markdown: string;
  user: SessionUser;
}

export interface SaveRequest {
  selected_module: ModuleId;
  contest_name: string;
  contest_track: string;
  global_variables: Record<string, string>;
  assumptions: string[];
  innovation_points: string[];
  paper_content: string;
  module_content: string;
  mode: RunMode;
  selected_model_config: ModelConfig;
}

export interface LoginRequest {
  username: string;
  display_name: string;
  invite_code: string;
}

export interface LoginResponse {
  token: string;
  user: SessionUser;
}


