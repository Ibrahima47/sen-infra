"""Routes pour fournir les données agrégées du dashboard."""

from __future__ import annotations

from datetime import timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import ImpactTerritorial, Infrastructure, Projet, TendanceDegradation

router = APIRouter()


def _serialize_infrastructure(infra: Infrastructure) -> dict:
    last_inspection = infra.last_inspection.isoformat() if infra.last_inspection else None
    deterioration = None
    if infra.last_inspection:
        deterioration = (infra.last_inspection + timedelta(days=365)).isoformat()

    return {
        "id": infra.id,
        "name": infra.name,
        "type": infra.type,
        "etat": infra.etat,
        "risque": infra.risque,
        "priorite": infra.priorite,
        "longueur": infra.longueur,
        "lastInspection": last_inspection,
        "deteriorationProbable": deterioration,
        "latitude": infra.latitude,
        "longitude": infra.longitude,
        "region": infra.region,
        "coutMaintenance": infra.cout_maintenance,
        "images": infra.images or [],
    }


def _serialize_projet(projet: Projet) -> dict:
    return {
        "id": projet.id,
        "nom": projet.nom,
        "avancement": projet.avancement,
        "budget": projet.budget,
        "depense": projet.depense,
        "delai": projet.delai,
        "statut": projet.statut,
        "date_debut": projet.date_debut.isoformat() if projet.date_debut else None,
        "date_fin_prevue": projet.date_fin_prevue.isoformat() if projet.date_fin_prevue else None,
        "region": projet.region,
        "description": projet.description,
    }


@router.get("/dashboard-data")
def get_dashboard_data(db: Session = Depends(get_db)):
    infrastructures = db.query(Infrastructure).all()
    projets = db.query(Projet).all()
    tendances = db.query(TendanceDegradation).all()
    impacts = db.query(ImpactTerritorial).all()

    total_infra = len(infrastructures)
    en_danger = sum(1 for infra in infrastructures if (infra.risque or 0) > 70)
    projets_actifs = sum(1 for projet in projets if projet.statut and projet.statut.lower() not in {"terminé", "termine"})
    budget_total = round(sum(projet.budget or 0 for projet in projets), 2)

    stats = {
        "totalInfra": total_infra,
        "enDanger": en_danger,
        "projetsActifs": projets_actifs,
        "budgetTotal": budget_total,
    }

    routes = [_serialize_infrastructure(infra) for infra in infrastructures]

    budget_by_region: dict[str, dict[str, float]] = {}
    for projet in projets:
        region = projet.region or "Non renseignée"
        bucket = budget_by_region.setdefault(region, {"budget": 0.0, "depense": 0.0})
        bucket["budget"] += projet.budget or 0
        bucket["depense"] += projet.depense or 0

    budget_data = [
        {
            "categorie": region,
            "budget": round(values["budget"], 2),
            "depense": round(values["depense"], 2),
        }
        for region, values in budget_by_region.items()
    ]

    degradation_trend = [
        {"mois": record.mois, "risque": record.risque_moyen}
        for record in tendances
    ]

    territoire_impact = [
        {
            "region": record.region,
            "accessibilite": record.accessibilite,
            "emploi": record.emploi,
            "services": record.services,
            "population": record.population,
        }
        for record in impacts
    ]

    projets_serialized = [_serialize_projet(projet) for projet in projets]

    return {
        "stats": stats,
        "routes": routes,
        "budgetData": budget_data,
        "degradationTrend": degradation_trend,
        "territoireImpact": territoire_impact,
        "projets": projets_serialized,
    }
