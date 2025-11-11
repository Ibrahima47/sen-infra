import React from 'react';
import MapView from './MapView';
import { getEtatBadgeClass, getPrioriteBadgeClass } from '../utils/helpers';

const Cartographie = ({ data }) => {
  return (
    <div className="space-y-6">
      <div className="card bg-white shadow-lg">
        <div className="card-body">
          <h3 className="card-title text-slate-800 mb-4">Vue cartographique des infrastructures</h3>
          <MapView infrastructures={data.routes} />
        </div>
      </div>

      <div className="card bg-white shadow-lg">
        <div className="card-body">
          <h3 className="card-title text-slate-800 mb-4">Liste des infrastructures</h3>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Infrastructure</th>
                  <th>État</th>
                  <th>Risque</th>
                  <th>Priorité</th>
                  <th>Longueur (km)</th>
                  <th>Dernière inspection</th>
                </tr>
              </thead>
              <tbody>
                {data.routes.map(route => (
                  <tr key={route.id} className="hover">
                    <td className="font-medium">{route.name}</td>
                    <td>
                      <span className={`badge ${getEtatBadgeClass(route.etat)}`}>
                        {route.etat}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <progress 
                          className={`progress w-20 ${
                            route.risque > 70 ? 'progress-error' :
                            route.risque > 40 ? 'progress-warning' :
                            'progress-success'
                          }`} 
                          value={route.risque} 
                          max="100"
                        ></progress>
                        <span className="text-sm">{route.risque}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-outline ${getPrioriteBadgeClass(route.priorite)}`}>
                        {route.priorite}
                      </span>
                    </td>
                    <td>{route.longueur}</td>
                    <td className="text-sm text-slate-600">{route.lastInspection}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cartographie;