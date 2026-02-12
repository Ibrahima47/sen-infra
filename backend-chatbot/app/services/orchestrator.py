"""Orchestrateur principal du chatbot — architecture agent ReAct."""

from __future__ import annotations

import asyncio
from typing import Any, AsyncGenerator, Dict, List, Optional

from app.config import get_settings
from app.core.logging import configure_logging
from app.models import ChatResponse
from app.services.agent import ReActAgent
from app.services.db import init_pool
from app.services.llm import OllamaLLM
from app.services.rag_db import RAGVectorStore
from app.services.rag_tool import RAGSearchTool
from app.services.schema_registry import SchemaRegistry
from app.services.sql_tool import SQLQueryTool
from app.services.tools import ToolRegistry

logger = configure_logging()

_orchestrator: Optional["ChatOrchestrator"] = None
_lock = asyncio.Lock()


class ChatOrchestrator:
    """Délègue le traitement à l'agent ReAct."""

    def __init__(self, agent: ReActAgent, llm: OllamaLLM) -> None:
        self.agent = agent
        self.llm = llm

    async def handle_message(
        self, message: str, *, history: Optional[List[Dict[str, str]]] = None
    ) -> ChatResponse:
        """Point d'entrée REST (non streamé) — collecte tous les events de l'agent."""
        history = history or []
        answer_parts: List[str] = []
        metadata: Dict[str, Any] = {}
        sources: List[Dict[str, Any]] = []

        async for event in self.agent.run(message, history=history):
            etype = event.get("type")
            if etype == "token":
                answer_parts.append(event.get("content", ""))
            elif etype == "done":
                metadata = event.get("metadata", {})
                sources = event.get("sources", [])
            elif etype == "error":
                return ChatResponse(
                    answer=f"Erreur : {event.get('message', 'inconnue')}",
                    metadata=metadata,
                    sources=sources,
                )

        answer = "".join(answer_parts)
        if not answer:
            answer = "Désolé, je n'ai pas pu générer de réponse. Veuillez réessayer."

        return ChatResponse(answer=answer, metadata=metadata, sources=sources)

    async def stream_message(
        self, message: str, *, history: Optional[List[Dict[str, str]]] = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """Point d'entrée WebSocket — relaye directement les events de l'agent."""
        history = history or []
        async for event in self.agent.run(message, history=history):
            yield event


async def init_orchestrator() -> None:
    """Initialise l'orchestrateur et toutes ses dépendances au startup."""
    global _orchestrator
    async with _lock:
        if _orchestrator is None:
            settings = get_settings()

            # 1. Pool DB
            await init_pool()

            # 2. LLM
            llm = OllamaLLM(
                settings.OLLAMA_BASE_URL,
                settings.OLLAMA_MODEL,
                max_tokens=settings.OLLAMA_MAX_TOKENS,
            )

            # 3. Schema Registry
            schema_registry = SchemaRegistry()
            try:
                await schema_registry.load()
            except Exception as exc:
                logger.error("Échec chargement schéma DB: %s", exc)

            # 4. Outils
            sql_tool = SQLQueryTool(llm, schema_registry)
            rag_store = RAGVectorStore(llm)

            try:
                await rag_store.init_table()
            except Exception as exc:
                logger.error("Échec init table RAG: %s", exc)

            rag_tool = RAGSearchTool(rag_store)

            # 5. Registre des outils
            tool_registry = ToolRegistry()
            tool_registry.register(sql_tool)
            tool_registry.register(rag_tool)

            # 6. Agent
            agent = ReActAgent(
                llm=llm,
                tool_registry=tool_registry,
                schema_context=schema_registry.get_full_context(),
            )

            _orchestrator = ChatOrchestrator(agent=agent, llm=llm)
            logger.info("Orchestrateur agent ReAct initialisé.")


def get_orchestrator() -> ChatOrchestrator:
    """Retourne l'orchestrateur (attend son initialisation)."""
    if _orchestrator is None:
        raise RuntimeError(
            "Orchestrateur non initialisé. Vérifiez les événements startup."
        )
    return _orchestrator
