"use client";

import { useState } from "react";
import { MODEL_PRESETS, OPTIONAL_MODULE_DEFINITIONS, REQUIRED_MODULES } from "@/lib/modules/definitions";
import { ModelProvider, ModuleId } from "@/lib/spine/types";
import { EditorPane } from "./editor-pane";
import { InspectorPane } from "./inspector-pane";
import { LoginScreen } from "./login-screen";
import { ModuleSidebar } from "./module-sidebar";
import { canRerunFromSelected, getMessageIsError, getProgress, getRunDisableReason } from "./workspace-logic";
import { useWorkspaceDraft } from "./use-workspace-draft";
import { useWorkspaceOperations } from "./use-workspace-operations";
import { useWorkspaceUx } from "./use-workspace-ux";
import { WorkspaceFooter } from "./workspace-footer";
import { WorkspaceHeader } from "./workspace-header";
import { BootState } from "./workspace-types";

export function WorkspaceShell({ initialState }: { initialState: BootState }) {
  const [state, setState] = useState(initialState);
  const draft = useWorkspaceDraft(initialState, state, setState);
  const operations = useWorkspaceOperations({
    buildSpineDraft: draft.buildSpineDraft,
    initialState,
    setState,
    sync: draft.sync
  });

  const activeGroup = state.groups.find((group) => group.id === state.spine.groupId);
  const progress = getProgress(state.spine.moduleSummaries);
  const canSave = !operations.busy && !draft.variablesError;
  const canContinue = !operations.busy && !draft.variablesError && !draft.isDirty;
  const canRerun = canRerunFromSelected(draft.selected, operations.busy, draft.isDirty);
  const runDisableReason = getRunDisableReason(draft.variablesError, draft.isDirty);
  const messageIsError = getMessageIsError(operations.message);

  useWorkspaceUx({
    canSave,
    isDirty: draft.isDirty,
    onSave: () => void operations.save()
  });

  function guardRun(nextAction: () => void) {
    if (runDisableReason) {
      operations.setMessage(runDisableReason);
      return;
    }

    nextAction();
  }

  function selectModule(nextModule: ModuleId) {
    if (nextModule === draft.selected) {
      return;
    }

    if (
      draft.isDirty &&
      !window.confirm("Current edits are not saved yet. Switch modules and discard local edits in this pane?")
    ) {
      return;
    }

    draft.sync(state.spine, nextModule);
    operations.setMessage("");
  }

  if (!state.sessionUser) {
    return (
      <LoginScreen
        busy={operations.busy}
        loginKey={operations.loginKey}
        loginUser={operations.loginUser}
        message={operations.message}
        onLogin={operations.login}
        onLoginKeyChange={operations.setLoginKey}
        onLoginUserChange={operations.setLoginUser}
        seedAdmin={state.seedAdmin}
      />
    );
  }

  const model = state.spine.modelConfigs[draft.selected];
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
          busy={operations.busy}
          canRun={canContinue}
          currentStep={state.spine.currentStep}
          mode={state.spine.mode}
          onAutoRun={() => guardRun(() => void operations.run("run-current"))}
          onLogout={() => void operations.logout()}
          progress={progress}
          projectId={state.spine.projectId}
          userDisplayName={state.sessionUser.displayName}
        />

        <section className="grid gap-4 lg:grid-cols-[280px,minmax(0,1fr),360px]">
          <ModuleSidebar
            currentStep={state.spine.currentStep}
            optionalModules={OPTIONAL_MODULE_DEFINITIONS}
            requiredModules={REQUIRED_MODULES}
            selected={draft.selected}
            summaries={state.spine.moduleSummaries}
            onSelect={selectModule}
          />

          <EditorPane
            assumptions={draft.assumptions}
            innovations={draft.innovations}
            isDirty={draft.isDirty}
            model={model}
            modelPresets={MODEL_PRESETS}
            moduleText={draft.moduleText}
            paperText={draft.paperText}
            presetKey={presetKey}
            selectedDefinition={draft.selectedDefinition}
            variables={draft.variables}
            variablesError={draft.variablesError}
            onAssumptionsChange={draft.setAssumptions}
            onBaseUrlChange={(value) => draft.updateModelConfig({ baseUrl: value || undefined })}
            onInnovationsChange={draft.setInnovations}
            onModelChange={(value) => draft.updateModelConfig({ model: value })}
            onModuleTextChange={draft.setModuleText}
            onPaperTextChange={draft.setPaperText}
            onPresetChange={(value) => {
              const preset = MODEL_PRESETS.find((item) => item.key === value);
              if (preset) {
                draft.updateModelConfig({ ...preset.value });
              }
            }}
            onProviderChange={(value) => draft.updateModelConfig({ provider: value as ModelProvider })}
            onVariablesChange={draft.setVariables}
          />

          <InspectorPane
            activeGroupId={state.spine.groupId}
            activeGroupName={activeGroup?.name}
            adminDisabled={Boolean(operations.busy)}
            currentStep={state.spine.currentStep}
            groupName={operations.groupName}
            groups={state.groups}
            inviteName={operations.inviteName}
            inviteResult={operations.inviteResult}
            inviteRole={operations.inviteRole}
            inviteUser={operations.inviteUser}
            optionalModules={OPTIONAL_MODULE_DEFINITIONS}
            rawMarkdown={state.rawMarkdown}
            runDisabled={!canContinue}
            runDisableReason={canContinue ? undefined : "Save valid local edits before triggering a new run."}
            sessionRole={state.sessionUser.role}
            summary={state.spine.moduleSummaries[draft.selected]}
            thought={state.spine.thoughtSummaries[draft.selected]}
            onCreateGroup={() => void operations.createGroup()}
            onGroupNameChange={operations.setGroupName}
            onInviteNameChange={operations.setInviteName}
            onInviteRoleChange={operations.setInviteRole}
            onInviteUserChange={operations.setInviteUser}
            onIssueKey={() => void operations.issueKey()}
            onJoinGroup={(groupId) => void operations.joinGroup(groupId)}
            onRunOptional={(moduleId) => guardRun(() => void operations.run("run-optional", moduleId))}
          />
        </section>

        <WorkspaceFooter
          busy={operations.busy}
          canContinue={canContinue}
          canRerun={canRerun}
          canSave={canSave}
          displayName={state.sessionUser.displayName}
          isDirty={draft.isDirty}
          message={operations.message}
          messageIsError={messageIsError}
          selectedModule={draft.selected}
          onContinue={() => guardRun(() => void operations.run("run-current"))}
          onRerun={() => guardRun(() => void operations.run("rerun-from", draft.selected))}
          onSave={() => void operations.save()}
        />
      </div>
    </main>
  );
}
