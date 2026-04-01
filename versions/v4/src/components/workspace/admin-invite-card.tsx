"use client";

import { InviteRole } from "./workspace-types";
import { boxClass, inputClass, labelClass, subtleButtonClass } from "./ui";

interface AdminInviteCardProps {
  adminDisabled: boolean;
  inviteName: string;
  inviteResult: string;
  inviteRole: InviteRole;
  inviteUser: string;
  onInviteNameChange: (value: string) => void;
  onInviteRoleChange: (value: InviteRole) => void;
  onInviteUserChange: (value: string) => void;
  onIssueKey: () => void;
}

export function AdminInviteCard({
  adminDisabled,
  inviteName,
  inviteResult,
  inviteRole,
  inviteUser,
  onInviteNameChange,
  onInviteRoleChange,
  onInviteUserChange,
  onIssueKey
}: AdminInviteCardProps) {
  return (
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
  );
}
