from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field

from .module_catalog import MODULE_CATALOG, OPTIONAL_MODULES, REQUIRED_SEQUENCE


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


class ModelConfig(BaseModel):
    provider: Literal["mock", "gemini", "openai-compatible"] = "mock"
    model: str = "gemini-2.5-flash-lite"
    base_url: str | None = None
    temperature: float = 0.2


class ModuleRecord(BaseModel):
    module_id: str
    name: str
    short_name: str
    description: str
    optional: bool = False
    status: Literal["idle", "running", "completed", "optional"] = "idle"
    summary: str = "等待执行。"
    content: str = ""
    thought_brief: str = "等待执行。"
    thought_detail: str = ""
    updated_at: str | None = None


class UserRecord(BaseModel):
    username: str
    display_name: str
    role: Literal["admin", "member"]
    created_at: str = Field(default_factory=utc_now_iso)
    last_login_at: str = Field(default_factory=utc_now_iso)


class InviteRecord(BaseModel):
    code: str
    role: Literal["admin", "member"] = "member"
    label: str = ""
    created_by: str = "system"
    created_at: str = Field(default_factory=utc_now_iso)
    active: bool = True
    uses: int = 0


class AccessState(BaseModel):
    users: list[UserRecord] = Field(default_factory=list)
    invites: list[InviteRecord] = Field(default_factory=list)


class ContestProfile(BaseModel):
    contest_name: str = "未设置比赛"
    contest_track: str = "未设置赛道"
    workspace_title: str = "AI参赛助手 Web平台"


class WorkflowState(BaseModel):
    current_step: str = REQUIRED_SEQUENCE[0]
    selected_module: str = REQUIRED_SEQUENCE[0]
    last_completed_module: str | None = None
    mode: Literal["quick", "quality"] = "quick"
    auto_run_armed: bool = False
    required_sequence: list[str] = Field(default_factory=lambda: list(REQUIRED_SEQUENCE))
    optional_modules: list[str] = Field(default_factory=lambda: list(OPTIONAL_MODULES))


class ContestDocument(BaseModel):
    project_id: str
    last_modified_at: str = Field(default_factory=utc_now_iso)
    contest_profile: ContestProfile = Field(default_factory=ContestProfile)
    workflow: WorkflowState = Field(default_factory=WorkflowState)
    global_variables: dict[str, str] = Field(default_factory=dict)
    assumptions: list[str] = Field(default_factory=list)
    innovation_points: list[str] = Field(default_factory=list)
    modules: dict[str, ModuleRecord] = Field(default_factory=dict)
    paper_content: str = ""
    history: list[str] = Field(default_factory=list)
    access: AccessState = Field(default_factory=AccessState)
    model_configs: dict[str, ModelConfig] = Field(default_factory=dict)

    @classmethod
    def create_default(
        cls,
        *,
        project_id: str,
        contest_name: str,
        contest_track: str,
        admin_code: str,
    ) -> "ContestDocument":
        modules = {
            module_id: ModuleRecord(
                module_id=module_id,
                name=meta.name,
                short_name=meta.short_name,
                description=meta.description,
                optional=meta.optional,
                status="optional" if meta.optional else "idle",
            )
            for module_id, meta in MODULE_CATALOG.items()
        }
        model_configs = {module_id: ModelConfig() for module_id in MODULE_CATALOG}
        access = AccessState(
            invites=[
                InviteRecord(
                    code=admin_code,
                    role="admin",
                    label="系统初始管理员邀请码",
                    created_by="system",
                )
            ]
        )
        return cls(
            project_id=project_id,
            contest_profile=ContestProfile(
                contest_name=contest_name,
                contest_track=contest_track,
            ),
            modules=modules,
            model_configs=model_configs,
            access=access,
            assumptions=[
                "主流程必须严格按 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 13 → 09 执行。",
                "所有结果都以 contest_main.md 为唯一持久化数据源。",
                "任何模块修改都必须先保存，再允许继续下一步。",
            ],
            innovation_points=[
                "单文件主脊柱设计，降低跨模块上下文漂移。",
                "自动执行每步即停，保留人工检查与纠错权。",
                "默认快速模式控制 token，高质量模式只在评审时扩展。",
            ],
            history=[f"{utc_now_iso()} 系统初始化主文件。"],
        )


class AuthRequest(BaseModel):
    username: str = Field(min_length=2, max_length=32)
    display_name: str = Field(min_length=1, max_length=32)
    invite_code: str = Field(min_length=4, max_length=128)


class SessionUser(BaseModel):
    username: str
    display_name: str
    role: Literal["admin", "member"]


class AuthResponse(BaseModel):
    token: str
    user: SessionUser


class SaveWorkspaceRequest(BaseModel):
    selected_module: str
    contest_name: str
    contest_track: str
    global_variables: dict[str, str]
    assumptions: list[str]
    innovation_points: list[str]
    paper_content: str
    module_content: str
    mode: Literal["quick", "quality"]
    selected_model_config: ModelConfig


class RunSelectedRequest(BaseModel):
    module_id: str


class InviteCreateRequest(BaseModel):
    label: str = ""
    role: Literal["admin", "member"] = "member"


class WorkspaceResponse(BaseModel):
    document: ContestDocument
    markdown: str
    user: SessionUser

