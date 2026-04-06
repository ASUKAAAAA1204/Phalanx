from __future__ import annotations

import asyncio
import json
from pathlib import Path
from tempfile import NamedTemporaryFile

from fastapi import HTTPException, status

from .schemas import ContestDocument, utc_now_iso
from .settings import get_settings


class ContestMainStore:
    def __init__(self) -> None:
        self._lock = asyncio.Lock()
        self._settings = get_settings()

    async def load(self) -> ContestDocument:
        async with self._lock:
            return await self._load_unlocked()

    async def save(self, document: ContestDocument) -> ContestDocument:
        async with self._lock:
            document.last_modified_at = utc_now_iso()
            payload = self.serialize(document)
            await self._atomic_write(self._settings.storage_file_path, payload)
            return document

    async def _load_unlocked(self) -> ContestDocument:
        target = self._settings.storage_file_path
        if not target.exists():
            document = ContestDocument.create_default(
                project_id=self._settings.default_project_id,
                contest_name=self._settings.default_contest_name,
                contest_track=self._settings.default_contest_track,
                admin_code=self._settings.bootstrap_admin_code,
            )
            await self._atomic_write(target, self.serialize(document))
            return document

        raw = await asyncio.to_thread(target.read_text, encoding="utf-8")
        return self.parse(raw)

    def parse(self, raw: str) -> ContestDocument:
        marker = "## 全局变量表"
        try:
            marker_index = raw.index(marker)
            json_start = raw.index("```json", marker_index)
            json_end = raw.index("```", json_start + len("```json"))
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="contest_main.md 结构损坏，无法定位全局变量 JSON 区块。",
            ) from exc

        json_payload = raw[json_start + len("```json") : json_end].strip()
        try:
            data = json.loads(json_payload)
        except json.JSONDecodeError as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"contest_main.md 的 JSON 区块无法解析：{exc.msg}",
            ) from exc

        return ContestDocument.model_validate(data)

    def serialize(self, document: ContestDocument) -> str:
        json_payload = json.dumps(document.model_dump(mode="json"), ensure_ascii=False, indent=2)
        module_summaries = []
        for module_id in document.workflow.required_sequence + document.workflow.optional_modules:
            module = document.modules[module_id]
            module_summaries.append(f"- Module-{module_id}: {module.summary or '等待执行。'}")

        history_lines = document.history[:5] or ["- 暂无修改历史。"]
        assumption_lines = [f"- {item}" for item in document.assumptions] or ["- 暂无核心假设。"]
        innovation_lines = [f"- {item}" for item in document.innovation_points] or ["- 暂无创新点。"]

        module_content_lines = []
        for module_id in document.workflow.required_sequence + document.workflow.optional_modules:
            module = document.modules[module_id]
            module_content_lines.append(f"### Module-{module_id}")
            module_content_lines.append(module.content or "等待执行。")
            module_content_lines.append("")

        return "\n".join(
            [
                "# AI参赛助手 - 核心主文件",
                f"项目ID: {document.project_id}",
                f"当前步骤: {document.workflow.current_step}",
                f"最后修改时间: {document.last_modified_at}",
                "",
                "## 全局变量表",
                "```json",
                json_payload,
                "```",
                "",
                "## 核心假设列表",
                *assumption_lines,
                "",
                "## 创新点与量化描述",
                *innovation_lines,
                "",
                "## 各模块输出摘要",
                *module_summaries,
                "",
                "## 完整论文内容",
                document.paper_content or "尚未生成论文内容。",
                "",
                "## 修改历史（最近5条）",
                *history_lines,
                "",
                "## 各模块完整内容",
                *module_content_lines,
            ]
        ).strip() + "\n"

    async def _atomic_write(self, target: Path, payload: str) -> None:
        target.parent.mkdir(parents=True, exist_ok=True)

        def write() -> None:
            with NamedTemporaryFile("w", encoding="utf-8", delete=False, dir=target.parent) as handle:
                handle.write(payload)
                temp_path = Path(handle.name)
            temp_path.replace(target)

        await asyncio.to_thread(write)


store = ContestMainStore()
