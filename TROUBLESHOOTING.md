# 🔧 Guide de Dépannage - Module de Simulation d'Impact

## Problèmes Résolus

### ✅ Problème 1 : Erreur JSX `jsx="true"` invalide

**Erreur :**
```
Warning: Received 'true' for a non-boolean attribute 'jsx'
```

**Cause :**
La balise `<style jsx>` est spécifique à Next.js et n'est pas supportée en React standard.

**Solution Appliquée :**
Changement de `<style jsx>` à `<style>` dans [AnimationMath.jsx](frontend/src/components/AnimationMath.jsx:252)

**Avant :**
```jsx
<style jsx>{`
  @keyframes slide-up { ... }
`}</style>
```

**Après :**
```jsx
<style>
  {`
  @keyframes slide-up { ... }
  `}
</style>
```

---

### ✅ Problème 2 : Erreur CORS

**Erreur :**
```
Access to XMLHttpRequest at 'http://172.23.0.1:5173/src/app.jsx:19:37' has been blocked by CORS policy
```

**Cause :**
Le backend n'autorisait pas les requêtes depuis l'IP `172.23.0.1` (IP Docker ou réseau local).

**Solution Appliquée :**
Mise à jour de la configuration CORS dans [backend/.env](backend/.env:28)

**Avant :**
```bash
CORS_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:8080
```

**Après :**
```bash
CORS_ORIGINS=*
```

**Note :** En production, il faudra restreindre à des origines spécifiques pour la sécurité.

---

## Autres Problèmes Potentiels

### ❌ Backend non accessible

**Symptômes :**
- Erreur `ERR_CONNECTION_REFUSED`
- Message "Network Error"
- Timeout de requête

**Vérifications :**

1. **Backend démarré ?**
```bash
cd backend
python3 main.py
# Devrait afficher : Uvicorn running on http://0.0.0.0:8000
```

2. **Port 8000 libre ?**
```bash
lsof -i :8000
# ou
netstat -tuln | grep 8000
```

3. **Backend accessible ?**
```bash
curl http://localhost:8000/health
# Devrait retourner : {"status":"healthy","version":"1.0.0"}
```

**Solutions :**
- Démarrer le backend : `cd backend && python3 main.py`
- Tuer le processus sur port 8000 : `kill -9 $(lsof -t -i:8000)`
- Changer le port dans `.env` : `API_PORT=8001`

---

### ❌ Frontend ne démarre pas

**Symptômes :**
- Erreur `npm run dev` échoue
- Module non trouvé
- Erreur de build

**Vérifications :**

1. **Dépendances installées ?**
```bash
cd frontend
npm install
```

2. **Node version correcte ?**
```bash
node --version
# Devrait être >= 18.0.0
```

3. **Port 5173 libre ?**
```bash
lsof -i :5173
```

**Solutions :**
- Installer les dépendances : `npm install`
- Mettre à jour Node.js : `nvm install 18` ou télécharger depuis nodejs.org
- Tuer le processus : `kill -9 $(lsof -t -i:5173)`
- Nettoyer cache : `rm -rf node_modules package-lock.json && npm install`

---

### ❌ Animation ne s'affiche pas

**Symptômes :**
- Formulaire → Résultats directement sans animation
- Écran blanc pendant 3 secondes
- Animation coupée

**Vérifications :**

1. **Console du navigateur (F12)**
Chercher les erreurs JavaScript

2. **CSS chargé ?**
Vérifier que TailwindCSS et DaisyUI sont actifs

3. **État de l'animation**
```javascript
// Dans AnimationMath.jsx, vérifier :
console.log('Animation montée', formulas.length);
```

**Solutions :**
- Recharger la page (Ctrl+Shift+R)
- Vider le cache : DevTools → Application → Clear Storage
- Vérifier imports : `import AnimationMath from './AnimationMath'`

---

### ❌ Graphiques ne s'affichent pas

**Symptômes :**
- Espace vide où devraient être les graphiques
- Erreur "Recharts is not defined"

**Vérifications :**

1. **Recharts installé ?**
```bash
cd frontend
npm list recharts
# Devrait afficher : recharts@2.10.3
```

2. **Console du navigateur**
Chercher erreurs liées à Recharts

