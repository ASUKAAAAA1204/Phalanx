import { getNextRequiredModule, MODULE_MAP } from "@/lib/modules/definitions";
import { formatHistoryTimestamp } from "@/lib/spine/format";
import { ModuleId, OptionalModuleId, RequiredModuleId, SpineData, ThoughtSummary } from "@/lib/spine/types";

export async function runModule(spine: SpineData, moduleId: ModuleId): Promise<SpineData> {
  const now = new Date().toISOString();
  const next = structuredClone(spine);
  const result = await generateModuleResult(next, moduleId);
  const moduleDefinition = MODULE_MAP[moduleId];

  next.moduleSections[moduleId] = result.section;
  next.moduleSummaries[moduleId] = {
    status: "completed",
    summary: result.summary,
    updatedAt: now
  };
  next.thoughtSummaries[moduleId] = result.thought;
  next.selectedModule = moduleId;
  next.lastCompletedModule = moduleId;
  next.lastModified = now;
  next.history = [
    `${formatHistoryTimestamp(now)} Module-${moduleId} ${moduleDefinition.shortName} completed and wrote back to contest_main.md`,
    ...next.history
  ].slice(0, 24);

  if (moduleId === "02") {
    next.globalVariables = {
      ...next.globalVariables,
      lambda_t: "Scheduling intensity at time t",
      score_k: "Composite score of candidate solution k"
    };
    next.coreAssumptions = [
      "The system must stay in the fixed serial order and never auto-skip steps.",
      "contest_main.md remains the only source of truth for downstream modules.",
      "Every downstream step must read the latest saved main file before execution."
    ];
  }

  if (moduleId === "07") {
    next.innovations = [
      "Single-file spine design reduces cross-module context drift and keeps manual edits auditable.",
      "Pause-after-each-module workflow balances automation speed with human review control.",
      "Fast mode uses a low-cost model by default while quality mode keeps review optional and explicit."
    ];
  }

  if (moduleId === "08") {
    next.paperContent = buildPaperDraft(next);
  }

  if (moduleId === "09") {
    next.paperContent = `${next.paperContent}\n\n## Conclusion and Next Actions\n${result.summary}\n`;
  }

  if (isRequiredModule(moduleId)) {
    const nextRequired = getNextRequiredModule(moduleId);
    if (nextRequired) {
      next.currentStep = nextRequired;
    }
  }

  return next;
}

export function rerunFrom(spine: SpineData, startModule: RequiredModuleId): SpineData {
  const next = structuredClone(spine);
  const index = next.moduleOrder.indexOf(startModule);
  const downstream = next.moduleOrder.slice(index);
  const now = new Date().toISOString();

  downstream.forEach((moduleId) => {
    next.moduleSummaries[moduleId] = {
      status: "idle",
      summary: "Waiting for rerun.",
      updatedAt: now
    };
    next.moduleSections[moduleId] = "Waiting for rerun.";
    next.thoughtSummaries[moduleId] = {
      brief: "Reset completed.",
      detail: "This module and all downstream required modules were cleared and are waiting for rerun."
    };
  });

  next.currentStep = startModule;
  next.selectedModule = startModule;
  next.lastModified = now;
  next.history = [
    `${formatHistoryTimestamp(now)} Reset downstream flow from Module-${startModule}`,
    ...next.history
  ].slice(0, 24);

  return next;
}

