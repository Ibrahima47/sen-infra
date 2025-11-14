import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { getStatutBadgeClass } from "../utils/helpers";
import { COLORS } from "../data/mockData";
import {
  Briefcase,
  TrendingUp,
  Clock,
  DollarSign,
  Calendar,
  Activity,
  Award,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

const Projets = ({ data }) => {
  // Calcul dynamique du statutData avec useMemo (de dev)
  const statutData = useMemo(() => {
    const counts = data.projets.reduce((acc, projet) => {
      const key = projet.statut || "Non renseigné";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [data.projets]);

  return (
    <div className="space-y-8">
      {/* Header Section with Gradient */}
      <div className="relative bg-gradient-to-r from-blue-900 via-indigo-800 to-blue-900 text-white shadow-2xl overflow-hidden rounded-2xl">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="relative px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 rounded-2xl blur-xl opacity-50"></div>
                <div className="relative bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-2xl shadow-2xl">
                  <Briefcase className="w-8 h-8 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <div className="space-y-1">
                <h1 className="text-3xl font-black tracking-tight drop-shadow-lg">
                  Gestion des Projets
                </h1>
                <p className="text-blue-200 font-medium flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  <span className="font-bold text-white">
                    {data.projets.length}
                  </span>{" "}
                  chantiers actifs en cours
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  <span className="text-sm font-bold">Excellence</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
      </div>

      {/* Liste des chantiers */}
      <div className="group relative">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

        <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
          <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <Activity className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Chantiers en cours
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Suivi détaillé de l'avancement et du budget
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
            <div className="space-y-5">
              {data.projets.map((projet) => (
                <div
                  key={projet.id}
                  className="group/projet relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 rounded-xl opacity-0 group-hover/projet:opacity-100 transition-opacity"></div>

                  <div className="relative bg-gradient-to-br from-slate-50 to-white border-2 border-slate-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-xl transition-all duration-300">
                    {/* En-tête du projet */}
                    <div className="flex justify-between items-start mb-5">
                      <div className="flex-1 flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover/projet:scale-110 transition-transform">
                          <Activity
                            className="w-6 h-6 text-white"
                            strokeWidth={2.5}
                          />
                        </div>
                        <div>
                          <h4 className="font-black text-slate-800 text-lg mb-2">
                            {projet.nom}
                          </h4>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 border border-emerald-200 rounded-lg">
                              <DollarSign
                                className="w-4 h-4 text-emerald-600"
                                strokeWidth={2.5}
                              />
                              <span className="text-sm font-bold text-emerald-700">
                                Budget: {projet.budget} Mds FCFA
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-xl text-xs font-black shadow-lg ${getStatutBadgeClass(projet.statut)}`}
                      >
                        {projet.statut}
                      </span>
                    </div>

                    {/* Barre de progression */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-blue-600" />
                          Avancement du projet
                        </span>
                        <span className="text-lg font-black text-blue-600">
                          {projet.avancement}%
                        </span>
                      </div>
                      <div className="relative w-full bg-slate-200 rounded-full h-4 overflow-hidden shadow-inner">
                        <div
                          className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 h-4 rounded-full transition-all duration-1000 shadow-lg"
                          style={{ width: `${projet.avancement}%` }}
                        >
                          <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                        </div>
                      </div>
                    </div>

                    {/* Métriques du projet */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t-2 border-slate-100">
                      <div className="group/metric">
                        <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-100 hover:shadow-lg transition-all">
                          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-lg group-hover/metric:scale-110 transition-transform">
                            <DollarSign
                              className="w-5 h-5 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-600">
                              Dépensé
                            </p>
                            <p className="text-base font-black text-slate-800">
                              {projet.depense} Mds
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="group/metric">
                        <div
                          className={`flex items-center gap-3 p-3 rounded-xl border hover:shadow-lg transition-all ${
                            projet.delai > 0
                              ? "bg-gradient-to-br from-red-50 to-pink-50 border-red-100"
                              : projet.delai < 0
                                ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100"
                                : "bg-gradient-to-br from-slate-50 to-slate-100 border-slate-100"
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-lg group-hover/metric:scale-110 transition-transform ${
                              projet.delai > 0
                                ? "bg-gradient-to-br from-red-500 to-pink-600"
                                : projet.delai < 0
                                  ? "bg-gradient-to-br from-emerald-500 to-teal-600"
                                  : "bg-gradient-to-br from-slate-500 to-slate-600"
                            }`}
                          >
                            <Clock
                              className="w-5 h-5 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-600">
                              Délai
                            </p>
                            <p
                              className={`text-base font-black ${
                                projet.delai > 0
                                  ? "text-red-700"
                                  : projet.delai < 0
                                    ? "text-emerald-700"
                                    : "text-slate-800"
                              }`}
                            >
                              {projet.delai > 0 ? "+" : ""}
                              {projet.delai} jours
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="group/metric">
                        <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 hover:shadow-lg transition-all">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg group-hover/metric:scale-110 transition-transform">
                            <Calendar
                              className="w-5 h-5 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-600">
                              Phase
                            </p>
                            <p className="text-base font-black text-slate-800">
                              {projet.avancement < 30
                                ? "Début"
                                : projet.avancement < 70
                                  ? "En cours"
                                  : "Finalisation"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bouton d'action */}
                    <div className="mt-5 opacity-0 group-hover/projet:opacity-100 transition-all duration-300">
                      <button className="w-full px-5 py-3 text-sm font-bold text-white bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl hover:from-blue-600 hover:to-indigo-700 shadow-lg hover:shadow-blue-500/50 transition-all flex items-center justify-center gap-2">
                        <span>Voir les détails</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques analytiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance budgétaire */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-teal-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg">
                    <TrendingUp
                      className="w-5 h-5 text-white"
                      strokeWidth={2.5}
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      Performance budgétaire
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Comparaison budget vs dépenses
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-emerald-100 border border-emerald-200 rounded-xl shadow-sm">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600"
                    strokeWidth={2.5}
                  />
                  <span className="text-sm font-bold text-emerald-700">
                    +8.2%
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.budgetData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="categorie"
                    stroke="#94a3b8"
                    tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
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
                  <Legend
                    wrapperStyle={{ paddingTop: "20px" }}
                    iconType="circle"
                    iconSize={10}
                  />
                  <Bar
                    dataKey="budget"
                    fill="#3b82f6"
                    name="Budget alloué"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={50}
                  />
                  <Bar
                    dataKey="depense"
                    fill="#10b981"
                    name="Dépenses"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={50}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Statut des chantiers */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-purple-50 to-pink-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                    <Activity
                      className="w-5 h-5 text-white"
                      strokeWidth={2.5}
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      Statut des chantiers
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Répartition par état d'avancement
                    </p>
                  </div>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-lg">
                  <Award className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statutData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                    strokeWidth={3}
                    stroke="#fff"
                  >
                    {statutData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "12px",
                      boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.1)",
                      padding: "12px 16px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Légende personnalisée */}
              <div className="mt-6 space-y-3">
                {statutData.map((item, index) => (
                  <div
                    key={index}
                    className="group/legend flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full shadow-lg"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      ></div>
                      <span className="text-sm font-bold text-slate-700">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-sm font-black text-slate-800 px-3 py-1 bg-slate-100 rounded-lg">
                      {item.value} projet(s)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projets;
