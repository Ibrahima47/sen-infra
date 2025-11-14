"""
Application principale FastAPI pour SENInfra
Point d'entrée de l'API
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from config import settings, validate_config, setup_logging
from database import init_db
from routes import (
    infrastructures_router,
    projets_router,
    statistiques_router,
    predictions_router,
    graph_router,
    dashboard_router
)
from services import close_neo4j_driver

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
            "documentation": "/docs"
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
