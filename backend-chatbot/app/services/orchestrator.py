"""Orchestrateur simplifié pour le chatbot."""

from __future__ import annotations

import asyncio
from typing import Optional

from app.config import get_settings
from app.core.logging import configure_logging
from app.models import ChatResponse
from app.services.backend_client import BackendClient
from app.services.llm import OllamaLLM
from app.services.rag_store import RagStore


def _format_context(chunks):
    lines = []
    for idx, c in enumerate(chunks, start=1):
        source = c.metadata.get("path") or c.metadata.get("table") or c.source
        lines.append(f"[{idx}] ({source}) score={c.score:.2f} -> {c.text[:350]}")
    return "\n".join(lines)

logger = configure_logging()

_orchestrator: Optional["ChatOrchestrator"] = None
_lock = asyncio.Lock()


class ChatOrchestrator:
    """Coordonne les appels aux différents services (placeholders pour le MVP)."""

    def __init__(
        self,
        backend_client: BackendClient,
        llm: Optional[OllamaLLM] = None,
        rag_store: Optional[RagStore] = None,
        rag_top_k: int = 5,
        rag_threshold: float = 0.32,
    ) -> None:
        self.backend_client = backend_client
        self.llm = llm
        self.rag_store = rag_store
        self.rag_top_k = rag_top_k
        self.rag_threshold = rag_threshold

    async def handle_message(self, message: str) -> ChatResponse:
        """Génère une réponse (placeholder) en attendant l'agent local."""
        backend_status: dict | None = None
        try:
            backend_status = await self.backend_client.get_health()
            logger.debug("Statut backend récupéré: %s", backend_status)
        except Exception as exc:  # pragma: no cover - logging seulement
            logger.warning("Impossible de contacter le backend: %s", exc)

        metadata: dict = {"backend_status": backend_status}
        sources_payload = []

        context_text = ""
        if self.rag_store:
            try:
                chunks = self.rag_store.search(message, top_k=self.rag_top_k, score_threshold=self.rag_threshold)
                if chunks:
                    context_text = _format_context(chunks)
                    sources_payload = [
                        {
                            "label": c.metadata.get("path") or c.metadata.get("table") or c.source,
                            "score": round(c.score, 3),
                            "id": c.metadata.get("id"),
                            "region": c.metadata.get("region"),
                        }
                        for c in chunks
                    ]
                    metadata["rag_hits"] = len(chunks)
            except Exception as exc:
                metadata["rag_error"] = str(exc)
        llm_answer: Optional[str] = None

        if self.llm:
            prompt_parts = [
                "Tu es SENInfra Assistant. Réponds en français, concis.",
            ]
            if context_text:
                prompt_parts.append("Contexte (issu de documents/DB):\n" + context_text)
                prompt_parts.append("Utilise ces éléments et cite les sources [1], [2]... dans ta réponse.")
            prompt_parts.append(f"Question: {message}")
            prompt_parts.append("Si l'information manque, dis-le et propose comment l'obtenir.")
            prompt = "\n\n".join(prompt_parts)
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

        return ChatResponse(answer=answer, metadata=metadata, sources=sources_payload)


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
            rag_store = None
            try:
                rag_store = RagStore(
                    settings.RAG_INDEX_PATH,
                    settings.RAG_META_PATH,
                    settings.EMBED_MODEL_NAME,
                )
                rag_store.load()
                logger.info("Index RAG chargé (%s)", settings.RAG_INDEX_PATH)
            except FileNotFoundError:
                logger.warning("Index RAG absent. Lancez scripts/ingest_docs.py pour l'activer.")
            except Exception as exc:
                logger.exception("Impossible de charger l'index RAG: %s", exc)

            _orchestrator = ChatOrchestrator(
                backend_client,
                llm=llm,
                rag_store=rag_store,
                rag_top_k=settings.RAG_TOP_K,
                rag_threshold=settings.RAG_SCORE_THRESHOLD,
            )
            logger.info("Orchestrateur chatbot initialisé.")


def get_orchestrator() -> ChatOrchestrator:
    """Renvoie l'orchestrateur (attend son initialisation)."""
    if _orchestrator is None:
        raise RuntimeError("Orchestrateur non initialisé. Vérifiez les événements startup.")
    return _orchestrator
