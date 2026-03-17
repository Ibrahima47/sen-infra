import React, { useState } from "react";
import {
  Activity,
  MapPin,
  TrendingUp,
  Clock,
  Globe,
  Calculator,
  Menu,
  X,
} from "lucide-react";

const Navigation = ({ activeTab, setActiveTab }) => {
  const [isOpen, setIsOpen] = useState(false);

  const tabs = [
    { id: "dashboard", label: "Tableau de bord", icon: Activity },
    { id: "carte", label: "Cartographie", icon: MapPin },
    { id: "predictif", label: "Analyse prédictive", icon: TrendingUp },
    { id: "projets", label: "Suivi projets", icon: Clock },
    { id: "territoire", label: "Impact territorial", icon: Globe },
    { id: "simulation", label: "Simulation d'Impact", icon: Calculator },
  ];

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50 border-b border-slate-200/80 backdrop-blur-xl bg-white/95">
      
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        
        {/* Logo / Title */}
        <div className="font-bold text-slate-800">
            {tabs.find(tab => tab.id === activeTab)?.label}
        </div>

        {/* Desktop menu */}
        <div className="hidden md:flex gap-2">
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
                <div className={`p-2 rounded-lg ${
                  isActive
                    ? "bg-white/20"
                    : "bg-slate-100 group-hover:bg-emerald-100"
                }`}>
                  <Icon className="w-4 h-4" strokeWidth={2.5} />
                </div>

                <span className="text-sm font-semibold">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hamburger button (mobile) */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 rounded-lg bg-slate-100"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden px-4 pb-4 space-y-2 animate-in slide-in-from-top duration-300">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white"
                    : "text-slate-700 hover:bg-emerald-50"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={2.5} />
                <span className="text-sm font-semibold">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom gradient */}
      <div className="h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"></div>
    </nav>
  );
};

export default Navigation;