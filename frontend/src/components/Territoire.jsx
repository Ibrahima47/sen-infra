import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fetchRegionGraph, fetchItinerary } from '../services/api';
import { MapPin, Navigation as RouteIcon } from 'lucide-react';

const Territoire = ({ data }) => {
  const [selectedRegion, setSelectedRegion] = useState(data.territoireImpact?.[0]?.region || 'Dakar');
  const [graphData, setGraphData] = useState({ nodes: [], edges: [] });
  const [graphLoading, setGraphLoading] = useState(false);
  const [graphError, setGraphError] = useState(null);

  const [itineraireParams, setItineraireParams] = useState({
    source_id: '',
    target_id: '',
  });
  const [itineraire, setItineraire] = useState(null);
  const [itineraireLoading, setItineraireLoading] = useState(false);
  const [itineraireError, setItineraireError] = useState(null);

  useEffect(() => {
    if (!selectedRegion) return;
    setGraphLoading(true);
    setGraphError(null);
    fetchRegionGraph(selectedRegion)
      .then((payload) => {
        setGraphData(payload);
        // Préremplir le formulaire itinéraire avec 2 infrastructures si dispo
        if (payload.nodes.length >= 2) {
          setItineraireParams({
            source_id: payload.nodes[0].id,
            target_id: payload.nodes[1].id,
          });
        }
      })
      .catch((err) => setGraphError(err.message))
      .finally(() => setGraphLoading(false));
  }, [selectedRegion]);

  const handleItineraireSubmit = async (e) => {
    e.preventDefault();
    if (!itineraireParams.source_id || !itineraireParams.target_id) return;
    setItineraireLoading(true);
    setItineraireError(null);
    setItineraire(null);
    try {
      const payload = await fetchItinerary(itineraireParams);
      setItineraire(payload);
    } catch (err) {
      setItineraireError(err.message);
    } finally {
      setItineraireLoading(false);
    }
  };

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
          <div
            key={idx}
            className={`card bg-white shadow-lg cursor-pointer transition ${
              selectedRegion === region.region ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedRegion(region.region)}
          >
            <div className="card-body">
              <h3 className="card-title text-slate-800 mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                {region.region}
              </h3>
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

      {/* Section Neo4j */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card bg-white shadow-xl">
          <div className="card-body">
            <h3 className="card-title text-slate-800 mb-4">Réseau régional — {selectedRegion}</h3>
            {graphLoading ? (
              <div className="text-center py-10">
                <span className="loading loading-spinner loading-lg text-primary"></span>
                <p className="text-slate-500 mt-3">Chargement du graphe...</p>
              </div>
            ) : graphError ? (
              <div className="alert alert-error">
                <span>{graphError}</span>
              </div>
            ) : (
              <div>
                <p className="text-sm text-slate-500 mb-4">
                  {graphData.nodes.length} infrastructures — {graphData.edges.length} connexions (Neo4j)
                </p>
                <div className="space-y-3 max-h-64 overflow-auto pr-2 border rounded-lg p-3">
                  {graphData.nodes.map((node) => (
                    <div key={node.id} className="flex items-center justify-between text-sm">
                      <div>
                        <p className="font-semibold text-slate-800">{node.name}</p>
                        <p className="text-slate-500 text-xs">{node.type} — Risque {node.risque}%</p>
                      </div>
                      <span className="badge badge-outline">ID #{node.id}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card bg-gradient-to-br from-blue-50 to-cyan-50 shadow-xl">
          <div className="card-body">
            <h3 className="card-title text-slate-800 mb-4 flex items-center gap-2">
              <RouteIcon className="w-5 h-5 text-primary" />
              Itinéraire alternatif
            </h3>
            <form className="space-y-3" onSubmit={handleItineraireSubmit}>
              <div>
                <label className="label"><span className="label-text">ID source</span></label>
                <input
                  type="number"
                  className="input input-bordered w-full"
                  value={itineraireParams.source_id}
                  onChange={(e) => setItineraireParams((prev) => ({ ...prev, source_id: e.target.value }))}
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="label"><span className="label-text">ID destination</span></label>
                <input
                  type="number"
                  className="input input-bordered w-full"
                  value={itineraireParams.target_id}
                  onChange={(e) => setItineraireParams((prev) => ({ ...prev, target_id: e.target.value }))}
                  min="1"
                  required
                />
              </div>
              <button className="btn btn-primary w-full" disabled={itineraireLoading}>
                {itineraireLoading ? 'Calcul en cours...' : 'Calculer le chemin'}
              </button>
            </form>

            {itineraireError && (
              <div className="alert alert-error mt-4">
                <span>{itineraireError}</span>
              </div>
            )}

            {itineraire && (
              <div className="mt-4 bg-white rounded-lg p-4 border border-blue-100">
                <p className="font-semibold text-slate-800 mb-2">
                  Chemin trouvé ({itineraire.length} liaisons)
                </p>
                <ol className="list-decimal text-sm text-slate-600 pl-4 space-y-1">
                  {itineraire.nodes.map((node) => (
                    <li key={node.id}>
                      #{node.id} — {node.name || 'Infrastructure'} (Risque {node.risque ?? 'N/A'}%)
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Territoire;
