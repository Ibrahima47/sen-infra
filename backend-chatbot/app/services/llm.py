"""Client minimaliste pour interagir avec Ollama."""

from __future__ import annotations

from typing import Optional

import httpx


class OllamaLLM:
    """Encapsule les appels à l'API HTTP d'Ollama."""

    def __init__(self, base_url: str, model: str, timeout: float = 120.0) -> None:
        self._base_url = base_url.rstrip("/")
        self._model = model
        self._timeout = timeout

    async def generate(self, prompt: str, context: Optional[list[int]] = None) -> dict:
        """Génère une réponse synchronisée (non streamée)."""
        payload: dict = {
            "model": self._model,
            "prompt": prompt,
            "stream": False,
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
