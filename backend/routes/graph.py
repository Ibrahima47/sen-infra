"""
Routes pour les analyses graphe (Neo4j).
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from services.neo4j_client import get_neo4j_driver

router = APIRouter()


@router.get("/graph/region/{region}")
def get_region_graph(region: str):
    """
    Retourne les nœuds infrastructures d'une région et leurs connexions.
    """
    driver = get_neo4j_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (i:Infrastructure)-[:LOCATED_IN]->(:Region {name:$region})
            OPTIONAL MATCH (i)-[r:CONNECTS_TO]->(j:Infrastructure)
            RETURN collect(DISTINCT i) AS nodes,
                   collect(DISTINCT {source: i.id, target: j.id, region: r.region}) AS edges
            """,
            {"region": region},
        ).single()

    nodes = [
        {
            "id": node["id"],
            "name": node.get("name"),
            "type": node.get("type"),
            "etat": node.get("etat"),
            "risque": node.get("risque"),
            "priorite": node.get("priorite"),
        }
        for node in result["nodes"]
        if node
    ]

    edges = [
        edge for edge in result["edges"] if edge["target"] is not None
    ]

    if not nodes:
        raise HTTPException(status_code=404, detail="Aucune infrastructure pour cette région.")

    return {"region": region, "nodes": nodes, "edges": edges}


@router.get("/graph/itineraire")
def compute_itinerary(
    source_id: int = Query(..., description="ID d'une infrastructure de départ"),
    target_id: int = Query(..., description="ID d'une infrastructure d'arrivée"),
    max_depth: int = Query(12, ge=1, le=40),
):
    """
    Calcule un chemin (le plus court) entre deux infrastructures via les relations CONNECTS_TO.
    """
    driver = get_neo4j_driver()
    with driver.session() as session:
        record = session.run(
            """
            MATCH (start:Infrastructure {id:$source_id}), (end:Infrastructure {id:$target_id})
            CALL {
                WITH start, end
                MATCH path = shortestPath((start)-[:CONNECTS_TO*..$max_depth]->(end))
                RETURN path
            }
            RETURN path
            """,
            {"source_id": source_id, "target_id": target_id, "max_depth": max_depth},
        ).single()

    if not record or record["path"] is None:
        raise HTTPException(status_code=404, detail="Aucun itinéraire trouvé avec ces paramètres.")

    path = record["path"]
    nodes = [
        {
            "id": node["id"],
            "name": node.get("name"),
            "region": node.get("region"),
            "risque": node.get("risque"),
        }
        for node in path.nodes
    ]
    edges = [
        {"source": rel.start_node["id"], "target": rel.end_node["id"], "region": rel.get("region")}
        for rel in path.relationships
    ]

    return {"nodes": nodes, "edges": edges, "length": len(edges)}
