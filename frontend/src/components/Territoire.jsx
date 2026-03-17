import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { fetchRegionGraph, fetchItinerary } from "../services/api";
import {
  MapPin,
  Navigation as RouteIcon,
  Map,
  TrendingUp,
  Loader2,
  AlertCircle,
  Network,
  Globe,
  Target,
} from "lucide-react";

const Territoire = ({ data }) => {
  const [selectedRegion, setSelectedRegion] = useState(
    data.territoireImpact?.[0]?.region || "Dakar"
  );
  const [graphData, setGraphData] = useState({ nodes: [], edges: [] });
  const [graphLoading, setGraphLoading] = useState(false);
  const [graphError, setGraphError] = useState(null);

  const [itineraireParams, setItineraireParams] = useState({
    source_id: "",
    target_id: "",
  });
  const [itineraire, setItineraire] = useState(null);
  const [itineraireLoading, setItineraireLoading] = useState(false);
  const [itineraireError, setItineraireError] = useState(null);

  const indicatorDescriptions = {
    Accessibilité:
      "Qualité d'accès aux services et infrastructures pour les usagers.",
    Emploi: "Capacité du projet à créer ou soutenir des emplois locaux.",
    Services:
      "Amélioration de l'accès aux services essentiels (santé, éducation...).",
  };

  const renderLegend = ({ payload }) => {
    if (!payload) return null;
    return (
      <div className="flex flex-wrap gap-4 pt-4">
        {payload.map((entry) => (
          <div
            key={entry.dataKey}
            className="flex items-center gap-2 text-sm font-semibold text-slate-700"
            title={indicatorDescriptions[entry.value] || "Indicateur territorial"}
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: entry.color || entry.payload?.fill }}
            ></span>
            <span>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderIndicatorTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
      <div className="rounded-xl border border-slate-200/70 bg-white/90 backdrop-blur-md shadow-xl px-4 py-3 max-w-[72vw]">
        <p className="text-sm font-black text-slate-800 mb-3">
          Région: {label}
        </p>
        <div className="space-y-2">
          {payload.map((entry) => (
            <div key={entry.dataKey}>
              <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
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
                <span>{entry.value}%</span>
              </div>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                {indicatorDescriptions[entry.name] || "Indicateur territorial"}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (!selectedRegion) return;
    setGraphLoading(true);
    setGraphError(null);
    fetchRegionGraph(selectedRegion)
      .then((payload) => {
        setGraphData(payload);
        if (payload.nodes.length >= 2) {
          setItineraireParams({
            source_id: payload.nodes[0].id,
            target_id: payload.nodes[1].id,
          });
        }
      })
      .catch((err) => setGraphError(err.message))
      .finally(() => setGraphLoading(false));
  }, [selectedRegion]);

  const handleItineraireSubmit = async (e) => {
    e.preventDefault();
    if (!itineraireParams.source_id || !itineraireParams.target_id) return;
    setItineraireLoading(true);
    setItineraireError(null);
    setItineraire(null);
    try {
      const payload = await fetchItinerary(itineraireParams);
      setItineraire(payload);
    } catch (err) {
      setItineraireError(err.message);
    } finally {
      setItineraireLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section with Gradient */}
      <div className="relative bg-gradient-to-r from-emerald-900 via-teal-800 to-cyan-900 text-white shadow-2xl overflow-hidden rounded-2xl">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="relative px-4 sm:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
            {/* Icon + titre */}
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500 rounded-2xl blur-xl opacity-50"></div>
                <div className="relative bg-gradient-to-br from-emerald-500 to-teal-600 p-3 sm:p-4 rounded-2xl shadow-2xl">
                  <Globe className="w-6 h-6 sm:w-8 sm:h-8 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight drop-shadow-lg">
                  Impact Territorial
                </h1>
                <p className="text-xs sm:text-sm text-emerald-200 font-medium flex items-center gap-1 sm:gap-2">
                  <Map className="w-3 h-3 sm:w-4 sm:h-4" />
                  Analyse géographique et développement régional
                </p>
              </div>
            </div>

            {/* Bouton */}
            <button className="flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white text-emerald-700 font-bold rounded-xl hover:bg-emerald-50 transition-all shadow-lg hover:shadow-xl w-full sm:w-auto justify-center">
              <Target className="w-4 h-4 sm:w-5 sm:h-5" />
              Rapport régional
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>
      </div>

      {/* Graphique des indicateurs */}
      <div className="group relative">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

        <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
          <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-teal-50">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              {/* Icon + titre */}
              <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="p-2 sm:p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg flex-shrink-0">
                  <TrendingUp className="w-4 sm:w-5 h-4 sm:h-5 text-white" strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-bold text-slate-800">
                    Indicateurs de développement territorial
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    Comparaison des régions sur 3 critères clés
                  </p>
                </div>
              </div>

              {/* Moyenne */}
              <div className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 bg-emerald-100 border border-emerald-200 rounded-xl shadow-sm w-full sm:w-auto justify-start sm:justify-center">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-bold text-emerald-700">
                  Moyenne: 78%
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 bg-gradient-to-br from-white to-slate-50/30">
            <div className="w-full h-[300px] sm:h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.territoireImpact} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="region"
                    stroke="#94a3b8"
                    tick={{ fill: "#64748b", fontSize: 10, fontWeight: 600 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fill: "#64748b", fontSize: 10, fontWeight: 600 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                  />
                  <Tooltip content={renderIndicatorTooltip} />
                  <Legend
                    wrapperStyle={{ paddingTop: "8px", fontSize: 12 }}
                    content={renderLegend}
                  />
                  <Bar
                    dataKey="accessibilite"
                    fill="#3b82f6"
                    name="Accessibilité"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="emploi"
                    fill="#10b981"
                    name="Emploi"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="services"
                    fill="#f59e0b"
                    name="Services"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Cartes régionales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data.territoireImpact.map((region, idx) => (
          <div
            key={idx}
            className={`group/card relative cursor-pointer transition-all duration-300 ${
              selectedRegion === region.region
                ? "scale-[1.02]"
                : "hover:scale-[1.01]"
            }`}
            onClick={() => setSelectedRegion(region.region)}
          >
            <div
              className={`absolute -inset-0.5 rounded-2xl blur transition duration-300 ${
                selectedRegion === region.region
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500 opacity-40"
                  : "bg-gradient-to-r from-slate-400 to-slate-500 opacity-0 group-hover/card:opacity-20"
              }`}
            ></div>

            <div
              className={`relative bg-white rounded-2xl shadow-xl overflow-hidden transition-all duration-300 ${
                selectedRegion === region.region
                  ? "border-2 border-emerald-500 shadow-emerald-500/30"
                  : "border-2 border-slate-200 hover:border-slate-300 hover:shadow-2xl"
              }`}
            >
              <div
                className={`px-6 py-5 border-b ${
                  selectedRegion === region.region
                    ? "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-100"
                    : "bg-gradient-to-r from-slate-50 to-white border-slate-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-all ${
                      selectedRegion === region.region
                        ? "bg-gradient-to-br from-emerald-500 to-teal-600 scale-110"
                        : "bg-slate-100 group-hover/card:bg-emerald-100"
                    }`}
                  >
                    <MapPin
                      className={`w-6 h-6 ${
                        selectedRegion === region.region
                          ? "text-white"
                          : "text-slate-600 group-hover/card:text-emerald-600"
                      }`}
                      strokeWidth={2.5}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-800">
                      {region.region}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">
                      Région administrative
                    </p>
                  </div>
                  {selectedRegion === region.region && (
                    <span className="px-3 py-1.5 bg-emerald-500 text-white text-xs font-black rounded-lg shadow-lg animate-pulse">
                      ACTIVE
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6 space-y-5 bg-gradient-to-br from-white to-slate-50/30">
                {/* Accessibilité */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      Accessibilité
                    </span>
                    <span className="text-base font-black text-blue-600">
                      {region.accessibilite}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-1000 shadow-lg"
                      style={{ width: `${region.accessibilite}%` }}
                    ></div>
                  </div>
                </div>

                {/* Emploi */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                      Emploi
                    </span>
                    <span className="text-base font-black text-emerald-600">
                      {region.emploi}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-3 rounded-full transition-all duration-1000 shadow-lg"
                      style={{ width: `${region.emploi}%` }}
                    ></div>
                  </div>
                </div>

                {/* Services */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                      Accès aux services
                    </span>
                    <span className="text-base font-black text-amber-600">
                      {region.services}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-amber-600 h-3 rounded-full transition-all duration-1000 shadow-lg"
                      style={{ width: `${region.services}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Section Neo4j - Réseau et Itinéraire */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Réseau régional */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-purple-50 to-pink-50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                  <Network className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Réseau régional — {selectedRegion}
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse"></span>
                    Données Neo4j en temps réel
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
              {graphLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="relative">
                    <div className="absolute inset-0 bg-purple-500 rounded-full blur-xl opacity-50 animate-pulse"></div>
                    <Loader2
                      className="relative w-16 h-16 text-purple-600 animate-spin"
                      strokeWidth={2.5}
                    />
                  </div>
                  <p className="text-base font-bold text-slate-800 mt-6">
                    Chargement du graphe...
                  </p>
                  <p className="text-sm text-slate-500 mt-2 flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></span>
                    Connexion à Neo4j
                  </p>
                </div>
              ) : graphError ? (
                <div className="bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 rounded-xl p-6 flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                    <AlertCircle
                      className="w-6 h-6 text-white"
                      strokeWidth={2.5}
                    />
                  </div>
                  <div>
                    <p className="text-base font-bold text-red-800">
                      Erreur de connexion
                    </p>
                    <p className="text-sm text-red-600 mt-2">{graphError}</p>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 mb-6 border border-purple-100 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-base font-bold text-slate-800">
                          {graphData.nodes.length} infrastructures
                        </p>
                        <p className="text-sm text-slate-600 mt-1">
                          {graphData.edges.length} connexions actives
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg">
                        <Network
                          className="w-7 h-7 text-purple-600"
                          strokeWidth={2.5}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 max-h-80 overflow-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                    {graphData.nodes.map((node) => (
                      <div
                        key={node.id}
                        className="group/node bg-gradient-to-br from-slate-50 to-white border-2 border-slate-200 rounded-xl p-4 hover:border-purple-300 hover:shadow-lg transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-bold text-slate-800 text-sm mb-2">
                              {node.name}
                            </p>
                            <div className="flex items-center gap-3">
                              <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg">
                                {node.type}
                              </span>
                              <span
                                className={`px-2 py-1 text-xs font-bold rounded-lg ${
                                  node.risque > 70
                                    ? "bg-red-100 text-red-700"
                                    : node.risque > 40
                                      ? "bg-amber-100 text-amber-700"
                                      : "bg-emerald-100 text-emerald-700"
                                }`}
                              >
                                Risque {node.risque}%
                              </span>
                            </div>
                          </div>
                          <span className="px-3 py-1.5 bg-purple-100 text-purple-700 text-xs font-black font-mono rounded-lg">
                            #{node.id}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Calcul d'itinéraire */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl shadow-xl border-2 border-blue-200 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="px-6 py-5 border-b-2 border-blue-200 bg-gradient-to-r from-blue-100 to-cyan-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-600 to-cyan-700 rounded-xl shadow-lg">
                  <RouteIcon className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Itinéraire alternatif
                  </h3>
                  <p className="text-sm text-slate-700 mt-0.5 font-semibold">
                    Calculer le chemin optimal
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <form className="space-y-5" onSubmit={handleItineraireSubmit}>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">
                    ID Infrastructure source
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 bg-white border-2 border-blue-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-semibold"
                    placeholder="Ex: 1"
                    value={itineraireParams.source_id}
                    onChange={(e) =>
                      setItineraireParams((prev) => ({
                        ...prev,
                        source_id: e.target.value,
                      }))
                    }
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">
                    ID Infrastructure destination
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 bg-white border-2 border-blue-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-semibold"
                    placeholder="Ex: 5"
                    value={itineraireParams.target_id}
                    onChange={(e) =>
                      setItineraireParams((prev) => ({
                        ...prev,
                        target_id: e.target.value,
                      }))
                    }
                    min="1"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full px-4 py-3.5 bg-gradient-to-r from-blue-600 to-cyan-700 hover:from-blue-700 hover:to-cyan-800 text-white font-bold rounded-xl transition-all disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-blue-500/50"
                  disabled={itineraireLoading}
                >
                  {itineraireLoading ? (
                    <>
                      <Loader2
                        className="w-5 h-5 animate-spin"
                        strokeWidth={2.5}
                      />
                      Calcul en cours...
                    </>
                  ) : (
                    <>
                      <RouteIcon className="w-5 h-5" strokeWidth={2.5} />
                      Calculer le chemin
                    </>
                  )}
                </button>
              </form>

              {itineraireError && (
                <div className="mt-5 bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 rounded-xl p-5 flex items-start gap-3">
                  <AlertCircle
                    className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"
                    strokeWidth={2.5}
                  />
                  <p className="text-sm font-semibold text-red-700">
                    {itineraireError}
                  </p>
                </div>
              )}

              {itineraire && (
                <div className="mt-5 bg-white rounded-xl p-6 border-2 border-emerald-200 shadow-lg">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                      <RouteIcon
                        className="w-5 h-5 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">
                        Chemin optimal trouvé
                      </p>
                      <p className="text-sm text-slate-600 font-semibold">
                        {itineraire.length} liaison(s) identifiée(s)
                      </p>
                    </div>
                  </div>

                  <ol className="space-y-3">
                    {itineraire.nodes.map((node, idx) => (
                      <li key={node.id} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-blue-500 to-cyan-600 text-white rounded-lg flex items-center justify-center text-xs font-black shadow-lg">
                          {idx + 1}
                        </span>
                        <div className="flex-1 bg-gradient-to-br from-slate-50 to-white rounded-xl p-3 border border-slate-200">
                          <p className="text-sm font-bold text-slate-800">
                            {node.name || "Infrastructure"}
                          </p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded">
                              ID #{node.id}
                            </span>
                            <span
                              className={`px-2 py-1 text-xs font-black rounded ${
                                node.risque > 70
                                  ? "bg-red-100 text-red-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              Risque {node.risque ?? "N/A"}%
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Territoire;
