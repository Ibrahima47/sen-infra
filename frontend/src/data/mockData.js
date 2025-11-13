import pontsData from './pontsSenegal.json';

const normalize = (value = '') =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const REGION_BOUNDS = {
  Dakar: { lat: [14.55, 15.1], lon: [-17.65, -17.05] },
  "Thiès": { lat: [14.3, 15.5], lon: [-17.4, -16.1] },
  Diourbel: { lat: [14.2, 15.2], lon: [-16.4, -15.3] },
  "Saint-Louis": { lat: [15.8, 16.9], lon: [-16.8, -14.7] },
  Louga: { lat: [15.1, 16.6], lon: [-16.4, -14.9] },
  Matam: { lat: [15.3, 16.9], lon: [-14.4, -11.9] },
  Fatick: { lat: [13.3, 15.0], lon: [-17.3, -15.8] },
  Kaolack: { lat: [13.4, 14.6], lon: [-16.7, -15.2] },
  Kaffrine: { lat: [13.2, 14.8], lon: [-15.6, -14.0] },
  Ziguinchor: { lat: [12.2, 13.6], lon: [-16.8, -15.0] },
  Sédhiou: { lat: [12.4, 13.5], lon: [-15.4, -14.1] },
  Kolda: { lat: [12.5, 13.8], lon: [-15.3, -13.9] },
  Tambacounda: { lat: [12.5, 14.4], lon: [-14.6, -11.9] },
  Kédougou: { lat: [11.8, 13.3], lon: [-13.3, -11.2] },
};

const inferRegion = (lat, lon) => {
  return (
    Object.keys(REGION_BOUNDS).find((region) => {
      const bounds = REGION_BOUNDS[region];
      return bounds.lat[0] <= lat && lat <= bounds.lat[1] && bounds.lon[0] <= lon && lon <= bounds.lon[1];
    }) || 'Autre'
  );
};

const typeMapping = {
  autoroute: 'Autoroute',
  'route principale': 'Route principale',
  'route nationale': 'Route nationale',
  'route regionale': 'Route régionale',
  'bretelle d\'autoroute': 'Bretelle',
};

const computeRisk = (seed) => {
  const value = Math.abs(Math.sin(seed) * 100);
  return Math.round(10 + (value % 85));
};

const computeEtat = (risk) => {
  if (risk >= 70) return { etat: 'Critique', priorite: 'Haute' };
  if (risk >= 40) return { etat: 'Moyen', priorite: 'Moyenne' };
  return { etat: 'Bon', priorite: 'Basse' };
};

const computeLongueur = (seed) => Math.round((seed % 180) + 1);

const computeCosts = (longueur, risque) => `${Math.round(longueur * risque * 1.2)}M FCFA`;

const computeInspectionDates = (risk) => {
  const last = new Date();
  last.setDate(last.getDate() - (risk * 5));
  const det = new Date(last);
  det.setMonth(det.getMonth() + Math.max(6, 36 - risk));
  return {
    lastInspection: last.toISOString().slice(0, 10),
    deteriorationProbable: det.toISOString().slice(0, 10),
  };
};

const generateRoutes = () => {
  const selection = pontsData.slice(0, 200);
  return selection.map((pont, idx) => {
    const lat = pont.lat ?? 14.7;
    const lon = pont.lon ?? -17.4;
    const region = inferRegion(lat, lon);
    const type = typeMapping[pont.highway?.toLowerCase?.()] || 'Infrastructure';
    const risk = computeRisk(idx + lat + lon);
    const { etat, priorite } = computeEtat(risk);
    const longueur = computeLongueur(idx + lat);
    const { lastInspection, deteriorationProbable } = computeInspectionDates(risk);

    return {
      id: idx + 1,
      name: pont.name || `Infrastructure ${idx + 1}`,
      type,
      etat,
      risque: risk,
      priorite,
      longueur,
      lastInspection,
      latitude: lat,
      longitude: lon,
      region,
      deteriorationProbable,
      coutMaintenance: computeCosts(longueur, risk),
      images: [0, 1, 2].map((sig) => `https://source.unsplash.com/900x600/?infrastructure,${encodeURIComponent(pont.name || 'senegal')}&sig=${idx + sig}`),
    };
  });
};

export const generateInfrastructureData = () => ({
  routes: generateRoutes(),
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
