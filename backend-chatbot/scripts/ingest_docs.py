"""Ingestion de documents et données Postgres pour le RAG local.

Usage:
  python scripts/ingest_docs.py --docs --db

Options:
  --docs           Indexe la documentation locale (Markdown/texte/JSON).
  --db             Indexe des résumés provenant de Postgres (infras, projets, impact).
  --model NAME     Nom du modèle d'embedding sentence-transformers.
  --index PATH     Chemin du fichier FAISS.
  --meta PATH      Chemin du fichier meta jsonl.
  --dsn URL        DSN Postgres (sinon DB_RAG_DSN des settings).
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
from typing import List, Tuple

import pandas as pd
import sqlalchemy
from tqdm import tqdm

from app.config import get_settings
from app.services.rag_store import build_embeddings, save_faiss


DOC_EXT = {".md", ".txt", ".json"}


def scan_docs(root: Path) -> List[Tuple[str, dict]]:
    payload: List[Tuple[str, dict]] = []
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        if path.suffix.lower() not in DOC_EXT:
            continue
        text = extract_text(path)
        if not text.strip():
            continue
        payload.append(
            (
                text,
                {
                    "source": "doc",
                    "path": str(path.relative_to(root)),
                    "text": text,
                },
            )
        )
    return payload


def extract_text(path: Path) -> str:
    if path.suffix.lower() == ".json":
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            return json.dumps(data, ensure_ascii=False, indent=2)[:4000]
        except Exception:
            return ""
    return path.read_text(encoding="utf-8", errors="ignore")


def fetch_db_chunks(dsn: str) -> List[Tuple[str, dict]]:
    engine = sqlalchemy.create_engine(dsn)
    chunks: List[Tuple[str, dict]] = []

    def add_rows(df: pd.DataFrame, table: str, formatter) -> None:
        for _, row in df.iterrows():
            text = formatter(row)
            chunks.append(
                (
                    text,
                    {
                        "source": "db",
                        "table": table,
                        "id": int(row.get("id", 0)) if "id" in row else None,
                        "region": row.get("region"),
                        "text": text,
                    },
                )
            )

    with engine.connect() as conn:
        infra = pd.read_sql("select id, name, type, etat, risque, priorite, longueur, cout_maintenance, region from infrastructures", conn)
        add_rows(
            infra,
            "infrastructures",
            lambda r: f"Infrastructure {r.name} ({r.type}) region={r.region} etat={r.etat} risque={r.risque} priorite={r.priorite} longueur_km={r.longueur} cout_maintenance={r.cout_maintenance}"
        )

        projets = pd.read_sql("select id, nom, statut, avancement, budget, depense, delai, region, description from projets", conn)
        add_rows(
            projets,
            "projets",
            lambda r: f"Projet {r.nom} statut={r.statut} avancement={r.avancement}% budget={r.budget} depense={r.depense} delai={r.delai} region={r.region} description={r.description}"
        )

        impacts = pd.read_sql("select id, region, accessibilite, emploi, services, population, densite_infra, annee from impact_territorial", conn)
        add_rows(
            impacts,
            "impact_territorial",
            lambda r: f"Impact territorial {r.region} annee={r.annee} accessibilite={r.accessibilite} emploi={r.emploi} services={r.services} population={r.population} densite_infra={r.densite_infra}"
        )

    return chunks


def main():
    settings = get_settings()
    parser = argparse.ArgumentParser()
    parser.add_argument("--docs", action="store_true", help="Indexer la documentation locale")
    parser.add_argument("--db", action="store_true", help="Indexer les données Postgres")
    parser.add_argument("--model", default=settings.EMBED_MODEL_NAME)
    parser.add_argument("--index", default=settings.RAG_INDEX_PATH)
    parser.add_argument("--meta", default=settings.RAG_META_PATH)
    parser.add_argument("--dsn", default=settings.DB_RAG_DSN)
    args = parser.parse_args()

    texts_with_meta: List[Tuple[str, dict]] = []

    if args.docs:
        docs_root = Path.cwd().parent  # repo root
        docs_payload = scan_docs(docs_root / "documentation")
        texts_with_meta.extend(docs_payload)
        print(f"Docs: {len(docs_payload)} chunks")

    if args.db:
        if not args.dsn:
            raise SystemExit("--db demandé mais aucun DSN fourni (DB_RAG_DSN).")
        db_chunks = fetch_db_chunks(args.dsn)
        texts_with_meta.extend(db_chunks)
        print(f"DB: {len(db_chunks)} chunks")

    if not texts_with_meta:
        raise SystemExit("Aucune donnée à indexer. Ajoutez --docs ou --db.")

    embeddings, metas = build_embeddings(texts_with_meta, args.model)
    save_faiss(Path(args.index), Path(args.meta), embeddings, metas)
    print(f"Index sauvegardé dans {args.index} ({len(metas)} chunks)")


if __name__ == "__main__":
    main()

