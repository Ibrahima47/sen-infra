# Module de Simulation d'Impact de Projet

## Vue d'ensemble

Le module de Simulation d'Impact permet aux utilisateurs de simuler et d'analyser l'impact potentiel d'un nouveau projet d'infrastructure sur les indicateurs territoriaux du Sénégal.

## Fonctionnalités

### 1. Formulaire de Simulation

Le formulaire permet de saisir les informations suivantes :
- **Nom du projet** : Identifiant du projet (ex: "Pont de Fatick")
- **Type d'infrastructure** : Route, Pont, Autoroute, Port, Aéroport, Gare, Barrage
- **Région** : Une des 14 régions du Sénégal
- **Budget** : En millions de FCFA
- **Durée** : Durée du projet en mois
- **Superficie/Taille** : En kilomètres ou mètres carrés

### 2. Animation Mathématique

Pendant le calcul de la simulation, une animation élégante affiche :
- **Formules mathématiques animées** défilant à l'écran
- **Barre de progression circulaire** avec pourcentage
- **Étapes de calcul** en temps réel (10 étapes)
- **Indicateurs techniques** (variables, calculs, précision)
- **Effets visuels** (particules, grille, dégradés)

Les formules affichées incluent :
- Calculs de régression : `ΔAccessibilité = β₁(Budget) + β₂(Superficie) + ε`
- Modèles d'impact : `Impact(Emploi) = α × √(Budget × Durée)`
- Analyses statistiques : `P(Succès) = 1 / (1 + e⁻ᶻ)`
- Et bien d'autres formules mathématiques pertinentes

### 3. Résultats de Simulation

Les résultats comprennent :

#### Score Global
- Score d'impact sur 100
- Classification : Excellent (≥80), Bon (≥60), Modéré (<60)

#### Graphiques Comparatifs
1. **Graphique en barres** : Comparaison avant/après pour chaque indicateur
2. **Graphique radar** : Vue multidimensionnelle de l'impact

#### Indicateurs Évalués
- **Accessibilité** : Impact sur la mobilité et les transports
- **Emploi** : Création d'emplois directs et indirects
- **Services** : Amélioration de l'accès aux services
- **Économie** : Impact économique régional
- **Social** : Retombées sociales

#### Indicateurs Clés
- **Emplois créés** : Nombre estimé d'emplois (directs + indirects)
- **Retombées économiques** : En millions de FCFA par an
- **Population bénéficiaire** : Nombre d'habitants impactés

#### Recommandations Stratégiques
Le système génère automatiquement des recommandations contextuelles basées sur :
- Le score global d'impact
- Le type d'infrastructure
- Le budget du projet
- La durée du projet
- Les meilleures pratiques

Chaque recommandation inclut :
- **Titre** et **description**
- **Priorité** : Haute, Moyenne, Basse
- **Impact estimé** : Quantification de l'amélioration attendue

## Architecture Technique

### Frontend

#### Composants
1. **SimulationImpact.jsx** : Composant principal avec formulaire
2. **AnimationMath.jsx** : Animation mathématique pendant le calcul
3. **ResultatsSimulation.jsx** : Affichage des résultats détaillés

#### Flux de données
```
Utilisateur → Formulaire → API Backend → Animation → Résultats
```

### Backend

#### Endpoint API
```
POST /api/analyse/impact-projet
```

**Request Body:**
```json
{
  "nom": "Pont de Fatick",
  "type": "pont",
  "region": "Fatick",
  "budget": 5000,
  "duree": 24,
  "superficie": 2.5
}
```

**Response:**
```json
{
  "projet": { ... },
  "impact_actuel": {
    "accessibilite": 65.2,
    "emploi": 58.3,
    "services": 70.1,
    "economie": 62.5,
    "social": 68.0
  },
  "impact_previsionnel": {
    "accessibilite": 82.5,
    "emploi": 71.8,
    "services": 84.3,
    "economie": 78.2,
    "social": 76.5
  },
  "delta": {
    "accessibilite": 17.3,
    "emploi": 13.5,
    "services": 14.2,
    "economie": 15.7,
    "social": 8.5
  },
  "score_global": 82.5,
  "recommandations": [ ... ],
  "indicateurs_cles": {
    "emplois_crees": 12500,
    "retombees_economiques": 15000,
    "population_beneficiaire": 450000
  }
}
```

