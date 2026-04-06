from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    app_name: str
    environment: str
    jwt_secret: str
    bootstrap_admin_code: str
    storage_file_path: Path
    frontend_origin: str
    default_project_id: str
    default_contest_name: str
    default_contest_track: str
    gemini_api_key: str | None
    groq_api_key: str | None
    deepseek_api_key: str | None
    qwen_api_key: str | None
    openai_compatible_api_key: str | None


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    root = Path(__file__).resolve().parents[2]
    storage_path = os.getenv("STORAGE_FILE_PATH", str(root / "storage" / "contest_main.md"))

    return Settings(
        app_name="AI参赛助手 Web平台",
        environment=os.getenv("APP_ENV", "development"),
        jwt_secret=os.getenv("JWT_SECRET", "change-me-in-production"),
        bootstrap_admin_code=os.getenv("BOOTSTRAP_ADMIN_CODE", "phalanx-admin-2026"),
        storage_file_path=Path(storage_path),
        frontend_origin=os.getenv("FRONTEND_ORIGIN", "http://localhost:3000"),
        default_project_id=os.getenv("DEFAULT_PROJECT_ID", "phalanx-ai-contest"),
        default_contest_name=os.getenv("DEFAULT_CONTEST_NAME", "未设置比赛"),
        default_contest_track=os.getenv("DEFAULT_CONTEST_TRACK", "未设置赛道"),
        gemini_api_key=os.getenv("GEMINI_API_KEY"),
        groq_api_key=os.getenv("GROQ_API_KEY"),
        deepseek_api_key=os.getenv("DEEPSEEK_API_KEY"),
        qwen_api_key=os.getenv("QWEN_API_KEY"),
        openai_compatible_api_key=os.getenv("OPENAI_COMPATIBLE_API_KEY"),
    )
