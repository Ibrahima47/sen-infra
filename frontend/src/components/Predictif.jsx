import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  AlertCircle,
  DollarSign,
  Clock,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Brain,
  Zap,
} from "lucide-react";

const Predictif = ({ data }) => {
  const costFormatter = useMemo(
    () =>
      new Intl.NumberFormat("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    []
  );

  const formatMaintenanceCost = (value) => {
    if (value === null || value === undefined) return "Coût à estimer";

    if (typeof value === "number") {
      return `${costFormatter.format(value)} Mds FCFA`;
    }

    const normalized = value.toString().replace(/\s+/g, "").toLowerCase();
    const match = normalized.match(/([\d.,]+)/);
    if (!match) return "Coût à estimer";

    const amount = parseFloat(match[1].replace(",", "."));
    if (Number.isNaN(amount)) return "Coût à estimer";

    const valueInBillions =
      normalized.includes("mds") || normalized.includes("milliard")
        ? amount
        : normalized.includes("m")
          ? amount / 1000
          : amount;

    return `${costFormatter.format(valueInBillions)} Mds FCFA`;
  };

  // Logique dynamique de dev avec useMemo
  const recommendations = useMemo(() => {
    if (!data?.routes?.length) {
      return [];
    }

    return [...data.routes]
      .sort((a, b) => (b.risque || 0) - (a.risque || 0))
      .slice(0, 4)
      .map((route) => ({
        id: route.id,
        titre: route.name,
        action: `Priorité ${route.priorite} · Région ${route.region || "N/A"}`,
        impact:
          route.risque >= 80
            ? "Critique"
            : route.risque >= 60
              ? "Haute"
              : "Modérée",
        cout: formatMaintenanceCost(route.coutMaintenance),
        delai:
          route.etat === "Critique" ? "Intervention immédiate" : "≤ 3 mois",
      }));
  }, [costFormatter, data?.routes]);

  return (
    <div className="space-y-8">
      {/* Header Section with Gradient */}
      <div className="relative bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 text-white shadow-2xl overflow-hidden rounded-2xl">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="relative px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-purple-500 rounded-2xl blur-xl opacity-50"></div>
                <div className="relative bg-gradient-to-br from-purple-500 to-pink-600 p-4 rounded-2xl shadow-2xl">
                  <Brain className="w-8 h-8 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <div className="space-y-1">
                <h1 className="text-3xl font-black tracking-tight drop-shadow-lg">
                  Analyse Prédictive IA
                </h1>
                <p className="text-purple-200 font-medium flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Intelligence artificielle et modélisation avancée
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
              <span className="text-sm font-bold">Modèle actif</span>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
      </div>

      {/* Predictive Model Section */}
      <div className="group relative">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

        <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
          <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-purple-50 to-pink-50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Modèle prédictif de dégradation
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Analyse prédictive par intelligence artificielle
                </p>
              </div>
            </div>
          </div>

          <div className="p-8 bg-gradient-to-br from-white to-slate-50/30">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Chart Section */}
              <div>
                <div className="mb-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                      Évolution du risque
                    </h4>
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-bold">
                      6 mois
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">
                    Projection sur 6 mois basée sur l'IA
                  </p>
                </div>

                <div className="bg-gradient-to-br from-purple-50/50 to-pink-50/50 rounded-xl p-4 border border-purple-100/50">
                  <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={data.degradationTrend}>
                      <defs>
                        <linearGradient
                          id="colorRisquePredictif"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#ef4444"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#ef4444"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e2e8f0"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="mois"
                        stroke="#94a3b8"
                        tick={{
                          fill: "#64748b",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                        axisLine={{ stroke: "#e2e8f0" }}
                      />
                      <YAxis
                        stroke="#94a3b8"
                        tick={{
                          fill: "#64748b",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                        axisLine={{ stroke: "#e2e8f0" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #e2e8f0",
                          borderRadius: "12px",
                          boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.1)",
                          padding: "12px 16px",
                        }}
                        labelStyle={{
                          color: "#1e293b",
                          fontWeight: "700",
                          marginBottom: "6px",
                        }}
                        itemStyle={{
                          color: "#64748b",
                          fontSize: "13px",
                          fontWeight: "600",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="risque"
                        stroke="#ef4444"
                        strokeWidth={3}
                        name="Risque moyen"
                        dot={{
                          fill: "#ef4444",
                          strokeWidth: 3,
                          r: 5,
                          stroke: "#fff",
                        }}
                        activeDot={{
                          r: 7,
                          strokeWidth: 3,
                          fill: "#ef4444",
                          stroke: "#fff",
                        }}
                        fillOpacity={1}
                        fill="url(#colorRisquePredictif)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Predictions Section */}
              <div>
                <div className="mb-6 space-y-2">
                  <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-600" />
                    Prédictions à 6 mois
                  </h4>
                  <p className="text-sm text-slate-500">
                    Impact sans intervention préventive
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Critical Infrastructure Card */}
                  <div className="group/card relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-xl opacity-0 group-hover/card:opacity-100 transition-opacity"></div>
                    <div className="relative bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border-2 border-red-200 hover:border-red-300 transition-all shadow-lg hover:shadow-xl">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                            <AlertCircle
                              className="w-5 h-5 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                          <span className="text-sm font-bold text-slate-800">
                            Infrastructures critiques
                          </span>
                        </div>
                        <div className="flex items-center gap-1 bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg shadow-sm">
                          <ArrowUpRight
                            className="w-4 h-4 text-red-700"
                            strokeWidth={2.5}
                          />
                          <span className="text-xs font-black text-red-700">
                            +23%
                          </span>
                        </div>
                      </div>
                      <div className="text-4xl font-black text-red-700 mb-2 drop-shadow">
                        +23%
                      </div>
                      <p className="text-sm font-semibold text-red-600 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Sans intervention immédiate
                      </p>
                    </div>
                  </div>

                  {/* Maintenance Cost Card */}
                  <div className="group/card relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-xl opacity-0 group-hover/card:opacity-100 transition-opacity"></div>
                    <div className="relative bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border-2 border-amber-200 hover:border-amber-300 transition-all shadow-lg hover:shadow-xl">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                            <DollarSign
                              className="w-5 h-5 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                          <span className="text-sm font-bold text-slate-800">
                            Coût estimé maintenance
                          </span>
                        </div>
                        <Clock className="w-5 h-5 text-amber-600" />
                      </div>
                      <div className="text-4xl font-black text-amber-700 mb-2 drop-shadow">
                        12.3 Mds
                      </div>
                      <p className="text-sm font-semibold text-amber-600">
                        FCFA sur 6 mois
                      </p>
                    </div>
                  </div>

                  {/* Savings Card */}
                  <div className="group/card relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-xl opacity-0 group-hover/card:opacity-100 transition-opacity"></div>
                    <div className="relative bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border-2 border-emerald-200 hover:border-emerald-300 transition-all shadow-lg hover:shadow-xl">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                            <TrendingUp
                              className="w-5 h-5 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                          <span className="text-sm font-bold text-slate-800">
                            Économie potentielle
                          </span>
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg shadow-sm">
                          <ArrowDownRight
                            className="w-4 h-4 text-emerald-700"
                            strokeWidth={2.5}
                          />
                          <span className="text-xs font-black text-emerald-700">
                            -38%
                          </span>
                        </div>
                      </div>
                      <div className="text-4xl font-black text-emerald-700 mb-2 drop-shadow">
                        4.7 Mds
                      </div>
                      <p className="text-sm font-semibold text-emerald-600 flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Avec maintenance préventive
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendations Section */}
      <div className="group relative">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

        <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
          <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-cyan-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500 rounded-xl blur-md opacity-50"></div>
                  <div className="relative p-2.5 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
                    <Sparkles
                      className="w-5 h-5 text-white"
                      strokeWidth={2.5}
                    />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    Recommandations IA
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-black animate-pulse">
                      NOUVEAU
                    </span>
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    <span className="font-bold text-blue-600">
                      {recommendations.length}
                    </span>{" "}
                    actions prioritaires identifiées
                  </p>
                </div>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all">
                <span>Voir tout</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
            {recommendations.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">
                Pas d'infrastructures critiques détectées pour le moment.
              </p>
            ) : (
              <div className="space-y-4">
                {recommendations.map((rec, idx) => (
                  <div
                    key={rec.id}
                    className="group/rec relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 rounded-xl opacity-0 group-hover/rec:opacity-100 transition-opacity"></div>

                    <div className="relative bg-gradient-to-br from-slate-50 to-white border-2 border-slate-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-xl transition-all duration-300">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1 flex items-start gap-4">
                          <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center shadow-lg group-hover/rec:scale-110 transition-transform">
                            <Brain
                              className="w-5 h-5 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-slate-800 text-base mb-2">
                              {rec.titre}
                            </h4>
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {rec.action}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`ml-4 flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-black whitespace-nowrap shadow-sm ${
                            rec.impact === "Critique"
                              ? "bg-gradient-to-r from-red-100 to-pink-100 text-red-700 border-2 border-red-200"
                              : rec.impact === "Haute"
                                ? "bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 border-2 border-amber-200"
                                : "bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 border-2 border-blue-200"
                          }`}
                        >
                          {rec.impact}
                        </span>
                      </div>

                      <div className="flex items-center gap-6 pt-4 border-t-2 border-slate-100">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <DollarSign
                              className="w-4 h-4 text-emerald-600"
                              strokeWidth={2.5}
                            />
                          </div>
                          <div>
                            <span className="text-xs text-slate-500 font-semibold">
                              Coût
                            </span>
                            <p className="text-sm font-bold text-slate-800">
                              {rec.cout}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Clock
                              className="w-4 h-4 text-blue-600"
                              strokeWidth={2.5}
                            />
                          </div>
                          <div>
                            <span className="text-xs text-slate-500 font-semibold">
                              Délai
                            </span>
                            <p className="text-sm font-bold text-slate-800">
                              {rec.delai}
                            </p>
                          </div>
                        </div>

                        <button className="ml-auto px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-600 rounded-xl hover:from-blue-600 hover:to-cyan-700 shadow-lg hover:shadow-blue-500/50 transition-all opacity-0 group-hover/rec:opacity-100">
                          Planifier
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Predictif;
