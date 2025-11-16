"""
Schémas Pydantic pour l'API ML SENInfra.

Compatible avec les endpoints actuels du backend principal.
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Optional
from datetime import datetime


# ============================================================================
# DÉGRADATION
# ============================================================================

class DegradationPoint(BaseModel):
    """Point de prédiction de dégradation."""
    mois: int = Field(..., description="Mois de prédiction (1-24)")
    risque: float = Field(..., ge=0, le=100, description="Score de risque prédit")
    confiance: float = Field(..., ge=0, le=1, description="Niveau de confiance (0-1)")


class DegradationPredictionResponse(BaseModel):
    """Réponse de prédiction de dégradation."""
    infra_id: int
    infra_name: str
    risque_actuel: float
    horizon_mois: int
    predictions: List[DegradationPoint]
    recommandations: List[str]
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())


# ============================================================================
# BUDGET
# ============================================================================

class FacteurRisque(BaseModel):
    """Facteur de risque budgétaire."""
    facteur: str
    impact: str  # "Élevé", "Moyen", "Faible"
    description: str


class BudgetPredictionResponse(BaseModel):
    """Réponse de prévision budgétaire."""
    region: str = Field(..., description="Région ou 'National'")
    budget_actuel_milliards: float
    budget_predit_6m_milliards: float
    intervalle_confiance_min: float
    intervalle_confiance_max: float
    economies_potentielles_pct: float
    probabilite_depassement: float = Field(..., ge=0, le=1)
    facteurs_risque: List[FacteurRisque]
    recommandations: List[str]
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())


# ============================================================================
# IMPACT TERRITORIAL
# ============================================================================

class ImpactProjetRequest(BaseModel):
    """Requête d'analyse d'impact de projet."""
    nom: str = Field(..., description="Nom du projet")
    type: str = Field(..., description="Type: pont, route, autoroute, port, aeroport, gare, barrage")
    region: str = Field(..., description="Région du projet")
    budget: float = Field(..., gt=0, description="Budget en millions FCFA")
    duree: int = Field(..., gt=0, description="Durée en mois")
    superficie: float = Field(..., gt=0, description="Superficie (km ou m²)")

    class Config:
        schema_extra = {
            "example": {
                "nom": "Pont de l'Avenir",
                "type": "pont",
                "region": "Dakar",
                "budget": 5000,
                "duree": 18,
                "superficie": 2.5
            }
        }


class ImpactIndicateurs(BaseModel):
    """Indicateurs d'impact."""
    accessibilite: float = Field(..., ge=0, le=100)
    emploi: float = Field(..., ge=0, le=100)
    services: float = Field(..., ge=0, le=100)
    economie: float = Field(..., ge=0, le=100)
    social: float = Field(..., ge=0, le=100)


class ImpactProjetResponse(BaseModel):
    """Réponse d'analyse d'impact."""
    projet: ImpactProjetRequest
    impact_actuel: ImpactIndicateurs
    impact_projete: ImpactIndicateurs
    delta_impact: ImpactIndicateurs
    score_global: float = Field(..., ge=0, le=100, description="Score d'impact global")
    emplois_crees: int
    retombees_economiques_milliards: float
    population_beneficiaire: int
    recommandations: List[str]
    confiance: float = Field(..., ge=0, le=1)
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())


# ============================================================================
# MAINTENANCE PRÉVENTIVE
# ============================================================================

class InterventionMaintenance(BaseModel):
    """Intervention de maintenance recommandée."""
    infra_id: int
    infra_name: str
    type_infra: str
    region: str
    risque_actuel: float
    priorite: str = Field(..., description="Haute, Moyenne, Basse")
    cout_estime_millions: float
    delai_mois: int = Field(..., description="Délai recommandé d'intervention")
    description: str


class MaintenancePreventiveResponse(BaseModel):
    """Réponse de maintenance préventive."""
    horizon_mois: int
    total_interventions: int
    cout_total_millions: float
    economie_vs_reactif_pct: float = Field(default=40)
    interventions: List[InterventionMaintenance]
    statistiques: Dict[str, int] = Field(..., description="Stats par priorité")
    recommandations: List[str]
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())
