# 📁 Structure complète du projet SENInfra

## 🎯 Vue d'ensemble

Voici l'arborescence complète et détaillée du projet avec tous les fichiers créés et leur rôle.

```
seninfra/
│
├── 📱 frontend/                              # Application React
│   ├── public/
│   │   └── vite.svg
│   │
│   ├── src/
│   │   ├── main.jsx                         # Point d'entrée React
│   │   ├── App.jsx                          # Composant principal (routing)
│   │   ├── index.css                        # Styles globaux Tailwind
│   │   │
│   │   ├── components/                      # Composants React
│   │   │   ├── Header.jsx                   # En-tête avec logo et titre
│   │   │   ├── Navigation.jsx               # Barre de navigation avec tabs
│   │   │   ├── Footer.jsx                   # Pied de page
│   │   │   ├── StatsCard.jsx                # Carte de statistique réutilisable
│   │   │   ├── MapView.jsx                  # Visualisation cartographique
│   │   │   ├── Dashboard.jsx                # Page tableau de bord
│   │   │   ├── Cartographie.jsx             # Page cartographie
│   │   │   ├── Predictif.jsx                # Page analyse prédictive
│   │   │   ├── Projets.jsx                  # Page suivi projets
│   │   │   └── Territoire.jsx               # Page impact territorial
│   │   │
│   │   ├── services/                        # Services API
│   │   │   └── api.js                       # Client API complet
│   │   │
│   │   ├── utils/                           # Utilitaires
│   │   │   └── helpers.js                   # Fonctions helper (format, validation)
│   │   │
│   │   └── data/                            # Données
│   │       └── mockData.js                  # Données simulées pour le POC
│   │
│   ├── index.html                           # HTML racine
│   ├── package.json                         # Dépendances npm
│   ├── vite.config.js                       # Configuration Vite
│   ├── tailwind.config.js                   # Configuration Tailwind
│   ├── postcss.config.js                    # Configuration PostCSS
│   ├── .env.example                         # Variables d'environnement template
│   ├── .gitignore
│   ├── Dockerfile                           # Image Docker frontend
│   └── nginx.conf                           # Configuration Nginx production
│
├── 🔧 backend/                              # API FastAPI
│   ├── main.py                              # Point d'entrée FastAPI (modulaire)
│   ├── database.py                          # Configuration BD et sessions
│   ├── config.py                            # Configuration centralisée
│   ├── schemas.py                           # Schémas Pydantic
│   ├── init_db.py                           # Script initialisation BD
│   ├── requirements.txt                     # Dépendances Python
│   │
│   ├── models/                              # Modèles SQLAlchemy
│   │   ├── __init__.py                      # Export des modèles
│   │   ├── infrastructure.py                # Modèle Infrastructure
│   │   ├── projet.py                        # Modèle Projet
│   │   ├── impact_territorial.py            # Modèle ImpactTerritorial
│   │   └── tendance_degradation.py          # Modèle TendanceDegradation
│   │
│   ├── routes/                              # Routes API organisées
│   │   ├── __init__.py                      # Export des routers
│   │   ├── infrastructures.py               # CRUD infrastructures
│   │   ├── projets.py                       # CRUD projets
│   │   ├── statistiques.py                  # Endpoints statistiques
│   │   └── predictions.py                   # Endpoints IA/prédictions
│   │
│   ├── services/                            # Logique métier
│   │   ├── __init__.py
│   │   ├── infrastructure_service.py        # Business logic infrastructures
│   │   ├── prediction_service.py            # Service prédictions IA
│   │   └── export_service.py                # Service exports CSV/PDF
│   │
│   ├── utils/                               # Utilitaires backend
│   │   ├── __init__.py
│   │   ├── validators.py                    # Validateurs personnalisés
│   │   └── helpers.py                       # Fonctions helper
│   │
│   ├── alembic/                             # Migrations de base de données
│   │   ├── versions/
│   │   ├── env.py
│   │   └── alembic.ini
│   │
│   ├── tests/                               # Tests unitaires et intégration
│   │   ├── __init__.py
│   │   ├── test_infrastructures.py
│   │   ├── test_projets.py
│   │   └── test_predictions.py
│   │
│   ├── logs/                                # Logs applicatifs
│   ├── uploads/                             # Fichiers uploadés
│   ├── exports/                             # Exports générés
│   ├── backups/                             # Sauvegardes BD
│   ├── .env.example                         # Variables d'environnement template
│   ├── .env.production                      # Config production
│   ├── .gitignore
│   └── Dockerfile                           # Image Docker backend
│
├── 🐳 Docker & Déploiement
│   ├── docker-compose.yml                   # Composition services dev
│   ├── docker-compose.prod.yml              # Composition services prod
│   ├── .dockerignore
│   └── nginx.conf                           # Configuration Nginx reverse proxy
│
├── 📚 Documentation
│   ├── README.md                            # Documentation principale
│   ├── DEPLOYMENT.md                        # Guide de déploiement
│   ├── API_EXAMPLES.md                      # Exemples d'utilisation API
│   ├── STRUCTURE_COMPLETE.md                # Ce fichier
│   ├── CONTRIBUTING.md                      # Guide de contribution
│   └── CHANGELOG.md                         # Historique des versions
│
├── 🛠️ Configuration & Scripts
│   ├── Makefile                             # Commandes make utilitaires
│   ├── .env.example                         # Template variables globales
│   ├── .gitignore                           # Fichiers à ignorer
│   ├── .gitattributes
│   └── setup.sh                             # Script d'installation rapide
│
└── 📦 Autres fichiers
    ├── LICENSE                              # Licence du projet
    └── pyproject.toml                       # Configuration Python moderne
```

