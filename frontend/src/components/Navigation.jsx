import React from "react";
import {
  Activity,
  MapPin,
  TrendingUp,
  Clock,
  DollarSign,
  Calculator,
} from "lucide-react";

const Navigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: "dashboard", label: "Tableau de bord", icon: Activity },
    { id: "carte", label: "Cartographie", icon: MapPin },
    { id: "predictif", label: "Analyse prédictive", icon: TrendingUp },
    { id: "projets", label: "Suivi projets", icon: Clock },
    { id: "territoire", label: "Impact territorial", icon: DollarSign },
    { id: "simulation", label: "Simulation d'Impact", icon: Calculator },
  ];

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50 border-b border-slate-200/80 backdrop-blur-xl bg-white/95">
      <div className="container mx-auto px-6">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group relative flex items-center gap-3 px-6 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap ${
                  isActive
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30"
                    : "text-slate-600 hover:text-emerald-600 hover:bg-emerald-50/50"
                }`}
              >
                {/* Active indicator line */}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-t-full"></div>
                )}

                {/* Icon with background */}
                <div
                  className={`relative ${
                    isActive
                      ? "bg-white/20 backdrop-blur-sm"
                      : "bg-slate-100 group-hover:bg-emerald-100"
                  } p-2 rounded-lg transition-all duration-300 group-hover:scale-110`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive
                        ? "text-white drop-shadow-lg"
                        : "text-slate-600 group-hover:text-emerald-600"
                    }`}
                    strokeWidth={2.5}
                  />

                  {/* Pulse effect for active tab */}
                  {isActive && (
                    <div className="absolute inset-0 bg-white rounded-lg animate-ping opacity-20"></div>
                  )}
                </div>

                {/* Label */}
                <span
                  className={`text-sm font-semibold ${
                    isActive
                      ? "text-white drop-shadow"
                      : "text-slate-700 group-hover:text-emerald-600"
                  }`}
                >
                  {tab.label}
                </span>

                {/* Hover glow effect */}
                {!isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>
                )}

                {/* Active glow effect */}
                {isActive && (
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom border gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"></div>
    </nav>
  );
};

export default Navigation;
