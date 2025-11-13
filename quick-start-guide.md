# ⚡ Démarrage rapide - SENInfra

Guide ultra-rapide pour lancer SENInfra en 5 minutes.

---

## 🚀 Installation en 3 commandes

```bash
# 1. Cloner le projet
git clone https://github.com/ministere-infra-senegal/seninfra.git
cd seninfra

# 2. Lancer le script d'installation
chmod +x setup.sh
./setup.sh

# 3. Démarrer l'application
make dev
```

**C'est tout ! 🎉**

---

## 🐳 Avec Docker (encore plus rapide)

```bash
# Démarrer tous les services
docker-compose up -d

# Initialiser la base de données
docker-compose exec backend python init_db.py

# Voir les logs
docker-compose logs -f
```

**Terminé ! 🚀**

---

## 🌐 URLs d'accès

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:5173 | Interface utilisateur |
| **Backend API** | http://localhost:8000 | API REST |
| **API Docs** | http://localhost:8000/docs | Documentation interactive |
| **PostgreSQL** | localhost:5432 | Base de données |

---

## 📦 Prérequis

| Outil | Version minimale | Vérifier |
|-------|------------------|----------|
| Node.js | 18.x | `node --version` |
| Python | 3.9+ | `python3 --version` |
| PostgreSQL | 14+ | `psql --version` |
| Docker | 20.10+ | `docker --version` |

---

## 🎯 Commandes essentielles

### Développement

```bash
make dev              # Lance tout (backend + frontend)
make dev-backend      # Backend uniquement
make dev-frontend     # Frontend uniquement
```

### Base de données

```bash
make init-db          # Initialise avec données de test
make reset-db         # Réinitialise complètement
make backup-db        # Sauvegarde
```

### Docker

```bash
make docker-up        # Démarre les conteneurs
make docker-down      # Arrête tout
make docker-logs      # Affiche les logs
```

### Tests

```bash
make test             # Tous les tests
make lint             # Vérification du code
make coverage         # Couverture des tests
```

---

## 📁 Structure rapide

```
seninfra/
├── frontend/        # React + Vite + TailwindCSS
│   └── src/
│       ├── components/    # Composants UI
│       ├── services/      # API calls
│       └── utils/         # Helpers
│
├── backend/         # FastAPI + SQLAlchemy
│   ├── models/      # Modèles de données
│   ├── routes/      # Endpoints API
│   └── services/    # Logique métier
│
└── docker-compose.yml
```

---

## 🔧 Configuration rapide

### 1. Backend (.env)

```bash
# backend/.env
DATABASE_URL=postgresql://seninfra_user:seninfra_pass@localhost/seninfra_db
DEBUG=True
SECRET_KEY=changez-cette-cle
```

### 2. Frontend (.env)

```bash
# frontend/.env
VITE_API_URL=http://localhost:8000
```

---

## 🐛 Problèmes courants

### Port déjà utilisé ?

```bash
# Trouver et tuer le processus
lsof -i :5173  # ou :8000
kill -9 <PID>
```

### Base de données ?

```bash
# Recréer la BD
dropdb seninfra_db
createdb seninfra_db
make init-db
```

### Dépendances ?

```bash
# Backend
cd backend && pip install -r requirements.txt

# Frontend
cd frontend && npm install
```

---

## 📚 Ressources

- **Documentation complète** : [README.md](README.md)
- **Guide de déploiement** : [DEPLOYMENT.md](DEPLOYMENT.md)
- **Exemples API** : [API_EXAMPLES.md](API_EXAMPLES.md)
- **Architecture** : [STRUCTURE_COMPLETE.md](STRUCTURE_COMPLETE.md)

---

## 💡 Premiers pas

### 1. Explorez l'interface

- Ouvrez http://localhost:5173
- Naviguez entre les 5 modules
- Testez les graphiques interactifs

### 2. Testez l'API

```bash
# Obtenir les statistiques
curl http://localhost:8000/api/statistiques

# Lister les infrastructures
curl http://localhost:8000/api/infrastructures
```

### 3. Documentation API

- Ouvrez http://localhost:8000/docs
- Testez les endpoints directement
- Explorez les schémas de données

---

## 🎓 Tutoriel 5 minutes

### Créer une infrastructure

```bash
curl -X POST "http://localhost:8000/api/infrastructures" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mon Pont",
    "type": "Pont",
    "etat": "Bon",
    "risque": 25.0,
    "priorite": "Basse",
    "longueur": 1.5,
    "latitude": 14.7167,
    "longitude": -17.4677,
    "last_inspection": "2025-10-28",
    "region": "Dakar",
    "cout_maintenance": 2.5
  }'
```

### Obtenir une prédiction

```bash
curl "http://localhost:8000/api/predictions/degradation?infra_id=1&horizon=6"
```

---

## 🆘 Support

**Problème ?** Consultez d'abord :
1. [README.md](README.md) - Documentation principale
2. [Issues GitHub](https://github.com/ministere-infra-senegal/seninfra/issues)
3. Email : support@seninfra.sn

---

## 🎉 C'est parti !

Vous êtes prêt à utiliser SENInfra.

**Bon développement ! 🇸🇳**

---

*Temps de lecture : 2 minutes • Temps de setup : 5 minutes*