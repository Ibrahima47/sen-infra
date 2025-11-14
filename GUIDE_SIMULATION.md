# Guide d'Utilisation - Simulation d'Impact de Projet

## 🎯 Objectif

Ce module permet de simuler l'impact d'un nouveau projet d'infrastructure sur les indicateurs territoriaux d'une région du Sénégal.

## 🚀 Démarrage Rapide

### 1. Lancer l'application

```bash
# Terminal 1 - Backend
cd backend
python3 main.py

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 2. Accéder au module

1. Ouvrir le navigateur : http://localhost:5173
2. Cliquer sur l'onglet **"Simulation d'Impact"** dans la barre de navigation

## 📝 Utilisation du Formulaire

### Champs à remplir

| Champ | Description | Exemple |
|-------|-------------|---------|
| **Nom du projet** | Identifiant unique du projet | "Pont de Fatick" |
| **Type d'infrastructure** | Sélectionner dans la liste | Pont, Route, Port, etc. |
| **Région** | Région du Sénégal concernée | Fatick, Dakar, Thiès... |
| **Budget** | Montant en millions FCFA | 5000 |
| **Durée** | Durée du projet en mois | 24 |
| **Superficie/Taille** | En kilomètres ou m² | 2.5 |

### Exemple de simulation

**Projet : Nouveau Pont à Fatick**

```
Nom du projet : Pont de Fatick
Type : Pont
Région : Fatick
Budget : 5000 millions FCFA
Durée : 24 mois
Superficie : 2.5 km
```

**Cliquer sur "Lancer la Simulation"**

## 🎨 Phase d'Animation

Pendant le calcul (environ 3 secondes), vous verrez :

- ✨ **Formules mathématiques** défilant à l'écran
- 📊 **Barre de progression circulaire** avec pourcentage
- 🔢 **Étapes de calcul** en temps réel
- 📈 **Indicateurs techniques** (variables, calculs, précision)

Les formules affichées sont celles utilisées pour le calcul :
- `ΔAccessibilité = β₁(Budget) + β₂(Superficie) + ε`
- `Impact(Emploi) = α × √(Budget × Durée)`
- `Score(Services) = ∫₀ᵗ f(infrastructure) dt`
- Et bien d'autres...

## 📊 Comprendre les Résultats

### 1. Score Global

Un score sur 100 évaluant l'impact global du projet :

- **≥ 80** : 🟢 Excellent - Impact très significatif
- **60-79** : 🟡 Bon - Impact positif notable
- **< 60** : 🟠 Modéré - Impact limité

### 2. Graphiques Comparatifs

#### Graphique en Barres
Compare la situation **avant** (gris) et **après** (bleu) le projet pour :
- Accessibilité
- Emploi
- Services
- Économie

#### Graphique Radar
Visualisation multidimensionnelle de l'impact prévisionnel sur tous les indicateurs.

### 3. Scores Détaillés

Pour chaque indicateur, vous verrez :
- **Valeur actuelle** : Situation de la région aujourd'hui
- **Valeur après projet** : Situation prévue après réalisation
- **Delta (Δ)** : Amélioration prévue (en points)
- **Barre de progression** : Visualisation du score

#### Exemple d'interprétation

```
Accessibilité
Valeur actuelle : 65
Après projet : 82
Delta : +17

➜ Le projet améliorerait l'accessibilité de 17 points,
  passant de 65/100 à 82/100
