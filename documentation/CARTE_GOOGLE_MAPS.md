# Intégration Google Maps - Vue Cartographique des Infrastructures

## 📍 Fonctionnalités Implémentées

La vue cartographique de SENInfra affiche maintenant une carte interactive Google Maps avec toutes les infrastructures du Sénégal.

### ✨ Caractéristiques principales

#### 1. **Carte Google Maps Intégrée**
- Carte centrée sur Dakar, Sénégal
- Vue d'ensemble du territoire sénégalais
- Zoom et navigation disponibles

#### 2. **12 Infrastructures Géolocalisées**
Chaque infrastructure possède :
- ✅ Coordonnées GPS (latitude/longitude)
- ✅ Type (Route, Pont, Port, Aéroport, Gare, Autoroute)
- ✅ Niveau de risque (pourcentage)
- ✅ État actuel (Bon, Moyen, Critique)
- ✅ **Prédiction de détérioration** (date estimée)
- ✅ **Coût de maintenance estimé**
- ✅ Région administrative
- ✅ Priorité d'intervention

#### 3. **Affichage des Informations**
Lorsque vous **cliquez sur une infrastructure** dans la liste latérale, vous voyez :

📍 **Coordonnées GPS**
- Latitude et longitude précises

⚠️ **Détérioration Probable**
- Date estimée de détérioration
- Prédiction basée sur l'IA et l'historique

💰 **Coût de Maintenance**
- Budget estimé pour la réparation/maintenance

📋 **Détails Techniques**
- Longueur de l'infrastructure
- Date de dernière inspection
- Niveau de priorité (Haute/Moyenne/Basse)

#### 4. **Code Couleur Intuitif**
- 🟢 **Vert** : État bon (risque < 40%)
- 🟡 **Ambre** : État moyen (risque 40-70%)
- 🔴 **Rouge** : État critique (risque > 70%)

## 🎯 Comment Utiliser

### Mode Simple (Actuellement Actif)
1. Ouvrez l'onglet **"Cartographie"**
2. La carte Google Maps s'affiche avec une vue du Sénégal
3. Sur la droite, vous voyez la **liste de toutes les infrastructures**
4. **Cliquez sur une infrastructure** pour voir tous les détails :
   - Informations de base (toujours visibles)
   - Détails avancés (affichés au clic)
5. L'infrastructure sélectionnée est **mise en évidence** avec un contour bleu

### Mode Interactif (Avec Clé API)
Si vous ajoutez une clé API Google Maps :
1. Des **marqueurs colorés** apparaissent directement sur la carte
2. Cliquez sur un marqueur pour voir une **InfoWindow détaillée**
3. Les marqueurs utilisent le même code couleur (vert/ambre/rouge)

## 🔧 Configuration (Optionnel)

### Obtenir une Clé API Google Maps

Pour activer le mode interactif complet avec marqueurs sur la carte :

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/google/maps-apis)
2. Créez un nouveau projet ou sélectionnez-en un
3. Activez l'API **"Maps JavaScript API"**
4. Créez une clé API
5. Ajoutez la clé dans le fichier `MapView.jsx` :

```javascript
const GOOGLE_MAPS_API_KEY = 'VOTRE_CLE_API_ICI';
```

**Note :** Le mode iframe fonctionne parfaitement sans clé API !

## 📊 Infrastructures Disponibles

| ID | Nom | Type | Région | Risque | État |
|----|-----|------|--------|--------|------|
| 1 | Route Nationale 1 | Route | Dakar | 15% | Bon |
| 2 | Autoroute Dakar-Diamniadio | Autoroute | Dakar | 45% | Moyen |
| 3 | Pont de la VDN | Pont | Dakar | 78% | Critique |
| 4 | Route Thiès-Touba | Route | Thiès | 22% | Bon |
| 5 | Pont de Foundiougne | Pont | Fatick | 82% | Critique |
| 6 | Aéroport International Blaise Diagne | Aéroport | Thiès | 12% | Bon |
| 7 | Port Autonome de Dakar | Port | Dakar | 38% | Moyen |
| 8 | Route Saint-Louis-Rosso | Route | Saint-Louis | 71% | Critique |
| 9 | Gare de Thiès | Gare | Thiès | 52% | Moyen |
| 10 | Route de Ziguinchor | Route | Ziguinchor | 28% | Bon |
| 11 | Pont Faidherbe | Pont | Saint-Louis | 55% | Moyen |
| 12 | Route Kaolack-Tambacounda | Route | Kaolack | 69% | Critique |

## 🎨 Personnalisation

### Ajouter une Nouvelle Infrastructure

Éditez le fichier `seninfra/frontend/src/data/mockData.js` :

```javascript
{
  id: 13,
  name: 'Nom de l\'infrastructure',
  type: 'Route|Pont|Port|Aéroport|Gare',
  etat: 'Bon|Moyen|Critique',
  risque: 0-100,
  priorite: 'Basse|Moyenne|Haute',
  longueur: 123.4,
  lastInspection: '2024-10-28',
  latitude: 14.xxxx,   // Coordonnées GPS
  longitude: -17.xxxx, // Coordonnées GPS
  region: 'Nom de la région',
  deteriorationProbable: '2026-06-15',
  coutMaintenance: '500M FCFA'
}
```

### Trouver des Coordonnées GPS

1. Allez sur [Google Maps](https://maps.google.com)
2. Faites un clic droit sur l'emplacement
3. Cliquez sur les coordonnées pour les copier
4. Format : `latitude, longitude`

## 🚀 Améliorations Futures

- [ ] Clustering de marqueurs pour les zones denses
- [ ] Filtres par type d'infrastructure
- [ ] Filtres par niveau de risque
- [ ] Calcul d'itinéraires entre infrastructures
- [ ] Export des données cartographiques en PDF
- [ ] Vue satellite / terrain
- [ ] Heatmap des zones à risque
- [ ] Intégration avec les données temps réel

## 📝 Notes Techniques

- **Bibliothèque utilisée :** `@react-google-maps/api`
- **Framework :** React 18 + Vite
- **Styling :** TailwindCSS + DaisyUI
- **Mode par défaut :** iframe (aucune clé API nécessaire)
- **Compatibilité :** Chrome, Firefox, Safari, Edge

## 🐛 Dépannage

**Problème : La carte ne s'affiche pas**
- Vérifiez votre connexion Internet
- Assurez-vous que JavaScript est activé

**Problème : Les marqueurs ne s'affichent pas**
- Mode iframe : c'est normal, utilisez la liste latérale
- Mode API : vérifiez votre clé API Google Maps

**Problème : Informations manquantes**
- Vérifiez que les données dans `mockData.js` sont complètes
- Assurez-vous que tous les champs sont renseignés

## 📧 Support

Pour toute question ou problème, consultez la documentation principale du projet ou contactez l'équipe de développement.

---

**Version :** 1.0
**Dernière mise à jour :** Octobre 2024
**Auteur :** Équipe SENInfra
