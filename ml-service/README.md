# Microservice ML - SENInfra

Microservice de Machine Learning pour les prédictions d'infrastructures de la plateforme SENInfra.

## Vue d'ensemble

Ce microservice fournit 4 modèles de prédiction :

1. **Dégradation des infrastructures** - Prédiction de l'évolution du risque de dégradation
2. **Prévision budgétaire** - Estimation des besoins budgétaires de maintenance
3. **Impact territorial** - Analyse de l'impact de nouveaux projets
4. **Maintenance préventive** - Priorisation et planification des interventions

## Structure du projet

```
ml-service/
├── api/                    # API FastAPI
│   ├── main.py            # Point d'entrée de l'API
│   ├── routes/            # Routes par domaine
│   └── schemas.py         # Schémas Pydantic
├── config/                 # Configuration
│   └── config.py          # Paramètres centralisés
├── models/                 # Modèles ML
│   ├── trained/           # Modèles entraînés (.joblib)
│   └── saved_models/      # Archive des versions
├── notebooks/              # Jupyter notebooks
│   ├── exploratory/       # EDA et exploration
│   └── training/          # Entraînement des modèles
├── scripts/                # Scripts utilitaires
│   ├── training/          # Scripts d'entraînement
│   ├── evaluation/        # Évaluation des modèles
│   └── feature_engineering/ # Feature engineering
├── data/                   # Données (non versionnées)
├── logs/                   # Logs de l'application
├── Dockerfile              # Image Docker
├── docker-compose.yml      # Orchestration
└── requirements.txt        # Dépendances Python
```

## Installation

### Avec Docker (recommandé)

```bash
# Depuis le répertoire ml-service
docker-compose up -d ml-service

# Avec MLflow (optionnel)
docker-compose --profile tools up -d
```

### Installation locale

```bash
# Créer un environnement virtuel
python -m venv venv
source venv/bin/activate  # Sur Windows: venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Copier le fichier de configuration
cp .env.example .env

# Éditer .env avec vos paramètres

# Lancer l'API
uvicorn api.main:app --host 0.0.0.0 --port 8001 --reload
```

## Utilisation

### API Endpoints

L'API est disponible sur `http://localhost:8001`

**Documentation interactive** : `http://localhost:8001/docs`

#### Endpoints disponibles :

- `GET /health` - Health check
- `GET /predictions/degradation` - Prédiction de dégradation
- `GET /predictions/budget` - Prévision budgétaire
- `POST /predictions/analyse/impact-projet` - Analyse d'impact de projet
- `GET /predictions/maintenance-preventive` - Maintenance préventive

### Entraînement des modèles

```bash
# Entraîner tous les modèles
python scripts/training/train_all.py

# Entraîner un modèle spécifique
python scripts/training/train_degradation.py
python scripts/training/train_budget.py
python scripts/training/train_impact.py
python scripts/training/train_maintenance.py
```

### Notebooks Jupyter

```bash
# Lancer JupyterLab
jupyter lab

# Les notebooks sont dans :
# - notebooks/exploratory/ : Exploration des données
# - notebooks/training/ : Entraînement et évaluation
```

## Développement

### Tests

```bash
pytest tests/ -v
pytest tests/ --cov=api --cov=models --cov=scripts
```

### Code Quality

```bash
# Formatage
black .

# Linting
pylint api/ models/ scripts/

# Type checking
mypy api/ models/ scripts/
```

## Performance

- **Temps de réponse** : < 3 secondes (requis)
- **Workers** : 4 processus Uvicorn
- **Cache** : Activé par défaut (TTL: 1 heure)
- **Monitoring** : Logs + métriques MLflow

## Documentation

- [Choix des modèles](../documentation/MODELES_CHOIX.md) - Analyse comparative et justifications
- [Rapport technique](../documentation/RAPPORT_ML.md) - Résultats et méthodologie
- [Déploiement](../documentation/DEPLOYMENT.md) - Guide de déploiement complet

## Licence

Propriétaire - Ministère des Infrastructures, République du Sénégal
