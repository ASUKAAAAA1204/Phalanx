"use client";

import { GroupRecord } from "@/lib/spine/types";
import { boxClass, ghostButtonClass, helperTextClass, inputClass, labelClass } from "./ui";

interface GroupsCardProps {
  activeGroupId?: string;
  activeGroupName?: string;
  adminDisabled: boolean;
  groupName: string;
  groups: GroupRecord[];
  onCreateGroup: () => void;
  onGroupNameChange: (value: string) => void;
  onJoinGroup: (groupId: string) => void;
}

export function GroupsCard({
  activeGroupId,
  activeGroupName,
  adminDisabled,
  groupName,
  groups,
  onCreateGroup,
  onGroupNameChange,
  onJoinGroup
}: GroupsCardProps) {
  return (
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
  );
}
