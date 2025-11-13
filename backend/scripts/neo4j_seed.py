"""
Synchronise les données Postgres -> Neo4j pour SENInfra.

Usage :
    poetry run python scripts/neo4j_seed.py
ou
    python -m scripts.neo4j_seed
"""

from __future__ import annotations

from collections import defaultdict
from typing import Iterable

from pathlib import Path
import sys

BASE_DIR = Path(__file__).resolve().parents[1]
if str(BASE_DIR) not in sys.path:
    sys.path.append(str(BASE_DIR))

from config import setup_logging, validate_config  # noqa: E402
from database import SessionLocal  # noqa: E402
from models import ImpactTerritorial, Infrastructure, Projet  # noqa: E402
from services.neo4j_client import get_neo4j_driver  # noqa: E402

logger = setup_logging()


def fetch_data():
    """Charge les données relationnelles depuis Postgres."""
    with SessionLocal() as db:
        infrastructures = db.query(Infrastructure).all()
        projets = db.query(Projet).all()
        impacts = db.query(ImpactTerritorial).all()
    return infrastructures, projets, impacts


def reset_graph():
    driver = get_neo4j_driver()
    with driver.session() as session:
        session.run("MATCH (n) DETACH DELETE n")


def seed_regions(impacts: Iterable[ImpactTerritorial]):
    driver = get_neo4j_driver()
    with driver.session() as session:
        for impact in impacts:
            session.run(
                """
                MERGE (r:Region {name: $name})
                SET r.population = $population,
                    r.accessibilite = $access,
                    r.emploi = $emploi,
                    r.services = $services,
                    r.densite_infra = $densite,
                    r.annee = $annee
                """,
                {
                    "name": impact.region,
                    "population": impact.population,
                    "access": impact.accessibilite,
                    "emploi": impact.emploi,
                    "services": impact.services,
                    "densite": impact.densite_infra,
                    "annee": impact.annee,
                },
            )


def seed_infrastructures(infrastructures: Iterable[Infrastructure]):
    driver = get_neo4j_driver()
    with driver.session() as session:
        for infra in infrastructures:
            session.run(
                """
                MERGE (i:Infrastructure {id: $id})
                SET i.name = $name,
                    i.type = $type,
                    i.etat = $etat,
                    i.risque = $risque,
                    i.priorite = $priorite,
                    i.longueur = $longueur,
                    i.latitude = $latitude,
                    i.longitude = $longitude,
                    i.cout_maintenance = $cout
                """,
                {
                    "id": infra.id,
                    "name": infra.name,
                    "type": infra.type,
                    "etat": infra.etat,
                    "risque": infra.risque,
                    "priorite": infra.priorite,
                    "longueur": infra.longueur,
                    "latitude": infra.latitude,
                    "longitude": infra.longitude,
                    "cout": infra.cout_maintenance,
                },
            )
            if infra.region:
                session.run(
                    """
                    MATCH (i:Infrastructure {id: $infra_id})
                    MERGE (r:Region {name: $region})
                    MERGE (i)-[:LOCATED_IN]->(r)
                    """,
                    {"infra_id": infra.id, "region": infra.region},
                )


def seed_projects(projets: Iterable[Projet]):
    driver = get_neo4j_driver()
    with driver.session() as session:
        for projet in projets:
            session.run(
                """
                MERGE (p:Projet {id: $id})
                SET p.nom = $nom,
                    p.statut = $statut,
                    p.avancement = $avancement,
                    p.budget = $budget,
                    p.depense = $depense,
                    p.delai = $delai,
                    p.description = $description
                """,
                {
                    "id": projet.id,
                    "nom": projet.nom,
                    "statut": projet.statut,
                    "avancement": projet.avancement,
                    "budget": projet.budget,
                    "depense": projet.depense,
                    "delai": projet.delai,
                    "description": projet.description,
                },
            )
            if projet.region:
                session.run(
                    """
                    MATCH (p:Projet {id: $id})
                    MERGE (r:Region {name: $region})
                    MERGE (p)-[:IMPROVES]->(r)
                    """,
                    {"id": projet.id, "region": projet.region},
                )


def seed_project_targets(projets: Iterable[Projet], infrastructures: Iterable[Infrastructure]):
    """Crée des relations Projet -> Infrastructure basées sur la région."""
    infra_by_region = defaultdict(list)
    for infra in infrastructures:
        if infra.region:
            infra_by_region[infra.region].append(infra.id)

    driver = get_neo4j_driver()
    with driver.session() as session:
        for projet in projets:
            if not projet.region:
                continue
            infra_ids = infra_by_region.get(projet.region, [])[:3]  # limiter pour éviter la densité
            for infra_id in infra_ids:
                session.run(
                    """
                    MATCH (p:Projet {id: $pid})
                    MATCH (i:Infrastructure {id: $iid})
                    MERGE (p)-[:TARGETS]->(i)
                    """,
                    {"pid": projet.id, "iid": infra_id},
                )


def seed_connects_to(infrastructures: Iterable[Infrastructure]):
    """Crée des relations CONNECTS_TO simplifiées (chaînage régional)."""
    infra_by_region = defaultdict(list)
    for infra in infrastructures:
        infra_by_region[infra.region].append(infra)

    driver = get_neo4j_driver()
    with driver.session() as session:
        for region, infra_list in infra_by_region.items():
            # trier pour reproductibilité
            infra_list.sort(key=lambda x: x.id)
            for current, nxt in zip(infra_list, infra_list[1:]):
                session.run(
                    """
                    MATCH (a:Infrastructure {id: $a_id})
                    MATCH (b:Infrastructure {id: $b_id})
                    MERGE (a)-[:CONNECTS_TO {region: $region}]->(b)
                    """,
                    {"a_id": current.id, "b_id": nxt.id, "region": region},
                )


def main():
    validate_config()
    logger.info("Début de la synchronisation Postgres -> Neo4j")
    infrastructures, projets, impacts = fetch_data()

    reset_graph()
    seed_regions(impacts)
    seed_infrastructures(infrastructures)
    seed_projects(projets)
    seed_project_targets(projets, infrastructures)
    seed_connects_to(infrastructures)

    logger.info("Synchronisation Neo4j terminée avec succès.")


if __name__ == "__main__":
    main()
