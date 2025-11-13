import React from 'react';
import { Activity, MapPin, TrendingUp, Clock, DollarSign, Calculator } from 'lucide-react';

const Navigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Activity },
    { id: 'carte', label: 'Cartographie', icon: MapPin },
    { id: 'predictif', label: 'Analyse prédictive', icon: TrendingUp },
    { id: 'projets', label: 'Suivi projets', icon: Clock },
    { id: 'territoire', label: 'Impact territorial', icon: DollarSign },
    { id: 'simulation', label: 'Simulation d\'Impact', icon: Calculator },
  ];

  return (
    <nav className="bg-white shadow-md sticky top-0 z-10">
      <div className="container mx-auto px-6">
        <div className="flex gap-1">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-blue-600 hover:border-blue-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;