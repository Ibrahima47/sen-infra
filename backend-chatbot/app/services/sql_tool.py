"""Outil Text-to-SQL : génération, validation, exécution et autocorrection."""

from __future__ import annotations

from typing import Any, Dict

from app.config import get_settings
from app.core.logging import configure_logging
from app.services.db import get_pool
from app.services.llm import OllamaLLM
from app.services.schema_registry import SchemaRegistry
from app.services.sql_guard import validate_sql

logger = configure_logging()

MAX_SQL_RETRIES = 2  # Nombre max de corrections après échec (pas la tentative initiale)

_SQL_SYSTEM_PROMPT = """\
Tu es un expert SQL PostgreSQL pour la plateforme SENInfra.
Tu génères UNIQUEMENT des requêtes SELECT en PostgreSQL valide.

RÈGLES STRICTES:
- Uniquement des SELECT (pas d'INSERT, UPDATE, DELETE, DROP)
- Utilise uniquement les tables et colonnes du schéma fourni
- Retourne UNIQUEMENT la requête SQL, sans explication, sans markdown
- LIMIT 50 par défaut sauf si l'utilisateur demande un nombre précis
- Utilise des alias français pour les colonnes quand possible
- Pour les agrégations, utilise toujours GROUP BY

SCHÉMA DE LA BASE:
{schema}

EXEMPLES:
Question: Combien d'infrastructures en état critique ?
SQL: SELECT COUNT(*) AS nombre FROM infrastructures WHERE etat = 'Critique'

Question: Budget total des projets en retard par région ?
SQL: SELECT region, SUM(budget) AS budget_total FROM projets WHERE statut = 'En retard' GROUP BY region ORDER BY budget_total DESC

Question: Quelles sont les routes avec un risque supérieur à 70 ?
SQL: SELECT name, risque, region, etat FROM infrastructures WHERE type = 'Route' AND risque > 70 ORDER BY risque DESC LIMIT 50

Question: Quelle est l'accessibilité moyenne par région ?
SQL: SELECT region, AVG(accessibilite) AS accessibilite_moyenne FROM impact_territorial GROUP BY region ORDER BY accessibilite_moyenne DESC

Question: Tendance du risque moyen ces derniers mois ?
SQL: SELECT mois, annee, risque_moyen FROM tendance_degradation ORDER BY annee, CASE mois WHEN 'Janvier' THEN 1 WHEN 'Février' THEN 2 WHEN 'Mars' THEN 3 WHEN 'Avril' THEN 4 WHEN 'Mai' THEN 5 WHEN 'Juin' THEN 6 WHEN 'Juillet' THEN 7 WHEN 'Août' THEN 8 WHEN 'Septembre' THEN 9 WHEN 'Octobre' THEN 10 WHEN 'Novembre' THEN 11 WHEN 'Décembre' THEN 12 END

Question: {question}
SQL:"""

_SQL_CORRECTION_PROMPT = """\
La requête SQL suivante a échoué lors de l'exécution sur PostgreSQL.

Requête échouée:
{sql}

Erreur PostgreSQL:
{error}

Schéma de la base:
{schema}

Question originale de l'utilisateur: {question}

Corrige la requête SQL pour résoudre l'erreur. Retourne UNIQUEMENT la requête SQL corrigée, sans explication, sans markdown.

SQL corrigée:"""


