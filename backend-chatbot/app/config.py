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
    OLLAMA_MODEL: str = "llama3.1:8b"
    OLLAMA_MAX_TOKENS: int = 4096
    OLLAMA_EMBED_MODEL: str = "nomic-embed-text"
    OLLAMA_EMBED_DIM: int = 768

    # Base de données (accès direct pour Text-to-SQL et pgvector)
    DATABASE_URL: str = "postgresql://seninfra_user:seninfra_pass@postgres:5432/seninfra_db"
    DB_MIN_POOL: int = 2
    DB_MAX_POOL: int = 10

    # RAG
    RAG_CHUNK_SIZE: int = 500
    RAG_CHUNK_OVERLAP: int = 50
    RAG_TOP_K: int = 5
    RAG_DOCS_DIR: Path = Path("/app/rag-data")

    # SQL Tool
    SQL_QUERY_TIMEOUT: float = 10.0
    SQL_MAX_ROWS: int = 50

    # Historique conversationnel
    MAX_HISTORY_TURNS: int = 5  # Nombre max d'échanges (question+réponse) conservés

    # Agent
    AGENT_MAX_ITERATIONS: int = 3  # Max d'appels outils par question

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
