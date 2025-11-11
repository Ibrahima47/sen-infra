"""
Schémas Pydantic pour la validation des données
"""

from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import date


class InfrastructureBase(BaseModel):
    """Schéma de base pour une infrastructure"""
    name: str = Field(..., min_length=1, max_length=200, description="Nom de l'infrastructure")
    type: str = Field(..., description="Type d'infrastructure")
    etat: str = Field(..., description="État actuel")
    risque: float = Field(..., ge=0, le=100, description="Niveau de risque (0-100)")
    priorite: str = Field(..., description="Priorité d'intervention")
    longueur: float = Field(..., ge=0, description="Longueur en km")
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    last_inspection: date
    region: str
    cout_maintenance: float = Field(..., ge=0, description="Coût de maintenance en milliards FCFA")


class InfrastructureCreateSchema(InfrastructureBase):
    """Schéma pour créer une infrastructure"""
    pass


class InfrastructureSchema(InfrastructureBase):
    """Schéma complet d'une infrastructure avec ID"""
    id: int
    
    class Config:
        from_attributes = True


class ProjetBase(BaseModel):
    """Schéma de base pour un projet"""
    nom: str = Field(..., min_length=1, max_length=200)
    avancement: float = Field(..., ge=0, le=100, description="Pourcentage d'avancement")
    budget: float = Field(..., gt=0, description="Budget en milliards FCFA")
    depense: float = Field(..., ge=0, description="Dépenses en milliards FCFA")
    delai: int = Field(..., description="Délai en jours (positif=retard, négatif=avance)")
    statut: str
    date_debut: date
    date_fin_prevue: date
    region: str
    description: str


class ProjetCreateSchema(ProjetBase):
    """Schéma pour créer un projet"""
    pass


class ProjetSchema(ProjetBase):
    """Schéma complet d'un projet avec ID"""
    id: int
    
    class Config:
        from_attributes = True


class ImpactTerritorialSchema(BaseModel):
    """Schéma pour l'impact territorial"""
    id: Optional[int] = None
    region: str
    accessibilite: float = Field(..., ge=0, le=100)
    emploi: float = Field(..., ge=0, le=100)
    services: float = Field(..., ge=0, le=100)
    population: int = Field(..., gt=0)
    densite_infra: float = Field(..., ge=0)
    annee: int
    
    class Config:
        from_attributes = True


class StatistiquesGlobales(BaseModel):
    """Schéma pour les statistiques globales"""
    total_infra: int
    en_danger: int
    projets_actifs: int
    budget_total: float


class PredictionDegradation(BaseModel):
    """Schéma pour une prédiction de dégradation"""
    mois: int
    risque_predit: float
    confiance: float


class PredictionDegradationResponse(BaseModel):
    """Réponse complète pour les prédictions de dégradation"""
    infrastructure_id: int
    horizon_mois: int
    predictions: list[PredictionDegradation]
    recommandation: str


class ImpactProjetRequest(BaseModel):
    """Requête pour analyser l'impact d'un projet"""
    type_projet: str
    region: str
    budget: float
    duree_mois: int


class ImpactProjetResponse(BaseModel):
    """Réponse de l'analyse d'impact d'un projet"""
    type_projet: str
    region: str
    impact_predit: dict
    recommandations: list[str]