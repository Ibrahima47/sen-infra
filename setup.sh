#!/bin/bash

# ============================================
# Script d'installation SENInfra
# ============================================

set -e  # Arrêter en cas d'erreur

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonctions utilitaires
print_header() {
    echo -e "${BLUE}============================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}============================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

# Vérifier les prérequis
check_requirements() {
    print_header "Vérification des prérequis"
    
    # Node.js
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        print_success "Node.js installé: $NODE_VERSION"
    else
        print_error "Node.js n'est pas installé"
        exit 1
    fi
    
    # Python
    if command -v python3 &> /dev/null; then
        PYTHON_VERSION=$(python3 --version)
        print_success "Python installé: $PYTHON_VERSION"
    else
        print_error "Python 3 n'est pas installé"
        exit 1
    fi
    
    # PostgreSQL
    if command -v psql &> /dev/null; then
        POSTGRES_VERSION=$(psql --version)
        print_success "PostgreSQL installé: $POSTGRES_VERSION"
    else
        print_warning "PostgreSQL n'est pas installé (requis pour la base de données)"
    fi
    
    # Docker (optionnel)
    if command -v docker &> /dev/null; then
        DOCKER_VERSION=$(docker --version)
        print_success "Docker installé: $DOCKER_VERSION"
    else
        print_warning "Docker n'est pas installé (optionnel)"
    fi
    
    echo ""
}

# Configurer les variables d'environnement
setup_env() {
    print_header "Configuration des variables d'environnement"
    
    # Backend
    if [ ! -f "backend/.env" ]; then
        cp backend/.env.example backend/.env
        print_success "Fichier backend/.env créé"
        print_warning "N'oubliez pas de configurer vos variables dans backend/.env"
    else
        print_info "backend/.env existe déjà"
    fi
    
    # Frontend
    if [ ! -f "frontend/.env" ]; then
        cp frontend/.env.example frontend/.env
        print_success "Fichier frontend/.env créé"
    else
        print_info "frontend/.env existe déjà"
    fi
    
    echo ""
}

# Installer les dépendances backend
install_backend() {
    print_header "Installation des dépendances backend"
    
    cd backend
    
    # Créer un environnement virtuel
    if [ ! -d "venv" ]; then
        python3 -m venv venv
        print_success "Environnement virtuel créé"
    fi
    
    # Activer l'environnement virtuel
    source venv/bin/activate
    
    # Installer les dépendances
    pip install --upgrade pip
    pip install -r requirements.txt
    print_success "Dépendances backend installées"
    
    cd ..
    echo ""
}

# Installer les dépendances frontend
install_frontend() {
    print_header "Installation des dépendances frontend"
    
    cd frontend
    npm install
    print_success "Dépendances frontend installées"
    
    cd ..
    echo ""
}

# Créer la base de données
setup_database() {
    print_header "Configuration de la base de données"
    
    print_info "Voulez-vous créer la base de données PostgreSQL maintenant? (y/n)"
    read -r response
    
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        print_info "Entrez le mot de passe PostgreSQL pour l'utilisateur postgres:"
        
        # Créer la base de données
        psql -U postgres -c "CREATE DATABASE seninfra_db;" 2>/dev/null || print_warning "La base de données existe peut-être déjà"
        psql -U postgres -c "CREATE USER seninfra_user WITH PASSWORD 'seninfra_pass';" 2>/dev/null || print_warning "L'utilisateur existe peut-être déjà"
        psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE seninfra_db TO seninfra_user;" 2>/dev/null
        
        print_success "Base de données configurée"
        
        # Initialiser avec des données
        print_info "Voulez-vous initialiser la base avec des données de test? (y/n)"
        read -r init_response
        
        if [[ "$init_response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
            cd backend
            source venv/bin/activate
            python init_db.py
            print_success "Base de données initialisée avec des données de test"
            cd ..
        fi
    else
        print_info "Configuration de la base de données ignorée"
    fi
    
    echo ""
}

# Créer les répertoires nécessaires
create_directories() {
    print_header "Création des répertoires"
    
    mkdir -p backend/logs
    mkdir -p backend/uploads
    mkdir -p backend/exports
    mkdir -p backend/backups
    
    print_success "Répertoires créés"
    echo ""
}

# Afficher les instructions finales
show_instructions() {
    print_header "Installation terminée !"
    
    echo ""
    echo -e "${GREEN}Pour démarrer l'application:${NC}"
    echo ""
    echo "1. Backend:"
    echo "   cd backend"
    echo "   source venv/bin/activate"
    echo "   uvicorn main:app --reload"
    echo ""
    echo "2. Frontend (dans un autre terminal):"
    echo "   cd frontend"
    echo "   npm run dev"
    echo ""
    echo -e "${BLUE}Ou utilisez le Makefile:${NC}"
    echo "   make dev"
    echo ""
    echo -e "${BLUE}URLs d'accès:${NC}"
    echo "   - Frontend: http://localhost:5173"
    echo "   - Backend API: http://localhost:8000"
    echo "   - Documentation API: http://localhost:8000/docs"
    echo ""
    echo -e "${YELLOW}N'oubliez pas de:${NC}"
    echo "   1. Configurer vos variables d'environnement dans backend/.env"
    echo "   2. Changer la SECRET_KEY en production"
    echo "   3. Consulter README.md pour plus d'informations"
    echo ""
}

# Script principal
main() {
    clear
    print_header "Installation de SENInfra v1.0"
    echo ""
    
    check_requirements
    setup_env
    create_directories
    install_backend
    install_frontend
    setup_database
    show_instructions
}

# Exécuter le script
main