---

## 📝 Description détaillée des répertoires

### Frontend (`/frontend`)

#### `src/components/`
Contient tous les composants React organisés par fonctionnalité :
- **Layouts** : Header, Navigation, Footer
- **UI** : StatsCard, MapView (composants réutilisables)
- **Pages** : Dashboard, Cartographie, Predictif, Projets, Territoire

#### `src/services/`
Services pour communiquer avec le backend :
- **api.js** : Wrapper complet pour tous les appels API avec gestion d'erreurs

#### `src/utils/`
Fonctions utilitaires frontend :
- **helpers.js** : Formatage, validation, calculs

#### `src/data/`
Données mockées pour le POC :
- **mockData.js** : Génération de données simulées réalistes

---

### Backend (`/backend`)

#### `models/`
Modèles de données SQLAlchemy (ORM) :
- Un fichier par entité métier
- Méthodes `to_dict()` pour sérialisation

#### `routes/`
Routes FastAPI organisées par ressource :
- Séparation claire des endpoints
- Gestion HTTP standard (GET, POST, PUT, DELETE)

#### `services/`
Logique métier découplée des routes :
- Services réutilisables
- Logique complexe isolée

#### `tests/`
Tests automatisés :
- Tests unitaires par module
- Tests d'intégration API

---

## 🔑 Fichiers clés

### Configuration

| Fichier | Rôle |
|---------|------|
| `backend/config.py` | Configuration centralisée backend |
| `frontend/vite.config.js` | Configuration Vite |
| `docker-compose.yml` | Orchestration services Docker |
| `.env.example` | Template variables d'environnement |

### Déploiement

| Fichier | Rôle |
|---------|------|
| `Dockerfile` (frontend) | Build image React |
| `Dockerfile` (backend) | Build image FastAPI |
| `nginx.conf` | Reverse proxy et SSL |
| `Makefile` | Automatisation commandes |

### Documentation

| Fichier | Rôle |
|---------|------|
| `README.md` | Guide principal |
| `DEPLOYMENT.md` | Guide déploiement complet |
| `API_EXAMPLES.md` | Exemples d'utilisation API |
| `STRUCTURE_COMPLETE.md` | Ce fichier |

---

## 🎨 Conventions de nommage

