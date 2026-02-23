"""
Configuration centrale pour le microservice ML SENInfra.
"""

import os
from pathlib import Path
from functools import lru_cache
from typing import List
from pydantic import BaseModel, Field
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# Répertoire racine du projet
BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseModel):
    """Paramètres de configuration du microservice ML."""

    # API Configuration
    ML_API_HOST: str = Field(default="0.0.0.0", env="ML_API_HOST")
    ML_API_PORT: int = Field(default=8001, env="ML_API_PORT")
    ML_API_WORKERS: int = Field(default=4, env="ML_API_WORKERS")
    DEBUG: bool = Field(default=True, env="DEBUG")

    # Database
    DATABASE_URL: str = Field(
        default="postgresql://seninfra_user:seninfra_pass@localhost:5437/seninfra_db",
        env="DATABASE_URL"
    )

    # Model Paths
    MODEL_DIR: Path = Field(default=BASE_DIR / "models" / "trained")
    MODEL_VERSION: str = Field(default="v1.0", env="MODEL_VERSION")

    # MLflow
    MLFLOW_TRACKING_URI: str = Field(default="http://localhost:5000", env="MLFLOW_TRACKING_URI")
    MLFLOW_EXPERIMENT_NAME: str = Field(default="seninfra-ml", env="MLFLOW_EXPERIMENT_NAME")

    # Training Configuration
    TRAIN_TEST_SPLIT: float = Field(default=0.2, env="TRAIN_TEST_SPLIT")
    RANDOM_STATE: int = Field(default=42, env="RANDOM_STATE")
    CV_FOLDS: int = Field(default=5, env="CV_FOLDS")

    # Performance
    MAX_PREDICTION_TIME: float = Field(default=3.0, env="MAX_PREDICTION_TIME")
    CACHE_ENABLED: bool = Field(default=True, env="CACHE_ENABLED")
    CACHE_TTL: int = Field(default=3600, env="CACHE_TTL")

    # Logging
    LOG_LEVEL: str = Field(default="INFO", env="LOG_LEVEL")
    LOG_FILE: Path = Field(default=BASE_DIR / "logs" / "ml-service.log")

    # Feature Engineering
    FEATURE_ENGINEERING_ENABLED: bool = Field(default=True, env="FEATURE_ENGINEERING_ENABLED")
    OUTLIER_DETECTION: bool = Field(default=True, env="OUTLIER_DETECTION")
    FEATURE_SELECTION: bool = Field(default=True, env="FEATURE_SELECTION")

    # Model Serving
    ENABLE_MODEL_MONITORING: bool = Field(default=True, env="ENABLE_MODEL_MONITORING")
    PREDICTION_LOGGING: bool = Field(default=True, env="PREDICTION_LOGGING")

    # CORS
    CORS_ORIGINS: List[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://localhost:8000",
            "http://127.0.0.1:5173",
        ]
    )

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Retourne une instance singleton des paramètres."""
    return Settings()


# Noms des modèles
class ModelNames:
    """Noms des fichiers de modèles entraînés."""
    DEGRADATION = "degradation_model.joblib"
    BUDGET = "budget_model.joblib"
    IMPACT = "impact_model.joblib"
    MAINTENANCE_PRIORITY = "maintenance_priority_model.joblib"
    MAINTENANCE_COST = "maintenance_cost_model.joblib"


# Constantes métier
class BusinessConstants:
    """Constantes métier pour les prédictions."""

    # Types d'infrastructure
    INFRA_TYPES = ["Route", "Pont", "Autoroute", "Port", "Aéroport", "Gare", "Barrage"]

    # États
    ETATS = ["Bon", "Moyen", "Critique"]

    # Priorités
    PRIORITES = ["Basse", "Moyenne", "Haute"]

    # Régions du Sénégal
    REGIONS = [
        "Dakar", "Thiès", "Diourbel", "Fatick", "Kaolack",
        "Kolda", "Louga", "Matam", "Saint-Louis", "Sédhiou",
        "Tambacounda", "Kaffrine", "Kédougou", "Ziguinchor"
    ]

    # Seuils de risque
    RISQUE_BON = 40
    RISQUE_MOYEN = 70

    # Multiplicateurs d'impact par type
    IMPACT_MULTIPLIERS = {
        "Pont": {"accessibilite": 1.3, "emploi": 0.9, "services": 1.1, "economie": 1.2, "social": 1.0},
        "Route": {"accessibilite": 1.2, "emploi": 0.8, "services": 1.0, "economie": 1.1, "social": 0.9},
        "Autoroute": {"accessibilite": 1.4, "emploi": 1.0, "services": 1.2, "economie": 1.3, "social": 1.1},
        "Port": {"accessibilite": 1.0, "emploi": 1.4, "services": 1.2, "economie": 1.5, "social": 1.2},
        "Aéroport": {"accessibilite": 1.1, "emploi": 1.3, "services": 1.3, "economie": 1.4, "social": 1.1},
        "Gare": {"accessibilite": 1.2, "emploi": 0.9, "services": 1.1, "economie": 1.2, "social": 1.0},
        "Barrage": {"accessibilite": 0.9, "emploi": 1.1, "services": 1.4, "economie": 1.3, "social": 1.3},
    }


# Instance globale
settings = get_settings()


# Créer les répertoires nécessaires au démarrage
def setup_directories():
    """Crée les répertoires nécessaires s'ils n'existent pas."""
    directories = [
        settings.MODEL_DIR,
        settings.LOG_FILE.parent,
        BASE_DIR / "data",
    ]

    for directory in directories:
        directory.mkdir(parents=True, exist_ok=True)


# Exécuter au chargement du module
setup_directories()


__all__ = ["settings", "get_settings", "ModelNames", "BusinessConstants", "BASE_DIR"]
