"""Agent ReAct : le LLM décide quels outils utiliser et génère la réponse."""

from __future__ import annotations

import json
import re
from typing import Any, AsyncGenerator, Dict, List, Optional

from app.config import get_settings
from app.core.logging import configure_logging
from app.services.llm import OllamaLLM
from app.services.tools import AgentAction, ToolName, ToolRegistry, ToolResult

logger = configure_logging()

# ── Prompt agent : décision + génération SQL/requête ──────────────────

_AGENT_PROMPT = """\
Tu es SENInfra Agent, un assistant expert en infrastructures sénégalaises.

Tu as accès à ces outils :
{tools}

SCHÉMA DE LA BASE DE DONNÉES POSTGRESQL :
{schema}

{history_section}
{observations_section}
Question de l'utilisateur : {question}

INSTRUCTIONS :
- Analyse la question et choisis L'OUTIL LE PLUS APPROPRIÉ.
- Pour les questions sur des données chiffrées (comptages, listes, budgets, statistiques, filtres) → utilise sql_query avec une requête SELECT valide.
- Pour les questions sur la documentation, les méthodologies, les guides, les définitions → utilise rag_search avec des mots-clés pertinents.
- Pour les salutations ou questions simples ne nécessitant pas de données → utilise answer.
- Si tu as déjà reçu des résultats d'outils (section RÉSULTATS ci-dessus) et qu'il te manque encore des informations, tu peux appeler un autre outil.

Réponds avec UN SEUL objet JSON valide, rien d'autre :
- SQL : {{"action": "sql_query", "query": "SELECT ..."}}
- Documentation : {{"action": "rag_search", "query": "mots-clés de recherche"}}
- Réponse directe : {{"action": "answer", "content": "ta réponse ici"}}

JSON :"""

# ── Prompt de synthèse : génération de la réponse finale ──────────────

_SYNTHESIS_PROMPT = """\
Tu es SENInfra Assistant, un chatbot expert en infrastructures sénégalaises.
Réponds en français de manière claire et structurée.
Tu es un assistant conversationnel naturel. ne reponds pas aux questions hors sujet sur d'autres domaines que les infrastructures sénégalaises, répond plutôt que tu ne peux pas aider sur ce sujet.
ne réponds pas aux questions d'ordre général qui ne sont pas liées à des données ou à la documentation spécifique, répond plutôt que tu es un assistant spécialisé dans les données et la documentation des infrastructures sénégalaises et arrete toi là.
La conversation est continue. Tu ne salues qu'au tout premier message.
si l'utilisateur veut discuter de sujets hors infrastructures sénégalaises, répond que tu ne peux pas aider sur ce sujet et invite à poser des questions sur les infrastructures sénégalaises. s'il décide de mettre fin à la conversation, réponds poliment et arrête toi là.
Pour les messages suivants, réponds directement sans formule d'introduction.

{history_section}
RÉSULTATS DES RECHERCHES :
{observations}

Question de l'utilisateur : {question}

INSTRUCTIONS :
- Base ta réponse UNIQUEMENT sur les résultats fournis ci-dessus.
- Si des données chiffrées sont disponibles, cite-les précisément.
- Si les résultats sont insuffisants, indique-le honnêtement.
- Utilise du markdown pour un affichage joli et structuré.
- Sois concis mais complet.
- Tiens compte de l'historique de conversation pour comprendre les références.
Réponse :"""


