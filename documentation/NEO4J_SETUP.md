# 🔗 Configuration Neo4j pour SenInfra

## Vue d'ensemble

Neo4j est utilisé pour modéliser les relations entre les infrastructures, projets et impacts territoriaux sous forme de graphe.

## 🚀 Démarrage Rapide

### 1. Démarrer Neo4j avec Docker

```bash
docker-compose up -d neo4j
```

**Vérifier que Neo4j est démarré :**
```bash
docker-compose ps neo4j
```

### 2. Accéder à Neo4j Browser

Ouvrir dans le navigateur : **http://localhost:7474**

**Credentials par défaut :**
- Username: `neo4j`
- Password: `seninfra123` (configuré dans docker-compose.yml)

### 3. Synchroniser les données Postgres → Neo4j

**Option recommandée :**
```bash
./run_neo4j_seed.sh
```

**Option manuelle :**
```bash
source backend/venv/bin/activate
cd backend
python scripts/neo4j_seed.py
```

## 📊 Structure du Graphe

### Nœuds (Nodes)

1. **Infrastructure**
   - Propriétés : `id`, `nom`, `type`, `region`, `etat`, `risque`, `coordonnees`
   - Labels : `Infrastructure`, `Route`, `Pont`, etc.

2. **Projet**
   - Propriétés : `id`, `nom`, `budget`, `avancement`, `statut`, `region`
   - Labels : `Projet`

3. **ImpactTerritorial**
   - Propriétés : `id`, `region`, `accessibilite`, `emploi`, `services`, `population`
   - Labels : `ImpactTerritorial`, `Region`

### Relations (Relationships)

- `(Infrastructure)-[:SITUE_DANS]->(Region)`
- `(Projet)-[:CONCERNE]->(Region)`
- `(Projet)-[:AMELIORE]->(Infrastructure)`
- `(Infrastructure)-[:INFLUENCE]->(ImpactTerritorial)`

## 🔍 Requêtes Cypher Utiles

### Voir toutes les infrastructures

```cypher
MATCH (i:Infrastructure)
RETURN i
LIMIT 25
```

### Infrastructures à risque élevé

```cypher
MATCH (i:Infrastructure)
WHERE i.risque > 70
RETURN i.nom, i.type, i.risque, i.region
ORDER BY i.risque DESC
```

### Projets par région

```cypher
MATCH (p:Projet)-[:CONCERNE]->(r:Region)
RETURN r.nom as region, COUNT(p) as nb_projets, SUM(p.budget) as budget_total
ORDER BY budget_total DESC
```

### Infrastructures et leur impact territorial

```cypher
MATCH (i:Infrastructure)-[:INFLUENCE]->(impact:ImpactTerritorial)
RETURN i.nom, i.type, impact.accessibilite, impact.emploi, impact.services
```

### Graphe complet d'une région

```cypher
MATCH (r:Region {nom: 'Dakar'})
OPTIONAL MATCH (r)<-[:SITUE_DANS]-(i:Infrastructure)
OPTIONAL MATCH (r)<-[:CONCERNE]-(p:Projet)
OPTIONAL MATCH (r)<-[:POUR_REGION]-(impact:ImpactTerritorial)
RETURN r, i, p, impact
```

## 🛠️ Commandes Utiles

### Vider la base Neo4j

```cypher
MATCH (n)
DETACH DELETE n
```

### Compter les nœuds par type

```cypher
MATCH (n)
RETURN labels(n) as type, COUNT(n) as count
```

### Vérifier les relations

```cypher
MATCH ()-[r]->()
RETURN type(r) as relation_type, COUNT(r) as count
```

## 📝 Configuration

### Variables d'environnement (backend/.env)

```bash
# Neo4j
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=seninfra123
```

### Docker Compose (docker-compose.yml)

```yaml
neo4j:
  image: neo4j:5.15-community
  container_name: seninfra_neo4j
  environment:
    - NEO4J_AUTH=neo4j/seninfra123
    - NEO4J_PLUGINS=["apoc"]
  ports:
    - "7474:7474"  # Browser HTTP
    - "7687:7687"  # Bolt
  volumes:
    - neo4j_data:/data
    - neo4j_logs:/logs
```

## 🔧 Résolution de Problèmes

### Neo4j ne démarre pas

```bash
# Vérifier les logs
docker-compose logs neo4j

# Redémarrer
docker-compose restart neo4j

# Recréer complètement
docker-compose down
docker volume rm seninfra_neo4j_data
docker-compose up -d neo4j
```

### Erreur de connexion

```bash
# Tester la connexion Bolt
nc -z localhost 7687

# Vérifier le container
docker ps | grep neo4j

# Logs en temps réel
docker-compose logs -f neo4j
```

### Script neo4j_seed.py échoue

Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md#problèmes-neo4j)

## 📚 Documentation

### Neo4j
- **Browser** : http://localhost:7474
- **Documentation officielle** : https://neo4j.com/docs/
- **Cypher Manual** : https://neo4j.com/docs/cypher-manual/current/

### SenInfra
- **API Graphe** : http://localhost:8000/docs (section "Graphe")
- **Code Backend** : [backend/services/neo4j_client.py](backend/services/neo4j_client.py)
- **Routes Graphe** : [backend/routes/graph.py](backend/routes/graph.py)

## 🎯 Cas d'Usage

### 1. Analyse d'Impact Régional

Visualiser toutes les infrastructures et projets d'une région pour évaluer l'impact global.

```cypher
MATCH path = (r:Region {nom: 'Thiès'})<-[:SITUE_DANS|CONCERNE*1..2]-(n)
RETURN path
```

### 2. Détection de Clusters de Risque

Identifier les zones où plusieurs infrastructures sont en mauvais état.

```cypher
MATCH (i:Infrastructure)
WHERE i.risque > 60
WITH i.region as region, COUNT(i) as nb_risques, AVG(i.risque) as risque_moyen
WHERE nb_risques > 3
RETURN region, nb_risques, ROUND(risque_moyen, 1) as risque_moyen
ORDER BY risque_moyen DESC
```

### 3. Optimisation de Portefeuille de Projets

Trouver les projets ayant le plus grand impact potentiel.

```cypher
MATCH (p:Projet)-[:AMELIORE]->(i:Infrastructure)
WHERE i.risque > 50
RETURN p.nom, p.budget, COUNT(i) as nb_infrastructures_ameliorees, SUM(i.risque) as risque_total
ORDER BY risque_total DESC
LIMIT 10
```

## 🚀 Prochaines Étapes

1. **Enrichir le graphe** avec plus de relations
2. **Ajouter des algorithmes de graphe** (PageRank, centralité, etc.)
3. **Visualisations avancées** dans le frontend
4. **Requêtes temps réel** pour la simulation d'impact
5. **Machine Learning sur graphe** (Graph Neural Networks)

---

**Note :** Neo4j est optionnel pour le module de Simulation d'Impact. Le module fonctionne indépendamment avec PostgreSQL seul.
