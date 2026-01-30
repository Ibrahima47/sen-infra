"""Configuration centralisée du service chatbot."""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Paramètres chargés via variables d'environnement ou .env."""

    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8002
    DEBUG: bool = True

    BACKEND_API_URL: str = "http://localhost:8000"
    ML_SERVICE_URL: str = "http://localhost:8001"
    VECTORSTORE_PATH: Path = Path("../rag-data")

    OLLAMA_BASE_URL: str = "http://ollama:11434"
    OLLAMA_MODEL: str = "llama3.2"
    OLLAMA_MAX_TOKENS: int = 256

    # RAG
    EMBED_MODEL_NAME: str = "sentence-transformers/all-MiniLM-L6-v2"
    RAG_INDEX_PATH: Path = Path("./rag/index.faiss")
    RAG_META_PATH: Path = Path("./rag/meta.jsonl")
    RAG_TOP_K: int = 5
    RAG_SCORE_THRESHOLD: float = 0.32
    DB_RAG_DSN: str | None = None  # Optionnel : DSN Postgres pour ingestion DB

    ALLOWED_ORIGINS: str = ",".join(
        [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://172.23.0.1:5173",
            "http://172.18.0.5:5173",
        ]
    )

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

    @property
    def cors_origins(self) -> List[str]:
        """Retourne la liste d'origines CORS autorisées."""
        return [
            origin.strip()
            for origin in self.ALLOWED_ORIGINS.split(",")
            if origin.strip()
        ]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Retourne l'instance unique des paramètres."""
    settings = Settings()
    settings.VECTORSTORE_PATH.mkdir(parents=True, exist_ok=True)
    return settings
