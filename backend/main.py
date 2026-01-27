"""
Application principale FastAPI pour SENInfra
Point d'entrée de l'API
"""

import asyncio

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from config import settings, validate_config, setup_logging
from database import init_db
from init_db import seed_demo_data
from routes import (
    infrastructures_router,
    projets_router,
    statistiques_router,
    predictions_router,
    graph_router,
    dashboard_router
)
from services import close_neo4j_driver
from services.neo4j_sync import rebuild_graph_from_relational

# Validation de la configuration
validate_config()

# Configuration du logging
logger = setup_logging()

# Création de l'application FastAPI
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=settings.APP_DESCRIPTION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
    allow_methods=settings.CORS_ALLOW_METHODS,
    allow_headers=settings.CORS_ALLOW_HEADERS,
)


# Events
@app.on_event("startup")
async def startup_event():
    """Actions au démarrage de l'application"""
    logger.info(f"Démarrage de {settings.APP_NAME} v{settings.APP_VERSION}")
    init_db()
    logger.info("Base de données initialisée")
    try:
        await asyncio.to_thread(seed_demo_data, False)
        logger.info("Jeu de données synchronisé avec Postgres.")
    except Exception as exc:  # pragma: no cover - logging démarrage
        logger.exception("Impossible d'initialiser les données de démonstration: %s", exc)
    neo4j_synced = False
    for attempt in range(1, 6):
        try:
            await asyncio.to_thread(rebuild_graph_from_relational)
            logger.info("Graphe Neo4j synchronisé.")
            neo4j_synced = True
            break
        except Exception as exc:  # pragma: no cover - logging démarrage
            logger.warning(
                "Tentative %s/5 de synchronisation Neo4j échouée: %s",
                attempt,
                exc,
            )
            await asyncio.sleep(3)
    if not neo4j_synced:  # pragma: no cover - logging démarrage
        logger.error("Impossible de synchroniser Neo4j après plusieurs tentatives.")


@app.on_event("shutdown")
async def shutdown_event():
    """Actions à l'arrêt de l'application"""
    logger.info("Arrêt de l'application")
    close_neo4j_driver()


# Route racine
@app.get("/")
def root():
    """Point d'entrée de l'API"""
    return {
        "message": f"{settings.APP_NAME} - Plateforme d'optimisation intelligente des infrastructures",
        "version": settings.APP_VERSION,
        "status": "operational",
        "endpoints": {
            "infrastructures": "/api/infrastructures",
            "projets": "/api/projets",
            "statistiques": "/api/statistiques",
            "impact_territorial": "/api/impact-territorial",
            "tendance_degradation": "/api/tendance-degradation",
            "predictions": "/api/predictions",
            "dashboard": "/api/dashboard",
            "documentation": "/docs",
            "chatbot_rest": "http://localhost:8002/api/chat",
            "chatbot_ws": "ws://localhost:8002/ws/chat"
        }
    }


# Health check
@app.get("/health")
def health_check():
    """Vérifie l'état de santé de l'API"""
    return {
        "status": "healthy",
        "version": settings.APP_VERSION
    }


# Inclusion des routers
app.include_router(infrastructures_router, prefix="/api", tags=["Infrastructures"])
app.include_router(projets_router, prefix="/api", tags=["Projets"])
app.include_router(statistiques_router, prefix="/api", tags=["Statistiques"])
app.include_router(predictions_router, prefix="/api", tags=["Prédictions IA"])
app.include_router(graph_router, prefix="/api", tags=["Graphe"])
app.include_router(dashboard_router, prefix="/api", tags=["Dashboard"])

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG
    )
