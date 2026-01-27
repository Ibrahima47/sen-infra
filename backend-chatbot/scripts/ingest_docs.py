"""
Squelette de script pour ingérer la documentation SENInfra dans un store local.

À compléter avec :
- Lecture des fichiers (Markdown, PDF -> texte, JSON)
- Nettoyage/segmentation
- Calcul d'embeddings (modèle local)
- Stockage dans ChromaDB ou tout autre vecteur store local
"""

from __future__ import annotations

import argparse
from pathlib import Path

from app.config import get_settings
from app.core.logging import configure_logging

logger = configure_logging()


def ingest_documents(source_dir: Path | None = None) -> None:
    """Fonction placeholder pour l'ingestion."""
    settings = get_settings()
    base_dir = source_dir or Path("../documentation")
    logger.info(
        "Début de l'ingestion (source=%s, vectorstore=%s)",
        base_dir.resolve(),
        settings.VECTORSTORE_PATH.resolve(),
    )
    # TODO: Implémenter l'ingestion réelle
    logger.info("Ingestion terminée (placeholder).")


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingestion des documents SENInfra.")
    parser.add_argument(
        "--source",
        type=Path,
        default=None,
        help="Répertoire racine contenant les documents à indexer.",
    )
    args = parser.parse_args()
    ingest_documents(args.source)


if __name__ == "__main__":
    main()
