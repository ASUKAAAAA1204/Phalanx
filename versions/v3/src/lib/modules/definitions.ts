import {
  ModuleDefinition,
  ModuleId,
  REQUIRED_SEQUENCE,
  OPTIONAL_MODULES,
  ModelConfig,
  RequiredModuleId
} from "@/lib/spine/types";

export interface ModelPreset {
  key: string;
  label: string;
  value: ModelConfig;
}

export const defaultModelConfig = (): ModelConfig => ({
  provider: "local",
  model: "gemini-1.5-flash-simulated",
  temperature: 0.3
});

export const MODEL_PRESETS: ModelPreset[] = [
  {
    key: "local-fast",
    label: "Local Fast Simulation",
    value: {
      provider: "local",
      model: "gemini-1.5-flash-simulated",
      temperature: 0.3
    }
  },
  {
    key: "gemini-flash",
    label: "Gemini 1.5 Flash",
    value: {
      provider: "gemini",
      model: "gemini-1.5-flash",
      temperature: 0.3
    }
  },
  {
    key: "groq-llama",
    label: "Groq Llama 3.1 8B",
    value: {
      provider: "openai-compatible",
      model: "llama-3.1-8b-instant",
      baseUrl: "https://api.groq.com/openai/v1",
      temperature: 0.2
    }
  },
  {
    key: "deepseek-chat",
    label: "DeepSeek Chat",
    value: {
      provider: "openai-compatible",
      model: "deepseek-chat",
      baseUrl: "https://api.deepseek.com",
      temperature: 0.2
    }
  },
  {
    key: "qwen-compatible",
    label: "Qwen Compatible",
    value: {
      provider: "openai-compatible",
      model: "qwen-plus",
      baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      temperature: 0.2
    }
  }
];

export const MODULE_DEFINITIONS: ModuleDefinition[] = [
  {
    id: "01",
    name: "Pre-contest Intelligence and Topic Profiling",
    shortName: "Intelligence",
    description: "Build the topic picture, risks, and recommended research direction."
  },
  {
    id: "02",
    name: "Problem Decomposition and Requirement Framing",
    shortName: "Decomposition",
    description: "Lock assumptions, variables, goals, and the judge-facing framing."
  },
  {
    id: "03",
    name: "Data Processing and Feature Engineering",
    shortName: "Data",
    description: "Prepare data, define EDA output, and extract useful features."
  },
  {
    id: "04",
    name: "Model Selection and Comparative Experiment Design",
    shortName: "Modeling",
    description: "Create the model matrix, comparison logic, and sensitivity plan."
  },
  {
    id: "05",
    name: "Code Generation, Optimization, and Test Loop",
    shortName: "Code Loop",
    description: "Generate implementation guidance, optimization notes, and test points."
  },
  {
    id: "06",
    name: "Visualization and Result Delivery",
    shortName: "Visualization",
    description: "Plan charts, flows, and the result presentation package."
  },
  {
    id: "07",
    name: "Innovation Mining and Highlight Packaging",
    shortName: "Innovation",
    description: "Extract convincing innovations and quantify their value."
  },
  {
    id: "08",
    name: "Paper Draft Generation",
    shortName: "Paper Draft",
    description: "Assemble the paper structure and draft content from the spine."
  },
  {
    id: "13",
    name: "Multi-model Collaboration and Review",
    shortName: "Review",
    description: "Run the lightweight or quality review pass based on the selected mode."
  },
  {
    id: "09",
    name: "Paper Scoring and Iteration",
    shortName: "Scoring",
    description: "Produce judge-style scoring and the next optimization advice."
  },
  {
    id: "10",
    name: "AI Usage Compliance and Traceability",
    shortName: "Compliance",
    description: "Produce compliance notes and AI usage trace summaries.",
    optional: true
  },
  {
    id: "11",
    name: "Schedule Control and Risk Warning",
    shortName: "Risk Control",
    description: "Build the schedule board, milestones, and risk warnings.",
    optional: true
  },
  {
    id: "12",
    name: "Post-contest Review and Knowledge Capture",
    shortName: "Retrospective",
    description: "Capture lessons learned, reusable assets, and follow-up notes.",
    optional: true
  },
  {
    id: "14",
    name: "Anti-AI Trace and Originality Enhancement",
    shortName: "Originality",
    description: "Reduce machine-like writing and strengthen natural originality.",
    optional: true
  },
  {
    id: "15",
    name: "Defense Preparation and Presentation",
    shortName: "Defense",
    description: "Prepare the defense outline, talk track, and Q and A.",
    optional: true
  }
];

export const MODULE_MAP = Object.fromEntries(
  MODULE_DEFINITIONS.map((module) => [module.id, module])
) as Record<ModuleId, ModuleDefinition>;

export const REQUIRED_MODULES = REQUIRED_SEQUENCE.map((id) => MODULE_MAP[id]);
export const OPTIONAL_MODULE_DEFINITIONS = OPTIONAL_MODULES.map((id) => MODULE_MAP[id]);

export function getNextRequiredModule(current: RequiredModuleId): RequiredModuleId | null {
  const index = REQUIRED_SEQUENCE.indexOf(current);
  if (index === -1) {
    return REQUIRED_SEQUENCE[0];
  }

  return REQUIRED_SEQUENCE[index + 1] ?? null;
}

export function getCompletionRatio(completedIds: ModuleId[]): number {
  const completedCount = REQUIRED_SEQUENCE.filter((id) => completedIds.includes(id)).length;
  return completedCount / REQUIRED_SEQUENCE.length;
}
