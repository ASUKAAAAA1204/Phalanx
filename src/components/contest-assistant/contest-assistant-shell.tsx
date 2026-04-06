"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  FileClock,
  History,
  KeyRound,
  Loader2,
  LogOut,
  Play,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  autoRun,
  continueWorkflow,
  createInvite,
  getWorkspace,
  login,
  rerunFrom,
  runOptionalModule,
  saveWorkspace,
} from "@/lib/contest-api";
import { ContestDocument, ModuleId, WorkspaceResponse } from "@/lib/contest-types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const TOKEN_KEY = "phalanx.access-token";
const NAV_MODULES = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
];
const REQUIRED_FLOW = ["01", "02", "03", "04", "05", "06", "07", "08", "13", "09"];

interface DraftState {
  contestName: string;
  contestTrack: string;
  globalVariablesText: string;
  assumptionsText: string;
  innovationText: string;
  paperContent: string;
  moduleContent: string;
  mode: "quick" | "quality";
  provider: "mock" | "gemini" | "openai-compatible";
  model: string;
  baseUrl: string;
  temperature: string;
}

interface LoginState {
  username: string;
  displayName: string;
  inviteCode: string;
}

function createReservedModule(moduleId: string) {
  return {
    module_id: moduleId,
    name: `Module-${moduleId} 预留位`,
    short_name: "预留",
    description: "该模块当前不在本轮主流程中，仅保留导航占位。",
    optional: true,
    status: "optional",
    summary: "当前版本未启用该模块。",
    content: "该模块在当前规格里未启用。请按主流程优先推进。",
    thought_brief: "预留模块，不参与当前主流程。",
    thought_detail: "保留导航位是为了兼容项目全局模块编号，但当前实现只激活核心链路和可选 Module-15。",
    updated_at: null,
  };
}

function buildDraft(document: ContestDocument, moduleId: string): DraftState {
  const moduleRecord = document.modules[moduleId] ?? createReservedModule(moduleId);
  const config = document.model_configs[moduleId] ?? {
    provider: "mock",
    model: "gemini-2.5-flash-lite",
    base_url: "",
    temperature: 0.2,
  };

  return {
    contestName: document.contest_profile.contest_name,
    contestTrack: document.contest_profile.contest_track,
    globalVariablesText: JSON.stringify(document.global_variables, null, 2),
    assumptionsText: document.assumptions.join("\n"),
    innovationText: document.innovation_points.join("\n"),
    paperContent: document.paper_content,
    moduleContent: moduleRecord.content,
    mode: document.workflow.mode,
    provider: config.provider,
    model: config.model,
    baseUrl: config.base_url ?? "",
    temperature: String(config.temperature),
  };
}

