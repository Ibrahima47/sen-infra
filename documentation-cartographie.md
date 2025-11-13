# 🗺️ Nouvelle cartographie interactive SENInfra

## 1. Choix technologique
- **Leaflet + React Leaflet (open source, MIT)** : léger (<50 kB), hors connexion, aucun token API, parfaitement adapté aux cartes administratives nationales. 
- Alternative Google Maps imposait une clé payante et ne permettait pas d’héberger entièrement les tuiles. Mapbox/Here nécessitent des comptes et ajoutent une dépendance commerciale. Leaflet fonctionne offline, accepte nos propres tuiles et bénéficie d’un écosystème riche (plugins dessin, heatmaps…).

## 2. Fonctionnalités livrées
1. **Carte Leaflet en lecture seule** (`GeoMap.jsx`)
   - Fond OpenStreetMap.
   - Utilisation des données `pontsSenegal.json` croisées avec `routes` (mock API) pour obtenir coordonnées + métriques.
   - Marqueurs de type `CircleMarker` colorés selon le niveau de risque (vert <40%, orange 40-70%, rouge >70%).
   - Pop-up informative (nom, type, région, risque) et sélection d’une infrastructure au clic.

2. **Recherche / filtres synchronisés** (`Cartographie.jsx`)
   - Barre de recherche plein texte (nom + type + région) avec résultat instantané.
   - Filtres “Type” et “Région”, calculés dynamiquement sur les données disponibles.
   - Message d’état lorsqu’aucun résultat ne correspond.

3. **Carte latérale réactive**
   - Par défaut : statistiques globales (totaux, répartition par type, niveau de risque).
   - Au clic sur un marqueur : fiche détaillée (nom, type, région, risque, longueur, inspection…)
   - Slider d’images : chaque infrastructure possède désormais un tableau d’URLs (stocké dans la base) affiché sous forme de carousel.

4. **Préparation des futurs scénarios**
   - L’architecture conserve une séparation nette entre la carte (GeoMap), les données structurées et le panneau latéral, ce qui facilitera l’ajout de fonctionnalités (édition, nouveaux projets, flux IA) sans casser l’expérience lecture seule actuelle.

## 3. Données utilisées
- `frontend/src/data/pontsSenegal.json` : extraction OpenStreetMap (coordonnées précises).
- `data.routes` (mock ou API réelle) : fournit les attributs métiers (type, risque, état, priorité, images, etc.).
- Dans `Cartographie.jsx`, les deux sources sont fusionnées par nom (normalisation accent-insensitive). Si une infrastructure ne dispose pas de coordonnées, on retombe sur un point OSM proche.
- Le champ `images` est complété dynamiquement (Unsplash placeholder) lorsqu’aucune URL n’est encore fournie par l’API.

## 4. Guide d’utilisation
1. **Installer les dépendances** : `cd frontend && npm install` (Leaflet + React Leaflet).
2. **Lancer le frontend** : `npm run dev` ou `docker-compose up frontend`.
3. **Explorer la carte** :
   - Utiliser la barre de recherche et les filtres pour restreindre les infrastructures affichées.
   - Cliquer sur un marqueur pour afficher la fiche détaillée et le slider d’images.
   - Observer la couleur du marqueur pour connaître immédiatement le niveau de risque.

## 5. Hooks pour l’intégration backend
- Le modèle `Infrastructure` possède maintenant un champ `images` (liste d’URLs) exposé par les schémas Pydantic et les routes FastAPI.
- Exposer un endpoint (ex: `/infrastructures/{id}` PUT) pour mettre à jour coordonnées, attributs métiers et tableau `images`. Le composant Cartographie consommera ces données sans adaptation supplémentaire.
- Les filtres/Search fonctionnent automatiquement puisque la source de vérité reste la collection d’infrastructures fournie par l’API.

Cette refonte prépare l’intégration des futures fonctionnalités IA (recommandations spatiales, saisie de nouveaux chantiers) en offrant une cartographie totalement open source, extensible et editable. 
