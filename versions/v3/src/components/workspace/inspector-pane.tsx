"use client";

import { GroupRecord, ModuleDefinition, ModuleId, ModuleSummary, ThoughtSummary } from "@/lib/spine/types";
import { InviteRole } from "./workspace-types";
import {
  boxClass,
  chipClass,
  ghostButtonClass,
  helperTextClass,
  inputClass,
  labelClass,
  subtleButtonClass
} from "./ui";

interface InspectorPaneProps {
  activeGroupId?: string;
  activeGroupName?: string;
  adminDisabled: boolean;
  currentStep: string;
  groupName: string;
  groups: GroupRecord[];
  inviteName: string;
  inviteResult: string;
  inviteRole: InviteRole;
  inviteUser: string;
  optionalModules: ModuleDefinition[];
  rawMarkdown: string;
  runDisabled: boolean;
  runDisableReason?: string;
  sessionRole: "admin" | "member";
  summary: ModuleSummary;
  thought: ThoughtSummary;
  onCreateGroup: () => void;
  onGroupNameChange: (value: string) => void;
  onInviteNameChange: (value: string) => void;
  onInviteRoleChange: (value: InviteRole) => void;
  onInviteUserChange: (value: string) => void;
  onIssueKey: () => void;
  onJoinGroup: (groupId: string) => void;
  onRunOptional: (moduleId: ModuleId) => void;
}

export function InspectorPane({
  activeGroupId,
  activeGroupName,
  adminDisabled,
  currentStep,
  groupName,
  groups,
  inviteName,
  inviteResult,
  inviteRole,
  inviteUser,
  optionalModules,
  rawMarkdown,
  runDisabled,
  runDisableReason,
  sessionRole,
  summary,
  thought,
  onCreateGroup,
  onGroupNameChange,
  onInviteNameChange,
  onInviteRoleChange,
  onInviteUserChange,
  onIssueKey,
  onJoinGroup,
  onRunOptional
}: InspectorPaneProps) {
  return (
    <aside className="panel-shell rounded-3xl p-4">
      <div className="space-y-4">
        <div className={boxClass}>
          <p className="panel-title text-xs text-phalanx-copper/80">Spine summary</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className={`${chipClass} border-phalanx-cyan/20 bg-phalanx-cyan/10 text-phalanx-cyan`}>
              Step Module-{currentStep}
            </span>
            {activeGroupName ? (
              <span className={`${chipClass} border-white/10 bg-white/5 text-slate-200`}>
                Group {activeGroupName}
              </span>
            ) : null}
          </div>
          <p className="mt-3 text-sm text-slate-200">Summary: {summary.summary}</p>
        </div>

        <div className={boxClass}>
          <p className="panel-title text-xs text-phalanx-copper/80">AI thought snapshot</p>
          <p className="mt-3 text-sm leading-6 text-slate-200">{thought.brief}</p>
          <details className="mt-3 rounded-2xl border border-phalanx-copper/12 bg-black/20 p-3">
            <summary className="cursor-pointer text-sm text-phalanx-cyan">Expand detail</summary>
            <p className="mt-3 text-xs leading-6 text-slate-400">{thought.detail}</p>
          </details>
        </div>

        <div className={boxClass}>
          <div className="flex items-center justify-between gap-3">
            <p className="panel-title text-xs text-phalanx-copper/80">Optional actions</p>
            {runDisableReason ? <span className="text-[11px] text-slate-400">{runDisableReason}</span> : null}
          </div>
          <div className="mt-3 space-y-2">
            {optionalModules.map((module) => (
              <button
                key={module.id}
                className={ghostButtonClass}
                disabled={runDisabled}
                onClick={() => onRunOptional(module.id)}
                title={runDisabled ? runDisableReason : `Run Module-${module.id}`}
              >
                Module-{module.id} | {module.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className={boxClass}>
          <p className="panel-title text-xs text-phalanx-copper/80">Groups</p>
          <p className={helperTextClass}>Create a group to share the same contest spine and progress checkpoints.</p>
          <div className="mt-3">
            <label className={labelClass} htmlFor="group-name">
              New group name
            </label>
            <input
              id="group-name"
              className={inputClass}
              value={groupName}
              onChange={(event) => onGroupNameChange(event.target.value)}
              placeholder="Create group"
            />
          </div>
          <button
            className={`${ghostButtonClass} mt-3 w-full`}
            disabled={adminDisabled || !groupName.trim()}
            onClick={onCreateGroup}
            title={adminDisabled ? "Wait for the current action to finish." : "Create and bind a group."}
          >
            Create and bind
          </button>
          <p className="mt-3 text-xs text-slate-400">Active: {activeGroupName ?? "No group linked"}</p>
          <div className="mt-3 space-y-2">
            {groups.length ? (
              groups.map((group) => {
                const isActive = group.id === activeGroupId;
                return (
                  <button
                    key={group.id}
                    className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition ${
                      isActive
                        ? "border-phalanx-cyan/40 bg-phalanx-cyan/10 text-white"
                        : "border-phalanx-copper/12 bg-black/25 text-white hover:border-phalanx-copper/30"
                    }`}
                    disabled={adminDisabled}
                    onClick={() => onJoinGroup(group.id)}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span>{group.name}</span>
                      {isActive ? (
                        <span className="text-[11px] uppercase tracking-[0.16em] text-phalanx-cyan">Active</span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-xs text-slate-400">{group.members.length} member(s)</p>
                  </button>
                );
              })
            ) : (
              <p className="text-sm text-slate-400">No groups created yet.</p>
            )}
          </div>
        </div>

        {sessionRole === "admin" ? (
          <div className={boxClass}>
            <p className="panel-title text-xs text-phalanx-copper/80">Admin invite</p>
            <div className="mt-3 space-y-3">
              <div>
                <label className={labelClass} htmlFor="invite-user">
                  Username
                </label>
                <input
                  id="invite-user"
                  className={inputClass}
                  value={inviteUser}
                  onChange={(event) => onInviteUserChange(event.target.value)}
                  placeholder="Username"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="invite-name">
                  Display name
                </label>
                <input
                  id="invite-name"
                  className={inputClass}
                  value={inviteName}
                  onChange={(event) => onInviteNameChange(event.target.value)}
                  placeholder="Display name"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="invite-role">
                  Role
                </label>
                <select
                  id="invite-role"
                  className={inputClass}
                  value={inviteRole}
                  onChange={(event) => onInviteRoleChange(event.target.value as InviteRole)}
                >
                  <option value="member">member</option>
                  <option value="admin">admin</option>
                </select>
              </div>
              <button
                className={subtleButtonClass}
                disabled={adminDisabled || !inviteUser.trim() || !inviteName.trim()}
                onClick={onIssueKey}
              >
                Issue access key
              </button>
              {inviteResult ? <p className="text-xs text-phalanx-cyan">{inviteResult}</p> : null}
            </div>
          </div>
        ) : null}

        <div className={boxClass}>
          <p className="panel-title text-xs text-phalanx-copper/80">Raw contest_main.md</p>
          <details className="mt-3 rounded-2xl border border-phalanx-copper/12 bg-black/20 p-3">
            <summary className="cursor-pointer text-sm text-phalanx-cyan">Inspect current spine file</summary>
            <pre className="scrollbar-thin mt-3 max-h-[280px] overflow-auto rounded-2xl border border-phalanx-copper/12 bg-black/35 p-3 text-xs leading-6 text-slate-300">
              {rawMarkdown}
            </pre>
          </details>
        </div>
      </div>
    </aside>
  );
}
