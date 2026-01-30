"""Gestion du store vectoriel FAISS pour le chatbot RAG."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import List, Tuple, Optional

import faiss  # type: ignore
import numpy as np
from sentence_transformers import SentenceTransformer


@dataclass
class RetrievedChunk:
    text: str
    source: str
    metadata: dict
    score: float


class RagStore:
    """Petit wrapper autour de FAISS + metadata jsonl."""

    def __init__(self, index_path: Path, meta_path: Path, embed_model_name: str):
        self.index_path = index_path
        self.meta_path = meta_path
        self.embed_model_name = embed_model_name
        self._model: Optional[SentenceTransformer] = None
        self._index: Optional[faiss.IndexFlatIP] = None
        self._metas: List[dict] = []

    # --- chargement -----------------------------------------------------
    def load(self) -> None:
        if not self.index_path.exists() or not self.meta_path.exists():
            raise FileNotFoundError("Index FAISS ou métadonnées manquants. Lancez l'ingestion.")
        self._index = faiss.read_index(str(self.index_path))
        with self.meta_path.open("r", encoding="utf-8") as f:
            self._metas = [json.loads(line) for line in f]

    def _ensure_model(self) -> SentenceTransformer:
        if self._model is None:
            self._model = SentenceTransformer(self.embed_model_name)
        return self._model

    # --- search ---------------------------------------------------------
    def search(self, query: str, top_k: int = 5, score_threshold: float = 0.0) -> List[RetrievedChunk]:
        if self._index is None:
            self.load()

        model = self._ensure_model()
        q_emb = model.encode([query], normalize_embeddings=True)
        scores, idxs = self._index.search(q_emb, top_k)

        chunks: List[RetrievedChunk] = []
        for score, idx in zip(scores[0], idxs[0]):
            if idx == -1:
                continue
            if score < score_threshold:
                continue
            meta = self._metas[idx]
            chunks.append(
                RetrievedChunk(
                    text=meta["text"],
                    source=meta.get("source", "unknown"),
                    metadata=meta,
                    score=float(score),
                )
            )
        return chunks


def build_embeddings(texts_with_meta: List[Tuple[str, dict]], embed_model_name: str) -> tuple[np.ndarray, List[dict]]:
    """Encode des textes et renvoie (embeddings normalisés, metas alignées)."""
    model = SentenceTransformer(embed_model_name)
    texts = [t for t, _ in texts_with_meta]
    metas = []
    for _, meta in texts_with_meta:
        metas.append(meta)
    embeddings = model.encode(texts, normalize_embeddings=True)
    return embeddings.astype("float32"), metas


def save_faiss(index_path: Path, meta_path: Path, embeddings: np.ndarray, metas: List[dict]) -> None:
    index = faiss.IndexFlatIP(embeddings.shape[1])
    index.add(embeddings)
    index_path.parent.mkdir(parents=True, exist_ok=True)
    faiss.write_index(index, str(index_path))
    meta_path.parent.mkdir(parents=True, exist_ok=True)
    with meta_path.open("w", encoding="utf-8") as f:
        for meta in metas:
            f.write(json.dumps(meta, ensure_ascii=False) + "\n")

