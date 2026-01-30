# Makefile pour SENInfra
# Facilite les commandes courantes du projet

.PHONY: help install dev build test clean docker-up docker-down docker-logs init-db backup

# Variables
BACKEND_DIR := backend
FRONTEND_DIR := frontend
DOCKER_COMPOSE := docker compose

# Couleurs pour les messages
GREEN := \033[0;32m
YELLOW := \033[1;33m
RED := \033[0;31m
NC := \033[0m # No Color

help: ## Affiche l'aide
	@echo "$(GREEN)═══════════════════════════════════════════════════════════$(NC)"
	@echo "$(GREEN)  SENInfra - Commandes disponibles$(NC)"
	@echo "$(GREEN)═══════════════════════════════════════════════════════════$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-20s$(NC) %s\n", $$1, $$2}'
	@echo ""

install: ## Installe toutes les dépendances
	@echo "$(GREEN)Installation des dépendances...$(NC)"
	@cd $(BACKEND_DIR) && pip install -r requirements.txt
	@cd $(FRONTEND_DIR) && npm install
	@echo "$(GREEN)✓ Installation terminée$(NC)"

dev: ## Lance les serveurs de développement
	@echo "$(GREEN)Démarrage des serveurs de développement...$(NC)"
	@make -j2 dev-backend dev-frontend

dev-backend: ## Lance le backend en mode dev
	@echo "$(YELLOW)Backend: http://localhost:8000$(NC)"
	@cd $(BACKEND_DIR) && venv/bin/python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

dev-frontend: ## Lance le frontend en mode dev
	@echo "$(YELLOW)Frontend: http://localhost:5173$(NC)"
	@cd $(FRONTEND_DIR) && npm run dev

build: ## Build les applications pour la production
	@echo "$(GREEN)Build des applications...$(NC)"
	@cd $(FRONTEND_DIR) && npm run build
	@echo "$(GREEN)✓ Build terminé$(NC)"

test: ## Lance les tests
	@echo "$(GREEN)Exécution des tests...$(NC)"
	@cd $(BACKEND_DIR) && pytest
	@cd $(FRONTEND_DIR) && npm test
	@echo "$(GREEN)✓ Tests terminés$(NC)"

test-backend: ## Tests backend uniquement
	@cd $(BACKEND_DIR) && pytest -v

test-frontend: ## Tests frontend uniquement
	@cd $(FRONTEND_DIR) && npm test

lint: ## Vérifie le code (linting)
	@echo "$(GREEN)Vérification du code...$(NC)"
	@cd $(BACKEND_DIR) && pylint main.py
	@cd $(FRONTEND_DIR) && npm run lint
	@echo "$(GREEN)✓ Vérification terminée$(NC)"

format: ## Formate le code
	@echo "$(GREEN)Formatage du code...$(NC)"
	@cd $(BACKEND_DIR) && black .
	@cd $(FRONTEND_DIR) && npm run format
	@echo "$(GREEN)✓ Formatage terminé$(NC)"

clean: ## Nettoie les fichiers temporaires
	@echo "$(GREEN)Nettoyage...$(NC)"
	@find . -type d -name __pycache__ -exec rm -rf {} +
	@find . -type f -name "*.pyc" -delete
	@cd $(FRONTEND_DIR) && rm -rf dist node_modules/.cache
	@echo "$(GREEN)✓ Nettoyage terminé$(NC)"

# Docker commands
docker-build: ## Build les images Docker
	@echo "$(GREEN)Build des images Docker...$(NC)"
	@$(DOCKER_COMPOSE) build
	@echo "$(GREEN)✓ Images Docker buildées$(NC)"

docker-up: ## Démarre les conteneurs Docker
	@echo "$(GREEN)Démarrage des conteneurs...$(NC)"
	@$(DOCKER_COMPOSE) up -d
	@echo "$(GREEN)✓ Conteneurs démarrés$(NC)"
	@echo "$(YELLOW)Frontend: http://localhost:5173$(NC)"
	@echo "$(YELLOW)Backend: http://localhost:8000$(NC)"
	@echo "$(YELLOW)API Docs: http://localhost:8000/docs$(NC)"

docker-down: ## Arrête les conteneurs Docker
	@echo "$(GREEN)Arrêt des conteneurs...$(NC)"
	@$(DOCKER_COMPOSE) down
	@echo "$(GREEN)✓ Conteneurs arrêtés$(NC)"

docker-logs: ## Affiche les logs des conteneurs
	@$(DOCKER_COMPOSE) logs -f

docker-restart: ## Redémarre les conteneurs
	@make docker-down
	@make docker-up

docker-clean: ## Nettoie les conteneurs et volumes Docker
	@echo "$(RED)Nettoyage Docker (conteneurs, volumes, images)...$(NC)"
	@$(DOCKER_COMPOSE) down -v --rmi local
	@echo "$(GREEN)✓ Nettoyage Docker terminé$(NC)"

# RAG
rag-ingest-docs: ## Construit l'index RAG à partir de la documentation
	@cd backend-chatbot && python scripts/ingest_docs.py --docs

rag-ingest-db: ## Construit l'index RAG à partir de la base Postgres (DSN via DB_RAG_DSN)
	@cd backend-chatbot && python scripts/ingest_docs.py --db

rag-ingest-all: ## Construit l'index RAG docs + base
	@cd backend-chatbot && python scripts/ingest_docs.py --docs --db

# Base de données
init-db: ## Initialise la base de données avec des données de test
	@echo "$(GREEN)Initialisation de la base de données...$(NC)"
	@cd $(BACKEND_DIR) && python init_db.py
	@echo "$(GREEN)✓ Base de données initialisée$(NC)"

reset-db: ## Réinitialise complètement la base de données
	@echo "$(RED)Réinitialisation de la base de données...$(NC)"
	@cd $(BACKEND_DIR) && python -c "from main import Base, engine; Base.metadata.drop_all(engine); Base.metadata.create_all(engine)"
	@make init-db
	@echo "$(GREEN)✓ Base de données réinitialisée$(NC)"

backup-db: ## Sauvegarde la base de données
	@echo "$(GREEN)Sauvegarde de la base de données...$(NC)"
	@mkdir -p backups
	@pg_dump -h localhost -U seninfra_user seninfra_db > backups/seninfra_backup_$(shell date +%Y%m%d_%H%M%S).sql
	@echo "$(GREEN)✓ Sauvegarde créée dans backups/$(NC)"

restore-db: ## Restaure la dernière sauvegarde (FILE=backup.sql)
	@echo "$(GREEN)Restauration de la base de données...$(NC)"
	@psql -h localhost -U seninfra_user seninfra_db < $(FILE)
	@echo "$(GREEN)✓ Base de données restaurée$(NC)"

# Déploiement
deploy-staging: ## Déploie en staging
	@echo "$(GREEN)Déploiement en staging...$(NC)"
	@make build
	@make docker-build
	@make docker-up
	@echo "$(GREEN)✓ Déployé en staging$(NC)"

deploy-prod: ## Déploie en production (avec confirmation)
	@echo "$(RED)⚠️  DÉPLOIEMENT EN PRODUCTION$(NC)"
	@read -p "Êtes-vous sûr? [y/N] " -n 1 -r; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		make build && \
		make docker-build && \
		make docker-up && \
		echo "$(GREEN)✓ Déployé en production$(NC)"; \
	else \
		echo "$(YELLOW)Déploiement annulé$(NC)"; \
	fi

# Monitoring et logs
logs-backend: ## Affiche les logs du backend
	@tail -f $(BACKEND_DIR)/logs/seninfra.log

logs-frontend: ## Affiche les logs du frontend
	@$(DOCKER_COMPOSE) logs -f frontend

status: ## Affiche le status des services
	@echo "$(GREEN)Status des services:$(NC)"
	@$(DOCKER_COMPOSE) ps

health: ## Vérifie la santé des services
	@echo "$(GREEN)Vérification de la santé des services...$(NC)"
	@curl -f http://localhost:8000/ || echo "$(RED)Backend: DOWN$(NC)"
	@curl -f http://localhost:5173/ || echo "$(RED)Frontend: DOWN$(NC)"

# Qualité du code
coverage: ## Génère un rapport de couverture des tests
	@echo "$(GREEN)Génération du rapport de couverture...$(NC)"
	@cd $(BACKEND_DIR) && pytest --cov=. --cov-report=html
	@echo "$(GREEN)✓ Rapport disponible dans backend/htmlcov/index.html$(NC)"

security-check: ## Vérifie les vulnérabilités de sécurité
	@echo "$(GREEN)Vérification de sécurité...$(NC)"
	@cd $(BACKEND_DIR) && pip-audit
	@cd $(FRONTEND_DIR) && npm audit
	@echo "$(GREEN)✓ Vérification terminée$(NC)"

# Documentation
docs: ## Génère la documentation
	@echo "$(GREEN)Génération de la documentation...$(NC)"
	@cd $(BACKEND_DIR) && pdoc --html --output-dir docs main.py
	@echo "$(GREEN)✓ Documentation générée$(NC)"

# Utilitaires
shell-backend: ## Ouvre un shell dans le conteneur backend
	@$(DOCKER_COMPOSE) exec backend /bin/bash

shell-db: ## Ouvre un shell PostgreSQL
	@$(DOCKER_COMPOSE) exec postgres psql -U seninfra_user -d seninfra_db

migrate: ## Exécute les migrations de base de données
	@echo "$(GREEN)Exécution des migrations...$(NC)"
	@cd $(BACKEND_DIR) && alembic upgrade head
	@echo "$(GREEN)✓ Migrations appliquées$(NC)"

seed: ## Peuple la base avec des données de démonstration
	@make init-db

stats: ## Affiche des statistiques sur le projet
	@echo "$(GREEN)Statistiques du projet:$(NC)"
	@echo "Lignes de code Python:"
	@find $(BACKEND_DIR) -name "*.py" | xargs wc -l | tail -1
	@echo "Lignes de code JavaScript/React:"
	@find $(FRONTEND_DIR)/src -name "*.jsx" -o -name "*.js" | xargs wc -l | tail -1

update-deps: ## Met à jour les dépendances
	@echo "$(GREEN)Mise à jour des dépendances...$(NC)"
	@cd $(BACKEND_DIR) && pip install --upgrade -r requirements.txt
	@cd $(FRONTEND_DIR) && npm update
	@echo "$(GREEN)✓ Dépendances mises à jour$(NC)"

.DEFAULT_GOAL := help
