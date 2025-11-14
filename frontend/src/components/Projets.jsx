import React, { useMemo } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getStatutBadgeClass } from '../utils/helpers';

const STATUT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const Projets = ({ data }) => {
  const statutData = useMemo(() => {
    const counts = data.projets.reduce((acc, projet) => {
      const key = projet.statut || 'Non renseigné';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [data.projets]);

  return (
    <div className="space-y-6">
      <div className="card bg-white shadow-lg">
        <div className="card-body">
          <h3 className="card-title text-slate-800 mb-4">Chantiers en cours</h3>
          <div className="space-y-4">
            {data.projets.map(projet => (
              <div key={projet.id} className="border border-slate-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-slate-800">{projet.nom}</h4>
                    <p className="text-sm text-slate-600">Budget: {projet.budget} Mds FCFA</p>
                  </div>
                  <span className={`badge ${getStatutBadgeClass(projet.statut)}`}>
                    {projet.statut}
                  </span>
                </div>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">Avancement</span>
                      <span className="font-semibold text-slate-800">{projet.avancement}%</span>
                    </div>
                    <progress className="progress progress-primary w-full" value={projet.avancement} max="100"></progress>
                  </div>
                  <div className="flex justify-between text-sm">
                    <div>
                      <span className="text-slate-500">Dépensé:</span>
                      <span className="ml-2 font-semibold text-slate-700">{projet.depense} Mds</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Délai:</span>
                      <span className={`ml-2 font-semibold ${
                        projet.delai > 0 ? 'text-red-600' :
                        projet.delai < 0 ? 'text-green-600' :
                        'text-slate-700'
                      }`}>
                        {projet.delai > 0 ? '+' : ''}{projet.delai} jours
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card bg-white shadow-lg">
          <div className="card-body">
            <h3 className="card-title text-slate-800 mb-4">Performance budgétaire</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.budgetData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="categorie" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Legend />
                <Bar dataKey="budget" fill="#3b82f6" name="Budget alloué" />
                <Bar dataKey="depense" fill="#10b981" name="Dépenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card bg-white shadow-lg">
          <div className="card-body">
            <h3 className="card-title text-slate-800 mb-4">Statut des chantiers</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statutData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUT_COLORS[index % STATUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projets;
