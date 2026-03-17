import React from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  Download,
  Eye,
  Clock,
} from "lucide-react";
import StatsCard from "./StatsCard";

const FCFAIcon = ({ className = "" }) => (
  <div
    className={`${className} flex items-center justify-center font-black text-[10px] tracking-wide uppercase`}
  >
    FCFA
  </div>
);

const Dashboard = ({ data }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100">
      {/* Header Section with Gradient */}
      <div className="relative bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 text-white shadow-2xl overflow-hidden mb-8 rounded-2xl">
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="relative px-4 sm:px-8 py-5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight drop-shadow-lg">
                Dashboard Infrastructure
              </h1>
              <p className="text-sm sm:text-base text-slate-300 font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                Vue d'ensemble des infrastructures nationales - Mise à jour en temps réel
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 p-2 w-full sm:w-auto">
              <button className="flex items-center gap-2 px-3 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl hover:bg-white/20 transition-all duration-300 group w-full sm:w-auto justify-center">
                <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                <span className="text-sm font-semibold">Actualiser</span>
              </button>
              <button className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 w-full sm:w-auto justify-center">
                <Download className="w-4 h-4" />
                <span className="text-sm font-semibold">Exporter</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom gradient line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Stats Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Infrastructures"
            value={data.stats.totalInfra}
            subtitle="Réseaux routiers, ponts, ports, aéroports"
            icon={Activity}
            gradient="from-blue-600 to-blue-700"
            iconBg="bg-white/20"
          />

          <StatsCard
            title="Infrastructures à risque"
            value={data.stats.enDanger}
            subtitle="Intervention prioritaire requise"
            icon={AlertTriangle}
            gradient="from-red-600 to-red-700"
            iconBg="bg-white/20"
          />

          <StatsCard
            title="Projets actifs"
            value={data.stats.projetsActifs}
            subtitle="En cours d'exécution"
            icon={CheckCircle}
            gradient="from-emerald-600 to-emerald-700"
            iconBg="bg-white/20"
          />

          <StatsCard
            title="Budget total (Mds FCFA)"
            value={data.stats.budgetTotal}
            subtitle="Investissements 2025"
            icon={FCFAIcon}
            gradient="from-amber-600 to-amber-700"
            iconBg="bg-white/20"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Degradation Trend Chart */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>
            <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
              <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl shadow-lg">
                      <TrendingUp
                        className="w-5 h-5 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        Tendance de dégradation
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Évolution mensuelle des infrastructures à risque
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-xl shadow-sm">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-bold text-red-600">+15%</span>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={data.degradationTrend}>
                    <defs>
                      <linearGradient
                        id="colorRisque"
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
                    <Line
                      type="monotone"
                      dataKey="risque"
                      stroke="#ef4444"
                      strokeWidth={3}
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
                      fill="url(#colorRisque)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Budget Chart */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>
            <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
              <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg">
                      <ArrowUpRight
                        className="w-5 h-5 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        Répartition budgétaire
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Budget alloué vs dépenses réelles
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl shadow-sm">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-bold text-emerald-600">
                      82%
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
                      radius={[8, 8, 0, 0]}
                      maxBarSize={50}
                    />
                    <Bar
                      dataKey="depense"
                      fill="#10b981"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={50}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Priority Alerts Section */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
            
            {/* HEADER */}
            <div className="px-4 sm:px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-red-50 to-orange-50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                
                <div className="flex items-start sm:items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl shadow-lg">
                    <AlertTriangle className="w-5 h-5 text-white" strokeWidth={2.5} />
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-800">
                      Alertes et interventions prioritaires
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                        {data.routes.filter((r) => r.risque > 70).length}
                      </span>
                      infrastructure(s) nécessitant une attention immédiate
                    </p>
                  </div>
                </div>

                <button className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 hover:text-emerald-600 transition-colors group/btn">
                  <span>Voir tout</span>
                  <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </div>

            {/* LIST */}
            <div className="p-4 sm:p-6 bg-gradient-to-br from-white to-slate-50/30">
              <div className="space-y-4">
                {data.routes
                  .filter((r) => r.risque > 70)
                  .map((route) => (
                    <div key={route.id} className="group/item relative overflow-hidden">
                      
                      <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-orange-500/5 rounded-xl opacity-0 group-hover/item:opacity-100 transition-opacity"></div>

                      {/* CARD */}
                      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 sm:p-5 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-100 rounded-xl hover:border-red-200 transition-all duration-300 hover:shadow-lg">
                        
                        {/* LEFT */}
                        <div className="flex items-start sm:items-center gap-4">
                          <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg group-hover/item:scale-110 transition-transform">
                            <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2.5} />
                          </div>

                          <div>
                            <h4 className="font-bold text-slate-800 text-sm sm:text-base mb-1">
                              {route.name}
                            </h4>

                            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                              
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-slate-600">
                                  Risque:
                                </span>
                                <span className="inline-flex items-center px-2 py-0.5 bg-red-100 border border-red-200 text-red-700 rounded-lg text-xs font-bold">
                                  {route.risque}%
                                </span>
                              </div>

                              <span className="hidden sm:block text-slate-400">•</span>

                              <div className="flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5 text-slate-500" />
                                <span className="text-xs sm:text-sm text-slate-600 font-medium">
                                  {route.lastInspection}
                                </span>
                              </div>

                            </div>
                          </div>
                        </div>

                        {/* BUTTON */}
                        <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-700 bg-white border-2 border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 hover:shadow-md transition-all group/btn">
                          <Eye className="w-4 h-4" />
                          <span>Détails</span>
                        </button>
                      </div>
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

export default Dashboard;
