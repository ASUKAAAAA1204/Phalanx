"use client";

import { ModelPreset } from "@/lib/modules/definitions";
import { ModelConfig, ModelProvider, ModuleDefinition } from "@/lib/spine/types";
import { ModelConfigCard } from "./model-config-card";
import { ModuleContentCard } from "./module-content-card";
import { TextAreaCard } from "./text-area-card";

interface EditorPaneProps {
  assumptions: string;
  innovations: string;
  isDirty: boolean;
  model: ModelConfig;
  modelPresets: ModelPreset[];
  moduleText: string;
  paperText: string;
  presetKey: string;
  selectedDefinition: ModuleDefinition;
  variables: string;
  variablesError: string;
  onAssumptionsChange: (value: string) => void;
  onBaseUrlChange: (value: string) => void;
  onInnovationsChange: (value: string) => void;
  onModelChange: (value: string) => void;
  onModuleTextChange: (value: string) => void;
  onPaperTextChange: (value: string) => void;
  onPresetChange: (value: string) => void;
  onProviderChange: (value: ModelProvider) => void;
  onVariablesChange: (value: string) => void;
}

export function EditorPane({
  assumptions,
  innovations,
  isDirty,
  model,
  modelPresets,
  moduleText,
  paperText,
  presetKey,
  selectedDefinition,
  variables,
  variablesError,
  onAssumptionsChange,
  onBaseUrlChange,
  onInnovationsChange,
  onModelChange,
  onModuleTextChange,
  onPaperTextChange,
  onPresetChange,
  onProviderChange,
  onVariablesChange
}: EditorPaneProps) {
  return (
    <section className="panel-shell rounded-3xl p-4">
      <div className="grid gap-4 xl:grid-cols-[1.2fr,1fr]">
        <ModuleContentCard
          isDirty={isDirty}
          moduleText={moduleText}
          paperText={paperText}
          selectedDefinition={selectedDefinition}
          onModuleTextChange={onModuleTextChange}
          onPaperTextChange={onPaperTextChange}
        />

        <div className="space-y-4">
          <ModelConfigCard
            model={model}
            modelPresets={modelPresets}
            presetKey={presetKey}
            onBaseUrlChange={onBaseUrlChange}
            onModelChange={onModelChange}
            onPresetChange={onPresetChange}
            onProviderChange={onProviderChange}
          />
          <TextAreaCard id="assumptions" label="Core assumptions" value={assumptions} onChange={onAssumptionsChange} />
          <TextAreaCard id="innovations" label="Innovation highlights" value={innovations} onChange={onInnovationsChange} />
          <TextAreaCard
            error={variablesError ? `Invalid JSON: ${variablesError}` : undefined}
            helperText={variablesError ? undefined : "This block must stay valid JSON before you can save or continue."}
            id="variables"
            label="Global variable JSON"
            mono
            value={variables}
            onChange={onVariablesChange}
          />
        </div>
      </div>
    </section>
  );
}
