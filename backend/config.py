"""
Configuration centrale pour l'API SENInfra.

Ce module fournit :
- un objet `settings` type-safe pour accéder aux variables d'environnement,
- des utilitaires (validation, logging),
- des constantes partagées (messages API, statuts projet, config DB).
"""

from __future__ import annotations

import logging
import os
from enum import Enum
from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import BaseModel, Field, ValidationError, validator


class Settings(BaseModel):
    """Paramètres principaux de l'application."""

    APP_NAME: str = "SENInfra API"
    APP_VERSION: str = "0.1.0"
    APP_DESCRIPTION: str = (
        "Plateforme sénégalaise d'optimisation intelligente des infrastructures"
    )

    DEBUG: bool = True
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000

    DATABASE_URL: str = "postgresql://postgres:go47@localhost:5437/seninfra_db"

    SECRET_KEY: str = "votre-cle-secrete-changez-moi-en-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    CORS_ORIGINS: List[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://172.23.0.1:5173",
        ]
    )
    CORS_ALLOW_METHODS: List[str] = Field(default_factory=lambda: ["*"])
    CORS_ALLOW_HEADERS: List[str] = Field(default_factory=lambda: ["*"])
    CORS_ALLOW_CREDENTIALS: bool = True

    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "./logs/seninfra.log"

    DEFAULT_PAGE_SIZE: int = 50
    MAX_PAGE_SIZE: int = 100

    RATE_LIMIT_PER_MINUTE: int = 60

    UPLOAD_DIR: str = "../uploads"
    MAX_UPLOAD_SIZE_MB: int = 10

    ENABLE_METRICS: bool = True
    PREDICTION_CONFIDENCE_THRESHOLD: float = 0.75

    NEO4J_URI: str = "bolt://localhost:7687"
    NEO4J_USER: str = "neo4j"
    NEO4J_PASSWORD: str = "seninfra_pass"
    PUBLIC_BASE_URL: str = "http://localhost:8000"

    class Config:
        extra = "ignore"

    @validator("CORS_ORIGINS", pre=True)
    def split_cors_origins(cls, value):  # type: ignore[override]
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @validator("CORS_ALLOW_METHODS", "CORS_ALLOW_HEADERS", pre=True)
    def split_lists(cls, value):  # type: ignore[override]
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @validator("LOG_LEVEL", pre=True)
    def upper_log_level(cls, value):  # type: ignore[override]
        return value.upper() if isinstance(value, str) else value


def _load_settings() -> Settings:
    """Charge les paramètres en fusionnant valeurs par défaut et variables d'environnement."""
    data = {}
    for field_name in Settings.model_fields:
        if field_name in os.environ:
            data[field_name] = os.environ[field_name]
    try:
        return Settings(**data)
    except ValidationError as exc:  # pragma: no cover - aide à diagnostiquer
        raise RuntimeError(f"Configuration invalide : {exc}") from exc


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Assure que la configuration est instanciée une seule fois (singleton)."""
    return _load_settings()


settings = get_settings()


class DatabaseConfig:
    """Paramètres de pooling SQLAlchemy (modifiable via variables d'env facultatives)."""

    POOL_SIZE: int = int(os.getenv("DB_POOL_SIZE", "5"))
    MAX_OVERFLOW: int = int(os.getenv("DB_MAX_OVERFLOW", "10"))
    POOL_TIMEOUT: int = int(os.getenv("DB_POOL_TIMEOUT", "30"))
    POOL_RECYCLE: int = int(os.getenv("DB_POOL_RECYCLE", "1800"))


def get_database_url() -> str:
    """Retourne l'URL de connexion complète."""
    return settings.DATABASE_URL


class APIMessages:
    """Messages métier standardisés."""

    ERROR_NOT_FOUND = "Ressource introuvable"
    ERROR_UNAUTHORIZED = "Accès non autorisé"
    ERROR_FORBIDDEN = "Action interdite"
    ERROR_VALIDATION = "Données invalides"
    SUCCESS_CREATED = "Création effectuée avec succès"
    SUCCESS_UPDATED = "Mise à jour effectuée avec succès"
    SUCCESS_DELETED = "Suppression effectuée avec succès"


class StatutProjet(str, Enum):
    """Statuts disponibles pour les projets d'infrastructure."""

    EN_COURS = "En cours"
    EN_RETARD = "En retard"
    EN_AVANCE = "En avance"
    TERMINE = "Terminé"
    EN_PAUSE = "En pause"


def validate_config() -> None:
    """Valide les prérequis (chemins, valeurs critiques)."""
    if not settings.DATABASE_URL:
        raise RuntimeError("DATABASE_URL doit être défini.")

    if settings.SECRET_KEY.startswith("votre-cle-secrete"):
        logging.getLogger("seninfra").warning(
            "SECRET_KEY utilise encore la valeur par défaut. Veuillez la modifier en production."
        )

    # S'assurer que les répertoires existent
    for path_str in (settings.LOG_FILE, settings.UPLOAD_DIR):
        path = Path(path_str)
        directory = path if path.suffix == "" else path.parent
        directory.mkdir(parents=True, exist_ok=True)


def setup_logging() -> logging.Logger:
    """Configure le logging applicatif et retourne le logger principal."""
    log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)
    log_handlers: List[logging.Handler] = []

    # Handler console
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(
        logging.Formatter("%(asctime)s [%(levelname)s] %(name)s - %(message)s")
    )
    log_handlers.append(console_handler)

    # Handler fichier
    log_file_path = Path(settings.LOG_FILE)
    log_file_path.parent.mkdir(parents=True, exist_ok=True)
    file_handler = logging.FileHandler(log_file_path)
    file_handler.setFormatter(
        logging.Formatter("%(asctime)s [%(levelname)s] %(name)s - %(message)s")
    )
    log_handlers.append(file_handler)

    logger = logging.getLogger("seninfra")
    logger.setLevel(log_level)

    # Éviter les doublons si setup_logging est rappelé
    if not logger.handlers:
        for handler in log_handlers:
            logger.addHandler(handler)

    return logger


__all__ = [
    "settings",
    "get_settings",
    "get_database_url",
    "DatabaseConfig",
    "APIMessages",
    "StatutProjet",
    "validate_config",
    "setup_logging",
]
