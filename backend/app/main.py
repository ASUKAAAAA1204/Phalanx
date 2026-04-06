from __future__ import annotations

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .schemas import (
    AuthRequest,
    AuthResponse,
    InviteCreateRequest,
    RunSelectedRequest,
    SaveWorkspaceRequest,
    WorkspaceResponse,
)
from .security import create_access_token, get_current_user
from .service import (
    apply_save,
    arm_auto_run,
    authenticate,
    continue_required_flow,
    create_invite,
    rerun_from,
    run_optional_module,
)
from .settings import get_settings
from .storage import store


settings = get_settings()

app = FastAPI(title=settings.app_name, version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://127.0.0.1:3000", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MessageResponse(BaseModel):
    message: str


class InviteCreateResponse(BaseModel):
    code: str
    message: str


@app.get("/health", response_model=MessageResponse)
async def health() -> MessageResponse:
    return MessageResponse(message="ok")


@app.post("/api/auth/login", response_model=AuthResponse)
async def login(payload: AuthRequest) -> AuthResponse:
    document = await store.load()
    user = authenticate(
        document,
        username=payload.username.strip(),
        display_name=payload.display_name.strip(),
        invite_code=payload.invite_code.strip(),
    )
    await store.save(document)
    token = create_access_token(user)
    return AuthResponse(token=token, user=user)


@app.get("/api/workspace", response_model=WorkspaceResponse)
async def get_workspace(user=Depends(get_current_user)) -> WorkspaceResponse:
    document = await store.load()
    return WorkspaceResponse(document=document, markdown=store.serialize(document), user=user)


@app.post("/api/workspace/save", response_model=WorkspaceResponse)
async def save_workspace(payload: SaveWorkspaceRequest, user=Depends(get_current_user)) -> WorkspaceResponse:
    document = await store.load()
    updated = apply_save(document, payload, user)
    await store.save(updated)
    return WorkspaceResponse(document=updated, markdown=store.serialize(updated), user=user)


@app.post("/api/workflow/continue", response_model=WorkspaceResponse)
async def continue_workflow(user=Depends(get_current_user)) -> WorkspaceResponse:
    document = await store.load()
    updated = await continue_required_flow(document)
    await store.save(updated)
    return WorkspaceResponse(document=updated, markdown=store.serialize(updated), user=user)


@app.post("/api/workflow/auto-run", response_model=WorkspaceResponse)
async def auto_run(user=Depends(get_current_user)) -> WorkspaceResponse:
    document = await store.load()
    document = arm_auto_run(document, True)
    updated = await continue_required_flow(document)
    await store.save(updated)
    return WorkspaceResponse(document=updated, markdown=store.serialize(updated), user=user)


@app.post("/api/workflow/optional", response_model=WorkspaceResponse)
async def run_optional(payload: RunSelectedRequest, user=Depends(get_current_user)) -> WorkspaceResponse:
    document = await store.load()
    updated = await run_optional_module(document, payload.module_id)
    await store.save(updated)
    return WorkspaceResponse(document=updated, markdown=store.serialize(updated), user=user)


@app.post("/api/workflow/rerun", response_model=WorkspaceResponse)
async def rerun(payload: RunSelectedRequest, user=Depends(get_current_user)) -> WorkspaceResponse:
    document = await store.load()
    updated = rerun_from(document, payload.module_id)
    await store.save(updated)
    return WorkspaceResponse(document=updated, markdown=store.serialize(updated), user=user)


@app.post("/api/admin/invites", response_model=InviteCreateResponse)
async def admin_create_invite(payload: InviteCreateRequest, user=Depends(get_current_user)) -> InviteCreateResponse:
    document = await store.load()
    updated, code = create_invite(document, payload, user)
    await store.save(updated)
    return InviteCreateResponse(code=code, message="邀请码已生成，请线下发给目标用户。")
