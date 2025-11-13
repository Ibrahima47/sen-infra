import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Territoire = ({ data }) => {
  return (
    <div className="space-y-6">
      <div className="card bg-white shadow-lg">
        <div className="card-body">
          <h3 className="card-title text-slate-800 mb-4">Indicateurs de développement territorial</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.territoireImpact}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="region" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
              <Legend />
              <Bar dataKey="accessibilite" fill="#3b82f6" name="Accessibilité" />
              <Bar dataKey="emploi" fill="#10b981" name="Emploi" />
              <Bar dataKey="services" fill="#f59e0b" name="Services" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data.territoireImpact.map((region, idx) => (
          <div key={idx} className="card bg-white shadow-lg">
            <div className="card-body">
              <h3 className="card-title text-slate-800 mb-4">{region.region}</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">Accessibilité</span>
                    <span className="font-semibold text-blue-600">{region.accessibilite}%</span>
                  </div>
                  <progress className="progress progress-primary w-full" value={region.accessibilite} max="100"></progress>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">Emploi</span>
                    <span className="font-semibold text-green-600">{region.emploi}%</span>
                  </div>
                  <progress className="progress progress-success w-full" value={region.emploi} max="100"></progress>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">Accès aux services</span>
                    <span className="font-semibold text-amber-600">{region.services}%</span>
                  </div>
                  <progress className="progress progress-warning w-full" value={region.services} max="100"></progress>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg">
        <div className="card-body">
          <h3 className="card-title text-slate-800 mb-4">Simulation d'impact</h3>
          <div className="bg-white rounded-lg p-4 border border-blue-200">
            <p className="text-slate-700 mb-4">
              <span className="font-semibold">Scénario:</span> Construction d'un nouveau pont à Fatick
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div className="stat bg-green-50 rounded-lg">
                <div className="stat-title text-green-800">Accessibilité</div>
                <div className="stat-value text-green-600 text-2xl">+28%</div>
              </div>
              <div className="stat bg-blue-50 rounded-lg">
                <div className="stat-title text-blue-800">Emplois Générés</div>
                <div className="stat-value text-blue-600 text-2xl">+15%</div>
              </div>
              <div className="stat bg-amber-50 rounded-lg">
                <div className="stat-title text-amber-800">Services</div>
                <div className="stat-value text-amber-600 text-2xl">+22%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Territoire;