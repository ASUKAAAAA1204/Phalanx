"use client";

import { Dispatch, SetStateAction, useState } from "react";
import { ModuleId, SpineData } from "@/lib/spine/types";
import { BootState, InviteRole } from "./workspace-types";
import { getBootCredential } from "./workspace-logic";

interface UseWorkspaceOperationsOptions {
  buildSpineDraft: () => SpineData;
  initialState: BootState;
  setState: Dispatch<SetStateAction<BootState>>;
  sync: (spine: SpineData, moduleId: ModuleId) => void;
}

export function useWorkspaceOperations({
  buildSpineDraft,
  initialState,
  setState,
  sync
}: UseWorkspaceOperationsOptions) {
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [groupName, setGroupName] = useState("");
  const [inviteUser, setInviteUser] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<InviteRole>("member");
  const [inviteResult, setInviteResult] = useState("");
  const [loginUser, setLoginUser] = useState(getBootCredential(initialState.seedAdmin.username));
  const [loginKey, setLoginKey] = useState(getBootCredential(initialState.seedAdmin.accessKey));

  async function hydrate(response: Response) {
    const payload = (await response.json()) as Partial<BootState> & { error?: string };
    if (!response.ok || payload.error) {
      throw new Error(payload.error ?? "Request failed.");
    }

    const next = payload as BootState;
    setState(next);
    sync(next.spine, next.spine.selectedModule);
  }

  async function post(url: string, body?: unknown) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined
    });
  }

  async function refreshState() {
    await hydrate(await fetch("/api/state", { cache: "no-store" }));
  }

  async function runBusyTask(taskName: string, task: () => Promise<void>) {
    setBusy(taskName);
    try {
      await task();
    } finally {
      setBusy("");
    }
  }

  async function save() {
    try {
      await runBusyTask("Saving...", async () => {
        setMessage("");
        await hydrate(await post("/api/save", { spine: buildSpineDraft() }));
        setMessage("contest_main.md updated.");
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    }
  }

  async function run(action: "run-current" | "run-optional" | "rerun-from", moduleId?: ModuleId) {
    try {
      await runBusyTask("Running...", async () => {
        setMessage("");
        await hydrate(await post("/api/run", { action, moduleId }));
        setMessage(action === "rerun-from" ? `Reset from Module-${moduleId}.` : "Module completed and paused.");
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Run failed.");
    }
  }

  async function login() {
    try {
      await runBusyTask("Signing in...", async () => {
        await hydrate(await post("/api/login", { username: loginUser, accessKey: loginKey }));
        setMessage("Signed in.");
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign in failed.");
    }
  }

  async function logout() {
    await runBusyTask("Signing out...", async () => {
      await fetch("/api/logout", { method: "POST" });
      await refreshState();
      setMessage("Signed out.");
    });
  }

  async function createGroup() {
    try {
      await runBusyTask("Creating group...", async () => {
        const res = await post("/api/groups", { action: "create", name: groupName });
        const data = (await res.json()) as { error?: string };
        if (!res.ok || data.error) {
          throw new Error(data.error ?? "Create group failed.");
        }

        await refreshState();
        setGroupName("");
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Create group failed.");
    }
  }

  async function joinGroup(groupId: string) {
    try {
      await runBusyTask("Joining group...", async () => {
        const res = await post("/api/groups", { action: "join", groupId });
        const data = (await res.json()) as { error?: string };
        if (!res.ok || data.error) {
          throw new Error(data.error ?? "Join group failed.");
        }

        await refreshState();
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Join group failed.");
    }
  }

  async function issueKey() {
    try {
      await runBusyTask("Issuing key...", async () => {
        const res = await post("/api/invite", { username: inviteUser, displayName: inviteName, role: inviteRole });
        const data = (await res.json()) as { error?: string; user?: { username: string }; accessKey?: string };
        if (!res.ok || data.error || !data.user || !data.accessKey) {
          throw new Error(data.error ?? "Issue key failed.");
        }

        setInviteResult(`${data.user.username} / ${data.accessKey}`);
        setInviteUser("");
        setInviteName("");
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Issue key failed.");
    }
  }

  return {
    busy,
    createGroup,
    groupName,
    inviteName,
    inviteResult,
    inviteRole,
    inviteUser,
    loginKey,
    loginUser,
    message,
    issueKey,
    joinGroup,
    login,
    logout,
    run,
    save,
    setGroupName,
    setInviteName,
    setInviteResult,
    setInviteRole,
    setInviteUser,
    setLoginKey,
    setLoginUser,
    setMessage
  };
}
