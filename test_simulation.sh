#!/bin/bash

# Script de test pour le module de simulation d'impact

echo "========================================="
echo "Test du Module de Simulation d'Impact"
echo "========================================="
echo ""

# Couleurs pour l'affichage
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Vérification que le backend est démarré
echo -e "${YELLOW}[1/4] Vérification du backend...${NC}"
if curl -s http://localhost:8000/docs > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Backend accessible${NC}"
else
    echo -e "${RED}✗ Backend non accessible. Veuillez le démarrer avec: cd backend && python3 main.py${NC}"
    exit 1
fi

echo ""

# Test de l'endpoint API
echo -e "${YELLOW}[2/4] Test de l'endpoint /api/analyse/impact-projet...${NC}"

RESPONSE=$(curl -s -X POST http://localhost:8000/api/analyse/impact-projet \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Test Pont de Fatick",
    "type": "pont",
    "region": "Fatick",
    "budget": 5000,
    "duree": 24,
    "superficie": 2.5
  }')

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Requête API réussie${NC}"

    # Vérification de la structure de la réponse
    if echo "$RESPONSE" | grep -q "score_global"; then
        echo -e "${GREEN}✓ Structure de réponse valide${NC}"

        # Extraction du score global
        SCORE=$(echo "$RESPONSE" | grep -o '"score_global":[0-9.]*' | cut -d':' -f2)
        echo -e "  Score global: ${GREEN}${SCORE}/100${NC}"
    else
        echo -e "${RED}✗ Structure de réponse invalide${NC}"
        echo "$RESPONSE"
        exit 1
    fi
else
    echo -e "${RED}✗ Erreur lors de la requête API${NC}"
    exit 1
fi

echo ""

# Vérification des fichiers frontend
echo -e "${YELLOW}[3/4] Vérification des composants frontend...${NC}"

FILES=(
    "frontend/src/components/SimulationImpact.jsx"
    "frontend/src/components/AnimationMath.jsx"
    "frontend/src/components/ResultatsSimulation.jsx"
)

ALL_FILES_EXIST=true
for FILE in "${FILES[@]}"; do
    if [ -f "$FILE" ]; then
        echo -e "${GREEN}✓ $FILE${NC}"
    else
        echo -e "${RED}✗ $FILE manquant${NC}"
        ALL_FILES_EXIST=false
    fi
done

if [ "$ALL_FILES_EXIST" = false ]; then
    exit 1
fi

echo ""

# Vérification de l'intégration dans App.jsx
echo -e "${YELLOW}[4/4] Vérification de l'intégration...${NC}"

if grep -q "SimulationImpact" frontend/src/app.jsx; then
    echo -e "${GREEN}✓ SimulationImpact importé dans App.jsx${NC}"
else
    echo -e "${RED}✗ SimulationImpact non importé dans App.jsx${NC}"
    exit 1
fi

if grep -q "simulation" frontend/src/components/Navigation.jsx; then
    echo -e "${GREEN}✓ Onglet Simulation ajouté à la navigation${NC}"
else
    echo -e "${RED}✗ Onglet Simulation manquant dans la navigation${NC}"
    exit 1
fi

if grep -q "simulerImpactProjet" frontend/src/services/api.js; then
    echo -e "${GREEN}✓ Fonction API simulerImpactProjet définie${NC}"
else
    echo -e "${RED}✗ Fonction API simulerImpactProjet manquante${NC}"
    exit 1
fi

echo ""
echo "========================================="
echo -e "${GREEN}✓ Tous les tests sont passés avec succès !${NC}"
echo "========================================="
echo ""
echo "Pour tester l'interface graphique :"
echo "  1. Assurez-vous que le backend tourne : cd backend && python3 main.py"
echo "  2. Lancez le frontend : cd frontend && npm run dev"
echo "  3. Accédez à : http://localhost:5173"
echo "  4. Cliquez sur l'onglet 'Simulation d'Impact'"
echo ""
