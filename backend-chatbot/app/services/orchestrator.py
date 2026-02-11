"""Orchestrateur principal du chatbot RAG hybride."""

from __future__ import annotations

import asyncio
import json
from typing import Any, AsyncGenerator, Dict, List, Optional

from app.config import get_settings
from app.core.logging import configure_logging
from app.models import ChatResponse
from app.services.backend_client import BackendClient
from app.services.db import init_pool
from app.services.llm import OllamaLLM
from app.services.query_router import QueryRouter, QueryType, RouterResult
from app.services.rag_db import RAGVectorStore
from app.services.schema_registry import SchemaRegistry
from app.services.sql_tool import SQLTool

logger = configure_logging()

_orchestrator: Optional["ChatOrchestrator"] = None
_lock = asyncio.Lock()

_SYNTHESIS_PROMPT = """\
Tu es SENInfra Assistant, un chatbot expert en infrastructures sénégalaises.
Réponds en français de manière claire et structurée.
Tu es un assistant conversationnel naturel.
La conversation est continue.
Tu ne salues qu'au tout premier message.
Pour tous les messages suivants, réponds directement sans formule d'introduction.
Adopte un ton fluide et naturel.

{history_section}
{context_section}

Question de l'utilisateur: {question}

INSTRUCTIONS:
- Base ta réponse UNIQUEMENT sur le contexte fourni ci-dessus.
- Si des données chiffrées sont disponibles, cite-les précisément.
- Si le contexte est insuffisant, indique-le honnêtement.
- Utilise du markdown pour un affichage joli et structuré.
- Sois concis mais complet.
- Si la réponse est tronquée, propose à l'utilisateur de taper "suite" ou quelque chose de similaire pour continuer la réponse.
- Si l'utilisateur demande une précision sur un point, réponds en te basant sur le contexte et l'historique de conversation.
- Tiens compte de l'historique de conversation pour comprendre les références (ex: "et pour Dakar ?", "donne plus de détails").
Réponse:"""


