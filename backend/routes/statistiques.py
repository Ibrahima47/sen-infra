"""
Routes pour les statistiques et analyses
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from database import get_db
from models import Infrastructure, Projet, ImpactTerritorial, TendanceDegradation
from schemas import StatistiquesGlobales, ImpactTerritorialSchema
from config import StatutProjet

router = APIRouter()


@router.get("/statistiques", response_model=StatistiquesGlobales)
def get_statistiques_globales(db: Session = Depends(get_db)):
    """
    Récupère les statistiques globales du système
    """
    total_infra = db.query(Infrastructure).count()
    
    en_danger = db.query(Infrastructure).filter(Infrastructure.risque > 70).count()
    
    projets_actifs = db.query(Projet).filter(
        Projet.statut.in_([
            StatutProjet.EN_COURS,
            StatutProjet.EN_RETARD,
            StatutProjet.EN_AVANCE
        ])
    ).count()
    
    budget_total = db.query(func.sum(Projet.budget)).scalar() or 0
    
    return StatistiquesGlobales(
        total_infra=total_infra,
        en_danger=en_danger,
        projets_actifs=projets_actifs,
        budget_total=round(budget_total, 2)
    )


@router.get("/statistiques/region/{region}")
def get_statistiques_region(region: str, db: Session = Depends(get_db)):
    """
    Récupère les statistiques pour une région spécifique
    """
    infrastructures = db.query(Infrastructure).filter(
        Infrastructure.region == region
    ).all()
    
    projets = db.query(Projet).filter(Projet.region == region).all()
    
    total_infra = len(infrastructures)
    infra_critiques = sum(1 for i in infrastructures if i.risque > 70)
    risque_moyen = sum(i.risque for i in infrastructures) / total_infra if total_infra > 0 else 0
    
    total_projets = len(projets)
    budget_total = sum(p.budget for p in projets)
    depense_totale = sum(p.depense for p in projets)
    
    return {
        "region": region,
        "infrastructures": {
            "total": total_infra,
            "critiques": infra_critiques,
            "risque_moyen": round(risque_moyen, 2)
        },
        "projets": {
            "total": total_projets,
            "budget_total": round(budget_total, 2),
            "depense_totale": round(depense_totale, 2),
            "taux_execution": round((depense_totale / budget_total * 100), 2) if budget_total > 0 else 0
        }
    }


@router.get("/impact-territorial", response_model=List[ImpactTerritorialSchema])
def get_impact_territorial(
    annee: Optional[int] = Query(None),
    region: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Récupère les données d'impact territorial
    """
    query = db.query(ImpactTerritorial)
    
    if annee:
        query = query.filter(ImpactTerritorial.annee == annee)
    if region:
        query = query.filter(ImpactTerritorial.region == region)
    
    return query.all()


@router.get("/tendance-degradation")
def get_tendance_degradation(
    annee: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Récupère la tendance de dégradation des infrastructures
    """
    query = db.query(TendanceDegradation)
    
    if annee:
        query = query.filter(TendanceDegradation.annee == annee)
    
    tendances = query.order_by(TendanceDegradation.annee, TendanceDegradation.id).all()
    
    return [
        {
            "mois": t.mois,
            "annee": t.annee,
            "risque": t.risque_moyen,
            "interventions": t.nombre_interventions,
            "cout": t.cout_total
        }
        for t in tendances
    ]


@router.get("/statistiques/budget")
def get_statistiques_budget(db: Session = Depends(get_db)):
    """
    Récupère les statistiques budgétaires détaillées
    """
    projets = db.query(Projet).all()
    
    budget_total = sum(p.budget for p in projets)
    depense_totale = sum(p.depense for p in projets)
    budget_restant = budget_total - depense_totale
    
    # Par statut
    par_statut = {}
    for projet in projets:
        if projet.statut not in par_statut:
            par_statut[projet.statut] = {'count': 0, 'budget': 0, 'depense': 0}
        par_statut[projet.statut]['count'] += 1
        par_statut[projet.statut]['budget'] += projet.budget
        par_statut[projet.statut]['depense'] += projet.depense
    
    # Par région
    par_region = {}
    for projet in projets:
        if projet.region not in par_region:
            par_region[projet.region] = {'count': 0, 'budget': 0, 'depense': 0}
        par_region[projet.region]['count'] += 1
        par_region[projet.region]['budget'] += projet.budget
        par_region[projet.region]['depense'] += projet.depense
    
    return {
        "global": {
            "budget_total": round(budget_total, 2),
            "depense_totale": round(depense_totale, 2),
            "budget_restant": round(budget_restant, 2),
            "taux_execution": round((depense_totale / budget_total * 100), 2) if budget_total > 0 else 0
        },
        "par_statut": par_statut,
        "par_region": par_region
    }


@router.get("/statistiques/dashboard")
def get_dashboard_stats(db: Session = Depends(get_db)):
    """
    Récupère toutes les statistiques nécessaires pour le dashboard
    """
    stats_globales = get_statistiques_globales(db)
    tendances = get_tendance_degradation(db=db)
    
    # Top 5 infrastructures à risque
    top_risques = db.query(Infrastructure).order_by(
        Infrastructure.risque.desc()
    ).limit(5).all()
    
    # Projets en retard
    projets_retard = db.query(Projet).filter(
        Projet.statut == StatutProjet.EN_RETARD
    ).count()
    
    return {
        "statistiques": stats_globales,
        "tendances": tendances[-6:] if len(tendances) > 6 else tendances,
        "top_risques": [
            {
                "id": i.id,
                "name": i.name,
                "risque": i.risque,
                "region": i.region
            }
            for i in top_risques
        ],
        "alertes": {
            "projets_en_retard": projets_retard,
            "infrastructures_critiques": stats_globales.en_danger
        }
    }