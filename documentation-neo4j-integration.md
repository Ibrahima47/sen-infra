# 📐 Intégration Neo4j + PostgreSQL pour SENInfra

## 1. Démarche proposée

| Étape | Objectif | Actions clés |
|-------|----------|--------------|
| **1. Cadrage & modélisation** | Identifier les cas d’usage graphes (continuité d’itinéraire, propagation d’incidents, dépendances projets–territoires). | - Cartographier les données existantes (Postgres) <br> - Définir les nœuds/relations nécessaires dans Neo4j (cf. schéma ci-dessous). |
| **2. Alimentation initiale** | Créer un graphe cohérent à partir des tables actuelles. | - Export CSV/JSON via ETL ou scripts Python. <br> - `neo4j-admin import` ou `LOAD CSV` pour créer nœuds/relations. |
| **3. Synchronisation continue** | Garder les deux bases alignées. | - Mettre en place un pipeline CDC (Debezium + Kafka) ou des jobs ETL planifiés. <br> - Utiliser des `MERGE` Cypher pour upsert les entités. |
| **4. Consommation applicative** | Exploiter Neo4j dans l’API. | - Créer un service `graph_service.py` interrogeant Neo4j (driver officiel). <br> - Ajouter des endpoints FastAPI pour les analyses réseau (routes alternatives, scores de centralité, recommandations IA). <br> - Le frontend consomme ces endpoints pour enrichir Dashboard/Predictif/Territoire. |
| **5. Gouvernance & Ops** | Sécuriser et superviser l’architecture polyglotte. | - RBAC Postgres + Neo4j, sauvegardes (`pg_dump`, `neo4j-admin backup`). <br> - Monitoring Prometheus/Grafana sur les deux moteurs (latence, CPU, mémoire). |

## 2. Schéma conceptuel Neo4j

```
(:Infrastructure {id, name, type, region, etat, risque, latitude, longitude, cout_maintenance})
    -[:CONNECTS_TO {distance_km, capacite, type_liaison}]->
(:Infrastructure)

(:Infrastructure)-[:LOCATED_IN]->(:Region {name, population, densite_infra})

(:Projet {id, nom, budget, depense, statut, avancement})
    -[:IMPROVES {gain_accessibilite, gain_emploi, gain_services}]->
(:Region)

(:Projet)-[:TARGETS]->(:Infrastructure)

(:Region)-[:PART_OF]->(:MacroZone {nom})

(:Incident {id, type, severite, date})-[:AFFECTS]->(:Infrastructure)

(:Infrastructure)-[:DEPEND_ON {criticite}]->(:Infrastructure)
```

### Explications
- **Infrastructure ↔ Infrastructure (`CONNECTS_TO`)** : modélise les liaisons physiques (routes, ponts, rails). Attributs : distance, capacité, type, état → utilisés pour shortest path et détection des goulots.
- **LOCATED_IN / PART_OF** : rattache les infrastructures aux régions puis aux macro-zones (Hub Dakar, Zone Nord, etc.), pour croiser avec les indicateurs territoriaux.
- **Projet ↔ Region (`IMPROVES`)** : capture les gains attendus (accessibilité, emploi, services) d’un projet sur un territoire.
- **Projet ↔ Infrastructure (`TARGETS`)** : indique quelles infrastructures sont construites ou modernisées par un projet donné.
- **Incident ↔ Infrastructure (`AFFECTS`)** : relie les événements critiques (inondations, ruptures IoT) au réseau pour nourrir les analyses de résilience.
- **DEPEND_ON** : modélise les dépendances fonctionnelles (ex. un port dépend d’une route d’accès). Sert aux simulations “what-if” et aux recommandations IA.

## 3. Complémentarité avec PostgreSQL
- **PostgreSQL** reste le socle transactionnel : CRUD, analytics tabulaire, PostGIS, stats consommées par les écrans actuels.
- **Neo4j** apporte l’expressivité et la performance pour les requêtes réseau multi-sauts (corridors, itinéraires alternatifs, propagation d’incidents, scoring de centralité).
- **Synchronisation** : Postgres → Neo4j via CDC ou ETL planifiés garantit des données cohérentes, tout en conservant un modèle polyglotte aligné avec la Vision 2050 (fiabilité SQL + analyses avancées graphe).

## 4. Mise en œuvre dans le dépôt

1. **Services Docker**  
   - `docker-compose.yml` contient désormais un service `neo4j` (ports 7474/7687) et configure le backend (`NEO4J_URI`, `NEO4J_USER`, `NEO4J_PASSWORD`).  
   - Commande : `docker-compose up -d neo4j` pour lancer uniquement Neo4j, ou `docker-compose up -d` pour l’ensemble des services.

2. **Client Python**  
   - `backend/services/neo4j_client.py` expose `get_neo4j_driver()` pour les routes et scripts.  
   - Le driver est fermé automatiquement lors de l’évènement `shutdown` FastAPI.

3. **Import Postgres → Neo4j**  
   - Script : `python scripts/neo4j_seed.py` (à lancer depuis `backend/`).  
   - Étapes exécutées : purge du graphe, création des nœuds `Region`, `Infrastructure`, `Projet`, puis relations `LOCATED_IN`, `IMPROVES`, `TARGETS`, `CONNECTS_TO`.

4. **API Graph**  
   - Nouvelles routes FastAPI (`backend/routes/graph.py`) disponibles via `/api/graph/*`.  
   - Exemples :  
     - `GET /api/graph/region/Dakar` → retourne les nœuds/arrêtes de la région.  
     - `GET /api/graph/itineraire?source_id=1&target_id=4` → calcule un chemin via `CONNECTS_TO`.

5. **Prérequis**  
   - Installer la dépendance `neo4j` (`pip install -r backend/requirements.txt`).  
   - Exporter les variables d’environnement si vous n’utilisez pas Docker :  
     ```
     export NEO4J_URI=bolt://localhost:7687
     export NEO4J_USER=neo4j
     export NEO4J_PASSWORD=seninfra_pass
     ```

Cette base opérationnelle peut ensuite évoluer vers une synchronisation continue (CDC) et des analyses plus poussées (algorithmes Neo4j Graph Data Science). 
