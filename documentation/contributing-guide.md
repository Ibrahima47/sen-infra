# 🤝 Guide de contribution - SENInfra

Merci de votre intérêt pour contribuer à SENInfra ! Ce document vous guidera dans le processus de contribution.

---

## 📋 Table des matières

1. [Code de conduite](#code-de-conduite)
2. [Comment contribuer](#comment-contribuer)
3. [Processus de développement](#processus-de-développement)
4. [Standards de code](#standards-de-code)
5. [Tests](#tests)
6. [Documentation](#documentation)
7. [Processus de revue](#processus-de-revue)

---

## 📜 Code de conduite

En participant à ce projet, vous acceptez de respecter notre code de conduite :

- Soyez respectueux et professionnel
- Acceptez les critiques constructives
- Concentrez-vous sur ce qui est meilleur pour la communauté
- Faites preuve d'empathie envers les autres membres

---

## 🚀 Comment contribuer

### Types de contributions

Nous acceptons plusieurs types de contributions :

- 🐛 **Correction de bugs**
- ✨ **Nouvelles fonctionnalités**
- 📝 **Amélioration de la documentation**
- 🎨 **Améliorations UI/UX**
- ⚡ **Optimisations de performance**
- 🧪 **Ajout de tests**

### Avant de commencer

1. **Vérifiez les issues existantes** pour éviter les doublons
2. **Discutez des changements majeurs** en créant d'abord une issue
3. **Lisez la documentation** du projet

---

## 💻 Processus de développement

### 1. Fork et Clone

```bash
# Fork le repository sur GitHub
# Puis cloner votre fork
git clone https://github.com/votre-username/seninfra.git
cd seninfra
```

### 2. Configuration de l'environnement

```bash
# Installation rapide
./setup.sh

# Ou avec Make
make install
```

### 3. Créer une branche

```bash
# Créer une branche depuis main
git checkout -b feature/ma-nouvelle-fonctionnalite

# Ou pour un bug fix
git checkout -b fix/correction-bug-xyz
```

### 4. Faire vos modifications

Travaillez sur votre branche en suivant nos [standards de code](#standards-de-code).

### 5. Tester vos modifications

```bash
# Tests backend
cd backend
pytest

# Tests frontend
cd frontend
npm test

# Ou avec Make
make test
```

### 6. Commit

Suivez les conventions de commit :

```bash
git add .
git commit -m "type: description concise

Description détaillée si nécessaire.

Fixes #123"
```

**Types de commit :**
- `feat:` Nouvelle fonctionnalité
- `fix:` Correction de bug
- `docs:` Documentation
- `style:` Formatage, point-virgules manquants, etc.
- `refactor:` Refactoring de code
- `test:` Ajout de tests
- `chore:` Maintenance, dépendances

### 7. Push et Pull Request

```bash
# Push vers votre fork
git push origin feature/ma-nouvelle-fonctionnalite

# Créer une Pull Request sur GitHub
```

---

## 📏 Standards de code

### Python (Backend)

```python
# Suivre PEP 8
# Utiliser Black pour le formatage
black .

# Linting avec Pylint
pylint main.py

# Type hints recommandés
def get_infrastructure(infra_id: int) -> Infrastructure:
    pass
```

**Conventions :**
- Noms de fichiers : `snake_case.py`
- Noms de classes : `PascalCase`
- Noms de fonctions/variables : `snake_case`
- Constantes : `SCREAMING_SNAKE_CASE`
- Docstrings pour toutes les fonctions publiques

### JavaScript/React (Frontend)

```javascript
// Utiliser ESLint
npm run lint

// Prettier pour le formatage
npm run format

// Conventions
// Composants: PascalCase
const Dashboard = () => { ... };

// Fonctions/variables: camelCase
const getUserData = () => { ... };

// Constantes: SCREAMING_SNAKE_CASE
const API_BASE_URL = '...';
```

**Bonnes pratiques React :**
- Composants fonctionnels avec Hooks
- Props destructurées
- PropTypes ou TypeScript
- Noms descriptifs
- Un composant par fichier

### SQL

```sql
-- Noms de tables: pluriel, snake_case
CREATE TABLE infrastructures (...);

-- Noms de colonnes: snake_case
CREATE TABLE projets (
    date_debut DATE,
    budget_total FLOAT
);
```

---

## 🧪 Tests

### Backend

```python
# Tests unitaires avec pytest
def test_get_infrastructure():
    """Test de récupération d'une infrastructure"""
    response = client.get("/api/infrastructures/1")
    assert response.status_code == 200
    assert response.json()["name"] == "Route Nationale 1"

# Couverture minimum: 80%
pytest --cov=. --cov-report=html
```

### Frontend

```javascript
// Tests avec Vitest
import { render, screen } from '@testing-library/react';
import Dashboard from './Dashboard';

test('affiche le titre du dashboard', () => {
  render(<Dashboard />);
  expect(screen.getByText(/Tableau de bord/i)).toBeInTheDocument();
});
```

### Tests requis

- ✅ Tests unitaires pour nouvelles fonctions
- ✅ Tests d'intégration pour nouveaux endpoints
- ✅ Tests de composants pour nouveau UI
- ⚠️ Tests E2E pour flux critiques (optionnel)

---

## 📚 Documentation

### Code

```python
def predict_degradation(infra_id: int, horizon: int) -> dict:
    """
    Prédit la dégradation future d'une infrastructure.
    
    Args:
        infra_id (int): ID de l'infrastructure
        horizon (int): Horizon de prédiction en mois
    
    Returns:
        dict: Prédictions avec risques et recommandations
    
    Raises:
        ValueError: Si l'horizon est invalide
    
    Example:
        >>> predict_degradation(1, 6)
        {'predictions': [...], 'recommandation': '...'}
    """
    pass
```

### API

- Documenter tous les endpoints
- Ajouter des exemples de requêtes/réponses
- Spécifier les codes d'erreur

### README

- Mettre à jour si vous ajoutez des dépendances
- Documenter les nouvelles variables d'environnement
- Ajouter des captures d'écran pour UI

---

## 🔍 Processus de revue

### Checklist avant PR

- [ ] Code formaté et lint passé
- [ ] Tests ajoutés et passant
- [ ] Documentation mise à jour
- [ ] Changements testés localement
- [ ] Pas de secrets ou credentials dans le code
- [ ] Commits propres et descriptifs

### Template de Pull Request

```markdown
## Description
Brève description des changements

## Type de changement
- [ ] 🐛 Bug fix
- [ ] ✨ Nouvelle fonctionnalité
- [ ] 📝 Documentation
- [ ] ⚡ Performance

## Tests effectués
- [ ] Tests unitaires
- [ ] Tests manuels
- [ ] Tests sur plusieurs navigateurs

## Captures d'écran (si UI)
[Ajoutez des captures]

## Checklist
- [ ] Code lint
- [ ] Tests passent
- [ ] Documentation à jour
```

### Ce qui sera vérifié

1. **Qualité du code**
   - Respect des standards
   - Pas de code dupliqué
   - Commentaires pertinents

2. **Fonctionnalité**
   - Fonctionne comme prévu
   - Pas de régression
   - Edge cases gérés

3. **Tests**
   - Couverture suffisante
   - Tests significatifs
   - Tests passent

4. **Documentation**
   - Code documenté
   - README à jour si nécessaire
   - API documentée

---

## 🎯 Priorités actuelles

Consultez les [Issues GitHub](https://github.com/ministere-infra-senegal/seninfra/issues) pour :

- 🔥 **High Priority** : Bugs critiques
- ⭐ **Good First Issue** : Bon pour débuter
- 🚀 **Enhancement** : Nouvelles fonctionnalités
- 📖 **Documentation** : Améliorations doc

---

## ❓ Questions

Si vous avez des questions :

1. Consultez la [documentation](README.md)
2. Recherchez dans les [issues existantes](https://github.com/ministere-infra-senegal/seninfra/issues)
3. Créez une nouvelle issue avec le tag `question`
4. Contactez-nous : dev@seninfra.sn

---

## 🙏 Remerciements

Merci de contribuer à l'amélioration des infrastructures au Sénégal ! 🇸🇳

Chaque contribution, petite ou grande, fait la différence.

---

**Dernière mise à jour** : Octobre 2025