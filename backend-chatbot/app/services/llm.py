"""Client minimaliste pour interagir avec Ollama."""

from __future__ import annotations

from typing import Optional

import json

import httpx


class OllamaLLM:
    """Encapsule les appels à l'API HTTP d'Ollama."""

    def __init__(self, base_url: str, model: str, timeout: float = 120.0, max_tokens: int = 256) -> None:
        self._base_url = base_url.rstrip("/")
        self._model = model
        self._timeout = timeout
        self._max_tokens = max_tokens

    async def health(self) -> dict:
        """Retourne l'état de santé d'Ollama et du modèle."""
        async with httpx.AsyncClient(
            base_url=self._base_url,
            timeout=self._timeout,
        ) as client:
            response = await client.get("/api/tags")
            response.raise_for_status()
            data = response.json()
            models = {m.get("name") for m in data.get("models", [])}
            return {
                "ok": True,
                "base_url": self._base_url,
                "model": self._model,
                "model_loaded": self._model in models,
                "available_models": sorted(models),
            }

    async def generate(self, prompt: str, context: Optional[list[int]] = None) -> dict:
        """Génère une réponse synchronisée (non streamée)."""
        payload: dict = {
            "model": self._model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "num_predict": self._max_tokens,
                "temperature": 0.2,
            },
        }
        if context:
            payload["context"] = context

        async with httpx.AsyncClient(
            base_url=self._base_url,
            timeout=self._timeout,
        ) as client:
            response = await client.post("/api/generate", json=payload)
            response.raise_for_status()
            return response.json()

    async def stream_generate(self, prompt: str, context: Optional[list[int]] = None):
        """Stream la génération token par token."""
        payload: dict = {
            "model": self._model,
            "prompt": prompt,
            "stream": True,
            "options": {
                "num_predict": self._max_tokens,
                "temperature": 0.2,
            },
        }
        if context:
            payload["context"] = context

        async with httpx.AsyncClient(
            base_url=self._base_url,
            timeout=self._timeout,
        ) as client:
            async with client.stream("POST", "/api/generate", json=payload) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if not line:
                        continue
                    try:
                        data = json.loads(line)
                    except Exception:
                        continue
                    yield data