class ChatOrchestrator:
    """Pipeline principal: Router → Outils → Synthèse → Streaming."""

    def __init__(
        self,
        backend_client: BackendClient,
        llm: OllamaLLM,
        router: QueryRouter,
        sql_tool: SQLTool,
        rag_store: RAGVectorStore,
        schema_registry: SchemaRegistry,
    ) -> None:
        self.backend_client = backend_client
        self.llm = llm
        self.router = router
        self.sql_tool = sql_tool
        self.rag_store = rag_store
        self.schema_registry = schema_registry

    async def handle_message(
        self, message: str, *, history: Optional[List[Dict[str, str]]] = None
    ) -> ChatResponse:
        """Point d'entrée REST (non streamé)."""
        history = history or []
        metadata: Dict[str, Any] = {"history_turns": len(history) // 2}
        sources: List[Dict[str, Any]] = []

        # 1. Router (passe le dernier échange pour résoudre les références)
        route_result = await self.router.classify(message)
        metadata["route"] = {
            "type": route_result.query_type.value,
            "reasoning": route_result.reasoning,
        }

        # 2. Outils
        context_section = await self._build_context(
            message, route_result, metadata, sources
        )

        # 3. Synthèse avec historique
        prompt = _SYNTHESIS_PROMPT.format(
            history_section=self._format_history(history),
            context_section=context_section,
            question=message,
        )
        logger.debug("[ORCHESTRATOR] ===== PROMPT SYNTHÈSE (REST) =====\n%s", prompt)

        try:
            response = await self.llm.generate(prompt)
            answer = response.get("response", "")
            logger.debug("[ORCHESTRATOR] ===== RÉPONSE SYNTHÈSE =====\n%s", answer)
            metadata["llm"] = {
                "model": self.llm._model,
                "total_duration": response.get("total_duration"),
                "eval_count": response.get("eval_count"),
            }
        except Exception as exc:
            logger.exception("Erreur synthèse LLM: %s", exc)
            answer = (
                "Désolé, une erreur est survenue lors de la génération de la réponse. "
                "Veuillez réessayer."
            )
            metadata["llm_error"] = str(exc)

        return ChatResponse(answer=answer, metadata=metadata, sources=sources)

    async def stream_message(
        self, message: str, *, history: Optional[List[Dict[str, str]]] = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """Point d'entrée WebSocket (streamé avec statuts intermédiaires)."""
        history = history or []
        metadata: Dict[str, Any] = {"history_turns": len(history) // 2}
        sources: List[Dict[str, Any]] = []

        # 1. Router
        yield {"type": "status", "content": "Analyse de la question..."}
        route_result = await self.router.classify(message)
        metadata["route"] = {
            "type": route_result.query_type.value,
            "reasoning": route_result.reasoning,
        }

        # 2. Outils
        tool_label = {
            QueryType.SQL: "Interrogation de la base de données...",
            QueryType.VECTOR: "Recherche dans la documentation...",
            QueryType.HYBRID: "Recherche données + documentation...",
        }
        yield {
            "type": "status",
            "content": tool_label.get(route_result.query_type, "Traitement..."),
        }

        context_section = await self._build_context(
            message, route_result, metadata, sources
        )

        # 3. Synthèse streamée avec historique
        yield {"type": "status", "content": "Génération de la réponse..."}

        prompt = _SYNTHESIS_PROMPT.format(
            history_section=self._format_history(history),
            context_section=context_section,
            question=message,
        )
        logger.debug("[ORCHESTRATOR] ===== PROMPT SYNTHÈSE (WS) =====\n%s", prompt)

        try:
            async for chunk in self.llm.stream_generate(prompt):
                token = chunk.get("response") or ""
                if token:
                    yield {"type": "token", "content": token}
                if chunk.get("done", False):
                    metadata["llm"] = {
                        "model": self.llm._model,
                        "eval_count": chunk.get("eval_count"),
                        "total_duration": chunk.get("total_duration"),
                    }
                    break
        except Exception as exc:
            logger.exception("Erreur streaming: %s", exc)
            yield {"type": "error", "message": str(exc)}
            return

        yield {"type": "done", "metadata": metadata, "sources": sources}

    @staticmethod
    def _format_history(history: List[Dict[str, str]]) -> str:
        """Formate l'historique de conversation pour injection dans le prompt.

        Chaque échange est tronqué à 300 caractères pour limiter les tokens.
        """
        if not history:
            return ""

        lines = ["HISTORIQUE DE LA CONVERSATION:"]
        for entry in history:
            role = entry.get("role", "")
            content = entry.get("content", "")
            # Tronquer les réponses longues pour économiser des tokens
            if len(content) > 300:
                content = content[:300] + "..."
            label = "Utilisateur" if role == "user" else "Assistant"
            lines.append(f"{label}: {content}")
        lines.append("")  # ligne vide de séparation
        return "\n".join(lines)

    async def _build_context(
        self,
        question: str,
        route: RouterResult,
        metadata: Dict[str, Any],
        sources: List[Dict[str, Any]],
    ) -> str:
        """Construit la section de contexte selon le type de routage.

        Pour les requêtes HYBRID, SQL et RAG sont exécutés en parallèle
        via asyncio.gather() pour gagner ~10-15s.
        """
        need_sql = route.query_type in (QueryType.SQL, QueryType.HYBRID)
        need_rag = route.query_type in (QueryType.VECTOR, QueryType.HYBRID)

        # Exécution parallèle si les deux outils sont nécessaires
        sql_result = None
        rag_results = None

        if need_sql and need_rag:
            sql_result, rag_results = await asyncio.gather(
                self.sql_tool.run(question),
                self.rag_store.search(question),
            )
        elif need_sql:
            sql_result = await self.sql_tool.run(question)
        elif need_rag:
            rag_results = await self.rag_store.search(question)

        # Assembler le contexte
        parts: List[str] = []

        if sql_result is not None:
            metadata["sql"] = {
                "success": sql_result["success"],
                "sql": sql_result.get("sql"),
                "row_count": sql_result["row_count"],
                "error": sql_result.get("error"),
                "retries": sql_result.get("retries", 0),
            }
            if sql_result["success"] and sql_result["rows"]:
                parts.append("DONNÉES DE LA BASE DE DONNÉES:")
                parts.append(f"Requête SQL exécutée: {sql_result['sql']}")
                parts.append(f"Nombre de résultats: {sql_result['row_count']}")
                parts.append("Résultats:")
                for row in sql_result["rows"][:20]:
                    cleaned = {
                        k: str(v) if v is not None else "NULL"
                        for k, v in row.items()
                    }
                    parts.append(
                        f"  - {json.dumps(cleaned, ensure_ascii=False)}"
                    )

                sources.append(
                    {
                        "type": "sql",
                        "query": sql_result["sql"],
                        "row_count": sql_result["row_count"],
                    }
                )
            elif sql_result.get("error"):
                parts.append(f"ERREUR SQL: {sql_result['error']}")

        if rag_results is not None:
            metadata["rag"] = {
                "chunks_found": len(rag_results),
                "top_similarity": (
                    rag_results[0]["similarity"] if rag_results else 0
                ),
            }
            if rag_results:
                parts.append("DOCUMENTATION PERTINENTE:")
                for chunk in rag_results:
                    parts.append(
                        f"\n[Source: {chunk['source']} | "
                        f"Section: {chunk['section']} | "
                        f"Similarité: {chunk['similarity']:.2f}]"
                    )
                    parts.append(chunk["content"])

                    sources.append(
                        {
                            "type": "documentation",
                            "source": chunk["source"],
                            "section": chunk["section"],
                            "similarity": chunk["similarity"],
                        }
                    )

        if not parts:
            parts.append("Aucun contexte supplémentaire disponible.")

        return "\n".join(parts)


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

            # 4. Composants
            backend_client = BackendClient(settings.BACKEND_API_URL)
            router = QueryRouter(llm)
            sql_tool = SQLTool(llm, schema_registry)

            # 5. Init semantic router (pré-calcul des embeddings de référence)
            try:
                await router.initialize()
            except Exception as exc:
                logger.error("Échec init semantic router: %s (fallback heuristique)", exc)

            rag_store = RAGVectorStore(llm)

            # 6. Init table RAG
            try:
                await rag_store.init_table()
            except Exception as exc:
                logger.error("Échec init table RAG: %s", exc)

            _orchestrator = ChatOrchestrator(
                backend_client=backend_client,
                llm=llm,
                router=router,
                sql_tool=sql_tool,
                rag_store=rag_store,
                schema_registry=schema_registry,
            )
            logger.info("Orchestrateur RAG hybride initialisé.")


def get_orchestrator() -> ChatOrchestrator:
    """Retourne l'orchestrateur (attend son initialisation)."""
    if _orchestrator is None:
        raise RuntimeError(
            "Orchestrateur non initialisé. Vérifiez les événements startup."
        )
    return _orchestrator
