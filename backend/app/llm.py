from __future__ import annotations

import json
from typing import Any

import httpx

from .schemas import ModelConfig
from .settings import get_settings


class LLMUnavailable(Exception):
    pass


async def generate_json(prompt: str, *, model_config: ModelConfig) -> dict[str, Any]:
    if model_config.provider == "mock":
        raise LLMUnavailable("Mock provider selected.")

    if model_config.provider == "gemini":
        return await _call_gemini(prompt, model_config)

    return await _call_openai_compatible(prompt, model_config)


async def _call_gemini(prompt: str, model_config: ModelConfig) -> dict[str, Any]:
    settings = get_settings()
    if not settings.gemini_api_key:
        raise LLMUnavailable("Missing GEMINI_API_KEY.")

    model_name = model_config.model or "gemini-2.5-flash"
    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent"
    payload = {
        "generationConfig": {
            "temperature": model_config.temperature,
            "responseMimeType": "application/json",
        },
        "contents": [
            {
                "role": "user",
                "parts": [{"text": prompt}],
            }
        ],
    }

    async with httpx.AsyncClient(timeout=45.0) as client:
        response = await client.post(endpoint, params={"key": settings.gemini_api_key}, json=payload)
        response.raise_for_status()
        data = response.json()

    try:
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(text)
    except (KeyError, IndexError, json.JSONDecodeError) as exc:
        raise LLMUnavailable("Gemini response is not valid JSON.") from exc


async def _call_openai_compatible(prompt: str, model_config: ModelConfig) -> dict[str, Any]:
    endpoint = (model_config.base_url or "").rstrip("/") + "/chat/completions"
    api_key = _resolve_openai_compatible_key(model_config)
    if not endpoint or not api_key:
        raise LLMUnavailable("Missing OpenAI-compatible endpoint or API key.")

    payload = {
        "model": model_config.model,
        "temperature": model_config.temperature,
        "response_format": {"type": "json_object"},
        "messages": [
            {
                "role": "system",
                "content": "You are a precise contest assistant. Always return valid JSON only.",
            },
            {"role": "user", "content": prompt},
        ],
    }

    headers = {"Authorization": f"Bearer {api_key}"}
    async with httpx.AsyncClient(timeout=45.0) as client:
        response = await client.post(endpoint, headers=headers, json=payload)
        response.raise_for_status()
        data = response.json()

    try:
        content = data["choices"][0]["message"]["content"]
        return json.loads(content)
    except (KeyError, IndexError, json.JSONDecodeError) as exc:
        raise LLMUnavailable("OpenAI-compatible response is not valid JSON.") from exc


def _resolve_openai_compatible_key(model_config: ModelConfig) -> str | None:
    settings = get_settings()
    base_url = (model_config.base_url or "").lower()
    model = model_config.model.lower()

    if "groq" in base_url:
        return settings.groq_api_key
    if "deepseek" in base_url or "deepseek" in model:
        return settings.deepseek_api_key
    if "dashscope" in base_url or "qwen" in model:
        return settings.qwen_api_key
    return settings.openai_compatible_api_key
