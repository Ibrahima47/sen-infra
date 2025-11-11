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
    from schemas import ImpactIndicateur, RecommandationProjet, IndicateursCles
    from models import ImpactTerritorial

    # Récupération de l'impact actuel de la région
    impact_territorial_actuel = db.query(ImpactTerritorial).filter(
        ImpactTerritorial.region == data.region
    ).first()

    # Valeurs par défaut si pas de données
    if impact_territorial_actuel:
        accessibilite_actuelle = impact_territorial_actuel.accessibilite
        emploi_actuel = impact_territorial_actuel.emploi
        services_actuel = impact_territorial_actuel.services
    else:
        accessibilite_actuelle = random.uniform(50, 70)
        emploi_actuel = random.uniform(45, 65)
        services_actuel = random.uniform(55, 75)

    economie_actuelle = random.uniform(50, 70)
    social_actuel = random.uniform(55, 75)

    # Facteurs d'impact basés sur le type et le budget
    type_factors = {
        "pont": {"accessibilite": 1.3, "emploi": 0.9, "services": 1.1, "economie": 1.2},
        "route": {"accessibilite": 1.2, "emploi": 0.8, "services": 1.0, "economie": 1.1},
        "autoroute": {"accessibilite": 1.4, "emploi": 1.0, "services": 1.2, "economie": 1.3},
        "port": {"accessibilite": 1.0, "emploi": 1.4, "services": 1.2, "economie": 1.5},
        "aeroport": {"accessibilite": 1.2, "emploi": 1.3, "services": 1.4, "economie": 1.4},
        "gare": {"accessibilite": 1.1, "emploi": 0.9, "services": 1.0, "economie": 1.0},
        "barrage": {"accessibilite": 0.8, "emploi": 1.1, "services": 1.3, "economie": 1.2}
    }

    factors = type_factors.get(data.type.lower(), {
        "accessibilite": 1.0, "emploi": 1.0, "services": 1.0, "economie": 1.0
    })

    # Facteur de taille basé sur le budget et la superficie
    taille_factor = min((data.budget / 1000) * (data.superficie / 10), 2.0)
    duree_factor = 1 + (data.duree / 100)  # Impact positif si projet long (création d'emplois)

    # Calcul des deltas (augmentation en points)
    delta_accessibilite = round(
        random.uniform(8, 20) * factors["accessibilite"] * taille_factor, 1
    )
    delta_emploi = round(
        random.uniform(6, 18) * factors["emploi"] * duree_factor, 1
    )
    delta_services = round(
        random.uniform(7, 16) * factors["services"] * taille_factor, 1
    )
    delta_economie = round(
        random.uniform(10, 22) * factors["economie"] * taille_factor, 1
    )
    delta_social = round(random.uniform(5, 15) * taille_factor, 1)

    # Calcul de l'impact prévisionnel
    accessibilite_previsionnelle = min(accessibilite_actuelle + delta_accessibilite, 100)
    emploi_previsionnel = min(emploi_actuel + delta_emploi, 100)
    services_previsionnel = min(services_actuel + delta_services, 100)
    economie_previsionnelle = min(economie_actuelle + delta_economie, 100)
    social_previsionnel = min(social_actuel + delta_social, 100)

    # Calcul du score global
    score_global = round(
        (delta_accessibilite * 0.25 +
         delta_emploi * 0.25 +
         delta_services * 0.20 +
         delta_economie * 0.20 +
         delta_social * 0.10) * 3.5  # Normalisation sur 100
    , 1)

    # Calcul des indicateurs clés
    emplois_crees = int(data.budget * random.uniform(15, 35) * duree_factor)
    retombees_economiques = round(data.budget * random.uniform(1.5, 3.5), 2)
    population_beneficiaire = int(data.budget * random.uniform(8000, 15000) * taille_factor)

    # Génération des recommandations
    recommandations = []

    # Recommandations basées sur le score
    if score_global >= 80:
        recommandations.append(RecommandationProjet(
            titre="Projet à très fort impact",
            description="Ce projet présente un excellent potentiel d'amélioration des indicateurs territoriaux. Prioriser sa réalisation.",
            priorite="haute",
            impact_estime="+15-25% sur les indicateurs clés"
        ))
    elif score_global >= 60:
        recommandations.append(RecommandationProjet(
            titre="Projet d'impact modéré à élevé",
            description="Impact positif significatif attendu. Veiller à optimiser l'exécution pour maximiser les retombées.",
            priorite="moyenne",
            impact_estime="+10-20% sur les indicateurs clés"
        ))
    else:
        recommandations.append(RecommandationProjet(
            titre="Revoir la conception du projet",
            description="L'impact prévu est modeste. Envisager d'augmenter la portée ou de combiner avec d'autres initiatives.",
            priorite="moyenne",
            impact_estime="+5-15% sur les indicateurs clés"
        ))

    # Recommandations spécifiques au type
    if data.type.lower() in ["pont", "route", "autoroute"]:
        recommandations.append(RecommandationProjet(
            titre="Optimisation de la connectivité",
            description="Assurer la connexion avec les axes principaux et les zones rurales enclavées pour maximiser l'accessibilité.",
            priorite="haute",
            impact_estime="Augmentation de 5-10% de l'accessibilité"
        ))

    if data.type.lower() in ["port", "aeroport"]:
        recommandations.append(RecommandationProjet(
            titre="Développement économique régional",
            description="Créer des zones d'activités économiques autour de l'infrastructure pour catalyser le développement.",
            priorite="haute",
            impact_estime="Multiplication par 2-3 des retombées économiques"
        ))

    # Recommandations basées sur le budget
    if data.budget > 5000:
        recommandations.append(RecommandationProjet(
            titre="Financement échelonné",
            description="Prévoir un financement pluriannuel avec des jalons clairs pour sécuriser l'exécution du projet.",
            priorite="haute",
            impact_estime="Réduction du risque financier de 40%"
        ))

    # Recommandations basées sur la durée
    if data.duree > 24:
        recommandations.append(RecommandationProjet(
            titre="Gouvernance de projet renforcée",
            description="Mettre en place un comité de suivi mensuel et des points d'étape trimestriels avec indicateurs de performance.",
            priorite="moyenne",
            impact_estime="Réduction des retards de 30%"
        ))

    # Recommandations transversales
    recommandations.append(RecommandationProjet(
        titre="Résilience climatique",
        description="Intégrer des normes de construction résistantes aux événements climatiques extrêmes (inondations, érosion).",
        priorite="haute",
        impact_estime="Augmentation de la durée de vie de 20-30%"
    ))

    recommandations.append(RecommandationProjet(
        titre="Maintenance préventive",
        description="Planifier et budgétiser la maintenance dès la conception pour garantir la pérennité de l'investissement.",
        priorite="moyenne",
        impact_estime="Réduction des coûts de maintenance de 35%"
    ))

    recommandations.append(RecommandationProjet(
        titre="Participation communautaire",
        description="Impliquer les communautés locales dans la conception et l'exécution pour assurer l'adhésion et l'appropriation.",
        priorite="basse",
        impact_estime="Amélioration de l'acceptabilité sociale de 50%"
    ))

    return ImpactProjetResponse(
        projet={
            "nom": data.nom,
            "type": data.type,
            "region": data.region,
            "budget": data.budget,
            "duree": data.duree,
            "superficie": data.superficie
        },
        impact_actuel=ImpactIndicateur(
            accessibilite=round(accessibilite_actuelle, 1),
            emploi=round(emploi_actuel, 1),
            services=round(services_actuel, 1),
            economie=round(economie_actuelle, 1),
            social=round(social_actuel, 1)
        ),
        impact_previsionnel=ImpactIndicateur(
            accessibilite=round(accessibilite_previsionnelle, 1),
            emploi=round(emploi_previsionnel, 1),
            services=round(services_previsionnel, 1),
            economie=round(economie_previsionnelle, 1),
            social=round(social_previsionnel, 1)
        ),
        delta=ImpactIndicateur(
            accessibilite=round(delta_accessibilite, 1),
            emploi=round(delta_emploi, 1),
            services=round(delta_services, 1),
            economie=round(delta_economie, 1),
            social=round(delta_social, 1)
        ),
        score_global=min(score_global, 100),
        recommandations=recommandations,
        indicateurs_cles=IndicateursCles(
            emplois_crees=emplois_crees,
            retombees_economiques=retombees_economiques,
            population_beneficiaire=population_beneficiaire
        )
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