async function generateModuleResult(
  spine: SpineData,
  moduleId: ModuleId
): Promise<{
  summary: string;
  section: string;
  thought: ThoughtSummary;
}> {
  const context = `${spine.contestName} / ${spine.contestTrack}`;

  switch (moduleId) {
    case "01":
      return {
        summary: `Built the initial topic picture, risk list, and research route for ${context}.`,
        section: [
          "### Topic Picture",
          `- Competition context: ${context}`,
          "- Key focus lines: data organization, modeling strategy, and explainable result delivery.",
          "",
          "### Main Risks",
          "- Weak problem framing in the first day will cause repeated rework later.",
          "- If the spine is fragmented, downstream context will drift across modules.",
          "",
          "### Recommended Route",
          "- Lock assumptions first, then data processing, then model comparison."
        ].join("\n"),
        thought: {
          brief: "Reduce ambiguity early so the whole chain stays stable.",
          detail: "Module-01 narrows the search space and gives the later modules a fixed operating boundary."
        }
      };
    case "02":
      return {
        summary: "Locked variables, assumptions, goals, and judge-facing framing.",
        section: [
          "### Problem Breakdown",
          "- Define the objective function, constraints, and evaluation indicators.",
          "- Separate the task into context, variables, constraints, and optimization target.",
          "",
          "### Judge-facing Framing",
          "- Emphasize auditable assumptions and reproducible variable definitions.",
          "- Keep every later claim traceable back to the main spine."
        ].join("\n"),
        thought: {
          brief: "Translate a fuzzy topic into a stable variable system.",
          detail: "This module anchors the later data, modeling, and writing modules to one consistent language."
        }
      };
    case "03":
      return {
        summary: "Prepared the data plan, EDA outline, and feature importance placeholders.",
        section: [
          "### Data Processing Strategy",
          "- Standardize missing values, outliers, and field definitions.",
          "- Split artifacts into training, validation, and presentation views.",
          "",
          "### Feature Focus",
          "- Top placeholders: demand_i, lambda_t, cost_ij",
          "- Reserve explainability charts for the final result section."
        ].join("\n"),
        thought: {
          brief: "Create one clean data language for every later step.",
          detail: "The goal here is not complexity. It is consistency for modeling, charts, and the paper."
        }
      };
    case "04":
      return {
        summary: "Created the candidate model matrix and sensitivity analysis plan.",
        section: [
          "### Candidate Models",
          "- Plan A: rule-based heuristic with explicit constraints",
          "- Plan B: predictive layer plus optimization post-processing",
          "- Plan C: hybrid route, recommended for the paper",
          "",
          "### Sensitivity Analysis",
          "- Probe demand changes, dispatch cost shifts, and relaxed constraints."
        ].join("\n"),
        thought: {
          brief: "Do not pick one winner too early. Build a fair comparison frame first.",
          detail: "The comparison matrix feeds both the innovation story and the final scoring module."
        }
      };
    case "05":
      return {
        summary: "Generated the implementation skeleton, optimization notes, and test loop targets.",
        section: [
          "### Implementation Skeleton",
          "- Input layer: read normalized contest data",
          "- Core layer: solve and score candidate plans",
          "- Output layer: write metrics and chart-ready structures back to the spine",
          "",
          "### Test Loop",
          "- Unit coverage for parsing, constraints, and result aggregation",
          "- Scenario tests for small and medium input sizes"
        ].join("\n"),
        thought: {
          brief: "Implementation must feed the paper and the innovation narrative, not only run once.",
          detail: "This step ties code, optimization, and testing into one explainable engineering chain."
        }
      };
    case "06":
      return {
        summary: "Planned the chart pack, process diagrams, and result delivery assets.",
        section: [
          "### Chart Plan",
          "- Metric comparison heatmap",
          "- Key variable trend chart",
          "- Flow diagram of the final solution pipeline",
          "",
          "### Delivery Notes",
          "- Use static charts for the paper and a tighter summary board for defense slides."
        ].join("\n"),
        thought: {
          brief: "Turn model output into visuals a judge can scan quickly.",
          detail: "Visualization here is part of the argument, not a cosmetic add-on."
        }
      };
    case "07":
      return {
        summary: "Extracted three innovation points and linked them to quantifiable value.",
        section: [
          "### Innovation Pack",
          "- Single-file spine prevents cross-module drift.",
          "- Manual save and continue checkpoints keep the process controllable.",
          "- Fast and quality modes separate cost control from deeper review.",
          "",
          "### Packaging Direction",
          "- Frame the system as reproducible, auditable, and low-token by design."
        ].join("\n"),
        thought: {
          brief: "Innovation comes from engineering tradeoffs that are real and defensible.",
          detail: "The innovation claims stay grounded in workflow mechanics instead of abstract slogans."
        }
      };
    case "08":
      return {
        summary: "Assembled the paper structure and merged existing spine content into the draft.",
        section: [
          "### Paper Structure",
          "- Abstract / Problem Restatement / Notation / Modeling / Solving / Results / Conclusion",
          "- Innovation claims appear as part of the engineering value story."
        ].join("\n"),
        thought: {
          brief: "Write from the spine so structure stays stable.",
          detail: "The paper is generated from saved variables, assumptions, outputs, and innovation claims."
        }
      };
    case "13":
      return {
        summary:
          spine.mode === "quality"
            ? "Quality mode review completed with a heavier consistency and evidence pass."
            : "Fast mode review completed with a lightweight structural audit.",
        section: [
          "### Review Result",
          `- Mode: ${spine.mode}`,
          "- Focus: consistency, evidence chain, and clarity of claims.",
          "- Recommendation: verify variable naming and chart references before final export."
        ].join("\n"),
        thought: {
          brief: "Keep review light by default, deeper only when explicitly enabled.",
          detail:
            spine.mode === "quality"
              ? "Quality mode simulates a stronger second-stage review and asks for tighter evidence alignment."
              : "Fast mode only checks structure and obvious clarity issues to protect token budget."
        }
      };
    case "09":
      return {
        summary: "Completed judge-style scoring and surfaced the weakest areas for the next round.",
        section: [
          "### Score Snapshot",
          "- Structure completeness: 9.0",
          "- Innovation clarity: 8.7",
          "- Reproducibility: 9.2",
          "- Compliance clarity: 8.9",
          "",
          "### Next Actions",
          "- Strengthen quantified evidence behind the innovation section.",
          "- Remove repeated phrasing inside the paper draft."
        ].join("\n"),
        thought: {
          brief: "Use scoring to direct the next optimization pass.",
          detail: "This module exists to turn vague improvement ideas into ranked, actionable work."
        }
      };
    case "10":
      return optionalResult("10", "Generated AI usage compliance notes and trace summary.");
    case "11":
      return optionalResult("11", "Generated schedule, milestone, and risk warning notes.");
    case "12":
      return optionalResult("12", "Generated retrospective notes and reusable knowledge capture.");
    case "14":
      return optionalResult("14", "Generated originality enhancement and anti-AI-trace recommendations.");
    case "15":
      return optionalResult("15", "Generated defense outline, talk track, and question bank.");
    default:
      return optionalResult(moduleId as OptionalModuleId, "Generated optional module output.");
  }
}

