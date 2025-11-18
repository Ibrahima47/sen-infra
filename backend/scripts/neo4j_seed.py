"""
Synchronise les données Postgres -> Neo4j pour SENInfra.

Usage :
    poetry run python scripts/neo4j_seed.py
ou
    python -m scripts.neo4j_seed
"""

from __future__ import annotations

from pathlib import Path
import sys

BASE_DIR = Path(__file__).resolve().parents[1]
if str(BASE_DIR) not in sys.path:
    sys.path.append(str(BASE_DIR))

from config import setup_logging, validate_config  # noqa: E402
from services.neo4j_sync import rebuild_graph_from_relational  # noqa: E402

logger = setup_logging()


def main():
    validate_config()
    logger.info("Début de la synchronisation Postgres -> Neo4j")
    rebuild_graph_from_relational()
    logger.info("Synchronisation Neo4j terminée avec succès.")


if __name__ == "__main__":
    main()
