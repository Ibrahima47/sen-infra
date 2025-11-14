"""
Script d'initialisation/seeding de la base SENInfra.

- Crée les tables si nécessaire.
- Injecte un jeu de données de démonstration cohérent avec le frontend.
"""

from __future__ import annotations

from datetime import date, timedelta

from sqlalchemy.orm import Session

from config import settings, setup_logging, validate_config
from database import Base, SessionLocal, engine
from models import ImpactTerritorial, Infrastructure, Projet, TendanceDegradation
logger = setup_logging()


def seed_infrastructures(db: Session) -> None:
    if not (db.query(Infrastructure).count() > 0):
        logger.info("Infrastructures déjà présentes, skip seeding.")
        return

    infrastructures_data = [
        {
            "name": "Route Nationale 1",
            "type": "Route",
            "etat": "Bon",
            "risque": 35.0,
            "priorite": "Moyenne",
            "longueur": 125.0,
            "latitude": 14.7167,
            "longitude": -17.4677,
            "last_inspection": date.today() - timedelta(days=30),
            "region": "Dakar",
            "cout_maintenance": 0.045,
        },
        {
            "name": "Pont de la VDN",
            "type": "Pont",
            "etat": "Critique",
            "risque": 78.0,
            "priorite": "Haute",
            "longueur": 2.5,
            "latitude": 14.7419,
            "longitude": -17.4764,
            "last_inspection": date.today() - timedelta(days=90),
            "region": "Dakar",
            "cout_maintenance": 1.2,
        },
        {
            "name": "Autoroute Ila Touba",
            "type": "Autoroute",
            "etat": "Moyen",
            "risque": 52.0,
            "priorite": "Moyenne",
            "longueur": 113.0,
            "latitude": 14.7886,
            "longitude": -16.926,
            "last_inspection": date.today() - timedelta(days=60),
            "region": "Thiès",
            "cout_maintenance": 0.32,
        },
        {
            "name": "Pont de Foundiougne",
            "type": "Pont",
            "etat": "Critique",
            "risque": 82.0,
            "priorite": "Haute",
            "longueur": 1.2,
            "latitude": 14.1333,
            "longitude": -16.4667,
            "last_inspection": date.today() - timedelta(days=110),
            "region": "Fatick",
            "cout_maintenance": 0.85,
        },
        {
            "name": "Route Ziguinchor-Kolda",
            "type": "Route",
            "etat": "Bon",
            "risque": 28.0,
            "priorite": "Basse",
            "longueur": 156.0,
            "latitude": 12.5578,
            "longitude": -16.2709,
            "last_inspection": date.today() - timedelta(days=20),
            "region": "Ziguinchor",
            "cout_maintenance": 0.156,
        },
    ]

    for payload in infrastructures_data:
        db.add(Infrastructure(**payload))

    db.commit()
    logger.info("5 infrastructures de démonstration ont été créées.")


def seed_projets(db: Session) -> None:
    if db.query(Projet).count() > 0:
        logger.info("Projets déjà présents, skip seeding.")
        return

    projets_data = [
        {
            "nom": "Réhabilitation RN2",
            "avancement": 67.0,
            "budget": 2.5,
            "depense": 1.9,
            "delai": 0,
            "statut": "En cours",
            "date_debut": date.today() - timedelta(days=180),
            "date_fin_prevue": date.today() + timedelta(days=120),
            "region": "Thiès",
            "description": "Remise à niveau de la RN2 pour améliorer la résilience climatique.",
        },
        {
            "nom": "Nouveau pont Saloum",
            "avancement": 34.0,
            "budget": 15.8,
            "depense": 6.2,
            "delai": 12,
            "statut": "En retard",
            "date_debut": date.today() - timedelta(days=240),
            "date_fin_prevue": date.today() + timedelta(days=365),
            "region": "Fatick",
            "description": "Ouvrage stratégique pour connecter Kaolack et Foundiougne.",
        },
        {
            "nom": "Élargissement VDN",
            "avancement": 89.0,
            "budget": 8.3,
            "depense": 7.1,
            "delai": -5,
            "statut": "En avance",
            "date_debut": date.today() - timedelta(days=300),
            "date_fin_prevue": date.today() + timedelta(days=30),
            "region": "Dakar",
            "description": "Ajout de voies et de pistes cyclables sur la VDN.",
        },
        {
            "nom": "Voie express AIBD",
            "avancement": 23.0,
            "budget": 45.2,
            "depense": 12.8,
            "delai": 3,
            "statut": "En cours",
            "date_debut": date.today() - timedelta(days=120),
            "date_fin_prevue": date.today() + timedelta(days=540),
            "region": "Thiès",
            "description": "Nouvelle voie express pour fluidifier l'accès à l'AIBD.",
        },
    ]

    for payload in projets_data:
        db.add(Projet(**payload))

    db.commit()
    logger.info("4 projets de démonstration ont été créés.")


def seed_impact_territorial(db: Session) -> None:
    if db.query(ImpactTerritorial).count() > 0:
        logger.info("Impact territorial déjà présent, skip seeding.")
        return

    impact_data = [
        {
            "region": "Dakar",
            "accessibilite": 85.0,
            "emploi": 72.0,
            "services": 90.0,
            "population": 3900000,
            "densite_infra": 3.2,
            "annee": date.today().year,
        },
        {
            "region": "Thiès",
            "accessibilite": 68.0,
            "emploi": 54.0,
            "services": 71.0,
            "population": 1950000,
            "densite_infra": 2.4,
            "annee": date.today().year,
        },
        {
            "region": "Diourbel",
            "accessibilite": 52.0,
            "emploi": 43.0,
            "services": 58.0,
            "population": 1750000,
            "densite_infra": 1.7,
            "annee": date.today().year,
        },
        {
            "region": "Fatick",
            "accessibilite": 45.0,
            "emploi": 38.0,
            "services": 49.0,
            "population": 820000,
            "densite_infra": 1.3,
            "annee": date.today().year,
        },
    ]

    for payload in impact_data:
        db.add(ImpactTerritorial(**payload))

    db.commit()
    logger.info("4 enregistrements d'impact territorial créés.")


def seed_tendance_degradation(db: Session) -> None:
    if db.query(TendanceDegradation).count() > 0:
        logger.info("Tendance de dégradation déjà présente, skip seeding.")
        return

    months = ["Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre"]
    base_year = date.today().year
    for idx, month in enumerate(months, start=1):
        db.add(
            TendanceDegradation(
                mois=month,
                annee=base_year,
                risque_moyen=35 + idx * 4,
                nombre_interventions=10 + idx,
                cout_total=1.5 + idx * 0.4,
            )
        )

    db.commit()
    logger.info("Série de tendance de dégradation créée.")


def main() -> None:
    validate_config()
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        seed_infrastructures(db)
        seed_projets(db)
        seed_impact_territorial(db)
        seed_tendance_degradation(db)

    logger.info(
        "Initialisation terminée. Vous pouvez lancer l'API (%s:%s).",
        settings.API_HOST,
        settings.API_PORT,
    )


if __name__ == "__main__":
    main()
