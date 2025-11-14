/**
 * Données simulées pour le POC SENInfra
 * Ces données seront remplacées par des appels API réels
 */

export const generateInfrastructureData = () => ({
  routes: [
    {
      id: 1,
      name: 'Route Nationale 1',
      type: 'Route',
      etat: 'Bon',
      risque: 15,
      priorite: 'Basse',
      longueur: 125,
      lastInspection: '2024-09-15',
      latitude: 14.7167,
      longitude: -17.4677,
      region: 'Dakar',
      deteriorationProbable: '2027-03-15',
      coutMaintenance: '45M FCFA'
    },
    {
      id: 2,
      name: 'Autoroute Dakar-Diamniadio',
      type: 'Autoroute',
      etat: 'Moyen',
      risque: 45,
      priorite: 'Moyenne',
      longueur: 32,
      lastInspection: '2024-08-20',
      latitude: 14.7392,
      longitude: -17.2053,
      region: 'Dakar',
      deteriorationProbable: '2025-12-20',
      coutMaintenance: '320M FCFA'
    },
    {
      id: 3,
      name: 'Pont de la VDN',
      type: 'Pont',
      etat: 'Critique',
      risque: 78,
      priorite: 'Haute',
      longueur: 2.5,
      lastInspection: '2024-07-10',
      latitude: 14.7419,
      longitude: -17.4764,
      region: 'Dakar',
      deteriorationProbable: '2025-02-10',
      coutMaintenance: '1.2Mds FCFA'
    },
    {
      id: 4,
      name: 'Route Thiès-Touba',
      type: 'Route',
      etat: 'Bon',
      risque: 22,
      priorite: 'Basse',
      longueur: 89,
      lastInspection: '2024-10-01',
      latitude: 14.7886,
      longitude: -16.9260,
      region: 'Thiès',
      deteriorationProbable: '2028-06-01',
      coutMaintenance: '78M FCFA'
    },
    {
      id: 5,
      name: 'Pont de Foundiougne',
      type: 'Pont',
      etat: 'Critique',
      risque: 82,
      priorite: 'Haute',
      longueur: 1.2,
      lastInspection: '2024-06-15',
      latitude: 14.1333,
      longitude: -16.4667,
      region: 'Fatick',
      deteriorationProbable: '2025-01-15',
      coutMaintenance: '850M FCFA'
    },
    {
      id: 6,
      name: 'Aéroport International Blaise Diagne',
      type: 'Aéroport',
      etat: 'Bon',
      risque: 12,
      priorite: 'Basse',
      longueur: 3.5,
      lastInspection: '2024-10-10',
      latitude: 14.6700,
      longitude: -17.0733,
      region: 'Thiès',
      deteriorationProbable: '2029-10-10',
      coutMaintenance: '2.5Mds FCFA'
    },
    {
      id: 7,
      name: 'Port Autonome de Dakar',
      type: 'Port',
      etat: 'Moyen',
      risque: 38,
      priorite: 'Moyenne',
      longueur: 5.8,
      lastInspection: '2024-09-05',
      latitude: 14.6708,
      longitude: -17.4354,
      region: 'Dakar',
      deteriorationProbable: '2026-04-05',
      coutMaintenance: '3.8Mds FCFA'
    },
    {
      id: 8,
      name: 'Route Saint-Louis-Rosso',
      type: 'Route',
      etat: 'Critique',
      risque: 71,
      priorite: 'Haute',
      longueur: 112,
      lastInspection: '2024-07-22',
      latitude: 16.0180,
      longitude: -16.4897,
      region: 'Saint-Louis',
      deteriorationProbable: '2025-04-22',
      coutMaintenance: '890M FCFA'
    },
    {
      id: 9,
      name: 'Gare de Thiès',
      type: 'Gare',
      etat: 'Moyen',
      risque: 52,
      priorite: 'Moyenne',
      longueur: 0.5,
      lastInspection: '2024-08-12',
      latitude: 14.7886,
      longitude: -16.9260,
      region: 'Thiès',
      deteriorationProbable: '2026-01-12',
      coutMaintenance: '425M FCFA'
    },
    {
      id: 10,
      name: 'Route de Ziguinchor',
      type: 'Route',
      etat: 'Bon',
      risque: 28,
      priorite: 'Basse',
      longueur: 156,
      lastInspection: '2024-09-28',
      latitude: 12.5578,
      longitude: -16.2709,
      region: 'Ziguinchor',
      deteriorationProbable: '2027-11-28',
      coutMaintenance: '156M FCFA'
    },
    {
      id: 11,
      name: 'Pont Faidherbe',
      type: 'Pont',
      etat: 'Moyen',
      risque: 55,
      priorite: 'Moyenne',
      longueur: 0.5,
      lastInspection: '2024-08-03',
      latitude: 16.0180,
      longitude: -16.4897,
      region: 'Saint-Louis',
      deteriorationProbable: '2025-11-03',
      coutMaintenance: '680M FCFA'
    },
    {
      id: 12,
      name: 'Route Kaolack-Tambacounda',
      type: 'Route',
      etat: 'Critique',
      risque: 69,
      priorite: 'Haute',
      longueur: 198,
      lastInspection: '2024-07-18',
      latitude: 14.1500,
      longitude: -16.0800,
      region: 'Kaolack',
      deteriorationProbable: '2025-05-18',
      coutMaintenance: '1.1Mds FCFA'
    },
  ],

  projets: [
    { 
      id: 1, 
      nom: 'Réhabilitation RN2', 
      avancement: 67, 
      budget: 2.5, 
      depense: 1.8, 
      delai: 0, 
      statut: 'En cours',
      region: 'Thiès'
    },
    { 
      id: 2, 
      nom: 'Nouveau pont Saloum', 
      avancement: 34, 
      budget: 15.8, 
      depense: 6.2, 
      delai: 12, 
      statut: 'En retard',
      region: 'Fatick'
    },
    { 
      id: 3, 
      nom: 'Élargissement VDN', 
      avancement: 89, 
      budget: 8.3, 
      depense: 7.1, 
      delai: -5, 
      statut: 'En avance',
      region: 'Dakar'
    },
    { 
      id: 4, 
      nom: 'Voie express Aibd', 
      avancement: 23, 
      budget: 45.2, 
      depense: 12.8, 
      delai: 3, 
      statut: 'En cours',
      region: 'Thiès'
    },
  ],

  budgetData: [
    { categorie: 'Routes', budget: 45.2, depense: 38.7 },
    { categorie: 'Ponts', budget: 28.5, depense: 22.1 },
    { categorie: 'Ports', budget: 18.3, depense: 15.9 },
    { categorie: 'Aéroports', budget: 12.8, depense: 11.2 },
  ],

  degradationTrend: [
    { mois: 'Mai', risque: 35 },
    { mois: 'Juin', risque: 42 },
    { mois: 'Juil', risque: 48 },
    { mois: 'Août', risque: 55 },
    { mois: 'Sept', risque: 51 },
    { mois: 'Oct', risque: 58 },
  ],

  territoireImpact: [
    { region: 'Dakar', accessibilite: 85, emploi: 72, services: 90, population: 3900000 },
    { region: 'Thiès', accessibilite: 68, emploi: 54, services: 71, population: 1950000 },
    { region: 'Diourbel', accessibilite: 52, emploi: 43, services: 58, population: 1750000 },
    { region: 'Fatick', accessibilite: 45, emploi: 38, services: 49, population: 820000 },
  ],

  stats: {
    totalInfra: 1247,
    enDanger: 89,
    projetsActifs: 34,
    budgetTotal: 156.8,
  }
});

export const mockRecommendations = [
  { 
    titre: 'Pont de Foundiougne', 
    action: 'Intervention urgente', 
    cout: '850M', 
    delai: '3 mois', 
    impact: 'Critique' 
  },
  { 
    titre: 'Pont de la VDN', 
    action: 'Réparation structurelle', 
    cout: '1.2Mds', 
    delai: '5 mois', 
    impact: 'Haute' 
  },
  { 
    titre: 'Autoroute Dakar-Diamniadio', 
    action: 'Maintenance préventive', 
    cout: '450M', 
    delai: '2 mois', 
    impact: 'Moyenne' 
  },
];

// <<<<<<< HEAD
export const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
// =======
// export const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
// >>>>>>> 5748129 (cartographie données simulées)