class SQLTool:
    """Génère, valide et exécute des requêtes SQL avec autocorrection."""

    def __init__(self, llm: OllamaLLM, schema_registry: SchemaRegistry) -> None:
        self._llm = llm
        self._schema = schema_registry
        self._settings = get_settings()

    async def run(self, question: str) -> Dict[str, Any]:
        """
        Pipeline complet avec autocorrection :
        question → SQL → validation → exécution → [si erreur: correction → retry] → résultats.

        Retourne:
            {"success": bool, "sql": str|None, "rows": list, "row_count": int,
             "error": str|None, "retries": int}
        """
        schema_ctx = self._schema.get_full_context()

        # 1. Génération initiale
        prompt = _SQL_SYSTEM_PROMPT.format(schema=schema_ctx, question=question)
        logger.debug("[SQL_TOOL] ===== PROMPT GÉNÉRATION SQL =====\n%s", prompt)

        try:
            response = await self._llm.generate(prompt)
            raw_sql = (response.get("response") or "").strip()
            logger.debug("[SQL_TOOL] ===== RÉPONSE LLM (SQL brut) =====\n%s", raw_sql)
        except Exception as exc:
            logger.error("Erreur génération SQL: %s", exc)
            return _error_result(None, f"Erreur LLM: {exc}")

        if not raw_sql:
            return _error_result(None, "Le LLM n'a pas généré de SQL.")

        # 2. Boucle validation → exécution → autocorrection
        current_sql = raw_sql
        for attempt in range(1 + MAX_SQL_RETRIES):  # 1 initiale + N corrections
            is_retry = attempt > 0

            # Valider
            validation = validate_sql(current_sql)
            if not validation.valid:
                logger.warning(
                    "SQL rejetée (tentative %s): %s -- %s",
                    attempt + 1, current_sql[:80], validation.error,
                )
                if attempt < MAX_SQL_RETRIES:
                    corrected = await self._correct_sql(
                        current_sql, validation.error or "", schema_ctx, question
                    )
                    if corrected:
                        current_sql = corrected
                        continue
                return _error_result(
                    current_sql,
                    f"SQL invalide après {attempt + 1} tentative(s): {validation.error}",
                    retries=attempt,
                )

            # Exécuter
            pool = get_pool()
            try:
                async with pool.acquire() as conn:
                    await conn.execute(
                        f"SET statement_timeout = '{int(self._settings.SQL_QUERY_TIMEOUT * 1000)}'"
                    )
                    rows = await conn.fetch(validation.sql)
                    result_rows = [dict(r) for r in rows[: self._settings.SQL_MAX_ROWS]]

                    logger.debug(
                        "[SQL_TOOL] ===== RÉSULTAT EXÉCUTION (tentative %s) =====\n"
                        "SQL: %s\nLignes: %s\nDonnées: %s",
                        attempt + 1, validation.sql, len(result_rows),
                        result_rows[:3],  # afficher max 3 lignes dans le log
                    )
                    if is_retry:
                        logger.info(
                            "SQL corrigée avec succès après %s correction(s)", attempt
                        )

                    return {
                        "success": True,
                        "sql": validation.sql,
                        "rows": result_rows,
                        "row_count": len(result_rows),
                        "error": None,
                        "retries": attempt,
                    }
            except Exception as exc:
                exec_error = str(exc)
                logger.warning(
                    "Erreur exécution SQL (tentative %s): %s -- SQL: %s",
                    attempt + 1, exec_error, validation.sql[:100],
                )
                if attempt < MAX_SQL_RETRIES:
                    corrected = await self._correct_sql(
                        validation.sql, exec_error, schema_ctx, question
                    )
                    if corrected:
                        current_sql = corrected
                        continue
                return _error_result(
                    validation.sql,
                    f"Erreur exécution après {attempt + 1} tentative(s): {exec_error}",
                    retries=attempt,
                )

        return _error_result(current_sql, "Échec après toutes les tentatives.")

    async def _correct_sql(
        self, failed_sql: str, error: str, schema: str, question: str
    ) -> str | None:
        """Demande au LLM de corriger une requête SQL échouée."""
        prompt = _SQL_CORRECTION_PROMPT.format(
            sql=failed_sql, error=error, schema=schema, question=question,
        )
        logger.debug("[SQL_TOOL] ===== PROMPT CORRECTION SQL =====\n%s", prompt)
        try:
            response = await self._llm.generate(prompt)
            corrected = (response.get("response") or "").strip()
            logger.debug("[SQL_TOOL] ===== RÉPONSE CORRECTION =====\n%s", corrected)
            if corrected:
                return corrected
        except Exception as exc:
            logger.error("Erreur lors de la correction SQL: %s", exc)
        return None


def _error_result(
    sql: str | None, error: str, retries: int = 0
) -> Dict[str, Any]:
    return {
        "success": False,
        "sql": sql,
        "rows": [],
        "row_count": 0,
        "error": error,
        "retries": retries,
    }
