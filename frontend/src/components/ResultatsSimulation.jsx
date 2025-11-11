import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle, RefreshCw, Lightbulb, ArrowRight } from 'lucide-react';

const ResultatsSimulation = ({ resultats, onReset }) => {
  if (!resultats) return null;

  const {
    projet,
    impact_actuel,
    impact_previsionnel,
    delta,
    score_global,
    recommandations,
    indicateurs_cles
  } = resultats;

  // Données pour le graphique de comparaison avant/après
  const dataComparaison = [
    {
      indicateur: 'Accessibilité',
      'Avant': impact_actuel.accessibilite,
      'Après': impact_previsionnel.accessibilite,
      delta: delta.accessibilite
    },
    {
      indicateur: 'Emploi',
      'Avant': impact_actuel.emploi,
      'Après': impact_previsionnel.emploi,
      delta: delta.emploi
    },
    {
      indicateur: 'Services',
      'Avant': impact_actuel.services,
      'Après': impact_previsionnel.services,
      delta: delta.services
    },
    {
      indicateur: 'Économie',
      'Avant': impact_actuel.economie,
      'Après': impact_previsionnel.economie,
      delta: delta.economie
    }
  ];

  // Données pour le graphique radar
  const dataRadar = [
    {
      indicateur: 'Accessibilité',
      valeur: impact_previsionnel.accessibilite
    },
    {
      indicateur: 'Emploi',
      valeur: impact_previsionnel.emploi
    },
    {
      indicateur: 'Services',
      valeur: impact_previsionnel.services
    },
    {
      indicateur: 'Économie',
      valeur: impact_previsionnel.economie
    },
    {
      indicateur: 'Social',
      valeur: impact_previsionnel.social || 70
    }
  ];

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-error';
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return 'badge-success';
    if (score >= 60) return 'badge-warning';
    return 'badge-error';
  };

  const getDeltaIcon = (delta) => {
    if (delta > 0) return <TrendingUp className="w-4 h-4 text-success" />;
    if (delta < 0) return <TrendingDown className="w-4 h-4 text-error" />;
    return null;
  };

  const getPrioriteColor = (priorite) => {
    switch (priorite) {
      case 'haute': return 'badge-error';
      case 'moyenne': return 'badge-warning';
      case 'basse': return 'badge-success';
      default: return 'badge-info';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* En-tête des résultats */}
      <div className="bg-gradient-to-r from-success to-success/70 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Résultats de la Simulation</h2>
              <p className="text-white/90 mt-1">{projet.nom} - {projet.region}</p>
            </div>
          </div>
          <button
            onClick={onReset}
            className="btn btn-outline border-white text-white hover:bg-white hover:text-success"
          >
            <RefreshCw className="w-4 h-4" />
            Nouvelle Simulation
          </button>
        </div>
      </div>

      {/* Score Global */}
      <div className="card bg-gradient-to-br from-primary/10 to-secondary/10 shadow-xl">
        <div className="card-body">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Score Global d'Impact</h3>
              <p className="text-sm opacity-70">
                Évaluation globale de l'impact du projet sur le territoire
              </p>
            </div>
            <div className="text-center">
              <div className={`text-6xl font-bold ${getScoreColor(score_global)}`}>
                {score_global}
                <span className="text-2xl">/100</span>
              </div>
              <div className={`badge ${getScoreBadge(score_global)} badge-lg mt-2`}>
                {score_global >= 80 ? 'Excellent' : score_global >= 60 ? 'Bon' : 'Modéré'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques de comparaison */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Graphique en barres - Avant/Après */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h3 className="card-title text-primary">Comparaison Avant / Après</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dataComparaison}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="indicateur" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Avant" fill="#94a3b8" name="Situation Actuelle" />
                <Bar dataKey="Après" fill="#3b82f6" name="Après Projet" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graphique Radar */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h3 className="card-title text-secondary">Impact Multidimensionnel</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={dataRadar}>
                <PolarGrid />
                <PolarAngleAxis dataKey="indicateur" />
                <PolarRadiusAxis domain={[0, 100]} />
                <Radar
                  name="Impact Prévisionnel"
                  dataKey="valeur"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.6}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Scores d'impact détaillés */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h3 className="card-title text-primary mb-4">Scores d'Impact par Indicateur</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {dataComparaison.map((item) => (
              <div key={item.indicateur} className="stat bg-base-200 rounded-lg">
                <div className="stat-title">{item.indicateur}</div>
                <div className="flex items-baseline gap-2">
                  <div className="stat-value text-3xl">{item['Après']}</div>
                  <div className="flex items-center gap-1">
                    {getDeltaIcon(item.delta)}
                    <span className={`text-sm font-semibold ${item.delta > 0 ? 'text-success' : 'text-error'}`}>
                      {item.delta > 0 ? '+' : ''}{item.delta}
                    </span>
                  </div>
                </div>
                <div className="stat-desc">Actuel: {item['Avant']}</div>
                <progress
                  className="progress progress-primary w-full mt-2"
                  value={item['Après']}
                  max="100"
                ></progress>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Indicateurs clés */}
      {indicateurs_cles && (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h3 className="card-title text-secondary mb-4">Indicateurs Clés</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="stat bg-blue-50 rounded-lg">
                <div className="stat-figure text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="stat-title">Emplois Créés</div>
                <div className="stat-value text-primary">{indicateurs_cles.emplois_crees?.toLocaleString() || 'N/A'}</div>
                <div className="stat-desc">Directs et indirects</div>
              </div>

              <div className="stat bg-green-50 rounded-lg">
                <div className="stat-figure text-success">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="stat-title">Retombées Économiques</div>
                <div className="stat-value text-success">{indicateurs_cles.retombees_economiques || 'N/A'}</div>
                <div className="stat-desc">Millions FCFA/an</div>
              </div>

              <div className="stat bg-amber-50 rounded-lg">
                <div className="stat-figure text-warning">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div className="stat-title">Population Bénéficiaire</div>
                <div className="stat-value text-warning">{indicateurs_cles.population_beneficiaire?.toLocaleString() || 'N/A'}</div>
                <div className="stat-desc">Habitants</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommandations */}
      {recommandations && recommandations.length > 0 && (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h3 className="card-title text-accent flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              Recommandations Stratégiques
            </h3>
            <div className="space-y-3 mt-4">
              {recommandations.map((reco, index) => (
                <div
                  key={index}
                  className="alert alert-info shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      <div className="flex items-center gap-2">
                        <span className="badge badge-primary">{index + 1}</span>
                        {reco.priorite && (
                          <span className={`badge ${getPrioriteColor(reco.priorite)}`}>
                            {reco.priorite}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{reco.titre}</p>
                        <p className="text-sm opacity-80 mt-1">{reco.description}</p>
                        {reco.impact_estime && (
                          <div className="flex items-center gap-1 mt-2 text-xs">
                            <ArrowRight className="w-3 h-3" />
                            <span className="font-medium">Impact estimé: {reco.impact_estime}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Avertissement */}
      <div className="alert alert-warning shadow-lg">
        <AlertCircle className="w-6 h-6" />
        <div>
          <h3 className="font-bold">Note importante</h3>
          <div className="text-sm">
            Ces résultats sont basés sur des modèles prédictifs et des données historiques.
            Une étude de faisabilité détaillée est recommandée avant toute prise de décision.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultatsSimulation;