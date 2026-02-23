import React, { useEffect, useRef, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Lightbulb,
  ArrowRight,
  Award,
  Users,
  Target,
} from "lucide-react";

const ResultatsSimulation = ({ resultats, onReset }) => {
  if (!resultats) return null;

  const {
    projet,
    impact_actuel,
    impact_previsionnel,
    delta,
    score_global,
    recommandations,
    indicateurs_cles,
  } = resultats;

  const [scoreTooltipVisible, setScoreTooltipVisible] = useState(false);
  const scoreTooltipTimer = useRef(null);
  const [indicatorTooltip, setIndicatorTooltip] = useState(null);
  const indicatorTooltipTimer = useRef(null);

  const indicatorDescriptions = {
    Accessibilité:
      "Qualité d'accès aux services et infrastructures pour les usagers.",
    Emploi: "Capacité du projet à créer ou soutenir des emplois locaux.",
    Services:
      "Amélioration de l'accès aux services essentiels (santé, éducation...).",
    Économie:
      "Contribution au développement économique et à la croissance locale.",
  };

  const renderComparisonTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-xl px-4 py-3 max-w-xs">
        <p className="text-sm font-black text-slate-800 mb-1">{label}</p>
        <p className="text-xs text-slate-500 font-semibold mb-2">
          {indicatorDescriptions[label] || "Indicateur d'impact"}
        </p>
        {payload.map((entry) => (
          <div
            key={entry.dataKey}
            className="flex items-center justify-between text-sm font-semibold text-slate-700"
          >
            <span
              className="flex items-center gap-2"
              style={{ color: entry.fill || entry.color }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ background: entry.fill || entry.color }}
              ></span>
              {entry.name}
            </span>
            <span>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderRadarTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const { indicateur, valeur } = payload[0].payload;
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-xl px-4 py-3 max-w-xs">
        <p className="text-sm font-black text-slate-800 mb-1">{indicateur}</p>
        <p className="text-xs text-slate-500 font-semibold mb-2">
          {indicatorDescriptions[indicateur] || "Indicateur d'impact"}
        </p>
        <p className="text-sm font-bold text-slate-700">
          Score prévisionnel: {valeur}
        </p>
      </div>
    );
  };

  const formatPercent = (value) =>
    Number.isFinite(value) ? value.toFixed(2) : "N/A";

  const renderScoreTooltip = () => (
    <div className="rounded-xl border border-slate-200 bg-white/90 backdrop-blur-md shadow-xl px-4 py-3 max-w-xs">
      <p className="text-sm font-black text-slate-800 mb-2">
        Calcul du score global
      </p>
      <ul className="text-xs text-slate-600 font-semibold space-y-1 list-disc list-inside">
        <li>Moyenne pondérée des critères: Accessibilité, Emploi, Services, Économie</li>
        <li>Scores plafonnés à 99% puis limités à 85% max</li>
        <li>Ajustements selon l'impact régional simulé</li>
      </ul>
    </div>
  );

  const renderIndicateurTooltip = (title, items) => (
    <div className="rounded-xl border border-slate-200 bg-white/90 backdrop-blur-md shadow-xl px-4 py-3 max-w-xs">
      <p className="text-sm font-black text-slate-800 mb-2">{title}</p>
      <ul className="text-xs text-slate-600 font-semibold space-y-1 list-disc list-inside">
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </div>
  );

  const clearTimer = (timerRef) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleScoreEnter = () => {
    clearTimer(scoreTooltipTimer);
    setScoreTooltipVisible(true);
    scoreTooltipTimer.current = setTimeout(() => {
      setScoreTooltipVisible(false);
      scoreTooltipTimer.current = null;
    }, 3000);
  };

  const handleScoreLeave = () => {
    clearTimer(scoreTooltipTimer);
    setScoreTooltipVisible(false);
  };

  const showIndicatorTooltip = (key) => {
    clearTimer(indicatorTooltipTimer);
    setIndicatorTooltip(key);
    indicatorTooltipTimer.current = setTimeout(() => {
      setIndicatorTooltip(null);
      indicatorTooltipTimer.current = null;
    }, 3000);
  };

  const hideIndicatorTooltip = () => {
    clearTimer(indicatorTooltipTimer);
    setIndicatorTooltip(null);
  };

  useEffect(() => {
    return () => {
      clearTimer(scoreTooltipTimer);
      clearTimer(indicatorTooltipTimer);
    };
  }, []);

  // Données pour le graphique de comparaison avant/après
  const dataComparaison = [
    {
      indicateur: "Accessibilité",
      Avant: impact_actuel.accessibilite,
      Après: impact_previsionnel.accessibilite,
      delta: delta.accessibilite,
    },
    {
      indicateur: "Emploi",
      Avant: impact_actuel.emploi,
      Après: impact_previsionnel.emploi,
      delta: delta.emploi,
    },
    {
      indicateur: "Services",
      Avant: impact_actuel.services,
      Après: impact_previsionnel.services,
      delta: delta.services,
    },
    {
      indicateur: "Économie",
      Avant: impact_actuel.economie,
      Après: impact_previsionnel.economie,
      delta: delta.economie,
    },
  ];

  // Données pour le graphique radar
  const dataRadar = [
    {
      indicateur: "Accessibilité",
      valeur: impact_previsionnel.accessibilite,
    },
    {
      indicateur: "Emploi",
      valeur: impact_previsionnel.emploi,
    },
    {
      indicateur: "Services",
      valeur: impact_previsionnel.services,
    },
    {
      indicateur: "Économie",
      valeur: impact_previsionnel.economie,
    },
    {
      indicateur: "Social",
      valeur: impact_previsionnel.social || 70,
    },
  ];

  const getScoreColor = (score) => {
    if (score >= 80) return "from-emerald-600 to-teal-700";
    if (score >= 60) return "from-amber-600 to-orange-700";
    return "from-red-600 to-pink-700";
  };

  const getScoreBadge = (score) => {
    if (score >= 80)
      return {
        bg: "bg-emerald-100 border-emerald-200",
        text: "text-emerald-700",
        label: "Excellent",
      };
    if (score >= 60)
      return {
        bg: "bg-amber-100 border-amber-200",
        text: "text-amber-700",
        label: "Bon",
      };
    return {
      bg: "bg-red-100 border-red-200",
      text: "text-red-700",
      label: "Modéré",
    };
  };

  const getDeltaIcon = (delta) => {
    if (delta > 0)
      return (
        <TrendingUp className="w-5 h-5 text-emerald-600" strokeWidth={2.5} />
      );
    if (delta < 0)
      return (
        <TrendingDown className="w-5 h-5 text-red-600" strokeWidth={2.5} />
      );
    return null;
  };

  const getPrioriteColor = (priorite) => {
    switch (priorite) {
      case "haute":
        return { bg: "bg-red-100 border-red-200", text: "text-red-700" };
      case "moyenne":
        return { bg: "bg-amber-100 border-amber-200", text: "text-amber-700" };
      case "basse":
        return {
          bg: "bg-emerald-100 border-emerald-200",
          text: "text-emerald-700",
        };
      default:
        return { bg: "bg-blue-100 border-blue-200", text: "text-blue-700" };
    }
  };

  const scoreBadge = getScoreBadge(score_global);

  return (
    <div className="space-y-8">
      {/* En-tête des résultats */}
      <div className="relative bg-gradient-to-r from-emerald-900 via-teal-800 to-emerald-900 text-white shadow-2xl overflow-hidden rounded-2xl">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="relative px-8 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500 rounded-2xl blur-xl opacity-50"></div>
                <div className="relative bg-gradient-to-br from-emerald-500 to-teal-600 p-4 rounded-2xl shadow-2xl">
                  <CheckCircle
                    className="w-8 h-8 text-white"
                    strokeWidth={2.5}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <h2 className="text-3xl font-black tracking-tight drop-shadow-lg">
                  Résultats de la Simulation
                </h2>
                <p className="text-emerald-200 font-semibold">
                  {projet.nom} - {projet.region}
                </p>
              </div>
            </div>
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-6 py-3 bg-white text-emerald-700 font-bold rounded-xl hover:bg-emerald-50 transition-all shadow-lg hover:shadow-xl"
            >
              <RefreshCw className="w-5 h-5" strokeWidth={2.5} />
              Nouvelle Simulation
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>
      </div>

      {/* Score Global */}
      <div className="group relative">
        <div
          className={`absolute -inset-0.5 bg-gradient-to-r ${getScoreColor(score_global)} rounded-2xl blur opacity-30 group-hover:opacity-40 transition duration-300`}
        ></div>

        <div
          className={`relative bg-gradient-to-br ${getScoreColor(score_global)} rounded-2xl shadow-2xl overflow-visible`}
        >
          <div className="px-8 py-10">
            <div className="flex items-center justify-between flex-wrap gap-6">
              <div className="space-y-3">
                <h3 className="text-2xl font-black text-white drop-shadow-lg">
                  Score Global d'Impact
                </h3>
                <p className="text-white/90 font-semibold max-w-md">
                  Évaluation globale de l'impact du projet sur le territoire
                </p>
              </div>
              <div className="text-center space-y-4">
                <div
                  className="relative inline-block"
                  title="Score global"
                  onMouseEnter={handleScoreEnter}
                  onMouseLeave={handleScoreLeave}
                >
                  <div className="absolute inset-0 bg-white/20 rounded-2xl blur-xl"></div>
                  <div className="relative text-8xl font-black text-white drop-shadow-2xl">
                    {score_global}
                    <span className="text-3xl">/100</span>
                  </div>
                  {scoreTooltipVisible && (
                    <div className="absolute inset-x-0 -top-3 pointer-events-none z-20">
                      {renderScoreTooltip()}
                    </div>
                  )}
                </div>
                <div
                  className={`inline-flex items-center gap-2 px-6 py-3 ${scoreBadge.bg} border-2 ${scoreBadge.text} rounded-xl shadow-lg font-black text-lg`}
                >
                  <Award className="w-6 h-6" strokeWidth={2.5} />
                  {scoreBadge.label}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques de comparaison */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Graphique en barres - Avant/Après */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-cyan-50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
                  <TrendingUp
                    className="w-5 h-5 text-white"
                    strokeWidth={2.5}
                  />
                </div>
                <h3 className="text-lg font-bold text-slate-800">
                  Comparaison Avant / Après
                </h3>
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={dataComparaison}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="indicateur"
                    stroke="#94a3b8"
                    tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#94a3b8"
                    tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
                  />
                  <Tooltip content={renderComparisonTooltip} />
                  <Legend
                    wrapperStyle={{ paddingTop: "20px" }}
                    iconType="circle"
                    iconSize={10}
                  />
                  <Bar
                    dataKey="Avant"
                    fill="#94a3b8"
                    name="Situation Actuelle"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={50}
                  />
                  <Bar
                    dataKey="Après"
                    fill="#3b82f6"
                    name="Après Projet"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={50}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Graphique Radar */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-purple-50 to-pink-50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                  <Target className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">
                  Impact Multidimensionnel
                </h3>
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
              <ResponsiveContainer width="100%" height={320}>
                <RadarChart data={dataRadar}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis
                    dataKey="indicateur"
                    tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
                  />
                  <PolarRadiusAxis
                    domain={[0, 100]}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                  />
                  <Radar
                    name="Impact Prévisionnel"
                    dataKey="valeur"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.6}
                    strokeWidth={2}
                  />
                  <Tooltip content={renderRadarTooltip} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Scores d'impact détaillés */}
      <div className="group relative">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

        <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
          <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-teal-50">
            <h3 className="text-lg font-bold text-slate-800">
              Scores d'Impact par Indicateur
            </h3>
          </div>

          <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {dataComparaison.map((item) => (
                <div
                  key={item.indicateur}
                  className="group/card bg-gradient-to-br from-slate-50 to-white rounded-xl p-5 border-2 border-slate-200 hover:border-emerald-300 hover:shadow-xl transition-all"
                >
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-slate-600">
                      {item.indicateur}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <div className="text-4xl font-black text-slate-800">
                        {formatPercent(item["Après"])}
                      </div>
                      <div className="flex items-center gap-1">
                        {getDeltaIcon(item.delta)}
                        <span
                          className={`text-sm font-black ${item.delta > 0 ? "text-emerald-600" : "text-red-600"}`}
                        >
                          {item.delta > 0 ? "+" : ""}
                          {formatPercent(item.delta)}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 font-semibold">
                      Actuel: {formatPercent(item["Avant"])}
                    </p>
                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-teal-600 h-3 rounded-full transition-all duration-1000"
                        style={{
                          width: `${Number.isFinite(item["Après"]) ? item["Après"].toFixed(2) : 0}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Indicateurs clés */}
      {indicateurs_cles && (
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50">
              <h3 className="text-lg font-bold text-slate-800">
                Indicateurs Clés
              </h3>
            </div>

            <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
              <div className="grid md:grid-cols-3 gap-6">
                <div
                  className="group/stat bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200 hover:shadow-xl transition-all relative"
                  onMouseEnter={() => showIndicatorTooltip("emplois")}
                  onMouseLeave={hideIndicatorTooltip}
                >
                  {indicatorTooltip === "emplois" && (
                    <div className="absolute right-4 top-4 z-20">
                      {renderIndicateurTooltip("Emplois créés", [
                        "Projection basée sur le potentiel sectoriel et la durée du projet",
                        "Ratio emplois / budget calibré sur les projets similaires",
                        "Limité pour rester cohérent avec le bassin d'emploi local",
                      ])}
                    </div>
                  )}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover/stat:scale-110 transition-transform">
                      <Users className="w-6 h-6 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-slate-600">
                      Emplois Créés
                    </p>
                    <p className="text-4xl font-black text-blue-700">
                      {indicateurs_cles.emplois_crees?.toLocaleString() ||
                        "N/A"}
                    </p>
                    <p className="text-xs text-slate-600 font-semibold">
                      Directs et indirects
                    </p>
                  </div>
                </div>

                <div
                  className="group/stat bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border-2 border-emerald-200 hover:shadow-xl transition-all relative"
                  onMouseEnter={() => showIndicatorTooltip("retombees")}
                  onMouseLeave={hideIndicatorTooltip}
                >
                  {indicatorTooltip === "retombees" && (
                    <div className="absolute right-4 top-4 z-20">
                      {renderIndicateurTooltip("Retombées économiques", [
                        "Calcul via un multiplicateur économique appliqué au budget",
                        "Prend en compte l'effet direct et indirect sur la région",
                        "Plafonné pour rester réaliste sur 6-12 mois",
                      ])}
                    </div>
                  )}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg group-hover/stat:scale-110 transition-transform">
                      <span className="text-xs font-black text-white tracking-wide">
                        FCFA
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-slate-600">
                      Retombées Économiques
                    </p>
                    <p className="text-4xl font-black text-emerald-700">
                      {indicateurs_cles.retombees_economiques || "N/A"}
                    </p>
                    <p className="text-xs text-slate-600 font-semibold">
                      Millions FCFA/an
                    </p>
                  </div>
                </div>

                <div
                  className="group/stat bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border-2 border-amber-200 hover:shadow-xl transition-all relative"
                  onMouseEnter={() => showIndicatorTooltip("population")}
                  onMouseLeave={hideIndicatorTooltip}
                >
                  {indicatorTooltip === "population" && (
                    <div className="absolute right-4 top-4 z-20">
                      {renderIndicateurTooltip("Population bénéficiaire", [
                        "Estimée à partir de la population régionale et du périmètre du projet",
                        "Corrigée par un taux de couverture des services",
                        "Bornée pour ne pas dépasser la population régionale",
                      ])}
                    </div>
                  )}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg group-hover/stat:scale-110 transition-transform">
                      <TrendingUp
                        className="w-6 h-6 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-slate-600">
                      Population Bénéficiaire
                    </p>
                    <p className="text-4xl font-black text-amber-700">
                      {indicateurs_cles.population_beneficiaire?.toLocaleString() ||
                        "N/A"}
                    </p>
                    <p className="text-xs text-slate-600 font-semibold">
                      Habitants
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommandations */}
      {recommandations && recommandations.length > 0 && (
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-amber-50 to-orange-50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg">
                  <Lightbulb className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">
                  Recommandations Stratégiques
                </h3>
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
              <div className="space-y-4">
                {recommandations.map((reco, index) => {
                  const prioriteStyle = getPrioriteColor(reco.priorite);
                  return (
                    <div
                      key={index}
                      className="group/reco bg-gradient-to-br from-slate-50 to-white rounded-xl p-5 border-2 border-slate-200 hover:border-amber-300 hover:shadow-xl transition-all"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex items-center gap-2">
                          <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-lg flex items-center justify-center text-sm font-black shadow-lg">
                            {index + 1}
                          </span>
                          {reco.priorite && (
                            <span
                              className={`px-3 py-1 ${prioriteStyle.bg} border ${prioriteStyle.text} rounded-lg text-xs font-black`}
                            >
                              {reco.priorite.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 space-y-2">
                          <p className="font-bold text-slate-800">
                            {reco.titre}
                          </p>
                          <p className="text-sm text-slate-600 font-medium">
                            {reco.description}
                          </p>
                          {reco.impact_estime && (
                            <div className="flex items-center gap-2 pt-2">
                              <ArrowRight
                                className="w-4 h-4 text-amber-600"
                                strokeWidth={2.5}
                              />
                              <span className="text-xs font-bold text-slate-700">
                                Impact estimé: {reco.impact_estime}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Avertissement */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-6 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
            <AlertCircle className="w-6 h-6 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="font-black text-slate-800 text-lg mb-2">
              Note importante
            </h3>
            <p className="text-sm text-slate-700 font-semibold">
              Ces résultats sont basés sur des modèles prédictifs et des données
              historiques. Une étude de faisabilité détaillée est recommandée
              avant toute prise de décision.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultatsSimulation;
