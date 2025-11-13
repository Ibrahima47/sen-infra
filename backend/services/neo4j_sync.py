"""
Utilitaires de synchronisation Neo4j pour les CRUD du backend.
"""

from __future__ import annotations

from typing import Optional

from models import Infrastructure, Projet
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
