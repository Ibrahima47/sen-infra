"""Orchestrateur simplifié pour le chatbot."""

from __future__ import annotations

import asyncio
from typing import Optional

from app.config import get_settings
from app.core.logging import configure_logging
from app.models import ChatResponse
from app.services.backend_client import BackendClient
from app.services.llm import OllamaLLM

logger = configure_logging()

_orchestrator: Optional["ChatOrchestrator"] = None
_lock = asyncio.Lock()


class ChatOrchestrator:
    """Coordonne les appels aux différents services (placeholders pour le MVP)."""

    def __init__(self, backend_client: BackendClient, llm: Optional[OllamaLLM] = None) -> None:
        self.backend_client = backend_client
        self.llm = llm

    async def handle_message(self, message: str) -> ChatResponse:
        """Génère une réponse (placeholder) en attendant l'agent local."""
        backend_status: dict | None = None
        try:
            backend_status = await self.backend_client.get_health()
            logger.debug("Statut backend récupéré: %s", backend_status)
        except Exception as exc:  # pragma: no cover - logging seulement
            logger.warning("Impossible de contacter le backend: %s", exc)

        metadata: dict = {"backend_status": backend_status}
        llm_answer: Optional[str] = None

        if self.llm:
            prompt = (
                "Tu es SENInfra Assistant. Réponds en français, concis.\n"
                f"Question: {message}\n"
                "Si tu n'as pas la donnée, indique comment l'obtenir."
            )
            try:
                health = await self.llm.health()
                metadata["llm_health"] = health
                if not health.get("model_loaded"):
                    raise RuntimeError(
                        f"Modèle {health.get('model')} indisponible dans Ollama."
                    )
                llm_response = await self.llm.generate(prompt)
                llm_answer = llm_response.get("response")
                metadata["llm"] = {
                    "model": getattr(self.llm, "_model", "ollama"),
                    "total_duration": llm_response.get("total_duration"),
                    "eval_count": llm_response.get("eval_count"),
                }
            except Exception as exc:  # pragma: no cover - logging seulement
                logger.exception("Erreur lors de l'appel au modèle local: %s", exc)
                metadata["llm_error"] = str(exc)

        if llm_answer:
            answer = llm_answer
        else:
            answer = (
                "Bonjour, je suis le chatbot SENInfra. "
                "Le modèle local n'est pas disponible pour le moment, "
                "mais le backend "
            )
            answer += (
                "répond correctement."
                if backend_status
                else "ne semble pas accessible."
            )

        return ChatResponse(answer=answer, metadata=metadata, sources=[])


async def init_orchestrator() -> None:
    """Initialise l'orchestrateur au démarrage de l'application."""
    global _orchestrator
    async with _lock:
        if _orchestrator is None:
            settings = get_settings()
            backend_client = BackendClient(settings.BACKEND_API_URL)
            llm = OllamaLLM(
                settings.OLLAMA_BASE_URL,
                settings.OLLAMA_MODEL,
                max_tokens=settings.OLLAMA_MAX_TOKENS,
            )
            _orchestrator = ChatOrchestrator(backend_client, llm=llm)
            logger.info("Orchestrateur chatbot initialisé.")


def get_orchestrator() -> ChatOrchestrator:
    """Renvoie l'orchestrateur (attend son initialisation)."""
    if _orchestrator is None:
        raise RuntimeError("Orchestrateur non initialisé. Vérifiez les événements startup.")
    return _orchestrator
