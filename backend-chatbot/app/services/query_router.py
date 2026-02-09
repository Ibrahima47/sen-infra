"""Routeur de requêtes : classifie les questions en SQL / VECTOR / HYBRID."""

from __future__ import annotations

import json
from dataclasses import dataclass
from enum import Enum
from typing import Optional

from app.core.logging import configure_logging
from app.services.llm import OllamaLLM

logger = configure_logging()


class QueryType(str, Enum):
    SQL = "SQL"
    VECTOR = "VECTOR"
    HYBRID = "HYBRID"


@dataclass
class RouterResult:
    """Résultat du routeur."""

    query_type: QueryType
    reasoning: str


_ROUTER_PROMPT = """\
Tu es un routeur de questions pour la plateforme SENInfra.
Classe chaque question dans UNE des 3 catégories:

SQL - Questions sur des DONNÉES CHIFFRÉES dans la base:
  Nombre, comptage, moyenne, somme, liste d'éléments, statistiques,
  budget, risque, filtrage par région/type/état/statut.
  Ex: "Combien de routes en état critique ?", "Budget total des projets à Dakar"

VECTOR - Questions sur la DOCUMENTATION ou les MÉTHODOLOGIES:
  Comment fonctionne X, qu'est-ce que Y, guide, architecture, formules.
  Ex: "Comment calculer le PCI ?", "Quelle est l'architecture de SENInfra ?"

HYBRID - Questions nécessitant DONNÉES + CONTEXTE documentaire:
  Analyse combinant chiffres et explications/interprétations.
  Ex: "Les routes de Dakar sont-elles en bon état selon les normes PCI ?"

Réponds UNIQUEMENT avec un JSON: {{"type": "SQL|VECTOR|HYBRID", "reasoning": "..."}}

Question: {question}
Classification:"""


class QueryRouter:
    """Classifie les questions utilisateur via le LLM avec fallback heuristique."""

    def __init__(self, llm: OllamaLLM) -> None:
        self._llm = llm

    async def classify(self, question: str) -> RouterResult:
        """Classifie une question en SQL, VECTOR ou HYBRID.

        Stratégie : heuristique d'abord (instantané), LLM uniquement si ambiguïté.
        Économise ~10-15s d'appel LLM sur les questions claires.
        """
        # Essayer l'heuristique d'abord (coût : 0s)
        heuristic = self._heuristic_classify(question)
        if heuristic.query_type != QueryType.HYBRID:
            # Classification nette (SQL ou VECTOR) → pas besoin du LLM
            logger.info(
                "Routeur heuristique: %s (%s)",
                heuristic.query_type.value, heuristic.reasoning,
            )
            return heuristic

        # Ambiguïté (HYBRID ou aucun mot-clé) → demander au LLM
        prompt = _ROUTER_PROMPT.format(question=question)

        try:
            response = await self._llm.generate(prompt)
            raw = (response.get("response") or "").strip()

            # Nettoyer les blocs markdown
            if raw.startswith("```"):
                lines = raw.split("\n")
                lines = [l for l in lines if not l.strip().startswith("```")]
                raw = "\n".join(lines).strip()

            parsed = json.loads(raw)
            qtype_str = parsed.get("type", "").upper()
            reasoning = parsed.get("reasoning", "")

            if qtype_str in ("SQL", "VECTOR", "HYBRID"):
                return RouterResult(
                    query_type=QueryType(qtype_str),
                    reasoning=reasoning,
                )
        except (json.JSONDecodeError, KeyError, ValueError) as exc:
            logger.warning(
                "Échec parsing routeur LLM: %s -- réponse: %s",
                exc,
                raw[:100] if "raw" in dir() else "N/A",
            )
        except Exception as exc:
            logger.error("Erreur routeur LLM: %s", exc)

        return heuristic

    @staticmethod
    def _heuristic_classify(question: str) -> RouterResult:
        """Classification de secours par mots-clés français."""
        q = question.lower()

        sql_keywords = [
            "combien",
            "nombre",
            "liste",
            "quels",
            "quelles",
            "moyenne",
            "total",
            "budget",
            "coût",
            "cout",
            "risque",
            "état",
            "etat",
            "statut",
            "avancement",
            "région",
            "region",
            "infrastructure",
            "projet",
            "en retard",
            "critique",
            "route",
            "pont",
            "port",
            "aéroport",
            "gare",
            "dépense",
            "depense",
            "pourcentage",
        ]
        sql_score = sum(1 for kw in sql_keywords if kw in q)

        vector_keywords = [
            "comment",
            "qu'est-ce",
            "expliqu",
            "méthode",
            "formule",
            "architecture",
            "guide",
            "documentation",
            "contribuer",
            "pci",
            "bci",
            "vision 2050",
            "installation",
            "démarr",
            "configur",
            "fonctionn",
            "pourquoi",
            "princip",
        ]
        vector_score = sum(1 for kw in vector_keywords if kw in q)

        if sql_score > 0 and vector_score > 0:
            return RouterResult(
                query_type=QueryType.HYBRID,
                reasoning="Mots-clés SQL et documentation détectés (heuristique)",
            )
        elif sql_score > vector_score:
            return RouterResult(
                query_type=QueryType.SQL,
                reasoning="Mots-clés orientés données (heuristique)",
            )
        elif vector_score > 0:
            return RouterResult(
                query_type=QueryType.VECTOR,
                reasoning="Mots-clés orientés documentation (heuristique)",
            )
        else:
            return RouterResult(
                query_type=QueryType.VECTOR,
                reasoning="Aucun mot-clé reconnu, défaut documentation (heuristique)",
            )
