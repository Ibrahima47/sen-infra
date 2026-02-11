"""Routeur sémantique : classifie les questions par similarité d'embeddings."""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from enum import Enum
from typing import List, Tuple

from app.config import get_settings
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


# ── Questions de référence par catégorie ──────────────────────────────
# Chaque liste contient des questions représentatives du type.
# Plus il y a d'exemples variés, plus la classification est précise.

SQL_EXAMPLES = [
    "Combien de routes sont en état critique ?",
    "Quel est le budget total des projets à Dakar ?",
    "Liste des infrastructures en retard",
    "Quels projets ont un risque supérieur à 70 ?",
    "Nombre d'infrastructures par région",
    "Moyenne du budget des projets en cours",
    "Quelles sont les gares avec un état dégradé ?",
    "Total des dépenses par type d'infrastructure",
    "Combien de ponts sont en bon état ?",
    "Quel est le pourcentage d'avancement moyen des projets ?",
    "Liste des aéroports avec leur niveau de risque",
    "Quels sont les projets dont le statut est en retard ?",
    "Somme des budgets des projets par région",
    "Combien d'infrastructures y a-t-il au total ?",
    "Quel est le coût moyen des projets terminés ?",
]

VECTOR_EXAMPLES = [
    "Comment calculer le PCI ?",
    "Quelle est l'architecture de SENInfra ?",
    "Qu'est-ce que l'indice BCI ?",
    "Explique la méthodologie d'évaluation des routes",
    "Comment fonctionne le système de notation des infrastructures ?",
    "Guide d'utilisation de la plateforme",
    "Quels sont les principes de la Vision 2050 ?",
    "Comment contribuer au projet SENInfra ?",
    "Quelle est la formule de calcul du risque ?",
    "Comment installer et configurer le système ?",
    "Pourquoi utiliser pgvector pour la recherche documentaire ?",
    "Qu'est-ce que le RAG hybride ?",
    "Documentation sur les indicateurs de performance",
    "Comment démarrer le service chatbot ?",
    "Explique le fonctionnement du routeur de requêtes",
]

HYBRID_EXAMPLES = [
    "Les routes de Dakar sont-elles en bon état selon les normes PCI ?",
    "Analyse l'état des infrastructures de Thiès par rapport aux standards",
    "Quels projets sont en retard et pourquoi d'après la documentation ?",
    "Compare le budget des routes critiques avec les recommandations",
    "Évalue le risque des ponts de Saint-Louis selon la méthodologie officielle",
    "Les infrastructures de Ziguinchor respectent-elles les normes BCI ?",
    "Interprète les tendances de dégradation selon les critères PCI",
    "Quel est l'impact territorial à Dakar et comment est-il calculé ?",
]


def _cosine_similarity(a: List[float], b: List[float]) -> float:
    """Similarité cosinus entre deux vecteurs."""
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


@dataclass
class _CategoryEmbeddings:
    """Embeddings pré-calculés pour une catégorie."""

    query_type: QueryType
    examples: List[str]
    embeddings: List[List[float]] = field(default_factory=list)