```

### 4. Indicateurs Clés

#### Emplois Créés
Nombre total d'emplois générés :
- Emplois directs (construction, exploitation)
- Emplois indirects (services, fournisseurs)

#### Retombées Économiques
Bénéfices économiques annuels estimés en millions de FCFA.

#### Population Bénéficiaire
Nombre d'habitants qui bénéficieront directement ou indirectement du projet.

### 5. Recommandations Stratégiques

Le système génère automatiquement 5 à 8 recommandations classées par priorité :

#### 🔴 Priorité Haute
Actions critiques à entreprendre immédiatement.

**Exemple :**
> **Résilience climatique**
> Intégrer des normes de construction résistantes aux événements climatiques extrêmes.
> Impact estimé : +20-30% de durée de vie

#### 🟡 Priorité Moyenne
Actions importantes à planifier.

**Exemple :**
> **Maintenance préventive**
> Planifier et budgétiser la maintenance dès la conception.
> Impact estimé : -35% de coûts de maintenance

#### 🟢 Priorité Basse
Actions bénéfiques à considérer.

**Exemple :**
> **Participation communautaire**
> Impliquer les communautés locales dans la conception.
> Impact estimé : +50% d'acceptabilité sociale

## 🔄 Nouvelle Simulation

Pour effectuer une nouvelle simulation :
1. Cliquer sur **"Nouvelle Simulation"** en haut à droite
2. Le formulaire se réinitialise
3. Saisir les nouvelles données
4. Relancer la simulation

## 💡 Conseils d'Utilisation

### Pour obtenir des résultats optimaux

1. **Soyez réaliste avec le budget**
   - Basez-vous sur des projets similaires déjà réalisés
   - Consultez les budgets de projets comparables

2. **Choisissez le bon type d'infrastructure**
   - Chaque type a des coefficients d'impact différents
   - Ports et Aéroports → Fort impact économique
   - Routes et Ponts → Fort impact sur l'accessibilité

3. **Considérez la région**
   - Les impacts varient selon l'état actuel de la région
   - Régions moins développées → Plus grand potentiel d'amélioration

4. **Durée réaliste**
   - Une durée plus longue → Plus d'emplois créés
   - Mais attention aux risques de retards

## 📈 Exemples de Cas d'Usage

### Cas 1 : Petit Pont Rural

```
Type : Pont
Région : Kédougou
Budget : 800 millions FCFA
Durée : 12 mois
Superficie : 0.5 km

Impact attendu :
- Accessibilité : +12 points
- Emploi : +8 points
- Score : ~65/100
```

### Cas 2 : Grande Autoroute

```
Type : Autoroute
Région : Dakar-Thiès
Budget : 50000 millions FCFA
Durée : 36 mois
Superficie : 45 km

Impact attendu :
- Accessibilité : +18 points
- Emploi : +15 points
- Score : ~85/100
```

### Cas 3 : Nouveau Port

```
Type : Port
Région : Ziguinchor
Budget : 25000 millions FCFA
Durée : 48 mois
Superficie : 10 ha

Impact attendu :
- Économie : +20 points
- Emploi : +18 points
- Score : ~88/100
```

## ⚠️ Notes Importantes

### Limites du Modèle

1. **Estimations basées sur des simulations**
   - Les résultats sont des prédictions, pas des garanties
   - Facteurs externes non pris en compte (politique, climat, etc.)

2. **Pas de prise en compte de :**
   - Contraintes environnementales spécifiques
   - Résistance sociale locale
   - Problèmes géotechniques
   - Disponibilité des matériaux

3. **Recommandé pour :**
   - ✅ Études de faisabilité préliminaires
   - ✅ Comparaison de scénarios
   - ✅ Priorisation de projets
   - ❌ Décisions finales sans étude approfondie

### Prochaines Étapes Recommandées

Après une simulation prometteuse (score ≥ 70) :

1. **Étude de faisabilité détaillée**
   - Analyse technique approfondie
   - Étude d'impact environnemental
   - Consultation des parties prenantes

2. **Analyse financière**
   - Étude coût-bénéfice détaillée
   - Modèles de financement
   - Analyse de rentabilité

3. **Validation terrain**
   - Visites de sites
   - Enquêtes communautaires
   - Relevés topographiques

## 🆘 Dépannage

### Problème : "Erreur lors de la simulation"

**Solutions :**
1. Vérifier que le backend est démarré
2. Vérifier la connexion internet
3. Rafraîchir la page
4. Vérifier les logs du backend

### Problème : Animation qui ne se termine pas

**Solutions :**
1. Attendre 10 secondes maximum
2. Rafraîchir la page
3. Vérifier la console du navigateur (F12)

### Problème : Résultats incohérents

**Solutions :**
1. Vérifier la cohérence des données saisies
2. Consulter les exemples dans ce guide
3. Réessayer avec des valeurs différentes

## 📞 Support

Pour toute question :
- Documentation technique : `SIMULATION_IMPACT.md`
- Architecture : `project-structure-complete.md`
- API : http://localhost:8000/docs (Swagger)

## 🔧 Test Rapide

Exécutez le script de test :

```bash
./test_simulation.sh
```

Ce script vérifie :
- ✓ Backend accessible
- ✓ Endpoint API fonctionnel
- ✓ Composants frontend présents
- ✓ Intégration correcte

---

**Bon usage !** 🚀
