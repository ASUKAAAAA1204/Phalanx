from __future__ import annotations

import secrets

from fastapi import HTTPException, status

from .module_catalog import MODULE_CATALOG, OPTIONAL_MODULES, REQUIRED_SEQUENCE
from .schemas import (
    ContestDocument,
    InviteCreateRequest,
    InviteRecord,
    SaveWorkspaceRequest,
    SessionUser,
    UserRecord,
    utc_now_iso,
)
from .workflow import run_module


def authenticate(document: ContestDocument, *, username: str, display_name: str, invite_code: str) -> SessionUser:
    invite = next((item for item in document.access.invites if item.code == invite_code and item.active), None)
    if not invite:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="邀请码无效。")

    existing = next((user for user in document.access.users if user.username == username), None)
    if existing:
        existing.display_name = display_name
        existing.last_login_at = utc_now_iso()
        role = existing.role
    else:
        role = invite.role
        document.access.users.append(
            UserRecord(
                username=username,
                display_name=display_name,
                role=role,
            )
        )

    invite.uses += 1
    return SessionUser(username=username, display_name=display_name, role=role)


def apply_save(document: ContestDocument, payload: SaveWorkspaceRequest, user: SessionUser) -> ContestDocument:
    if payload.selected_module not in MODULE_CATALOG:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="未知模块。")

    document.contest_profile.contest_name = payload.contest_name.strip() or document.contest_profile.contest_name
    document.contest_profile.contest_track = payload.contest_track.strip() or document.contest_profile.contest_track
    document.global_variables = payload.global_variables
    document.assumptions = payload.assumptions
    document.innovation_points = payload.innovation_points
    document.paper_content = payload.paper_content
    document.workflow.mode = payload.mode
    document.workflow.selected_module = payload.selected_module
    document.model_configs[payload.selected_module] = payload.selected_model_config

    module = document.modules[payload.selected_module]
    module.content = payload.module_content.strip()
    if payload.module_content.strip():
        module.summary = _manual_summary(payload.module_content)
        module.status = "completed" if payload.selected_module in REQUIRED_SEQUENCE else "optional"
        module.thought_brief = "人工已修改并保存到主文件。"
        module.thought_detail = f"{user.display_name} 手动修订了当前模块内容，并将结果写回 contest_main.md。"
        module.updated_at = utc_now_iso()

    document.history.insert(0, f"{utc_now_iso()} Module-{payload.selected_module}: 手动保存 by {user.display_name}")
    document.history = document.history[:5]
    document.last_modified_at = utc_now_iso()
    return document


async def continue_required_flow(document: ContestDocument) -> ContestDocument:
    return await run_module(document, document.workflow.current_step)


async def run_optional_module(document: ContestDocument, module_id: str) -> ContestDocument:
    if module_id not in OPTIONAL_MODULES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="当前模块不是可选模块。")
    return await run_module(document, module_id)


def arm_auto_run(document: ContestDocument, armed: bool) -> ContestDocument:
    document.workflow.auto_run_armed = armed
    document.history.insert(0, f"{utc_now_iso()} 自动流程已{'开启' if armed else '关闭'}。")
    document.history = document.history[:5]
    document.last_modified_at = utc_now_iso()
    return document


def rerun_from(document: ContestDocument, module_id: str) -> ContestDocument:
    if module_id not in REQUIRED_SEQUENCE:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="只能从主流程模块重新运行。")

    start_index = REQUIRED_SEQUENCE.index(module_id)
    for target in REQUIRED_SEQUENCE[start_index:]:
        module = document.modules[target]
        module.status = "idle"
        module.summary = "等待重新执行。"
        module.content = ""
        module.thought_brief = "已重置。"
        module.thought_detail = "该模块以及其后续主流程模块已清空，等待重新运行。"
        module.updated_at = utc_now_iso()
        document.modules[target] = module

    if start_index <= REQUIRED_SEQUENCE.index("08"):
        document.paper_content = ""

    document.workflow.current_step = module_id
    document.workflow.selected_module = module_id
    document.workflow.last_completed_module = REQUIRED_SEQUENCE[start_index - 1] if start_index > 0 else None
    document.history.insert(0, f"{utc_now_iso()} 从 Module-{module_id} 起重置后续流程。")
    document.history = document.history[:5]
    document.last_modified_at = utc_now_iso()
    return document


def create_invite(document: ContestDocument, payload: InviteCreateRequest, user: SessionUser) -> tuple[ContestDocument, str]:
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="只有管理员可以生成邀请码。")

    code = secrets.token_urlsafe(9)
    document.access.invites.insert(
        0,
        InviteRecord(
            code=code,
            role=payload.role,
            label=payload.label.strip(),
            created_by=user.username,
        ),
    )
    document.history.insert(0, f"{utc_now_iso()} 管理员生成了新的 {payload.role} 邀请码。")
    document.history = document.history[:5]
    document.last_modified_at = utc_now_iso()
    return document, code


def _manual_summary(content: str) -> str:
    cleaned = " ".join(line.strip() for line in content.splitlines() if line.strip())
    if not cleaned:
        return "等待执行。"
    return cleaned[:96] + ("..." if len(cleaned) > 96 else "")

