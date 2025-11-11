"""
Routes pour les prédictions et analyses IA
"""

from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from schemas import (
    PredictionDegradationResponse,
    PredictionDegradation,
    ImpactProjetRequest,
    ImpactProjetResponse
)
import random

router = APIRouter()


@router.get("/predictions/degradation", response_model=PredictionDegradationResponse)
def predict_degradation(
    infra_id: int = Query(..., description="ID de l'infrastructure"),
    horizon: int = Query(6, ge=1, le=24, description="Horizon de prédiction en mois"),
    db: Session = Depends(get_db)
):
    """
    Génère des prédictions de dégradation pour une infrastructure
    (Actuellement simulé - sera remplacé par un vrai modèle IA)
    """
    # Pour le POC, on génère des prédictions simulées
    # Dans la version production, ici on appellerait un modèle ML entraîné
    
    risque_base = random.randint(30, 60)
    predictions = []
    
    for i in range(1, horizon + 1):
        # Simulation d'une augmentation progressive du risque
        risque = risque_base + (i * random.randint(3, 8))
        confiance = random.uniform(0.75, 0.95)
        
        predictions.append(
            PredictionDegradation(
                mois=i,
                risque_predit=min(risque, 100),
                confiance=round(confiance, 2)
            )
        )
    
    # Génération de la recommandation
    risque_final = predictions[-1].risque_predit
    if risque_final > 80:
        recommandation = "Intervention urgente recommandée immédiatement"
    elif risque_final > 60:
        recommandation = f"Maintenance préventive recommandée dans les {horizon//2} prochains mois"
    else:
        recommandation = "Surveillance régulière suffisante pour le moment"
    
    return PredictionDegradationResponse(
        infrastructure_id=infra_id,
        horizon_mois=horizon,
        predictions=predictions,
        recommandation=recommandation
    )


@router.get("/predictions/budget")
def predict_budget(
    region: Optional[str] = Query(None, description="Région spécifique"),
    db: Session = Depends(get_db)
):
    """
    Prédictions budgétaires pour la maintenance
    (Actuellement simulé)
    """
    budget_actuel = round(random.uniform(10, 50), 2)
    facteur_augmentation = random.uniform(1.1, 1.4)
    budget_predit = round(budget_actuel * facteur_augmentation, 2)
    economie_potentielle = round(budget_predit * random.uniform(0.15, 0.35), 2)
    
    return {
        "region": region or "National",
        "budget_actuel": budget_actuel,
        "budget_predit_6mois": budget_predit,
        "economie_potentielle": economie_potentielle,
        "risque_depassement": round(random.uniform(0.1, 0.4), 2),
        "facteurs_risque": [
            "Dégradation accélérée due aux conditions climatiques",
            "Augmentation du trafic",
            "Retards dans les interventions préventives"
        ],
        "recommandations": [
            "Prioriser la maintenance préventive",
            "Augmenter la fréquence des inspections",
            "Allouer des budgets de contingence"
        ]
    }


@router.post("/analyse/impact-projet", response_model=ImpactProjetResponse)
def analyser_impact_projet(
    data: ImpactProjetRequest,
    db: Session = Depends(get_db)
):
    """
    Simule l'impact d'un nouveau projet d'infrastructure
    (Actuellement simulé - sera remplacé par un modèle ML)
    """
    # Facteurs d'impact basés sur le type et le budget
    type_factors = {
        "Pont": {"accessibilite": 1.2, "emploi": 0.8, "services": 1.0},
        "Route": {"accessibilite": 1.0, "emploi": 0.7, "services": 0.9},
        "Port": {"accessibilite": 0.9, "emploi": 1.3, "services": 1.1},
        "Aéroport": {"accessibilite": 1.1, "emploi": 1.2, "services": 1.3}
    }
    
    factors = type_factors.get(data.type_projet, {"accessibilite": 1.0, "emploi": 1.0, "services": 1.0})
    
    # Calcul des impacts
    impact_accessibilite = round(random.uniform(15, 35) * factors["accessibilite"], 1)
    impact_emploi = round(random.uniform(10, 25) * factors["emploi"], 1)
    impact_services = round(random.uniform(12, 30) * factors["services"], 1)
    
    beneficiaires = int(data.budget * 10000 * random.uniform(0.8, 1.2))
    roi = round(random.uniform(1.2, 2.5), 2)
    
    # Recommandations contextuelles
    recommandations = [
        "Prioriser la connectivité avec les zones rurales",
        "Intégrer des mesures de résilience climatique",
        "Planifier la maintenance préventive dès la conception"
    ]
    
    if data.budget > 20:
        recommandations.append("Prévoir un financement échelonné sur plusieurs exercices")
    
    if data.duree_mois > 24:
        recommandations.append("Mettre en place un comité de suivi mensuel")
    
    return ImpactProjetResponse(
        type_projet=data.type_projet,
        region=data.region,
        impact_predit={
            "accessibilite": f"+{impact_accessibilite}%",
            "emploi": f"+{impact_emploi}%",
            "services": f"+{impact_services}%",
            "beneficiaires_estimes": beneficiaires,
            "retour_investissement": roi,
            "delai_rentabilite_annees": round(data.duree_mois / 12 * random.uniform(1.5, 2.5), 1)
        },
        recommandations=recommandations
    )


@router.get("/predictions/maintenance-preventive")
def predict_maintenance_preventive(
    mois_horizon: int = Query(6, ge=1, le=12),
    db: Session = Depends(get_db)
):
    """
    Prédit les besoins en maintenance préventive
    """
    from models import Infrastructure
    
    infrastructures = db.query(Infrastructure).filter(
        Infrastructure.risque > 40
    ).all()
    
    interventions = []
    cout_total = 0
    
    for infra in infrastructures:
        # Calcul de la priorité
        urgence = "Haute" if infra.risque > 70 else "Moyenne" if infra.risque > 50 else "Basse"
        
        # Estimation du coût
        cout_estime = infra.cout_maintenance * (infra.risque / 100) * random.uniform(0.8, 1.2)
        cout_total += cout_estime
        
        # Délai recommandé (en mois)
        if infra.risque > 70:
            delai = random.randint(1, 2)
        elif infra.risque > 50:
            delai = random.randint(3, 4)
        else:
            delai = random.randint(5, 6)
        
        if delai <= mois_horizon:
            interventions.append({
                "infrastructure": infra.name,
                "region": infra.region,
                "risque_actuel": infra.risque,
                "urgence": urgence,
                "cout_estime": round(cout_estime, 2),
                "delai_recommande_mois": delai,
                "type_intervention": "Réparation structurelle" if infra.risque > 70 else "Maintenance préventive"
            })
    
    # Trier par urgence
    interventions.sort(key=lambda x: x["risque_actuel"], reverse=True)
    
    return {
        "horizon_mois": mois_horizon,
        "nombre_interventions": len(interventions),
        "cout_total_estime": round(cout_total, 2),
        "interventions": interventions[:20],  # Top 20
        "economie_vs_curatif": round(cout_total * 0.4, 2),  # 40% d'économie avec préventif
        "resume": {
            "urgent": len([i for i in interventions if i["urgence"] == "Haute"]),
            "moyen": len([i for i in interventions if i["urgence"] == "Moyenne"]),
            "bas": len([i for i in interventions if i["urgence"] == "Basse"])
        }
    }
