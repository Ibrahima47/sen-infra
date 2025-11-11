"""
Configuration de la connexion à la base de données PostgreSQL
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config import get_database_url, DatabaseConfig

# URL de connexion à la base de données
DATABASE_URL = get_database_url()

# Création du moteur de base de données
engine = create_engine(
    DATABASE_URL,
    pool_size=DatabaseConfig.POOL_SIZE,
    max_overflow=DatabaseConfig.MAX_OVERFLOW,
    pool_timeout=DatabaseConfig.POOL_TIMEOUT,
    pool_recycle=DatabaseConfig.POOL_RECYCLE,
    echo=False  # Mettre à True pour voir les requêtes SQL
)

# Création de la session
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base pour les modèles
Base = declarative_base()


def get_db():
    """
    Générateur de session de base de données pour FastAPI
    Usage: db: Session = Depends(get_db)
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """
    Initialise la base de données (crée toutes les tables)
    """
    Base.metadata.create_all(bind=engine)


def drop_db():
    """
    Supprime toutes les tables (⚠️ ATTENTION: destructif)
    """
    Base.metadata.drop_all(bind=engine)