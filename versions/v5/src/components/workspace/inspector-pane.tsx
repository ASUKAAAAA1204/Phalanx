"use client";

import { GroupRecord, ModuleDefinition, ModuleId, ModuleSummary, ThoughtSummary } from "@/lib/spine/types";
import { AdminInviteCard } from "./admin-invite-card";
import { GroupsCard } from "./groups-card";
import { OptionalActionsCard } from "./optional-actions-card";
import { RawSpineCard } from "./raw-spine-card";
import { SummaryCard } from "./summary-card";
import { InviteRole } from "./workspace-types";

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
        <SummaryCard
          activeGroupName={activeGroupName}
          currentStep={currentStep}
          summary={summary}
          thought={thought}
        />
        <OptionalActionsCard
          optionalModules={optionalModules}
          runDisabled={runDisabled}
          runDisableReason={runDisableReason}
          onRunOptional={onRunOptional}
        />
        <GroupsCard
          activeGroupId={activeGroupId}
          activeGroupName={activeGroupName}
          adminDisabled={adminDisabled}
          groupName={groupName}
          groups={groups}
          onCreateGroup={onCreateGroup}
          onGroupNameChange={onGroupNameChange}
          onJoinGroup={onJoinGroup}
        />
        {sessionRole === "admin" ? (
          <AdminInviteCard
            adminDisabled={adminDisabled}
            inviteName={inviteName}
            inviteResult={inviteResult}
            inviteRole={inviteRole}
            inviteUser={inviteUser}
            onInviteNameChange={onInviteNameChange}
            onInviteRoleChange={onInviteRoleChange}
            onInviteUserChange={onInviteUserChange}
            onIssueKey={onIssueKey}
          />
        ) : null}
        <RawSpineCard rawMarkdown={rawMarkdown} />
      </div>
    </aside>
  );
}