class QueryRouter:
    """Classifie les questions par similarité sémantique (embedding-based).

    Au startup, pré-calcule les embeddings des questions de référence.
    À chaque question, calcule la similarité cosinus moyenne par catégorie.
    La catégorie avec le score le plus élevé gagne.
    Fallback sur heuristique par mots-clés si les embeddings ne sont pas prêts.
    """

    def __init__(self, llm: OllamaLLM) -> None:
        self._llm = llm
        self._settings = get_settings()
        self._categories: List[_CategoryEmbeddings] = [
            _CategoryEmbeddings(query_type=QueryType.SQL, examples=SQL_EXAMPLES),
            _CategoryEmbeddings(query_type=QueryType.VECTOR, examples=VECTOR_EXAMPLES),
            _CategoryEmbeddings(query_type=QueryType.HYBRID, examples=HYBRID_EXAMPLES),
        ]
        self._ready = False

    async def initialize(self) -> None:
        """Pré-calcule les embeddings des exemples de référence.

        Doit être appelé une fois au startup. En cas d'échec,
        le routeur utilise le fallback heuristique.
        """
        embed_model = self._settings.OLLAMA_EMBED_MODEL
        total = 0

        for cat in self._categories:
            try:
                cat.embeddings = await self._llm.embed(
                    cat.examples, model=embed_model
                )
                total += len(cat.embeddings)
                logger.info(
                    "[ROUTER] %s exemples embeddés pour %s",
                    len(cat.embeddings), cat.query_type.value,
                )
            except Exception as exc:
                logger.error(
                    "[ROUTER] Échec embedding %s: %s",
                    cat.query_type.value, exc,
                )
                cat.embeddings = []

        self._ready = any(len(c.embeddings) > 0 for c in self._categories)
        if self._ready:
            logger.info(
                "[ROUTER] Semantic router prêt (%s embeddings de référence)", total
            )
        else:
            logger.warning(
                "[ROUTER] Semantic router NON prêt, fallback heuristique actif"
            )

    async def classify(self, question: str) -> RouterResult:
        """Classifie une question en SQL, VECTOR ou HYBRID.

        Stratégie : embedding similarity si prêt, sinon fallback heuristique.
        """
        if not self._ready:
            result = self._heuristic_classify(question)
            logger.info(
                "[ROUTER] Heuristique (fallback): %s — %s",
                result.query_type.value, result.reasoning,
            )
            return result

        try:
            # Embed la question utilisateur
            query_embeddings = await self._llm.embed(
                question, model=self._settings.OLLAMA_EMBED_MODEL
            )
            if not query_embeddings:
                raise ValueError("Embedding vide pour la question")

            query_emb = query_embeddings[0]

            # Calculer la similarité moyenne par catégorie
            scores: List[Tuple[QueryType, float, float]] = []
            for cat in self._categories:
                if not cat.embeddings:
                    continue
                sims = [
                    _cosine_similarity(query_emb, ref_emb)
                    for ref_emb in cat.embeddings
                ]
                avg_sim = sum(sims) / len(sims)
                max_sim = max(sims)
                scores.append((cat.query_type, avg_sim, max_sim))

            if not scores:
                raise ValueError("Aucune catégorie avec embeddings disponibles")

            # Trier par score moyen décroissant
            scores.sort(key=lambda x: x[1], reverse=True)

            best_type, best_avg, _best_max = scores[0]
            runner_up_type, runner_up_avg, _ = scores[1] if len(scores) > 1 else (None, 0, 0)

            # Si les deux premiers sont très proches → HYBRID
            margin = best_avg - runner_up_avg
            if (
                margin < 0.02
                and best_type != QueryType.HYBRID
                and runner_up_type is not None
                and runner_up_type != QueryType.HYBRID
            ):
                reasoning = (
                    f"Sémantique ambiguë: {best_type.value}={best_avg:.3f} vs "
                    f"{runner_up_type.value}={runner_up_avg:.3f} (marge={margin:.3f})"
                )
                logger.info("[ROUTER] Sémantique → HYBRID (ambiguïté): %s", reasoning)
                return RouterResult(query_type=QueryType.HYBRID, reasoning=reasoning)

            scores_str = ", ".join(
                f"{t.value}={a:.3f}(max={m:.3f})" for t, a, m in scores
            )
            reasoning = f"Sémantique: {scores_str}"
            logger.info(
                "[ROUTER] Sémantique → %s: %s", best_type.value, reasoning
            )
            return RouterResult(query_type=best_type, reasoning=reasoning)

        except Exception as exc:
            logger.warning("[ROUTER] Erreur semantic router: %s, fallback heuristique", exc)
            result = self._heuristic_classify(question)
            logger.info(
                "[ROUTER] Heuristique (fallback): %s — %s",
                result.query_type.value, result.reasoning,
            )
            return result

    @staticmethod
    def _heuristic_classify(question: str) -> RouterResult:
        """Classification de secours par mots-clés français."""
        q = question.lower()

        sql_keywords = [
            "combien", "nombre", "liste", "quels", "quelles",
            "moyenne", "total", "budget", "coût", "cout",
            "risque", "statut", "avancement", "en retard",
            "dépense", "depense", "pourcentage", "somme",
        ]
        sql_score = sum(1 for kw in sql_keywords if kw in q)

        vector_keywords = [
            "comment", "qu'est-ce", "expliqu", "méthode", "formule",
            "architecture", "guide", "documentation", "contribuer",
            "installation", "démarr", "configur", "fonctionn",
            "pourquoi", "princip",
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
                query_type=QueryType.HYBRID,
                reasoning="Aucun mot-clé reconnu, classification ambiguë (heuristique)",
            )
