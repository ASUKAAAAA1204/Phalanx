from __future__ import annotations

from typing import TypedDict

from langgraph.graph import END, StateGraph

from .module_catalog import MODULE_CATALOG, OPTIONAL_MODULES, REQUIRED_SEQUENCE, get_next_required_module
from .module_engine import build_module_output, merge_module_output
from .schemas import ContestDocument, utc_now_iso


class WorkflowGraphState(TypedDict):
    document: ContestDocument
    module_id: str
    output: dict[str, str]


async def _validate_step(state: WorkflowGraphState) -> WorkflowGraphState:
    document = state["document"]
    module_id = state["module_id"]

    if module_id not in MODULE_CATALOG:
        raise ValueError(f"Unknown module id: {module_id}")

    if module_id in REQUIRED_SEQUENCE and module_id != document.workflow.current_step:
        raise ValueError("必须按照主流程顺序执行，不能跳步。")

    if module_id in OPTIONAL_MODULES and document.workflow.current_step != "09":
        pass

    document.workflow.selected_module = module_id
    document.modules[module_id].status = "running"
    document.last_modified_at = utc_now_iso()
    return state


async def _generate_output(state: WorkflowGraphState) -> WorkflowGraphState:
    payload = await build_module_output(state["document"], state["module_id"])
    state["output"] = payload
    return state


async def _merge_output(state: WorkflowGraphState) -> WorkflowGraphState:
    document = merge_module_output(state["document"], state["module_id"], state["output"])
    module_id = state["module_id"]
    next_step = get_next_required_module(module_id) if module_id in REQUIRED_SEQUENCE else document.workflow.current_step

    document.workflow.last_completed_module = module_id
    if next_step:
        document.workflow.current_step = next_step
    document.workflow.selected_module = module_id
    document.last_modified_at = utc_now_iso()
    document.history.insert(0, f"{document.last_modified_at} Module-{module_id}: {document.modules[module_id].summary}")
    document.history = document.history[:5]
    state["document"] = document
    return state


def build_workflow_graph():
    graph = StateGraph(WorkflowGraphState)
    graph.add_node("validate", _validate_step)
    graph.add_node("generate", _generate_output)
    graph.add_node("merge", _merge_output)
    graph.set_entry_point("validate")
    graph.add_edge("validate", "generate")
    graph.add_edge("generate", "merge")
    graph.add_edge("merge", END)
    return graph.compile()


workflow_graph = build_workflow_graph()


async def run_module(document: ContestDocument, module_id: str) -> ContestDocument:
    result = await workflow_graph.ainvoke(
        {
            "document": document,
            "module_id": module_id,
            "output": {},
        }
    )
    return result["document"]
