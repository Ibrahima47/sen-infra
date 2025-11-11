import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, AlertTriangle, CheckCircle, DollarSign } from 'lucide-react';
import StatsCard from './StatsCard';

const Dashboard = ({ data }) => {
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Infrastructures"
          value={data.stats.totalInfra}
          subtitle="Réseaux routiers, ponts, ports, aéroports"
          icon={Activity}
          gradient="from-blue-500 to-blue-600"
          iconBg="bg-white/20"
        />
        
        <StatsCard
          title="Infrastructures à risque"
          value={data.stats.enDanger}
          subtitle="Intervention prioritaire requise"
          icon={AlertTriangle}
          gradient="from-red-500 to-red-600"
          iconBg="bg-white/20"
        />
        
        <StatsCard
          title="Projets actifs"
          value={data.stats.projetsActifs}
          subtitle="En cours d'exécution"
          icon={CheckCircle}
          gradient="from-green-500 to-green-600"
          iconBg="bg-white/20"
        />
        
        <StatsCard
          title="Budget total (Mds FCFA)"
          value={data.stats.budgetTotal}
          subtitle="Investissements 2025"
          icon={DollarSign}
          gradient="from-amber-500 to-amber-600"
          iconBg="bg-white/20"
        />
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
  );
};

export default Dashboard;