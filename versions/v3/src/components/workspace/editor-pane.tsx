"use client";

import { ModelPreset } from "@/lib/modules/definitions";
import { ModelConfig, ModelProvider, ModuleDefinition } from "@/lib/spine/types";
import { areaClass, boxClass, chipClass, helperTextClass, inputClass, labelClass } from "./ui";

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
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className={`${chipClass} border-phalanx-copper/20 bg-phalanx-copper/10 text-phalanx-copper`}>
          {selectedDefinition.optional ? "Optional module" : "Required checkpoint"}
        </span>
        <span
          className={`${chipClass} ${
            isDirty
              ? "border-amber-400/25 bg-amber-400/10 text-amber-200"
              : "border-phalanx-cyan/20 bg-phalanx-cyan/10 text-phalanx-cyan"
          }`}
        >
          {isDirty ? "Local edits pending save" : "Main file synced"}
        </span>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.2fr,1fr]">
        <div className={boxClass}>
          <h2 className="font-display text-2xl text-white">
            Module-{selectedDefinition.id} | {selectedDefinition.name}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">{selectedDefinition.description}</p>
          <div className="mt-4">
            <label className={labelClass} htmlFor="module-output">
              Current module output
            </label>
            <textarea
              id="module-output"
              className={`${areaClass} min-h-[320px]`}
              value={moduleText}
              onChange={(event) => onModuleTextChange(event.target.value)}
            />
            <p className={helperTextClass}>Edit the active module draft here, then save it back into contest_main.md.</p>
          </div>
          <div className="mt-4">
            <label className={labelClass} htmlFor="paper-content">
              Full paper content
            </label>
            <textarea
              id="paper-content"
              className={`${areaClass} min-h-[280px]`}
              value={paperText}
              onChange={(event) => onPaperTextChange(event.target.value)}
            />
            <p className={helperTextClass}>
              The paper body stays in the same spine file so every module can read the latest version.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className={boxClass}>
            <p className="panel-title text-xs text-phalanx-copper/80">Model config</p>
            <p className={helperTextClass}>
              Default to quick, low-token presets. Switch to higher quality only when you need a manual review pass.
            </p>
            <div className="mt-3 space-y-3">
              <div>
                <label className={labelClass} htmlFor="model-preset">
                  Preset
                </label>
                <select
                  id="model-preset"
                  className={inputClass}
                  value={presetKey}
                  onChange={(event) => onPresetChange(event.target.value)}
                >
                  <option value="custom">Custom</option>
                  {modelPresets.map((preset) => (
                    <option key={preset.key} value={preset.key}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="model-provider">
                  Provider
                </label>
                <select
                  id="model-provider"
                  className={inputClass}
                  value={model.provider}
                  onChange={(event) => onProviderChange(event.target.value as ModelProvider)}
                >
                  <option value="local">local</option>
                  <option value="gemini">gemini</option>
                  <option value="openai-compatible">openai-compatible</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="model-name">
                  Model name
                </label>
                <input
                  id="model-name"
                  className={inputClass}
                  value={model.model}
                  onChange={(event) => onModelChange(event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="model-base-url">
                  Base URL
                </label>
                <input
                  id="model-base-url"
                  className={inputClass}
                  value={model.baseUrl ?? ""}
                  onChange={(event) => onBaseUrlChange(event.target.value)}
                  placeholder="Base URL"
                />
              </div>
            </div>
          </div>

          <div className={boxClass}>
            <label className={labelClass} htmlFor="assumptions">
              Core assumptions
            </label>
            <textarea
              id="assumptions"
              className={areaClass}
              value={assumptions}
              onChange={(event) => onAssumptionsChange(event.target.value)}
            />
          </div>

          <div className={boxClass}>
            <label className={labelClass} htmlFor="innovations">
              Innovation highlights
            </label>
            <textarea
              id="innovations"
              className={areaClass}
              value={innovations}
              onChange={(event) => onInnovationsChange(event.target.value)}
            />
          </div>

          <div className={boxClass}>
            <label className={labelClass} htmlFor="variables">
              Global variable JSON
            </label>
            <textarea
              id="variables"
              className={`${areaClass} font-mono`}
              value={variables}
              onChange={(event) => onVariablesChange(event.target.value)}
            />
            {variablesError ? (
              <p className="mt-2 text-xs leading-5 text-rose-300">Invalid JSON: {variablesError}</p>
            ) : (
              <p className={helperTextClass}>This block must stay valid JSON before you can save or continue.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