### Frontend
- **Composants** : PascalCase (ex: `Dashboard.jsx`)
- **Fichiers utils** : camelCase (ex: `helpers.js`)
- **Variables/Fonctions** : camelCase (ex: `getUserData`)
- **Constantes** : SCREAMING_SNAKE_CASE (ex: `API_BASE_URL`)

### Backend
- **Fichiers** : snake_case (ex: `infrastructure_service.py`)
- **Classes** : PascalCase (ex: `Infrastructure`)
- **Fonctions** : snake_case (ex: `get_infrastructures`)
- **Constantes** : SCREAMING_SNAKE_CASE (ex: `DATABASE_URL`)

---

## 📊 Technologies utilisées

### Frontend
```json
{
  "framework": "React 18",
  "ui": "DaisyUI + TailwindCSS",
  "charts": "Recharts",
  "icons": "Lucide React",
  "build": "Vite",
  "http": "Fetch API"
}
```

### Backend
```json
{
  "framework": "FastAPI",
  "orm": "SQLAlchemy",
  "validation": "Pydantic",
  "database": "PostgreSQL",
  "server": "Uvicorn/Gunicorn",
  "migrations": "Alembic"
}
```

### DevOps
```json
{
  "containers": "Docker",
  "orchestration": "Docker Compose",
  "reverse_proxy": "Nginx",
  "ci_cd": "GitHub Actions (à configurer)"
}
```

---

## 🔄 Flux de données

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │ HTTP/HTTPS
       ▼
┌─────────────┐
│    Nginx    │  ← Reverse Proxy, SSL, Load Balancing
└──────┬──────┘
       │
       ├─────────────────┐
       │                 │
       ▼                 ▼
┌─────────────┐   ┌─────────────┐
│   React     │   │   FastAPI   │
│  Frontend   │   │   Backend   │
└─────────────┘   └──────┬──────┘
                         │
                         ▼
                  ┌─────────────┐
                  │ PostgreSQL  │
                  │  Database   │
                  └─────────────┘
```

---

## 🚀 Commandes rapides

```bash
# Installation complète
make install

# Développement
make dev              # Lance tout
make dev-backend      # Backend uniquement
make dev-frontend     # Frontend uniquement

# Base de données
make init-db          # Initialise avec données
make reset-db         # Réinitialise complètement
make backup-db        # Sauvegarde

# Docker
make docker-build     # Build les images
make docker-up        # Lance les conteneurs
make docker-down      # Arrête tout
make docker-logs      # Affiche les logs

# Tests
make test             # Tous les tests
make test-backend     # Tests backend
make test-frontend    # Tests frontend

# Qualité code
make lint             # Vérification
make format           # Formatage
make coverage         # Couverture tests

# Déploiement
make deploy-staging   # Staging
make deploy-prod      # Production (avec confirmation)
```

---

## 📈 Évolution du projet

### Phase actuelle : POC (v1.0)
✅ Interface frontend complète  
✅ API backend fonctionnelle  
✅ Base de données PostgreSQL  
✅ Données simulées  
✅ Docker & déploiement  

### Phase 2 : MVP (v2.0)
🔲 Authentification JWT  
🔲 Vrais modèles IA entraînés  
🔲 Intégration données réelles  
🔲 Exports PDF/Excel  
🔲 Tests automatisés complets  

### Phase 3 : Production (v3.0)
🔲 Gestion des utilisateurs et rôles  
🔲 Notifications en temps réel  
🔲 Application mobile  
🔲 Intégration IoT  
🔲 Analytics avancés  

---

## 🤝 Contribution

Pour contribuer au projet :

1. Fork le repository
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

Voir `CONTRIBUTING.md` pour plus de détails.

---

## 📞 Support

- **Email** : support@seninfra.sn
- **Documentation** : https://docs.seninfra.sn
- **Issues** : https://github.com/ministere-infra-senegal/seninfra/issues

---

**Dernière mise à jour** : Octobre 2025  
**Version** : 1.0.0  
**Maintenu par** : Ministère des Infrastructures - République du Sénégal 🇸🇳