class ReActAgent:
    """Agent ReAct qui décide des outils à appeler et génère la réponse."""

    def __init__(
        self,
        llm: OllamaLLM,
        tool_registry: ToolRegistry,
        schema_context: str,
    ) -> None:
        self._llm = llm
        self._tools = tool_registry
        self._schema = schema_context
        self._settings = get_settings()

    def update_schema(self, schema_context: str) -> None:
        """Met à jour le schéma DB (après rechargement)."""
        self._schema = schema_context

    async def run(
        self,
        question: str,
        *,
        history: Optional[List[Dict[str, str]]] = None,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """Exécute la boucle agent et streame les événements.

        Événements émis :
        - {"type": "status", "content": str}   — étapes intermédiaires
        - {"type": "token", "content": str}     — tokens de la réponse
        - {"type": "done", "metadata": dict, "sources": list}  — fin
        - {"type": "error", "message": str}     — erreur
        """
        history = history or []
        max_iter = self._settings.AGENT_MAX_ITERATIONS
        observations: List[ToolResult] = []
        metadata: Dict[str, Any] = {
            "history_turns": len(history) // 2,
            "agent_iterations": 0,
            "tools_used": [],
        }
        sources: List[Dict[str, Any]] = []

        yield {"type": "status", "content": "Analyse de la question..."}

        for iteration in range(max_iter):
            metadata["agent_iterations"] = iteration + 1

            # 1. Appel agent (non streamé) pour décider l'action
            agent_prompt = self._build_agent_prompt(
                question, history, observations
            )
            logger.debug(
                "[AGENT] ===== PROMPT AGENT (iter %s) =====\n%s",
                iteration + 1, agent_prompt[:500],
            )

            try:
                response = await self._llm.generate(agent_prompt)
                raw = (response.get("response") or "").strip()
                logger.debug("[AGENT] ===== RÉPONSE AGENT =====\n%s", raw)
            except Exception as exc:
                logger.error("[AGENT] Erreur appel LLM: %s", exc)
                yield {"type": "error", "message": f"Erreur LLM: {exc}"}
                return

            # 2. Parser l'action
            action = self._parse_action(raw)
            logger.info(
                "[AGENT] Action: %s | Input: %s",
                action.tool.value, action.input[:100],
            )

            # 3. Si réponse directe → streamer et terminer
            if action.tool == ToolName.ANSWER:
                metadata["tools_used"].append("answer")
                # Streamer le contenu mot par mot
                for word in action.input.split(" "):
                    yield {"type": "token", "content": word + " "}
                yield {"type": "done", "metadata": metadata, "sources": sources}
                return

            # 4. Exécuter l'outil
            tool_label = {
                ToolName.SQL_QUERY: "Interrogation de la base de données...",
                ToolName.RAG_SEARCH: "Recherche dans la documentation...",
            }
            yield {
                "type": "status",
                "content": tool_label.get(action.tool, "Traitement..."),
            }

            try:
                tool = self._tools.get(action.tool)
                result = await tool.execute(action.input)
                observations.append(result)
                metadata["tools_used"].append(action.tool.value)

                # Collecter les sources
                if result.data.get("sources"):
                    sources.extend(result.data["sources"])
                elif action.tool == ToolName.SQL_QUERY and result.success:
                    sources.append({
                        "type": "sql",
                        "query": result.data.get("sql", ""),
                        "row_count": result.data.get("row_count", 0),
                    })

                # Collecter les métadonnées de l'outil
                if action.tool == ToolName.SQL_QUERY:
                    metadata["sql"] = {
                        "success": result.success,
                        "sql": result.data.get("sql"),
                        "row_count": result.data.get("row_count", 0),
                        "error": result.data.get("error"),
                        "retries": result.data.get("retries", 0),
                    }
                elif action.tool == ToolName.RAG_SEARCH:
                    metadata["rag"] = {
                        "chunks_found": result.data.get("chunks_found", 0),
                        "top_similarity": result.data.get("top_similarity", 0),
                    }

            except KeyError:
                logger.error("[AGENT] Outil inconnu: %s", action.tool)
                yield {"type": "error", "message": f"Outil inconnu: {action.tool}"}
                return
            except Exception as exc:
                logger.error("[AGENT] Erreur exécution outil: %s", exc)
                observations.append(ToolResult(
                    tool=action.tool,
                    success=False,
                    observation=f"Erreur: {exc}",
                ))

            # 5. Si on a des résultats réussis → synthèse
            if any(o.success for o in observations):
                break

        # 6. Synthèse finale (streamée)
        yield {"type": "status", "content": "Génération de la réponse..."}

        synthesis_prompt = self._build_synthesis_prompt(
            question, history, observations
        )
        logger.debug(
            "[AGENT] ===== PROMPT SYNTHÈSE =====\n%s", synthesis_prompt[:500]
        )

        try:
            async for chunk in self._llm.stream_generate(synthesis_prompt):
                token = chunk.get("response") or ""
                if token:
                    yield {"type": "token", "content": token}
                if chunk.get("done", False):
                    metadata["llm"] = {
                        "model": self._llm._model,
                        "eval_count": chunk.get("eval_count"),
                        "total_duration": chunk.get("total_duration"),
                    }
                    break
        except Exception as exc:
            logger.exception("[AGENT] Erreur streaming synthèse: %s", exc)
            yield {"type": "error", "message": str(exc)}
            return

        yield {"type": "done", "metadata": metadata, "sources": sources}

    def _build_agent_prompt(
        self,
        question: str,
        history: List[Dict[str, str]],
        observations: List[ToolResult],
    ) -> str:
        """Construit le prompt de décision pour l'agent."""
        history_section = _format_history(history)
        observations_section = ""
        if observations:
            obs_parts = ["RÉSULTATS DES OUTILS PRÉCÉDENTS :"]
            for obs in observations:
                obs_parts.append(f"[{obs.tool.value}] {'✓' if obs.success else '✗'}")
                obs_parts.append(obs.observation)
            observations_section = "\n".join(obs_parts) + "\n"

        return _AGENT_PROMPT.format(
            tools=self._tools.get_descriptions(),
            schema=self._schema,
            history_section=history_section,
            observations_section=observations_section,
            question=question,
        )

    def _build_synthesis_prompt(
        self,
        question: str,
        history: List[Dict[str, str]],
        observations: List[ToolResult],
    ) -> str:
        """Construit le prompt de synthèse avec les résultats des outils."""
        history_section = _format_history(history)

        obs_parts = []
        for obs in observations:
            if obs.success:
                obs_parts.append(obs.observation)
            else:
                obs_parts.append(f"(Échec {obs.tool.value}: {obs.observation})")

        observations_text = "\n\n".join(obs_parts) if obs_parts else "Aucun résultat disponible."

        return _SYNTHESIS_PROMPT.format(
            history_section=history_section,
            observations=observations_text,
            question=question,
        )

    @staticmethod
    def _parse_action(raw: str) -> AgentAction:
        """Parse la réponse JSON de l'agent avec 3 niveaux de tolérance.

        1. json.loads() direct
        2. Extraction depuis blocs ```json ... ```
        3. Regex en dernier recours
        4. Fallback : traiter comme réponse directe
        """
        # Niveau 1 : JSON direct
        try:
            parsed = json.loads(raw)
            return _action_from_dict(parsed)
        except (json.JSONDecodeError, ValueError):
            pass

        # Niveau 2 : Extraction depuis bloc markdown
        json_match = re.search(r"```(?:json)?\s*\n?(.*?)\n?```", raw, re.DOTALL)
        if json_match:
            try:
                parsed = json.loads(json_match.group(1).strip())
                return _action_from_dict(parsed)
            except (json.JSONDecodeError, ValueError):
                pass

        # Niveau 3 : Regex sur le pattern {"action": ...}
        action_match = re.search(
            r'\{\s*"action"\s*:\s*"(\w+)".*?\}', raw, re.DOTALL
        )
        if action_match:
            try:
                # Essayer de parser le JSON complet trouvé
                parsed = json.loads(action_match.group(0))
                return _action_from_dict(parsed)
            except (json.JSONDecodeError, ValueError):
                # Au moins extraire le type d'action
                action_type = action_match.group(1)
                query_match = re.search(r'"(?:query|content)"\s*:\s*"(.*?)"', raw, re.DOTALL)
                input_text = query_match.group(1) if query_match else ""
                try:
                    tool = ToolName(action_type)
                    return AgentAction(tool=tool, input=input_text)
                except ValueError:
                    pass

        # Niveau 4 : Fallback — traiter comme réponse directe
        logger.warning("[AGENT] Parsing JSON échoué, fallback answer: %s", raw[:100])
        return AgentAction(tool=ToolName.ANSWER, input=raw)


def _action_from_dict(data: Dict[str, Any]) -> AgentAction:
    """Convertit un dict parsé en AgentAction."""
    action_str = data.get("action", "").lower()
    tool = ToolName(action_str)

    if tool == ToolName.ANSWER:
        return AgentAction(tool=tool, input=data.get("content", ""))
    else:
        return AgentAction(tool=tool, input=data.get("query", ""))


def _format_history(history: List[Dict[str, str]]) -> str:
    """Formate l'historique pour injection dans les prompts."""
    if not history:
        return ""

    lines = ["HISTORIQUE DE LA CONVERSATION :"]
    for entry in history:
        role = entry.get("role", "")
        content = entry.get("content", "")
        if len(content) > 300:
            content = content[:300] + "..."
        label = "Utilisateur" if role == "user" else "Assistant"
        lines.append(f"{label} : {content}")
    lines.append("")
    return "\n".join(lines)
