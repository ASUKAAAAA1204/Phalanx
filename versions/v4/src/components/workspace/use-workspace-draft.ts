"use client";

import { Dispatch, SetStateAction, useMemo, useState } from "react";
import { ModuleId, SpineData } from "@/lib/spine/types";
import { BootState } from "./workspace-types";
import {
  buildDraftSpine,
  getDraftDirty,
  getSelectedDefinition,
  getVariablesError
} from "./workspace-logic";

export function useWorkspaceDraft(
  initialState: BootState,
  state: BootState,
  setState: Dispatch<SetStateAction<BootState>>
) {
  const [selected, setSelected] = useState<ModuleId>(initialState.spine.selectedModule);
  const [moduleText, setModuleText] = useState(initialState.spine.moduleSections[initialState.spine.selectedModule]);
  const [paperText, setPaperText] = useState(initialState.spine.paperContent);
  const [assumptions, setAssumptions] = useState(initialState.spine.coreAssumptions.join("\n"));
  const [innovations, setInnovations] = useState(initialState.spine.innovations.join("\n"));
  const [variables, setVariables] = useState(JSON.stringify(initialState.spine.globalVariables, null, 2));

  const selectedDefinition = getSelectedDefinition(selected);
  const baseAssumptions = useMemo(() => state.spine.coreAssumptions.join("\n"), [state.spine.coreAssumptions]);
  const baseInnovations = useMemo(() => state.spine.innovations.join("\n"), [state.spine.innovations]);
  const baseVariables = useMemo(() => JSON.stringify(state.spine.globalVariables, null, 2), [state.spine.globalVariables]);
  const variablesError = getVariablesError(variables);
  const isDirty = getDraftDirty({
    assumptions,
    baseAssumptions,
    baseInnovations,
    baseVariables,
    innovations,
    moduleText,
    paperText,
    selected,
    spine: state.spine,
    variables
  });

  function sync(spine: SpineData, moduleId: ModuleId) {
    setSelected(moduleId);
    setModuleText(spine.moduleSections[moduleId]);
    setPaperText(spine.paperContent);
    setAssumptions(spine.coreAssumptions.join("\n"));
    setInnovations(spine.innovations.join("\n"));
    setVariables(JSON.stringify(spine.globalVariables, null, 2));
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

  function buildSpineDraft() {
    return buildDraftSpine({
      assumptions,
      innovations,
      moduleText,
      paperText,
      selected,
      spine: state.spine,
      variables
    });
  }

  return {
    assumptions,
    buildSpineDraft,
    innovations,
    isDirty,
    moduleText,
    paperText,
    selected,
    selectedDefinition,
    sync,
    updateModelConfig,
    variables,
    variablesError,
    setAssumptions,
    setInnovations,
    setModuleText,
    setPaperText,
    setSelected,
    setVariables
  };
}
