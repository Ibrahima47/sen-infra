# 🗺️ Nouvelle cartographie interactive SENInfra

## 1. Choix technologique
- **Leaflet + React Leaflet (open source, MIT)** : léger (<50 kB), hors connexion, aucun token API, parfaitement adapté aux cartes administratives nationales. 
- Alternative Google Maps imposait une clé payante et ne permettait pas d’héberger entièrement les tuiles. Mapbox/Here nécessitent des comptes et ajoutent une dépendance commerciale. Leaflet fonctionne offline, accepte nos propres tuiles et bénéficie d’un écosystème riche (plugins dessin, heatmaps…).

## 2. Fonctionnalités livrées
1. **Carte interactive indépendante** (`GeoMap.jsx`)
   - Fond OpenStreetMap.
   - Marqueurs dynamiques construits à partir de `pontsSenegal.json` (fichier issu de l’inventaire des ponts). 
   - Pop-up détaillée + suppression du point.
   - Déplacement par glisser-déposer (mise à jour immédiate des coordonnées et estimation de la région).
   - Mode « Ajout » : on clique dans la carte pour créer une nouvelle infrastructure (utile pour préparer la saisie d’un futur projet).

2. **Recherche et filtres avancés** (`Cartographie.jsx`)
   - Barre de recherche plein texte (nom).
   - Filtres par type d’infrastructure et par région (avec valeur « Toutes » pour réinitialiser).
   - Liste des types/régions alimentée dynamiquement.

3. **Carte de synthèse latérale**
   - Statistiques agrégées : total infrastructures, nombre de types.
   - Répartition par type sous forme de liste.
   - Formulaire d’édition pour l’infrastructure sélectionnée (nom, type, région, coordonnées en lecture).
   - Suppression directe depuis la carte ou la carte latérale.

4. **Interactions prêtes pour l’avenir**
   - Hooks `onAddMarker`, `onMarkerDelete`, `onMarkerDrag` prévues pour brancher l’API (création, mise à jour, suppression).
   - Possibilité de remplacer `pontsSenegal.json` par un appel API (mêmes champs : id, name, type, region, latitude, longitude).

## 3. Données utilisées
- `frontend/src/data/pontsSenegal.json` : extraction OpenStreetMap (plus de 1 300 ponts/routes). 
- Chaque entrée est normalisée (`normalizeData`) : 
  - `type` dérivé de `highway`.
  - `region` estimée via des bounding boxes (approximation suffisante pour filtrer ; remplacera plus tard par les vraies régions BD).

## 4. Guide d’utilisation
1. **Installer les dépendances** : `cd frontend && npm install` (ajoute `leaflet` et `react-leaflet`).
2. **Lancer le frontend** : `npm run dev` ou `docker-compose up frontend`.
3. **Ajouter un point** : cliquer sur « Ajouter un point » puis sur la carte. Un enregistrement « Nouvelle infrastructure » apparaît et peut être édité dans la carte latérale.
4. **Déplacer un point** : faire glisser le marqueur → lat/lon mis à jour.
5. **Supprimer** : bouton « Supprimer » dans la pop-up ou la carte latérale.

## 5. Hooks pour l’intégration backend
- Relier `handleAddMarker`, `handleMarkerDelete`, `handleSelectedUpdate`, `handleMarkerDrag` aux endpoints FastAPI (POST/PUT/DELETE infrastructures) pour persister les modifications.
- Les filtres/Search fonctionneront automatiquement puisque la source de vérité restera `markers`.

Cette refonte prépare l’intégration des futures fonctionnalités IA (recommandations spatiales, saisie de nouveaux chantiers) en offrant une cartographie totalement open source, extensible et editable. 