**Solutions :**
- Installer Recharts : `npm install recharts`
- Réinstaller : `npm uninstall recharts && npm install recharts@2.10.3`
- Vérifier imports dans [ResultatsSimulation.jsx](frontend/src/components/ResultatsSimulation.jsx:1)

---

### ❌ Erreur de validation API

**Symptômes :**
```
422 Unprocessable Entity
{"detail": [{"loc": ["body", "nom"], "msg": "field required"}]}
```

**Cause :**
Champs manquants ou invalides dans le formulaire

**Vérifications :**

1. **Tous les champs remplis ?**
- Nom du projet ✓
- Type d'infrastructure ✓
- Région ✓
- Budget (> 0) ✓
- Durée (> 0) ✓
- Superficie (> 0) ✓

2. **Types de données corrects ?**
```javascript
{
  nom: "string",          // Texte
  type: "string",         // Sélection
  region: "string",       // Sélection
  budget: 5000,           // Nombre (pas de texte)
  duree: 24,              // Nombre entier
  superficie: 2.5         // Nombre décimal
}
```

**Solutions :**
- Remplir tous les champs
- Vérifier les valeurs numériques (pas de lettres)
- Consulter l'API docs : http://localhost:8000/docs

---

### ❌ Base de données non connectée

**Symptômes :**
```
sqlalchemy.exc.OperationalError: could not connect to server
```

**Vérifications :**

1. **PostgreSQL démarré ?**
```bash
sudo systemctl status postgresql
# ou
pg_isready
```

2. **Credentials corrects ?**
Vérifier [backend/.env](backend/.env:6)
```bash
DATABASE_URL=postgresql://seninfra_user:seninfra_pass@localhost:5432/seninfra_db
```

3. **Base de données existe ?**
```bash
psql -U seninfra_user -d seninfra_db -c "SELECT 1"
```

**Solutions :**
- Démarrer PostgreSQL : `sudo systemctl start postgresql`
- Créer la base : `cd backend && python3 init_db.py`
- Utiliser Docker : `docker-compose up -d postgres`

---

## Commandes Utiles

### Redémarrage Complet

```bash
# 1. Arrêter tout
Ctrl+C dans les terminaux backend et frontend

# 2. Nettoyer
cd backend
rm -rf __pycache__ logs/*
cd ../frontend
rm -rf .vite dist

# 3. Redémarrer
# Terminal 1
cd backend && python3 main.py

# Terminal 2
cd frontend && npm run dev
```

### Vérification Santé Système

```bash
# Backend
curl http://localhost:8000/health

# API Simulation
curl -X POST http://localhost:8000/api/analyse/impact-projet \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Test",
    "type": "pont",
    "region": "Dakar",
    "budget": 1000,
    "duree": 12,
    "superficie": 1.0
  }'

# Frontend
curl http://localhost:5173
```

### Logs en Temps Réel

```bash
# Backend
cd backend
tail -f logs/seninfra.log

# Frontend (dans le navigateur)
F12 → Console
```

---

## Checklist Avant de Demander de l'Aide

- [ ] Backend démarré et accessible (`curl http://localhost:8000/health`)
- [ ] Frontend démarré (`http://localhost:5173` accessible)
- [ ] CORS configuré (`CORS_ORIGINS=*` dans .env)
- [ ] Tous les champs du formulaire remplis
- [ ] Console navigateur vérifiée (F12)
- [ ] Dépendances installées (`npm install` dans frontend)
- [ ] Base de données connectée (si applicable)
- [ ] Cache vidé (Ctrl+Shift+R)

---

## Logs d'Erreur Utiles

Lors d'un signalement de bug, fournir :

1. **Erreur Console Navigateur** (F12 → Console)
2. **Erreur Backend** (Terminal backend ou `logs/seninfra.log`)
3. **Requête Network** (F12 → Network → Clic sur requête → Preview)
4. **Configuration** :
   - Version Node : `node --version`
   - Version Python : `python3 --version`
   - Système d'exploitation

---

## Ressources

- **Documentation API** : http://localhost:8000/docs
- **Guide Utilisateur** : [GUIDE_SIMULATION.md](GUIDE_SIMULATION.md)
- **Documentation Technique** : [SIMULATION_IMPACT.md](SIMULATION_IMPACT.md)
- **Script de Test** : `./test_simulation.sh`

---

**Dernière mise à jour :** 11 Novembre 2025

Si le problème persiste, ouvrir une issue avec les logs complets.