#### Algorithme de Calcul

1. **Récupération de l'état actuel** : Données territoriales existantes
2. **Calcul des facteurs** :
   - Facteurs par type d'infrastructure
   - Facteur de taille (budget × superficie)
   - Facteur de durée
3. **Calcul des deltas** : Amélioration prévue pour chaque indicateur
4. **Impact prévisionnel** : État actuel + delta (plafonné à 100)
5. **Score global** : Moyenne pondérée des deltas
6. **Recommandations** : Générées selon les caractéristiques du projet

#### Modèles (schemas.py)
```python
class ImpactProjetRequest(BaseModel):
    nom: str
    type: str
    region: str
    budget: float
    duree: int
    superficie: float

class ImpactProjetResponse(BaseModel):
    projet: dict
    impact_actuel: ImpactIndicateur
    impact_previsionnel: ImpactIndicateur
    delta: ImpactIndicateur
    score_global: float
    recommandations: list[RecommandationProjet]
    indicateurs_cles: IndicateursCles
```

## Utilisation

### Depuis l'interface

1. Naviguer vers l'onglet **"Simulation d'Impact"** dans la barre de navigation
2. Remplir tous les champs du formulaire
3. Cliquer sur **"Lancer la Simulation"**
4. Observer l'animation mathématique (environ 3 secondes)
5. Consulter les résultats détaillés
6. Cliquer sur **"Nouvelle Simulation"** pour recommencer

### Depuis l'API

```javascript
import { simulerImpactProjet } from './services/api';

const resultat = await simulerImpactProjet({
  nom: "Autoroute Dakar-Thiès",
  type: "autoroute",
  region: "Dakar",
  budget: 50000,
  duree: 36,
  superficie: 45
});

console.log(`Score global: ${resultat.score_global}/100`);
```

## Formules Mathématiques Utilisées

### Calcul du Delta d'Accessibilité
```
ΔAccessibilité = uniform(8, 20) × facteur_type × facteur_taille
```

### Calcul du Delta d'Emploi
```
ΔEmploi = uniform(6, 18) × facteur_type × facteur_durée
```

### Score Global
```
Score = (ΔAccess × 0.25 + ΔEmploi × 0.25 + ΔServices × 0.20 + ΔÉco × 0.20 + ΔSocial × 0.10) × 3.5
```

### Emplois Créés
```
Emplois = Budget × uniform(15, 35) × facteur_durée
```

### Retombées Économiques
```
Retombées = Budget × uniform(1.5, 3.5)
```

## Extensions Futures

### Phase 1 : Modèles ML
- Intégration de modèles de Machine Learning entraînés sur données historiques
- Prédictions plus précises basées sur des projets similaires
- Analyse de sensibilité et intervalles de confiance

### Phase 2 : Données Géospatiales
- Intégration avec données cartographiques
- Analyse de zones d'influence géographique
- Visualisation sur carte de l'impact territorial

### Phase 3 : Simulation Multi-projets
- Analyse d'impact de plusieurs projets combinés
- Optimisation de portefeuille de projets
- Analyse coût-bénéfice comparative

### Phase 4 : Données en Temps Réel
- Mise à jour automatique des indicateurs territoriaux
- Intégration avec systèmes gouvernementaux
- Tableaux de bord temps réel pour décideurs

## Dépendances

### Frontend
- React 18.2.0
- Recharts 2.10.3 (graphiques)
- Lucide React 0.263.1 (icônes)
- TailwindCSS + DaisyUI (styling)
- Axios 1.6.2 (HTTP)

### Backend
- FastAPI (API REST)
- Pydantic (validation)
- SQLAlchemy (ORM)
- PostgreSQL (base de données)

## Tests

Pour tester la fonctionnalité :

```bash
# Lancer le backend
cd backend
python main.py

# Lancer le frontend (dans un autre terminal)
cd frontend
npm run dev
```

Accéder à : http://localhost:5173

## Support

Pour toute question ou problème, consultez :
- Documentation principale : `README.md`
- Guide de démarrage : `quick-start-guide.md`
- Structure du projet : `project-structure-complete.md`

---

**Note** : Ce module utilise actuellement des simulations basées sur des modèles statistiques. Pour des prédictions plus précises, il est recommandé d'entraîner des modèles de Machine Learning sur des données historiques réelles de projets d'infrastructure au Sénégal.