function draftSignature(draft: DraftState) {
  return JSON.stringify(draft);
}

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((item) => item.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

export function ContestAssistantShell() {
  const [token, setToken] = useState("");
  const [workspace, setWorkspace] = useState<WorkspaceResponse | null>(null);
  const [selectedModule, setSelectedModule] = useState<ModuleId>("01");
  const [draft, setDraft] = useState<DraftState | null>(null);
  const [baseline, setBaseline] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loginState, setLoginState] = useState<LoginState>({ username: "", displayName: "", inviteCode: "" });
  const [inviteLabel, setInviteLabel] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member">("member");
  const [latestInvite, setLatestInvite] = useState("");

  useEffect(() => {
    const storedToken = window.localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setLoading(false);
      return;
    }

    const persistedToken = storedToken;
    let cancelled = false;

    async function bootstrap() {
      setLoading(true);
      try {
        const nextWorkspace = await getWorkspace(persistedToken);
        if (cancelled) return;
        setToken(persistedToken);
        window.localStorage.setItem(TOKEN_KEY, persistedToken);
        hydrateWorkspace(nextWorkspace, nextWorkspace.document.workflow.selected_module);
        setMessage("");
      } catch (error) {
        if (cancelled) return;
        window.localStorage.removeItem(TOKEN_KEY);
        setToken("");
        setWorkspace(null);
        setDraft(null);
        setMessage(error instanceof Error ? error.message : "加载工作台失败。");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshWorkspace(nextToken: string, preferredModule?: string) {
    setLoading(true);
    try {
      const nextWorkspace = await getWorkspace(nextToken);
      setToken(nextToken);
      window.localStorage.setItem(TOKEN_KEY, nextToken);
      hydrateWorkspace(nextWorkspace, preferredModule ?? nextWorkspace.document.workflow.selected_module);
      setMessage("");
    } catch (error) {
      window.localStorage.removeItem(TOKEN_KEY);
      setToken("");
      setWorkspace(null);
      setDraft(null);
      setMessage(error instanceof Error ? error.message : "加载工作台失败。");
    } finally {
      setLoading(false);
    }
  }

  function hydrateWorkspace(nextWorkspace: WorkspaceResponse, moduleId: string) {
    const safeModule = nextWorkspace.document.modules[moduleId] ? moduleId : nextWorkspace.document.workflow.selected_module;
    const nextDraft = buildDraft(nextWorkspace.document, safeModule);
    setWorkspace(nextWorkspace);
    setSelectedModule(safeModule);
    setDraft(nextDraft);
    setBaseline(draftSignature(nextDraft));
  }

  function logout() {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setWorkspace(null);
    setDraft(null);
    setLatestInvite("");
    setMessage("");
  }

  async function handleLogin() {
    setBusy(true);
    try {
      const response = await login({
        username: loginState.username,
        display_name: loginState.displayName,
        invite_code: loginState.inviteCode,
      });
      await refreshWorkspace(response.token);
      setLoginState({ username: "", displayName: "", inviteCode: "" });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "登录失败。");
    } finally {
      setBusy(false);
    }
  }

  function selectModule(moduleId: string) {
    if (!workspace || !draft) {
      return;
    }
    const nextDraft = buildDraft(workspace.document, moduleId);
    const dirty = draftSignature(draft) !== baseline;
    if (dirty && !window.confirm("当前模块有未保存修改，切换后将丢弃本地草稿。继续吗？")) {
      return;
    }
    setSelectedModule(moduleId);
    setDraft(nextDraft);
    setBaseline(draftSignature(nextDraft));
    setMessage("");
  }

  const dirty = Boolean(draft && draftSignature(draft) !== baseline);
  const implementedModule = workspace?.document.modules[selectedModule];
  const activeModule = implementedModule ?? createReservedModule(selectedModule);
  const isReserved = !implementedModule;
  const isOptionalSelected = Boolean(implementedModule?.optional);
  const canSave = Boolean(workspace && draft && !busy && !isReserved);
  const canContinue = Boolean(workspace && draft && !busy && !dirty);
  const canRerun = Boolean(workspace && draft && !busy && !dirty && REQUIRED_FLOW.includes(selectedModule));
  const canRunOptional = Boolean(workspace && draft && !busy && !dirty && isOptionalSelected);

  async function persistDraft() {
    if (!workspace || !draft || !token || isReserved) {
      return;
    }

    let globalVariables: Record<string, string>;
    try {
      globalVariables = JSON.parse(draft.globalVariablesText || "{}");
    } catch {
      setMessage("全局变量 JSON 无法解析，请先修正。");
      return;
    }

    setBusy(true);
    try {
      const nextWorkspace = await saveWorkspace(token, {
        selected_module: selectedModule,
        contest_name: draft.contestName,
        contest_track: draft.contestTrack,
        global_variables: globalVariables,
        assumptions: splitLines(draft.assumptionsText),
        innovation_points: splitLines(draft.innovationText),
        paper_content: draft.paperContent,
        module_content: draft.moduleContent,
        mode: draft.mode,
        selected_model_config: {
          provider: draft.provider,
          model: draft.model,
          base_url: draft.baseUrl || null,
          temperature: Number(draft.temperature) || 0.2,
        },
      });
      hydrateWorkspace(nextWorkspace, selectedModule);
      setMessage("已保存到 contest_main.md。\n");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存失败。");
    } finally {
      setBusy(false);
    }
  }

  async function handleContinue() {
    if (!token) return;
    setBusy(true);
    try {
      const nextWorkspace = await continueWorkflow(token);
      hydrateWorkspace(nextWorkspace, nextWorkspace.document.workflow.selected_module);
      setMessage(`已执行主流程下一步：Module-${nextWorkspace.document.workflow.last_completed_module ?? nextWorkspace.document.workflow.current_step}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "继续下一步失败。");
    } finally {
      setBusy(false);
    }
  }

  async function handleAutoRun() {
    if (!token) return;
    setBusy(true);
    try {
      const nextWorkspace = await autoRun(token);
      hydrateWorkspace(nextWorkspace, nextWorkspace.document.workflow.selected_module);
      setMessage("自动流程已执行一轮并暂停，等待人工检查。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "自动运行失败。");
    } finally {
      setBusy(false);
    }
  }

  async function handleRerun() {
    if (!token) return;
    setBusy(true);
    try {
      const nextWorkspace = await rerunFrom(token, selectedModule);
      hydrateWorkspace(nextWorkspace, selectedModule);
      setMessage(`已从 Module-${selectedModule} 起重置后续主流程。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "重置后续流程失败。");
    } finally {
      setBusy(false);
    }
  }

  async function handleOptionalRun() {
    if (!token) return;
    setBusy(true);
    try {
      const nextWorkspace = await runOptionalModule(token, selectedModule);
      hydrateWorkspace(nextWorkspace, selectedModule);
      setMessage(`已执行可选模块 Module-${selectedModule}。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "执行可选模块失败。");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateInvite() {
    if (!token) return;
    setBusy(true);
    try {
      const result = await createInvite(token, { label: inviteLabel, role: inviteRole });
      setLatestInvite(result.code);
      await refreshWorkspace(token, selectedModule);
      setInviteLabel("");
      setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "生成邀请码失败。");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#130f0d] text-stone-100">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
      </main>
    );
  }

  if (!workspace || !draft) {
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(103,232,249,0.18),_transparent_28%),linear-gradient(135deg,_#120f0c,_#1a1714_45%,_#0d0b0a)] px-6 py-10 text-stone-100">
        <div className="mx-auto max-w-xl">
          <Card className="p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-2xl bg-cyan-300/15 p-3 text-cyan-200">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-stone-500">Private Access</p>
                <h1 className="text-3xl font-semibold tracking-tight text-stone-50">AI参赛助手 Web平台</h1>
              </div>
            </div>
            <p className="mb-6 text-sm leading-6 text-stone-400">
              使用管理员下发的邀请码进入系统。所有模块结果都只会回写到同一个 <code className="rounded bg-stone-900 px-1 py-0.5">contest_main.md</code>。
            </p>
            <div className="space-y-4">
              <Field label="用户名">
                <Input value={loginState.username} onChange={(event) => setLoginState((current) => ({ ...current, username: event.target.value }))} placeholder="team_alpha" />
              </Field>
              <Field label="显示名称">
                <Input value={loginState.displayName} onChange={(event) => setLoginState((current) => ({ ...current, displayName: event.target.value }))} placeholder="张三 / Team Alpha" />
              </Field>
              <Field label="邀请码">
                <Input value={loginState.inviteCode} onChange={(event) => setLoginState((current) => ({ ...current, inviteCode: event.target.value }))} placeholder="管理员发给你的访问码" />
              </Field>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <Button onClick={handleLogin} disabled={busy} className="w-full">
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}登录并载入主文件
              </Button>
            </div>
            {message ? <p className="mt-4 text-sm text-amber-200">{message}</p> : null}
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(103,232,249,0.15),_transparent_22%),radial-gradient(circle_at_bottom_left,_rgba(251,191,36,0.12),_transparent_20%),linear-gradient(135deg,_#130f0d,_#1a1714_45%,_#0d0b0a)] px-4 pb-32 pt-4 text-stone-100 md:px-6">
      <div className="mx-auto flex max-w-[1880px] flex-col gap-4">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.35em] text-stone-500">
                <span>Single File Spine</span>
                <span>•</span>
                <span>{workspace.document.project_id}</span>
              </div>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-50">
                {workspace.document.contest_profile.workspace_title}
              </h1>
              <p className="mt-2 text-sm text-stone-400">
                主流程严格串行：{REQUIRED_FLOW.join(" → ")}。当前待执行模块：
                <span className="font-semibold text-cyan-200"> Module-{workspace.document.workflow.current_step}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{workspace.user.display_name}</Badge>
              <Badge className="border-cyan-400/40 text-cyan-200">{workspace.user.role === "admin" ? "管理员" : "成员"}</Badge>
              <Badge className="border-amber-400/40 text-amber-200">{workspace.document.workflow.mode === "quick" ? "快速模式" : "高质量模式"}</Badge>
              {workspace.document.workflow.auto_run_armed ? <Badge className="border-fuchsia-400/40 text-fuchsia-200">自动流程已挂起</Badge> : null}
              <Button variant="ghost" onClick={logout}><LogOut className="mr-2 h-4 w-4" />退出</Button>
            </div>
          </div>
        </Card>

        <section className="grid gap-4 xl:grid-cols-[260px,minmax(0,1fr),360px]">
          <Card className="h-fit xl:sticky xl:top-4">
            <div className="mb-4 flex items-center gap-2">
              <Bot className="h-4 w-4 text-cyan-300" />
              <p className="text-sm font-semibold text-stone-200">模块导航</p>
            </div>
            <p className="mb-4 text-xs leading-5 text-stone-500">左侧按 01-15 全量列出，预留模块不会进入当前主流程。</p>
            <div className="space-y-2">
              {NAV_MODULES.map((moduleId) => {
                const moduleRecord = workspace.document.modules[moduleId] ?? createReservedModule(moduleId);
                const isCurrent = workspace.document.workflow.current_step === moduleId;
                const isSelected = selectedModule === moduleId;
                return (
                  <button
                    key={moduleId}
                    type="button"
                    onClick={() => selectModule(moduleId)}
                    className={cn(
                      "w-full rounded-2xl border px-3 py-3 text-left transition",
                      isSelected ? "border-cyan-300 bg-cyan-300/10" : "border-stone-800 bg-stone-950/40 hover:border-stone-700",
                      isCurrent ? "shadow-[0_0_0_1px_rgba(103,232,249,0.35)]" : ""
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-stone-100">Module-{moduleId}</p>
                        <p className="mt-1 text-xs text-stone-500">{moduleRecord.short_name}</p>
                      </div>
                      <Badge className={cn(isCurrent ? "border-cyan-400/40 text-cyan-200" : "text-stone-400")}>{isCurrent ? "当前步骤" : moduleRecord.status === "completed" ? "已完成" : moduleRecord.status === "optional" ? "预留" : "待执行"}</Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-2xl font-semibold text-stone-50">Module-{selectedModule}</p>
                    {isReserved ? <Badge>预留</Badge> : null}
                    {activeModule.optional ? <Badge className="border-amber-400/40 text-amber-200">可选</Badge> : null}
                  </div>
                  <p className="mt-2 text-sm text-stone-400">{activeModule.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                  <span>最后更新时间：{activeModule.updated_at ?? "未执行"}</span>
                </div>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <Field label="比赛名称">
                  <Input value={draft.contestName} onChange={(event) => setDraft((current) => current ? { ...current, contestName: event.target.value } : current)} />
                </Field>
                <Field label="赛道 / 方向">
                  <Input value={draft.contestTrack} onChange={(event) => setDraft((current) => current ? { ...current, contestTrack: event.target.value } : current)} />
                </Field>
                <Field label="默认运行模式">
                  <select
                    className="h-11 w-full rounded-xl border border-stone-700 bg-stone-900/80 px-3 text-sm text-stone-100 outline-none focus:border-cyan-300"
                    value={draft.mode}
                    onChange={(event) => setDraft((current) => current ? { ...current, mode: event.target.value as "quick" | "quality" } : current)}
                  >
                    <option value="quick">快速模式</option>
                    <option value="quality">高质量模式（仅评审时触发多 Agent Review）</option>
                  </select>
                </Field>
                <Field label="模型提供方">
                  <select
                    className="h-11 w-full rounded-xl border border-stone-700 bg-stone-900/80 px-3 text-sm text-stone-100 outline-none focus:border-cyan-300"
                    value={draft.provider}
                    onChange={(event) => setDraft((current) => current ? { ...current, provider: event.target.value as DraftState["provider"] } : current)}
                  >
                    <option value="mock">Mock Fast</option>
                    <option value="gemini">Gemini</option>
                    <option value="openai-compatible">OpenAI Compatible</option>
                  </select>
                </Field>
                <Field label="模型名称">
                  <Input value={draft.model} onChange={(event) => setDraft((current) => current ? { ...current, model: event.target.value } : current)} />
                </Field>
                <Field label="Base URL（OpenAI 兼容模型可选）">
                  <Input value={draft.baseUrl} onChange={(event) => setDraft((current) => current ? { ...current, baseUrl: event.target.value } : current)} placeholder="https://api.groq.com/openai/v1" />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="当前模块内容">
                  <Textarea
                    className="min-h-[340px]"
                    value={draft.moduleContent}
                    readOnly={isReserved}
                    onChange={(event) => setDraft((current) => current ? { ...current, moduleContent: event.target.value } : current)}
                  />
                </Field>
              </div>
            </Card>

            <div className="grid gap-4 xl:grid-cols-2">
              <Card>
                <Field label="全局变量 JSON">
                  <Textarea
                    className="min-h-[220px] font-mono text-xs"
                    value={draft.globalVariablesText}
                    onChange={(event) => setDraft((current) => current ? { ...current, globalVariablesText: event.target.value } : current)}
                  />
                </Field>
              </Card>
              <Card>
                <Field label="核心假设（每行一条）">
                  <Textarea
                    className="min-h-[220px]"
                    value={draft.assumptionsText}
                    onChange={(event) => setDraft((current) => current ? { ...current, assumptionsText: event.target.value } : current)}
                  />
                </Field>
              </Card>
              <Card>
                <Field label="创新点与量化描述（每行一条）">
                  <Textarea
                    className="min-h-[220px]"
                    value={draft.innovationText}
                    onChange={(event) => setDraft((current) => current ? { ...current, innovationText: event.target.value } : current)}
                  />
                </Field>
              </Card>
              <Card>
                <Field label="完整论文内容">
                  <Textarea
                    className="min-h-[220px]"
                    value={draft.paperContent}
                    onChange={(event) => setDraft((current) => current ? { ...current, paperContent: event.target.value } : current)}
                  />
                </Field>
              </Card>
            </div>
          </div>

          <div className="space-y-4 xl:sticky xl:top-4 xl:h-fit">
            <Card>
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-300" />
                <p className="text-sm font-semibold text-stone-200">Spine 摘要</p>
              </div>
              <div className="space-y-3 text-sm text-stone-300">
                <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-3">
                  <p className="text-xs uppercase tracking-[0.25em] text-stone-500">当前摘要</p>
                  <p className="mt-2 leading-6">{activeModule.summary}</p>
                </div>
                <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-3">
                  <p className="text-xs uppercase tracking-[0.25em] text-stone-500">AI 思考简洁版</p>
                  <p className="mt-2 leading-6">{activeModule.thought_brief}</p>
                  <details className="mt-3 rounded-xl border border-stone-800 bg-black/20 p-3">
                    <summary className="cursor-pointer text-sm text-stone-200">展开详细说明</summary>
                    <p className="mt-3 text-sm leading-6 text-stone-400">{activeModule.thought_detail}</p>
                  </details>
                </div>
                <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-3">
                  <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-stone-500">
                    <History className="h-3.5 w-3.5" />最近 5 条修改
                  </div>
                  <div className="space-y-2 text-sm text-stone-400">
                    {workspace.document.history.map((item) => (
                      <p key={item}>{item}</p>
                    ))}
                  </div>
                </div>
                <details className="rounded-2xl border border-stone-800 bg-stone-900/60 p-3">
                  <summary className="cursor-pointer text-xs uppercase tracking-[0.25em] text-stone-500">查看 contest_main.md 摘录</summary>
                  <pre className="mt-3 max-h-[280px] overflow-auto whitespace-pre-wrap rounded-xl bg-black/30 p-3 text-xs leading-6 text-stone-300">
                    {workspace.markdown}
                  </pre>
                </details>
              </div>
            </Card>

            {workspace.user.role === "admin" ? (
              <Card>
                <div className="mb-3 flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-amber-300" />
                  <p className="text-sm font-semibold text-stone-200">邀请码管理</p>
                </div>
                <div className="space-y-3">
                  <Field label="用途备注">
                    <Input value={inviteLabel} onChange={(event) => setInviteLabel(event.target.value)} placeholder="例如：校队成员 / 指导老师" />
                  </Field>
                  <Field label="角色">
                    <select className="h-11 w-full rounded-xl border border-stone-700 bg-stone-900/80 px-3 text-sm text-stone-100 outline-none focus:border-cyan-300" value={inviteRole} onChange={(event) => setInviteRole(event.target.value as "admin" | "member")}>
                      <option value="member">成员</option>
                      <option value="admin">管理员</option>
                    </select>
                  </Field>
                  <Button variant="secondary" disabled={busy} onClick={handleCreateInvite} className="w-full">
                    生成邀请码
                  </Button>
                  {latestInvite ? (
                    <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">
                      <p className="font-semibold">最新邀请码</p>
                      <p className="mt-2 break-all font-mono text-xs">{latestInvite}</p>
                    </div>
                  ) : null}
                </div>
              </Card>
            ) : null}
          </div>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-stone-800 bg-stone-950/95 px-4 py-3 backdrop-blur md:px-6">
        <div className="mx-auto flex max-w-[1880px] flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3 text-sm text-stone-400">
            {busy ? <Loader2 className="h-4 w-4 animate-spin text-cyan-300" /> : <FileClock className="h-4 w-4 text-cyan-300" />}
            <span>{message || (dirty ? "当前有未保存修改。" : "主文件已同步，可以执行下一步。")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" disabled={!canSave} onClick={persistDraft}>
              <Save className="mr-2 h-4 w-4" />保存到主文件
            </Button>
            <Button disabled={!canContinue || isReserved} onClick={handleContinue}>
              <ArrowRight className="mr-2 h-4 w-4" />继续下一步
            </Button>
            <Button variant="ghost" disabled={!canContinue || isReserved} onClick={handleAutoRun}>
              <Play className="mr-2 h-4 w-4" />一键自动运行
            </Button>
            {canRunOptional ? (
              <Button variant="ghost" onClick={handleOptionalRun}>
                <Sparkles className="mr-2 h-4 w-4" />运行可选模块
              </Button>
            ) : null}
            <Button variant="danger" disabled={!canRerun} onClick={handleRerun}>
              <AlertTriangle className="mr-2 h-4 w-4" />从此处重新运行后续
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium uppercase tracking-[0.3em] text-stone-500">{label}</span>
      {children}
    </label>
  );
}






