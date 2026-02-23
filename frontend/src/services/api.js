import axios from 'axios';

/**
 * Client HTTP centralisé pour SENInfra.
 * Permet de basculer facilement des données mockées vers l'API réelle.
 */

const DEFAULT_BASE_URL = 'http://localhost:8000';

const normalizeBaseUrl = (value = DEFAULT_BASE_URL) =>
  value.endsWith('/') ? value.slice(0, -1) : value;

const api = axios.create({
  baseURL: `${normalizeBaseUrl(import.meta.env.VITE_API_URL)}/api`,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error?.response?.data?.detail || error.message || 'Erreur API';
    return Promise.reject(new Error(message));
  }
);

export const fetchDashboardStats = () =>
  api.get('/statistiques/dashboard').then((res) => res.data);

export const fetchInfrastructures = (params = {}) =>
  api.get('/infrastructures', { params }).then((res) => res.data);

export const fetchInfrastructure = (id) =>
  api.get(`/infrastructures/${id}`).then((res) => res.data);

export const createInfrastructure = (payload) =>
  api.post('/infrastructures', payload).then((res) => res.data);

export const updateInfrastructure = (id, payload) =>
  api.put(`/infrastructures/${id}`, payload).then((res) => res.data);

export const deleteInfrastructure = (id) => api.delete(`/infrastructures/${id}`);

export const fetchProjets = (params = {}) =>
  api.get('/projets', { params }).then((res) => res.data);

export const fetchProjet = (id) =>
  api.get(`/projets/${id}`).then((res) => res.data);

export const fetchImpactTerritorial = (params = {}) =>
  api.get('/impact-territorial', { params }).then((res) => res.data);

export const fetchTendanceDegradation = (params = {}) =>
  api.get('/tendance-degradation', { params }).then((res) => res.data);

export const fetchBudgetStats = () =>
  api.get('/statistiques/budget').then((res) => res.data);

export const fetchPredictionsMaintenance = (params = {}) =>
  api.get('/predictions/maintenance-preventive', { params }).then((res) => res.data);

export const fetchPredictionDegradation = (params) =>
  api.get('/predictions/degradation', { params }).then((res) => res.data);

export const analyzeImpactProjet = (payload) =>
  api.post('/analyse/impact-projet', payload).then((res) => res.data);

export const simulerImpactProjet = (payload) =>
  api.post('/analyse/impact-projet', payload).then((res) => res.data);

export const fetchRegionGraph = (region) =>
  api.get(`/graph/region/${encodeURIComponent(region)}`).then((res) => res.data);

export const fetchItinerary = (params) =>
  api.get('/graph/itineraire', { params }).then((res) => res.data);

export const fetchDashboardData = () =>
  api.get('/dashboard-data').then((res) => res.data);

export default {
  client: api,
  fetchDashboardStats,
  fetchInfrastructures,
  fetchInfrastructure,
  createInfrastructure,
  updateInfrastructure,
  deleteInfrastructure,
  fetchProjets,
  fetchProjet,
  fetchImpactTerritorial,
  fetchTendanceDegradation,
  fetchBudgetStats,
  fetchPredictionsMaintenance,
  fetchPredictionDegradation,
  analyzeImpactProjet,
  simulerImpactProjet,
  fetchRegionGraph,
  fetchItinerary,
  fetchDashboardData,
};
