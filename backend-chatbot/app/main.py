"""Entrée FastAPI du service chatbot."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.core.logging import configure_logging
from app.routers import chat_router
from app.services.orchestrator import init_orchestrator

settings = get_settings()
logger = configure_logging()

app = FastAPI(
    title="SENInfra Chatbot API",
    description="Service dédié aux agents IA locaux.",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router)


@app.on_event("startup")
async def startup_event():
    """Initialisation du service."""
    logger.info("Démarrage du service chatbot...")
    await init_orchestrator()


@app.get("/health")
async def health() -> dict:
    """Health check du service chatbot."""
    return {
        "status": "healthy",
        "service": "chatbot",
        "version": app.version,
    }


if __name__ == "__main__":  # pragma: no cover - lancement manuel
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG,
    )
