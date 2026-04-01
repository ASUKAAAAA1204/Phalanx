"use client";

import { ModelPreset } from "@/lib/modules/definitions";
import { ModelConfig, ModelProvider } from "@/lib/spine/types";
import { boxClass, helperTextClass, inputClass, labelClass } from "./ui";

interface ModelConfigCardProps {
  model: ModelConfig;
  modelPresets: ModelPreset[];
  presetKey: string;
  onBaseUrlChange: (value: string) => void;
  onModelChange: (value: string) => void;
  onPresetChange: (value: string) => void;
  onProviderChange: (value: ModelProvider) => void;
}

export function ModelConfigCard({
  model,
  modelPresets,
  presetKey,
  onBaseUrlChange,
  onModelChange,
  onPresetChange,
  onProviderChange
}: ModelConfigCardProps) {
  return (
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
  );
}
