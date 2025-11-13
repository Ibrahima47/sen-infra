import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import Cartographie from './components/Cartographie';
import Predictif from './components/Predictif';
import Projets from './components/Projets';
import Territoire from './components/Territoire';
import { generateInfrastructureData } from './data/mockData';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(generateInfrastructureData());
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100" data-theme="light">
      <Header />
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="container mx-auto px-6 py-8">
        {activeTab === 'dashboard' && <Dashboard data={data} />}
        {activeTab === 'carte' && <Cartographie data={data} />}
        {activeTab === 'predictif' && <Predictif data={data} />}
        {activeTab === 'projets' && <Projets data={data} />}
        {activeTab === 'territoire' && <Territoire data={data} />}
      </main>

      <Footer />
    </div>
  );
};

export default App;

// Ancien code commenté pour référence
/*
const generateInfrastructureData = () => ({
  routes: [
    { id: 1, name: 'Route Nationale 1', etat: 'Bon', risque: 15, priorite: 'Basse', longueur: 125, lastInspection: '2024-09-15' },
    { id: 2, name: 'Autoroute Dakar-Diamniadio', etat: 'Moyen', risque: 45, priorite: 'Moyenne', longueur: 32, lastInspection: '2024-08-20' },
    { id: 3, name: 'Pont de la VDN', etat: 'Critique', risque: 78, priorite: 'Haute', longueur: 2.5, lastInspection: '2024-07-10' },
    { id: 4, name: 'Route Thiès-Touba', etat: 'Bon', risque: 22, priorite: 'Basse', longueur: 89, lastInspection: '2024-10-01' },
    { id: 5, name: 'Pont de Foundiougne', etat: 'Critique', risque: 82, priorite: 'Haute', longueur: 1.2, lastInspection: '2024-06-15' },
  ],
  projets: [
    { id: 1, nom: 'Réhabilitation RN2', avancement: 67, budget: 2.5, depense: 1.8, delai: 0, statut: 'En cours' },
    { id: 2, nom: 'Nouveau pont Saloum', avancement: 34, budget: 15.8, depense: 6.2, delai: 12, statut: 'En retard' },
    { id: 3, nom: 'Élargissement VDN', avancement: 89, budget: 8.3, depense: 7.1, delai: -5, statut: 'En avance' },
    { id: 4, nom: 'Voie express Aibd', avancement: 23, budget: 45.2, depense: 12.8, delai: 3, statut: 'En cours' },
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
    { region: 'Dakar', accessibilite: 85, emploi: 72, services: 90 },
    { region: 'Thiès', accessibilite: 68, emploi: 54, services: 71 },
    { region: 'Diourbel', accessibilite: 52, emploi: 43, services: 58 },
    { region: 'Fatick', accessibilite: 45, emploi: 38, services: 49 },
  ],
  stats: {
    totalInfra: 1247,
    enDanger: 89,
    projetsActifs: 34,
    budgetTotal: 156.8,
  }
});

// Composant carte simplifiée
const MapView = ({ infrastructures }) => (
  <div className="relative bg-gradient-to-br from-slate-700 to-slate-900 rounded-lg h-96 overflow-hidden">
    <div className="absolute inset-0 opacity-20">
      <svg className="w-full h-full" viewBox="0 0 400 300">
        <path d="M 50 150 Q 150 100 200 150 T 350 150" stroke="#60a5fa" strokeWidth="3" fill="none" />
        <path d="M 100 50 L 300 50 L 300 250 L 100 250 Z" stroke="#34d399" strokeWidth="2" fill="none" opacity="0.3" />
        <circle cx="200" cy="150" r="8" fill="#f59e0b" />
        <circle cx="150" cy="120" r="6" fill="#ef4444" />
        <circle cx="280" cy="160" r="6" fill="#10b981" />
      </svg>
    </div>
    <div className="absolute top-4 left-4 bg-slate-800/90 backdrop-blur-sm p-3 rounded-lg">
      <h3 className="text-sm font-semibold text-slate-200 mb-2">Légende</h3>
      <div className="space-y-1 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-slate-300">État bon</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <span className="text-slate-300">État moyen</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-slate-300">État critique</span>
        </div>
      </div>
    </div>
    <div className="absolute bottom-4 right-4 space-y-2">
      {infrastructures.slice(0, 3).map(infra => (
        <div key={infra.id} className="bg-slate-800/90 backdrop-blur-sm px-3 py-2 rounded-lg text-xs">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              infra.risque > 70 ? 'bg-red-500' : infra.risque > 40 ? 'bg-amber-500' : 'bg-green-500'
            }`}></div>
            <span className="text-slate-200 font-medium">{infra.name}</span>
          </div>
          <div className="text-slate-400 mt-1">Risque: {infra.risque}%</div>
        </div>
      ))}
    </div>
  </div>
);

// Composant principal
const SENInfra = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(generateInfrastructureData());
  }, []);

  if (!data) return <div className="flex items-center justify-center h-screen"><span className="loading loading-spinner loading-lg"></span></div>;

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100" data-theme="light">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <Activity className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">SENInfra</h1>
                <p className="text-sm text-blue-100">Optimisation intelligente des infrastructures</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-blue-100">Ministère des Infrastructures</div>
                <div className="text-sm font-semibold">République du Sénégal</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-6">
          <div className="flex gap-1">
            {[
              { id: 'dashboard', label: 'Tableau de bord', icon: Activity },
              { id: 'carte', label: 'Cartographie', icon: MapPin },
              { id: 'predictif', label: 'Analyse prédictive', icon: TrendingUp },
              { id: 'projets', label: 'Suivi projets', icon: Clock },
              { id: 'territoire', label: 'Impact territorial', icon: DollarSign },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-blue-600 hover:border-blue-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <main className="container mx-auto px-6 py-8">
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* StatsCards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg">
                <div className="card-body">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">Total Infrastructures</p>
                      <h3 className="text-3xl font-bold mt-2">{data.stats.totalInfra}</h3>
                    </div>
                    <div className="bg-white/20 p-3 rounded-lg">
                      <Activity className="w-6 h-6" />
                    </div>
                  </div>
                  <p className="text-xs text-blue-100 mt-3">Réseaux routiers, ponts, ports, aéroports</p>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg">
                <div className="card-body">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-red-100 text-sm font-medium">Infrastructures à risque</p>
                      <h3 className="text-3xl font-bold mt-2">{data.stats.enDanger}</h3>
                    </div>
                    <div className="bg-white/20 p-3 rounded-lg">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                  </div>
                  <p className="text-xs text-red-100 mt-3">Intervention prioritaire requise</p>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg">
                <div className="card-body">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-green-100 text-sm font-medium">Projets actifs</p>
                      <h3 className="text-3xl font-bold mt-2">{data.stats.projetsActifs}</h3>
                    </div>
                    <div className="bg-white/20 p-3 rounded-lg">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                  </div>
                  <p className="text-xs text-green-100 mt-3">En cours d'exécution</p>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-lg">
                <div className="card-body">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-amber-100 text-sm font-medium">Budget total (Mds FCFA)</p>
                      <h3 className="text-3xl font-bold mt-2">{data.stats.budgetTotal}</h3>
                    </div>
                    <div className="bg-white/20 p-3 rounded-lg">
                      <DollarSign className="w-6 h-6" />
                    </div>
                  </div>
                  <p className="text-xs text-amber-100 mt-3">Investissements 2025</p>
                </div>
              </div>
            </div>

            {/* Graphiques principaux */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card bg-white shadow-lg">
                <div className="card-body">
                  <h3 className="card-title text-slate-800 mb-4">Tendance de dégradation</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={data.degradationTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="mois" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                      <Line type="monotone" dataKey="risque" stroke="#ef4444" strokeWidth={3} dot={{ fill: '#ef4444', r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card bg-white shadow-lg">
                <div className="card-body">
                  <h3 className="card-title text-slate-800 mb-4">Répartition budgétaire</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.budgetData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="categorie" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                      <Legend />
                      <Bar dataKey="budget" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="depense" fill="#10b981" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Alertes prioritaires */}
            <div className="card bg-white shadow-lg">
              <div className="card-body">
                <h3 className="card-title text-slate-800 mb-4">Alertes et interventions prioritaires</h3>
                <div className="space-y-3">
                  {data.routes.filter(r => r.risque > 70).map(route => (
                    <div key={route.id} className="alert alert-error shadow-md">
                      <AlertTriangle className="w-5 h-5" />
                      <div className="flex-1">
                        <h4 className="font-semibold">{route.name}</h4>
                        <p className="text-sm opacity-80">Risque: {route.risque}% - Inspection: {route.lastInspection}</p>
                      </div>
                      <button className="btn btn-sm btn-ghost">Détails</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cartographie */}
        {activeTab === 'carte' && (
          <div className="space-y-6">
            <div className="card bg-white shadow-lg">
              <div className="card-body">
                <h3 className="card-title text-slate-800 mb-4">Vue cartographique des infrastructures</h3>
                <MapView infrastructures={data.routes} />
              </div>
            </div>

            <div className="card bg-white shadow-lg">
              <div className="card-body">
                <h3 className="card-title text-slate-800 mb-4">Liste des infrastructures</h3>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Infrastructure</th>
                        <th>État</th>
                        <th>Risque</th>
                        <th>Priorité</th>
                        <th>Longueur (km)</th>
                        <th>Dernière inspection</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.routes.map(route => (
                        <tr key={route.id} className="hover">
                          <td className="font-medium">{route.name}</td>
                          <td>
                            <span className={`badge ${
                              route.etat === 'Bon' ? 'badge-success' :
                              route.etat === 'Moyen' ? 'badge-warning' :
                              'badge-error'
                            }`}>
                              {route.etat}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <progress className={`progress w-20 ${
                                route.risque > 70 ? 'progress-error' :
                                route.risque > 40 ? 'progress-warning' :
                                'progress-success'
                              }`} value={route.risque} max="100"></progress>
                              <span className="text-sm">{route.risque}%</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge badge-outline ${
                              route.priorite === 'Haute' ? 'badge-error' :
                              route.priorite === 'Moyenne' ? 'badge-warning' :
                              'badge-success'
                            }`}>
                              {route.priorite}
                            </span>
                          </td>
                          <td>{route.longueur}</td>
                          <td className="text-sm text-slate-600">{route.lastInspection}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analyse prédictive */}
        {activeTab === 'predictif' && (
          <div className="space-y-6">
            <div className="card bg-white shadow-lg">
              <div className="card-body">
                <h3 className="card-title text-slate-800 mb-4">Modèle prédictif de dégradation</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={data.degradationTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="mois" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                        <Line type="monotone" dataKey="risque" stroke="#ef4444" strokeWidth={3} name="Risque moyen" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-3">Prédictions à 6 mois</h4>
                    <div className="space-y-3">
                      <div className="stat bg-red-50 rounded-lg">
                        <div className="stat-title text-red-800">Infrastructures critiques</div>
                        <div className="stat-value text-red-600">+23%</div>
                        <div className="stat-desc text-red-700">Sans intervention</div>
                      </div>
                      <div className="stat bg-amber-50 rounded-lg">
                        <div className="stat-title text-amber-800">Coût estimé maintenance</div>
                        <div className="stat-value text-amber-600">12.3 Mds</div>
                        <div className="stat-desc text-amber-700">FCFA sur 6 mois</div>
                      </div>
                      <div className="stat bg-green-50 rounded-lg">
                        <div className="stat-title text-green-800">Économie potentielle</div>
                        <div className="stat-value text-green-600">4.7 Mds</div>
                        <div className="stat-desc text-green-700">Avec maintenance préventive</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card bg-white shadow-lg">
              <div className="card-body">
                <h3 className="card-title text-slate-800 mb-4">Recommandations IA</h3>
                <div className="space-y-4">
                  {[
                    { titre: 'Pont de Foundiougne', action: 'Intervention urgente', cout: '850M', delai: '3 mois', impact: 'Critique' },
                    { titre: 'Pont de la VDN', action: 'Réparation structurelle', cout: '1.2Mds', delai: '5 mois', impact: 'Haute' },
                    { titre: 'Autoroute Dakar-Diamniadio', action: 'Maintenance préventive', cout: '450M', delai: '2 mois', impact: 'Moyenne' },
                  ].map((rec, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-slate-800">{rec.titre}</h4>
                          <p className="text-sm text-slate-600 mt-1">{rec.action}</p>
                        </div>
                        <span className={`badge ${
                          rec.impact === 'Critique' ? 'badge-error' :
                          rec.impact === 'Haute' ? 'badge-warning' :
                          'badge-info'
                        }`}>
                          {rec.impact}
                        </span>
                      </div>
                      <div className="flex gap-6 mt-3 text-sm">
                        <div>
                          <span className="text-slate-500">Coût:</span>
                          <span className="ml-2 font-semibold text-slate-700">{rec.cout} FCFA</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Délai:</span>
                          <span className="ml-2 font-semibold text-slate-700">{rec.delai}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Suivi projets */}
        {activeTab === 'projets' && (
          <div className="space-y-6">
            <div className="card bg-white shadow-lg">
              <div className="card-body">
                <h3 className="card-title text-slate-800 mb-4">Projets en cours</h3>
                <div className="space-y-4">
                  {data.projets.map(projet => (
                    <div key={projet.id} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-slate-800">{projet.nom}</h4>
                          <p className="text-sm text-slate-600">Budget: {projet.budget} Mds FCFA</p>
                        </div>
                        <span className={`badge ${
                          projet.statut === 'En avance' ? 'badge-success' :
                          projet.statut === 'En retard' ? 'badge-error' :
                          'badge-info'
                        }`}>
                          {projet.statut}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-600">Avancement</span>
                            <span className="font-semibold text-slate-800">{projet.avancement}%</span>
                          </div>
                          <progress className="progress progress-primary w-full" value={projet.avancement} max="100"></progress>
                        </div>
                        <div className="flex justify-between text-sm">
                          <div>
                            <span className="text-slate-500">Dépensé:</span>
                            <span className="ml-2 font-semibold text-slate-700">{projet.depense} Mds</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Délai:</span>
                            <span className={`ml-2 font-semibold ${
                              projet.delai > 0 ? 'text-red-600' :
                              projet.delai < 0 ? 'text-green-600' :
                              'text-slate-700'
                            }`}>
                              {projet.delai > 0 ? '+' : ''}{projet.delai} jours
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card bg-white shadow-lg">
                <div className="card-body">
                  <h3 className="card-title text-slate-800 mb-4">Performance budgétaire</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.budgetData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="categorie" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                      <Legend />
                      <Bar dataKey="budget" fill="#3b82f6" name="Budget alloué" />
                      <Bar dataKey="depense" fill="#10b981" name="Dépenses" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card bg-white shadow-lg">
                <div className="card-body">
                  <h3 className="card-title text-slate-800 mb-4">Statut des projets</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'En avance', value: 1 },
                          { name: 'En cours', value: 2 },
                          { name: 'En retard', value: 1 },
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {[0, 1, 2].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Impact territorial */}
        {activeTab === 'territoire' && (
          <div className="space-y-6">
            <div className="card bg-white shadow-lg">
              <div className="card-body">
                <h3 className="card-title text-slate-800 mb-4">Indicateurs de développement territorial</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.territoireImpact}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="region" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                    <Legend />
                    <Bar dataKey="accessibilite" fill="#3b82f6" name="Accessibilité" />
                    <Bar dataKey="emploi" fill="#10b981" name="Emploi" />
                    <Bar dataKey="services" fill="#f59e0b" name="Services" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {data.territoireImpact.map((region, idx) => (
                <div key={idx} className="card bg-white shadow-lg">
                  <div className="card-body">
                    <h3 className="card-title text-slate-800 mb-4">{region.region}</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-600">Accessibilité</span>
                          <span className="font-semibold text-blue-600">{region.accessibilite}%</span>
                        </div>
                        <progress className="progress progress-primary w-full" value={region.accessibilite} max="100"></progress>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-600">Emploi</span>
                          <span className="font-semibold text-green-600">{region.emploi}%</span>
                        </div>
                        <progress className="progress progress-success w-full" value={region.emploi} max="100"></progress>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-600">Accès aux services</span>
                          <span className="font-semibold text-amber-600">{region.services}%</span>
                        </div>
                        <progress className="progress progress-warning w-full" value={region.services} max="100"></progress>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg">
              <div className="card-body">
                <h3 className="card-title text-slate-800 mb-4">Simulation d'impact</h3>
                <div className="bg-white rounded-lg p-4 border border-blue-200">
                  <p className="text-slate-700 mb-4">
                    <span className="font-semibold">Scénario:</span> Construction d'un nouveau pont à Fatick
                  </p>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="stat bg-green-50 rounded-lg">
                      <div className="stat-title text-green-800">Accessibilité</div>
                      <div className="stat-value text-green-600 text-2xl">+28%</div>
                    </div>
                    <div className="stat bg-blue-50 rounded-lg">
                      <div className="stat-title text-blue-800">Emploi</div>
                      <div className="stat-value text-blue-600 text-2xl">+15%</div>
                    </div>
                    <div className="stat bg-amber-50 rounded-lg">
                      <div className="stat-title text-amber-800">Services</div>
                      <div className="stat-value text-amber-600 text-2xl">+22%</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-800 text-white mt-12">
        <div className="container mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div className="text-sm text-slate-400">
              © 2025 SENInfra - Ministère des Infrastructures du Sénégal
            </div>
            <div className="text-sm text-slate-400">
              POC - Version 1.0 | Données simulées
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SENInfra;