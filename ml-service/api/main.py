"""
API FastAPI pour le Microservice ML SENInfra.

Endpoints:
- GET /health : Health check
- GET /predictions/degradation : Prédiction de dégradation
- GET /predictions/budget : Prévision budgétaire
- POST /predictions/analyse/impact-projet : Analyse d'impact territorial
- GET /predictions/maintenance-preventive : Maintenance préventive
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime
import sys
from pathlib import Path

# Ajouter le répertoire parent au path
sys.path.append(str(Path(__file__).parent.parent))

from config.config import settings
from api.schemas import (
    DegradationPredictionResponse,
    BudgetPredictionResponse,
    ImpactProjetRequest,
    ImpactProjetResponse,
    MaintenancePreventiveResponse
)
from api.model_loader import ModelLoader

# Initialisation FastAPI
app = FastAPI(
    title="SENInfra ML API",
    description="Microservice de Machine Learning pour prédictions d'infrastructures",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Charger les modèles au démarrage
model_loader = ModelLoader()


@app.on_event("startup")
async def startup_event():
    """Événement de démarrage : charge les modèles."""
    print("🚀 Démarrage du microservice ML...")
    try:
        model_loader.load_all_models()
        print("✅ Tous les modèles chargés avec succès")
    except Exception as e:
        print(f"⚠️  Avertissement : Certains modèles n'ont pas pu être chargés : {e}")


@app.get("/")
async def root():
    """Page d'accueil de l'API."""
    return {
        "service": "SENInfra ML API",
        "version": "1.0.0",
        "status": "operational",
        "timestamp": datetime.now().isoformat(),
        "endpoints": {
            "health": "/health",
            "docs": "/docs",
            "degradation": "/predictions/degradation",
            "budget": "/predictions/budget",
            "impact": "/predictions/analyse/impact-projet",
            "maintenance": "/predictions/maintenance-preventive"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    models_status = model_loader.get_models_status()

    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "models_loaded": models_status,
        "config": {
            "max_prediction_time": settings.MAX_PREDICTION_TIME,
            "cache_enabled": settings.CACHE_ENABLED,
            "model_version": settings.MODEL_VERSION
        }
    }


@app.get("/predictions/degradation", response_model=DegradationPredictionResponse)
async def predict_degradation(
    infra_id: int = Query(..., description="ID de l'infrastructure"),
    horizon: int = Query(6, ge=1, le=24, description="Horizon de prédiction en mois (1-24)")
):
    """
    Prédire la dégradation d'une infrastructure.

    Args:
        infra_id: ID de l'infrastructure
        horizon: Horizon de prédiction en mois (1-24)

    Returns:
        Prédiction de dégradation avec intervalles de confiance
    """
    try:
        # Vérifier que le modèle est chargé
        if not model_loader.models.get('degradation'):
            raise HTTPException(
                status_code=503,
                detail="Modèle de dégradation non disponible. Veuillez entraîner le modèle."
            )

        # Appeler le service de prédiction
        from api.services.degradation_service import predict_degradation as predict_fn
        result = predict_fn(infra_id, horizon, model_loader.models['degradation'])

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la prédiction: {str(e)}")


@app.get("/predictions/budget", response_model=BudgetPredictionResponse)
async def predict_budget(
    region: Optional[str] = Query(None, description="Région (None = National)")
):
    """
    Prédire le budget de maintenance nécessaire.

    Args:
        region: Région spécifique ou None pour national

    Returns:
        Prévision budgétaire avec intervalles de confiance
    """
    try:
        if not model_loader.models.get('budget'):
            raise HTTPException(
                status_code=503,
                detail="Modèle de budget non disponible. Veuillez entraîner le modèle."
            )

        from api.services.budget_service import predict_budget as predict_fn
        result = predict_fn(region, model_loader.models['budget'])

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la prédiction: {str(e)}")


@app.post("/predictions/analyse/impact-projet", response_model=ImpactProjetResponse)
async def analyze_impact(request: ImpactProjetRequest):
    """
    Analyser l'impact territorial d'un nouveau projet.

    Args:
        request: Détails du projet (type, budget, durée, etc.)

    Returns:
        Analyse d'impact multi-dimensionnelle
    """
    try:
        if not model_loader.models.get('impact'):
            raise HTTPException(
                status_code=503,
                detail="Modèle d'impact non disponible. Veuillez entraîner le modèle."
            )

        from api.services.impact_service import analyze_project_impact
        result = analyze_project_impact(request, model_loader.models['impact'])

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'analyse: {str(e)}")


@app.get("/predictions/maintenance-preventive", response_model=MaintenancePreventiveResponse)
async def predict_maintenance(
    mois_horizon: int = Query(6, ge=1, le=12, description="Horizon de planification en mois")
):
    """
    Prédire les besoins de maintenance préventive.

    Args:
        mois_horizon: Horizon de planification (1-12 mois)

    Returns:
        Liste des interventions recommandées avec priorités
    """
    try:
        if not model_loader.models.get('maintenance'):
            raise HTTPException(
                status_code=503,
                detail="Modèle de maintenance non disponible. Veuillez entraîner le modèle."
            )

        from api.services.maintenance_service import predict_maintenance as predict_fn
        result = predict_fn(mois_horizon, model_loader.models['maintenance'])

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la prédiction: {str(e)}")


@app.get("/models/info")
async def models_info():
    """Informations sur les modèles chargés."""
    return {
        "models": model_loader.get_models_info(),
        "total_models": len(model_loader.models),
        "model_directory": str(settings.MODEL_DIR)
    }


@app.get("/models/reload")
async def reload_models():
    """Recharger tous les modèles (utile après réentraînement)."""
    try:
        model_loader.load_all_models()
        return {
            "status": "success",
            "message": "Modèles rechargés avec succès",
            "models_loaded": model_loader.get_models_status()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors du rechargement: {str(e)}")


# Gestion des erreurs globale
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Handler global des exceptions."""
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "detail": str(exc),
            "timestamp": datetime.now().isoformat()
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.ML_API_HOST,
        port=settings.ML_API_PORT,
        reload=settings.DEBUG,
        workers=1 if settings.DEBUG else settings.ML_API_WORKERS
    )
