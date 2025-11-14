import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Predictif = ({ data }) => {
  const recommendations = useMemo(() => {
    if (!data?.routes?.length) {
      return [];
    }

    const formatter = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return [...data.routes]
      .sort((a, b) => (b.risque || 0) - (a.risque || 0))
      .slice(0, 4)
      .map((route) => ({
        id: route.id,
        titre: route.name,
        action: `Priorité ${route.priorite} · Région ${route.region || 'N/A'}`,
        impact: route.risque >= 80 ? 'Critique' : route.risque >= 60 ? 'Haute' : 'Modérée',
        cout: route.coutMaintenance
          ? `${formatter.format(route.coutMaintenance)} Mds FCFA`
          : 'Coût à estimer',
        delai: route.etat === 'Critique' ? 'Intervention immédiate' : '≤ 3 mois',
      }));
  }, [data.routes]);

  return (
    <div className="space-y-6">
      <div className="card bg-white shadow-lg">
        <div className="card-body">
          <h3 className="card-title text-slate-800 mb-4">Modèle prédictif de dégradation</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.degradationTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="mois" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  <Line type="monotone" dataKey="risque" stroke="#ef4444" strokeWidth={3} name="Risque moyen" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div>
              <h4 className="font-semibold text-slate-700 mb-3">Prédictions à 6 mois</h4>
              <div className="space-y-3">
                <div className="stat bg-red-50 rounded-lg">
                  <div className="stat-title text-red-800">Infrastructures critiques</div>
                  <div className="stat-value text-red-600">+23%</div>
                  <div className="stat-desc text-red-700">Sans intervention</div>
                </div>
                <div className="stat bg-amber-50 rounded-lg">
                  <div className="stat-title text-amber-800">Coût estimé maintenance</div>
                  <div className="stat-value text-amber-600">12.3 Mds</div>
                  <div className="stat-desc text-amber-700">FCFA sur 6 mois</div>
                </div>
                <div className="stat bg-green-50 rounded-lg">
                  <div className="stat-title text-green-800">Économie potentielle</div>
                  <div className="stat-value text-green-600">4.7 Mds</div>
                  <div className="stat-desc text-green-700">Avec maintenance préventive</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card bg-white shadow-lg">
        <div className="card-body">
          <h3 className="card-title text-slate-800 mb-4">Recommandations IA</h3>
          {recommendations.length === 0 ? (
            <p className="text-sm text-slate-500">Pas d'infrastructures critiques détectées pour le moment.</p>
          ) : (
            <div className="space-y-4">
              {recommendations.map((rec) => (
                <div key={rec.id} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-slate-800">{rec.titre}</h4>
                      <p className="text-sm text-slate-600 mt-1">{rec.action}</p>
                    </div>
                    <span className={`badge ${
                      rec.impact === 'Critique' ? 'badge-error' :
                      rec.impact === 'Haute' ? 'badge-warning' :
                      'badge-info'
                    }`}>
                      {rec.impact}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-6 mt-3 text-sm">
                    <div>
                      <span className="text-slate-500">Coût:</span>
                      <span className="ml-2 font-semibold text-slate-700">{rec.cout}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Délai:</span>
                      <span className="ml-2 font-semibold text-slate-700">{rec.delai}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Predictif;
