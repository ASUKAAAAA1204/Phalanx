"use client";

import { useMemo, useState } from "react";
import { MODEL_PRESETS, REQUIRED_MODULES, OPTIONAL_MODULE_DEFINITIONS } from "@/lib/modules/definitions";
import { ModelProvider, ModuleId, OPTIONAL_MODULES, SpineData } from "@/lib/spine/types";
import { EditorPane } from "./editor-pane";
import { InspectorPane } from "./inspector-pane";
import { LoginScreen } from "./login-screen";
import { ModuleSidebar } from "./module-sidebar";
import { WorkspaceFooter } from "./workspace-footer";
import { WorkspaceHeader } from "./workspace-header";
import { BootState, InviteRole } from "./workspace-types";

export function WorkspaceShell({ initialState }: { initialState: BootState }) {
  const bootWithSeed = process.env.NODE_ENV !== "production";
  const [state, setState] = useState(initialState);
  const [selected, setSelected] = useState<ModuleId>(initialState.spine.selectedModule);
  const [moduleText, setModuleText] = useState(initialState.spine.moduleSections[initialState.spine.selectedModule]);
  const [paperText, setPaperText] = useState(initialState.spine.paperContent);
  const [assumptions, setAssumptions] = useState(initialState.spine.coreAssumptions.join("\n"));
  const [innovations, setInnovations] = useState(initialState.spine.innovations.join("\n"));
  const [variables, setVariables] = useState(JSON.stringify(initialState.spine.globalVariables, null, 2));
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [groupName, setGroupName] = useState("");
  const [inviteUser, setInviteUser] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<InviteRole>("member");
  const [inviteResult, setInviteResult] = useState("");
  const [loginUser, setLoginUser] = useState(bootWithSeed ? initialState.seedAdmin.username : "");
  const [loginKey, setLoginKey] = useState(bootWithSeed ? initialState.seedAdmin.accessKey : "");

  const selectedDefinition = useMemo(() => {
    const definition = REQUIRED_MODULES.find((module) => module.id === selected) ??
      OPTIONAL_MODULE_DEFINITIONS.find((module) => module.id === selected);

    if (!definition) {
      throw new Error(`Unknown module ${selected}`);
    }

    return definition;
  }, [selected]);
  const summary = state.spine.moduleSummaries[selected];
  const thought = state.spine.thoughtSummaries[selected];
  const activeGroup = state.groups.find((group) => group.id === state.spine.groupId);
  const progress = useMemo(() => {
    const done = REQUIRED_MODULES.filter((item) => state.spine.moduleSummaries[item.id].status === "completed").length;
    return Math.round((done / REQUIRED_MODULES.length) * 100);
  }, [state.spine.moduleSummaries]);
  const baseAssumptions = useMemo(() => state.spine.coreAssumptions.join("\n"), [state.spine.coreAssumptions]);
  const baseInnovations = useMemo(() => state.spine.innovations.join("\n"), [state.spine.innovations]);
  const baseVariables = useMemo(() => JSON.stringify(state.spine.globalVariables, null, 2), [state.spine.globalVariables]);
  const variablesError = useMemo(() => {
    try {
      JSON.parse(variables);
      return "";
    } catch (error) {
      return error instanceof Error ? error.message : "Invalid JSON";
    }
  }, [variables]);
  const isDirty =
    moduleText !== state.spine.moduleSections[selected] ||
    paperText !== state.spine.paperContent ||
    assumptions !== baseAssumptions ||
    innovations !== baseInnovations ||
    variables !== baseVariables;
  const canSave = !busy && !variablesError;
  const canContinue = !busy && !variablesError && !isDirty;
  const canRerun = !busy && !OPTIONAL_MODULES.includes(selected as (typeof OPTIONAL_MODULES)[number]) && !isDirty;
  const messageIsError = /failed|error|invalid|save local edits/i.test(message);

  function sync(spine: SpineData, moduleId: ModuleId) {
    setSelected(moduleId);
    setModuleText(spine.moduleSections[moduleId]);
    setPaperText(spine.paperContent);
    setAssumptions(spine.coreAssumptions.join("\n"));
    setInnovations(spine.innovations.join("\n"));
    setVariables(JSON.stringify(spine.globalVariables, null, 2));
  }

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

  function updateModelConfig(patch: Partial<SpineData["modelConfigs"][ModuleId]>) {
    setState((current) => ({
      ...current,
      spine: {
        ...current.spine,
        modelConfigs: {
          ...current.spine.modelConfigs,
          [selected]: {
            ...current.spine.modelConfigs[selected],
            ...patch
          }
        }
      }
    }));
  }

  function buildDraftSpine() {
    const spine = structuredClone(state.spine);
    spine.selectedModule = selected;
    spine.moduleSections[selected] = moduleText;
    spine.paperContent = paperText;
    spine.coreAssumptions = lines(assumptions);
    spine.innovations = lines(innovations);
    spine.globalVariables = JSON.parse(variables) as Record<string, string>;
    return spine;
  }

  function guardRun() {
    if (variablesError) {
      setMessage(`Fix variable JSON before continuing: ${variablesError}`);
      return false;
    }

    if (isDirty) {
      setMessage("Save local edits to contest_main.md before continuing.");
      return false;
    }

    return true;
  }

  function selectModule(nextModule: ModuleId) {
    if (nextModule === selected) {
      return;
    }

    if (
      isDirty &&
      !window.confirm("Current edits are not saved yet. Switch modules and discard local edits in this pane?")
    ) {
      return;
    }

    sync(state.spine, nextModule);
    setMessage("");
  }

  async function save() {
    try {
      setBusy("Saving...");
      setMessage("");
      await hydrate(await post("/api/save", { spine: buildDraftSpine() }));
      setMessage("contest_main.md updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setBusy("");
    }
  }

  async function run(action: "run-current" | "run-optional" | "rerun-from", moduleId?: ModuleId) {
    if (!guardRun()) {
      return;
    }

    try {
      setBusy("Running...");
      setMessage("");
      await hydrate(await post("/api/run", { action, moduleId }));
      setMessage(action === "rerun-from" ? `Reset from Module-${moduleId}.` : "Module completed and paused.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Run failed.");
    } finally {
      setBusy("");
    }
  }

  async function login() {
    try {
      setBusy("Signing in...");
      await hydrate(await post("/api/login", { username: loginUser, accessKey: loginKey }));
      setMessage("Signed in.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign in failed.");
    } finally {
      setBusy("");
    }
  }

  async function logout() {
    setBusy("Signing out...");
    await fetch("/api/logout", { method: "POST" });
    await refreshState();
    setBusy("");
    setMessage("Signed out.");
  }

  async function createGroup() {
    try {
      setBusy("Creating group...");
      await post("/api/groups", { action: "create", name: groupName }).then(async (res) => {
        const data = (await res.json()) as { error?: string };
        if (!res.ok || data.error) {
          throw new Error(data.error ?? "Create group failed.");
        }
      });
      await refreshState();
      setGroupName("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Create group failed.");
    } finally {
      setBusy("");
    }
  }

  async function joinGroup(groupId: string) {
    try {
      setBusy("Joining group...");
      await post("/api/groups", { action: "join", groupId }).then(async (res) => {
        const data = (await res.json()) as { error?: string };
        if (!res.ok || data.error) {
          throw new Error(data.error ?? "Join group failed.");
        }
      });
      await refreshState();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Join group failed.");
    } finally {
      setBusy("");
    }
  }

  async function issueKey() {
    try {
      setBusy("Issuing key...");
      const res = await post("/api/invite", { username: inviteUser, displayName: inviteName, role: inviteRole });
      const data = (await res.json()) as { error?: string; user?: { username: string }; accessKey?: string };
      if (!res.ok || data.error || !data.user || !data.accessKey) {
        throw new Error(data.error ?? "Issue key failed.");
      }

      setInviteResult(`${data.user.username} / ${data.accessKey}`);
      setInviteUser("");
      setInviteName("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Issue key failed.");
    } finally {
      setBusy("");
    }
  }

  if (!state.sessionUser) {
    return (
      <LoginScreen
        busy={busy}
        loginKey={loginKey}
        loginUser={loginUser}
        message={message}
        onLogin={login}
        onLoginKeyChange={setLoginKey}
        onLoginUserChange={setLoginUser}
        seedAdmin={state.seedAdmin}
      />
    );
  }

  const model = state.spine.modelConfigs[selected];
  const presetKey =
    MODEL_PRESETS.find(
      (preset) =>
        preset.value.provider === model.provider &&
        preset.value.model === model.model &&
        (preset.value.baseUrl ?? "") === (model.baseUrl ?? "")
    )?.key ?? "custom";

  return (
    <main className="phalanx-grid min-h-screen p-4 md:p-6">
      <div className="mx-auto flex w-full max-w-[1820px] flex-col gap-4">
        <WorkspaceHeader
          activeGroupName={activeGroup?.name}
          busy={busy}
          canRun={canContinue}
          currentStep={state.spine.currentStep}
          mode={state.spine.mode}
          onAutoRun={() => run("run-current")}
          onLogout={logout}
          progress={progress}
          projectId={state.spine.projectId}
          userDisplayName={state.sessionUser.displayName}
        />

        <section className="grid gap-4 lg:grid-cols-[280px,minmax(0,1fr),360px]">
          <ModuleSidebar
            currentStep={state.spine.currentStep}
            optionalModules={OPTIONAL_MODULE_DEFINITIONS}
            requiredModules={REQUIRED_MODULES}
            selected={selected}
            summaries={state.spine.moduleSummaries}
            onSelect={selectModule}
          />

          <EditorPane
            assumptions={assumptions}
            innovations={innovations}
            isDirty={isDirty}
            model={model}
            modelPresets={MODEL_PRESETS}
            moduleText={moduleText}
            paperText={paperText}
            presetKey={presetKey}
            selectedDefinition={selectedDefinition}
            variables={variables}
            variablesError={variablesError}
            onAssumptionsChange={setAssumptions}
            onBaseUrlChange={(value) => updateModelConfig({ baseUrl: value || undefined })}
            onInnovationsChange={setInnovations}
            onModelChange={(value) => updateModelConfig({ model: value })}
            onModuleTextChange={setModuleText}
            onPaperTextChange={setPaperText}
            onPresetChange={(value) => {
              const preset = MODEL_PRESETS.find((item) => item.key === value);
              if (preset) {
                updateModelConfig({ ...preset.value });
              }
            }}
            onProviderChange={(value) => updateModelConfig({ provider: value as ModelProvider })}
            onVariablesChange={setVariables}
          />

          <InspectorPane
            activeGroupId={state.spine.groupId}
            activeGroupName={activeGroup?.name}
            adminDisabled={Boolean(busy)}
            currentStep={state.spine.currentStep}
            groupName={groupName}
            groups={state.groups}
            inviteName={inviteName}
            inviteResult={inviteResult}
            inviteRole={inviteRole}
            inviteUser={inviteUser}
            optionalModules={OPTIONAL_MODULE_DEFINITIONS}
            rawMarkdown={state.rawMarkdown}
            runDisabled={!canContinue}
            runDisableReason={canContinue ? undefined : "Save valid local edits before triggering a new run."}
            sessionRole={state.sessionUser.role}
            summary={summary}
            thought={thought}
            onCreateGroup={createGroup}
            onGroupNameChange={setGroupName}
            onInviteNameChange={setInviteName}
            onInviteRoleChange={setInviteRole}
            onInviteUserChange={setInviteUser}
            onIssueKey={issueKey}
            onJoinGroup={joinGroup}
            onRunOptional={(moduleId) => run("run-optional", moduleId)}
          />
        </section>

        <WorkspaceFooter
          busy={busy}
          canContinue={canContinue}
          canRerun={canRerun}
          canSave={canSave}
          displayName={state.sessionUser.displayName}
          isDirty={isDirty}
          message={message}
          messageIsError={messageIsError}
          selectedModule={selected}
          onContinue={() => run("run-current")}
          onRerun={() => run("rerun-from", selected)}
          onSave={save}
        />
      </div>
    </main>
  );
}

function lines(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