function optionalResult(moduleId: OptionalModuleId, summary: string) {
  return {
    summary,
    section: `### Module-${moduleId}\n- ${summary}`,
    thought: {
      brief: "Optional module executed on demand.",
      detail: "This optional step does not change the required serial order. It only enriches the main spine."
    }
  };
}

function buildPaperDraft(spine: SpineData): string {
  return [
    "# Paper Draft",
    "",
    "## Abstract",
    `This paper builds an auditable, low-token, manually controlled contest workflow for ${spine.contestName} ${spine.contestTrack}.`,
    "",
    "## 1. Problem Restatement",
    spine.moduleSections["02"],
    "",
    "## 2. Modeling Assumptions",
    spine.coreAssumptions.map((item) => `- ${item}`).join("\n"),
    "",
    "## 3. Variables and Symbols",
    Object.entries(spine.globalVariables)
      .map(([key, value]) => `- ${key}: ${value}`)
      .join("\n"),
    "",
    "## 4. Model Design and Solving Strategy",
    spine.moduleSections["04"],
    "",
    spine.moduleSections["05"],
    "",
    "## 5. Results and Visualization",
    spine.moduleSections["06"],
    "",
    "## 6. Innovations and Engineering Value",
    spine.innovations.map((item) => `- ${item}`).join("\n"),
    "",
    "## 7. Conclusion",
    "The single-file spine guarantees consistency, the pause checkpoints preserve manual control, and the mode system balances cost with review quality."
  ].join("\n");
}

function isRequiredModule(moduleId: ModuleId): moduleId is RequiredModuleId {
  return !["10", "11", "12", "14", "15"].includes(moduleId);
}
