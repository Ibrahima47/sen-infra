"""
Client Neo4j partagé pour SENInfra.

Permet d'exécuter des requêtes Cypher depuis FastAPI ou des scripts d'import.
"""

from __future__ import annotations

from typing import Any, Dict, Optional

from neo4j import Driver, GraphDatabase

from config import settings

_driver: Optional[Driver] = None


def get_neo4j_driver() -> Driver:
    """Retourne un driver Neo4j initialisé (singleton)."""
    global _driver
    if _driver is None:
        _driver = GraphDatabase.driver(
            settings.NEO4J_URI,
            auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD),
        )
    return _driver


def close_neo4j_driver() -> None:
    """Ferme proprement la connexion (utilisé lors du shutdown FastAPI/tests)."""
    global _driver
    if _driver is not None:
        _driver.close()
        _driver = None


def run_cypher(query: str, parameters: Optional[Dict[str, Any]] = None) -> list[Dict[str, Any]]:
    """
    Exécute une requête Cypher et retourne les enregistrements sous forme de dicts.
    Utile pour les scripts ou services ponctuels.
    """
    driver = get_neo4j_driver()
    with driver.session() as session:
        result = session.run(query, parameters or {})
        return [record.data() for record in result]
