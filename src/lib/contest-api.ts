import { LoginRequest, LoginResponse, SaveRequest, WorkspaceResponse } from "@/lib/contest-types";

const API_ROOT = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

async function request<T>(path: string, init?: RequestInit, token?: string): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_ROOT}${path}`, {
    ...init,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function login(payload: LoginRequest) {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function getWorkspace(token: string) {
  return request<WorkspaceResponse>("/workspace", { method: "GET" }, token);
}

export async function saveWorkspace(token: string, payload: SaveRequest) {
  return request<WorkspaceResponse>("/workspace/save", {
    method: "POST",
    body: JSON.stringify(payload)
  }, token);
}

export async function continueWorkflow(token: string) {
  return request<WorkspaceResponse>("/workflow/continue", { method: "POST", body: JSON.stringify({}) }, token);
}

export async function autoRun(token: string) {
  return request<WorkspaceResponse>("/workflow/auto-run", { method: "POST", body: JSON.stringify({}) }, token);
}

export async function rerunFrom(token: string, moduleId: string) {
  return request<WorkspaceResponse>("/workflow/rerun", {
    method: "POST",
    body: JSON.stringify({ module_id: moduleId })
  }, token);
}

export async function runOptionalModule(token: string, moduleId: string) {
  return request<WorkspaceResponse>("/workflow/optional", {
    method: "POST",
    body: JSON.stringify({ module_id: moduleId })
  }, token);
}

export async function createInvite(token: string, payload: { label: string; role: "admin" | "member" }) {
  return request<{ code: string; message: string }>("/admin/invites", {
    method: "POST",
    body: JSON.stringify(payload)
  }, token);
}

