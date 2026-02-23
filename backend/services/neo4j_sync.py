"""
Utilitaires de synchronisation Neo4j pour les CRUD du backend.
"""

from __future__ import annotations

from collections import defaultdict
from typing import Iterable

from database import SessionLocal
from models import ImpactTerritorial, Infrastructure, Projet
from services.neo4j_client import get_neo4j_driver


def upsert_infrastructure(infra: Infrastructure) -> None:
    driver = get_neo4j_driver()
    with driver.session() as session:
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


def delete_infrastructure(infra_id: int) -> None:
    driver = get_neo4j_driver()
    with driver.session() as session:
        session.run(
            "MATCH (i:Infrastructure {id: $id}) DETACH DELETE i",
            {"id": infra_id},
        )


def upsert_projet(projet: Projet) -> None:
    driver = get_neo4j_driver()
    with driver.session() as session:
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


def delete_projet(projet_id: int) -> None:
    driver = get_neo4j_driver()
    with driver.session() as session:
        session.run("MATCH (p:Projet {id: $id}) DETACH DELETE p", {"id": projet_id})


def rebuild_graph_from_relational() -> None:
    """
    Reconstruit entièrement Neo4j à partir des données PostgreSQL.
    Utilisé par le script CLI et au démarrage du backend pour activer les vues graphe.
    """
    infrastructures, projets, impacts = _fetch_relational_snapshot()
    driver = get_neo4j_driver()
    with driver.session() as session:
        session.run("MATCH (n) DETACH DELETE n")
        _seed_regions(session, impacts)
        _seed_infrastructures(session, infrastructures)
        _seed_projects(session, projets)
        _seed_project_targets(session, projets, infrastructures)
        _seed_connects_to(session, infrastructures)


# --- Helpers internes ----------------------------------------------------- #


def _fetch_relational_snapshot() -> tuple[list[Infrastructure], list[Projet], list[ImpactTerritorial]]:
    with SessionLocal() as db:
        infrastructures = db.query(Infrastructure).all()
        projets = db.query(Projet).all()
        impacts = db.query(ImpactTerritorial).all()
    return infrastructures, projets, impacts


def _seed_regions(session, impacts: Iterable[ImpactTerritorial]) -> None:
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


def _seed_infrastructures(session, infrastructures: Iterable[Infrastructure]) -> None:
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


def _seed_projects(session, projets: Iterable[Projet]) -> None:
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


def _seed_project_targets(session, projets: Iterable[Projet], infrastructures: Iterable[Infrastructure]) -> None:
    infra_by_region: dict[str | None, list[int]] = defaultdict(list)
    for infra in infrastructures:
        if infra.region:
            infra_by_region[infra.region].append(infra.id)

    for projet in projets:
        if not projet.region:
            continue
        for infra_id in infra_by_region.get(projet.region, [])[:3]:
            session.run(
                """
                MATCH (p:Projet {id: $pid})
                MATCH (i:Infrastructure {id: $iid})
                MERGE (p)-[:TARGETS]->(i)
                """,
                {"pid": projet.id, "iid": infra_id},
            )


def _seed_connects_to(session, infrastructures: Iterable[Infrastructure]) -> None:
    infra_by_region: dict[str | None, list[Infrastructure]] = defaultdict(list)
    for infra in infrastructures:
        infra_by_region[infra.region].append(infra)

    for region, infra_list in infra_by_region.items():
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
