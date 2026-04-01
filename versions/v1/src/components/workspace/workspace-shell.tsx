"use client";

import { useMemo, useState } from "react";
import { ArrowRight, LogOut, Play, RotateCcw, Save } from "lucide-react";
import { MODEL_PRESETS, MODULE_MAP, OPTIONAL_MODULE_DEFINITIONS, REQUIRED_MODULES } from "@/lib/modules/definitions";
import { AppState, ModelProvider, ModuleId, OPTIONAL_MODULES, SpineData } from "@/lib/spine/types";

type BootState = AppState & { rawMarkdown: string; seedAdmin: { username: string; accessKey: string } };
type InviteRole = "member" | "admin";

const box = "rounded-3xl border border-phalanx-copper/10 bg-black/20 p-4";
const input = "w-full rounded-2xl border border-phalanx-copper/15 bg-black/40 px-3 py-2 text-sm text-white outline-none";
const area = `${input} min-h-[140px]`;

export function WorkspaceShell({ initialState }: { initialState: BootState }) {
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
  const [loginUser, setLoginUser] = useState(initialState.seedAdmin.username);
  const [loginKey, setLoginKey] = useState(initialState.seedAdmin.accessKey);

  const selectedDefinition = MODULE_MAP[selected];
  const summary = state.spine.moduleSummaries[selected];
  const thought = state.spine.thoughtSummaries[selected];
  const activeGroup = state.groups.find((group) => group.id === state.spine.groupId);
  const progress = useMemo(() => {
    const done = REQUIRED_MODULES.filter((item) => state.spine.moduleSummaries[item.id].status === "completed").length;
    return Math.round((done / REQUIRED_MODULES.length) * 100);
  }, [state.spine.moduleSummaries]);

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
    if (!response.ok || payload.error) throw new Error(payload.error ?? "Request failed.");
    const next = payload as BootState;
    setState(next);
    sync(next.spine, next.spine.selectedModule);
  }

  async function post(url: string, body?: unknown) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  }

  async function save() {
    try {
      setBusy("Saving...");
      setMessage("");
      const spine = structuredClone(state.spine);
      spine.selectedModule = selected;
      spine.moduleSections[selected] = moduleText;
      spine.paperContent = paperText;
      spine.coreAssumptions = lines(assumptions);
      spine.innovations = lines(innovations);
      spine.globalVariables = JSON.parse(variables) as Record<string, string>;
      await hydrate(await post("/api/save", { spine }));
      setMessage("contest_main.md updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setBusy("");
    }
  }

  async function run(action: "run-current" | "run-optional" | "rerun-from", moduleId?: ModuleId) {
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
    await hydrate(await fetch("/api/state", { cache: "no-store" }));
    setBusy("");
    setMessage("Signed out.");
  }

  async function createGroup() {
    try {
      setBusy("Creating group...");
      await post("/api/groups", { action: "create", name: groupName }).then(async (res) => {
        const data = (await res.json()) as { error?: string };
        if (!res.ok || data.error) throw new Error(data.error ?? "Create group failed.");
      });
      await hydrate(await fetch("/api/state", { cache: "no-store" }));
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
        if (!res.ok || data.error) throw new Error(data.error ?? "Join group failed.");
      });
      await hydrate(await fetch("/api/state", { cache: "no-store" }));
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
      if (!res.ok || data.error || !data.user || !data.accessKey) throw new Error(data.error ?? "Issue key failed.");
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
      <main className="phalanx-grid flex min-h-screen items-center justify-center p-6">
        <section className="panel-shell w-full max-w-xl rounded-3xl p-8">
          <h1 className="font-display text-3xl text-white">AI Contest Assistant</h1>
          <p className="mt-2 text-sm text-slate-300">Private access only.</p>
          <div className="mt-6 grid gap-3">
            <input className={input} value={loginUser} onChange={(e) => setLoginUser(e.target.value)} placeholder="Username" />
            <input className={input} value={loginKey} onChange={(e) => setLoginKey(e.target.value)} placeholder="Access key" />
            <button className="rounded-2xl bg-phalanx-cyan/90 px-4 py-3 font-display text-black" onClick={login}>{busy || "Enter Console"}</button>
            <p className="text-xs text-slate-400">Seed admin: {state.seedAdmin.username} / {state.seedAdmin.accessKey}</p>
            {message ? <p className="text-sm text-rose-300">{message}</p> : null}
          </div>
        </section>
      </main>
    );
  }

  const model = state.spine.modelConfigs[selected];
  const presetKey = MODEL_PRESETS.find((p) => p.value.provider === model.provider && p.value.model === model.model && (p.value.baseUrl ?? "") === (model.baseUrl ?? ""))?.key ?? "custom";

  return (
    <main className="phalanx-grid min-h-screen p-4 md:p-6">
      <div className="mx-auto flex w-full max-w-[1820px] flex-col gap-4">
        <header className="panel-shell rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="panel-title text-xs text-phalanx-copper/80">Phalanx Control Spine</p>
              <h1 className="mt-2 font-display text-3xl text-white">AI Contest Assistant Workspace</h1>
              <p className="mt-2 text-sm text-slate-300">Project {state.spine.projectId} | Current step Module-{state.spine.currentStep}</p>
            </div>
            <div className="flex gap-3">
              <button className="rounded-full border border-phalanx-cyan/30 bg-phalanx-cyan/10 px-4 py-2 text-sm text-phalanx-cyan" onClick={() => run("run-current")}><Play className="mr-2 inline h-4 w-4" />Auto run</button>
              <button className="rounded-full border border-phalanx-copper/20 bg-black/20 px-4 py-2 text-sm text-slate-200" onClick={logout}><LogOut className="mr-2 inline h-4 w-4" />Sign out</button>
            </div>
          </div>
          <div className="mt-4 h-3 rounded-full border border-phalanx-copper/20 bg-black/30 p-1"><div className="h-full rounded-full bg-[linear-gradient(90deg,rgba(115,221,255,0.95),rgba(156,236,255,1),rgba(215,178,131,0.9))]" style={{ width: `${progress}%` }} /></div>
        </header>

        <section className="grid gap-4 lg:grid-cols-[280px,minmax(0,1fr),360px]">
          <aside className="panel-shell rounded-3xl p-4">
            <p className="panel-title mb-3 text-xs text-phalanx-copper/80">Required</p>
            <div className="space-y-2">{REQUIRED_MODULES.map((item) => <button key={item.id} className={`w-full rounded-2xl border px-4 py-3 text-left ${selected === item.id ? "border-phalanx-cyan/60 bg-phalanx-cyan/10" : "border-phalanx-copper/12 bg-black/20"}`} onClick={() => sync(state.spine, item.id)}><div className="font-display text-white">{item.id} | {item.shortName}</div><div className="mt-1 text-xs text-slate-400">{state.spine.moduleSummaries[item.id].summary}</div></button>)}</div>
            <p className="panel-title mb-3 mt-6 text-xs text-phalanx-copper/80">Optional</p>
            <div className="space-y-2">{OPTIONAL_MODULE_DEFINITIONS.map((item) => <button key={item.id} className={`w-full rounded-2xl border px-4 py-3 text-left ${selected === item.id ? "border-phalanx-cyan/60 bg-phalanx-cyan/10" : "border-phalanx-copper/12 bg-black/20"}`} onClick={() => sync(state.spine, item.id)}><div className="font-display text-white">{item.id} | {item.shortName}</div></button>)}</div>
          </aside>

          <section className="panel-shell rounded-3xl p-4">
            <div className="grid gap-4 xl:grid-cols-[1.2fr,1fr]">
              <div className={box}>
                <h2 className="font-display text-2xl text-white">Module-{selected} | {selectedDefinition.name}</h2>
                <p className="mt-2 text-sm text-slate-300">{selectedDefinition.description}</p>
                <textarea className={`${area} mt-4 min-h-[320px]`} value={moduleText} onChange={(e) => setModuleText(e.target.value)} />
                <textarea className={`${area} mt-4 min-h-[280px]`} value={paperText} onChange={(e) => setPaperText(e.target.value)} />
              </div>
              <div className="space-y-4">
                <div className={box}>
                  <p className="panel-title text-xs text-phalanx-copper/80">Model config</p>
                  <select className={`${input} mt-3`} value={presetKey} onChange={(e) => { const p = MODEL_PRESETS.find((x) => x.key === e.target.value); if (p) setState((s) => ({ ...s, spine: { ...s.spine, modelConfigs: { ...s.spine.modelConfigs, [selected]: { ...p.value } } } })); }}><option value="custom">Custom</option>{MODEL_PRESETS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}</select>
                  <select className={`${input} mt-3`} value={model.provider} onChange={(e) => setState((s) => ({ ...s, spine: { ...s.spine, modelConfigs: { ...s.spine.modelConfigs, [selected]: { ...s.spine.modelConfigs[selected], provider: e.target.value as ModelProvider } } } }))}><option value="local">local</option><option value="gemini">gemini</option><option value="openai-compatible">openai-compatible</option></select>
                  <input className={`${input} mt-3`} value={model.model} onChange={(e) => setState((s) => ({ ...s, spine: { ...s.spine, modelConfigs: { ...s.spine.modelConfigs, [selected]: { ...s.spine.modelConfigs[selected], model: e.target.value } } } }))} />
                  <input className={`${input} mt-3`} value={model.baseUrl ?? ""} onChange={(e) => setState((s) => ({ ...s, spine: { ...s.spine, modelConfigs: { ...s.spine.modelConfigs, [selected]: { ...s.spine.modelConfigs[selected], baseUrl: e.target.value || undefined } } } }))} placeholder="Base URL" />
                </div>
                <textarea className={area} value={assumptions} onChange={(e) => setAssumptions(e.target.value)} />
                <textarea className={area} value={innovations} onChange={(e) => setInnovations(e.target.value)} />
                <textarea className={`${area} font-mono`} value={variables} onChange={(e) => setVariables(e.target.value)} />
              </div>
            </div>
          </section>

          <aside className="panel-shell rounded-3xl p-4">
            <div className="space-y-4">
              <div className={box}>
                <p className="panel-title text-xs text-phalanx-copper/80">Summary</p>
                <p className="mt-2 text-sm text-slate-200">Step: Module-{state.spine.currentStep}</p>
                <p className="mt-2 text-sm text-slate-200">Summary: {summary.summary}</p>
                <p className="mt-2 text-sm text-slate-200">Thought: {thought.brief}</p>
                <p className="mt-2 text-xs leading-6 text-slate-400">{thought.detail}</p>
              </div>
              <div className={box}>
                <p className="panel-title text-xs text-phalanx-copper/80">Optional actions</p>
                <div className="mt-3 space-y-2">{OPTIONAL_MODULE_DEFINITIONS.map((item) => <button key={item.id} className="w-full rounded-2xl border border-phalanx-copper/12 bg-black/25 px-4 py-3 text-left text-sm text-white" onClick={() => run("run-optional", item.id)}>Module-{item.id} | {item.shortName}</button>)}</div>
              </div>
              <div className={box}>
                <p className="panel-title text-xs text-phalanx-copper/80">Groups</p>
                <input className={`${input} mt-3`} value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Create group" />
                <button className="mt-3 w-full rounded-2xl border border-phalanx-copper/20 bg-black/30 px-4 py-3 text-sm text-white" onClick={createGroup}>Create and bind</button>
                <p className="mt-3 text-xs text-slate-400">Active: {activeGroup?.name ?? "No group linked"}</p>
                <div className="mt-3 space-y-2">{state.groups.map((group) => <button key={group.id} className="w-full rounded-2xl border border-phalanx-copper/12 bg-black/25 px-4 py-3 text-left text-sm text-white" onClick={() => joinGroup(group.id)}>{group.name} | {group.members.length} member(s)</button>)}</div>
              </div>
              {state.sessionUser.role === "admin" ? <div className={box}><p className="panel-title text-xs text-phalanx-copper/80">Admin invite</p><input className={`${input} mt-3`} value={inviteUser} onChange={(e) => setInviteUser(e.target.value)} placeholder="Username" /><input className={`${input} mt-3`} value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="Display name" /><select className={`${input} mt-3`} value={inviteRole} onChange={(e) => setInviteRole(e.target.value as InviteRole)}><option value="member">member</option><option value="admin">admin</option></select><button className="mt-3 w-full rounded-2xl border border-phalanx-copper/20 bg-black/30 px-4 py-3 text-sm text-white" onClick={issueKey}>Issue access key</button>{inviteResult ? <p className="mt-2 text-xs text-phalanx-cyan">{inviteResult}</p> : null}</div> : null}
              <div className={box}><p className="panel-title text-xs text-phalanx-copper/80">Raw contest_main.md</p><pre className="scrollbar-thin mt-3 max-h-[280px] overflow-auto rounded-2xl border border-phalanx-copper/12 bg-black/35 p-3 text-xs leading-6 text-slate-300">{state.rawMarkdown}</pre></div>
            </div>
          </aside>
        </section>

        <footer className="panel-shell sticky bottom-4 rounded-3xl px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-slate-200">{state.sessionUser.displayName} | Module-{selected}</span>
            <div className="flex flex-wrap gap-3">
              <button className="rounded-2xl bg-phalanx-copper/90 px-4 py-3 font-display text-sm text-black" onClick={save}><Save className="mr-2 inline h-4 w-4" />Save</button>
              <button className="rounded-2xl bg-phalanx-cyan/90 px-4 py-3 font-display text-sm text-black" onClick={() => run("run-current")}><ArrowRight className="mr-2 inline h-4 w-4" />Continue</button>
              <button className="rounded-2xl border border-phalanx-copper/20 bg-black/30 px-4 py-3 font-display text-sm text-white" disabled={OPTIONAL_MODULES.includes(selected as (typeof OPTIONAL_MODULES)[number])} onClick={() => run("rerun-from", selected)}><RotateCcw className="mr-2 inline h-4 w-4" />Rerun from here</button>
            </div>
          </div>
          {message ? <p className="mt-3 text-sm text-phalanx-cyan">{message}</p> : null}
        </footer>
      </div>
    </main>
  );
}

function lines(value: string) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}
