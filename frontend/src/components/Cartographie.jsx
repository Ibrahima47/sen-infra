import React, { useEffect, useMemo, useState } from 'react';
import GeoMap from './GeoMap';
import pontsData from '../data/pontsSenegal.json';
import { fetchInfrastructures } from '../services/api';

const highwayToType = (highway = '') => {
  const map = {
    autoroute: 'Autoroute',
    'route principale': 'Route principale',
    'route nationale': 'Route nationale',
    'route regionale': 'Route régionale',
    'bretelle d\'autoroute': 'Bretelle',
  };
  return map[highway.toLowerCase?.() || highway] || 'Infrastructure';
};

const regionBounds = [
  { name: 'Dakar', lat: [14.5, 14.95], lon: [-17.6, -17.0] },
  { name: 'Thiès', lat: [14.3, 15.3], lon: [-17.3, -16.0] },
  { name: 'Saint-Louis', lat: [15.8, 16.6], lon: [-16.8, -15.4] },
  { name: 'Ziguinchor', lat: [12.4, 13.4], lon: [-16.5, -15.2] },
  { name: 'Kaolack', lat: [13.5, 14.3], lon: [-16.4, -15.3] },
  { name: 'Tambacounda', lat: [12.3, 14.0], lon: [-14.5, -12.0] },
];

const inferRegion = (lat, lon) => {
  const match = regionBounds.find(
    (r) => lat >= r.lat[0] && lat <= r.lat[1] && lon >= r.lon[0] && lon <= r.lon[1]
  );
  return match ? match.name : 'Non renseignée';
};

const normalizeFallback = (data) =>
  data.map((point, idx) => {
    const risk = point.risk ?? Math.min(95, 20 + (idx * 7) % 80);
    let etat = 'Bon';
    let priorite = 'Basse';
    if (risk >= 70) {
      etat = 'Critique';
      priorite = 'Haute';
    } else if (risk >= 40) {
      etat = 'Moyen';
      priorite = 'Moyenne';
    }

    return {
      id: point.id || `fallback-${idx}`,
      name: point.name || `Infrastructure ${idx + 1}`,
      type: highwayToType(point.highway || ''),
      region: inferRegion(point.lat, point.lon),
      latitude: point.lat,
      longitude: point.lon,
      risque: risk,
      etat,
      priorite,
      coutMaintenance: null,
      lastInspection: null,
      images: [],
    };
  });

const formatDate = (value) => {
  if (!value) return 'Non renseignée';
  try {
    return new Intl.DateTimeFormat('fr-FR').format(new Date(value));
  } catch {
    return value;
  }
};

const Cartographie = () => {
  const fallbackData = useMemo(() => normalizeFallback(pontsData), []);
  const [markers, setMarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('Tous');
  const [regionFilter, setRegionFilter] = useState('Toutes');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const loadMarkers = async () => {
      try {
        setLoading(true);
        const infrastructures = await fetchInfrastructures({ limit: 200 });
        if (!isMounted) return;

        const normalized = infrastructures
          .filter(
            (infra) =>
              typeof infra.latitude === 'number' &&
              typeof infra.longitude === 'number'
          )
          .map((infra) => ({
            id: infra.id,
            name: infra.name,
            type: infra.type,
            region: infra.region || 'Non renseignée',
            latitude: infra.latitude,
            longitude: infra.longitude,
            risque: infra.risque ?? 0,
            etat: infra.etat,
            priorite: infra.priorite,
            coutMaintenance: infra.cout_maintenance ?? null,
            lastInspection: infra.last_inspection,
            images: infra.images || [],
          }));

        if (normalized.length === 0) {
          setMarkers(fallbackData);
          setUsingFallback(true);
          setError('Aucune donnée géolocalisée côté API, utilisation du jeu de démonstration.');
        } else {
          setMarkers(normalized);
          setUsingFallback(false);
          setError(null);
        }
      } catch (err) {
        if (!isMounted) return;
        setMarkers(fallbackData);
        setUsingFallback(true);
        setError(err.message || 'Impossible de récupérer les infrastructures.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadMarkers();
    return () => {
      isMounted = false;
    };
  }, [fallbackData]);

  const filteredMarkers = useMemo(() => {
    return markers.filter((marker) => {
      const matchesSearch = marker.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'Tous' || marker.type === typeFilter;
      const matchesRegion = regionFilter === 'Toutes' || marker.region === regionFilter;
      return matchesSearch && matchesType && matchesRegion;
    });
  }, [markers, searchTerm, typeFilter, regionFilter]);

  useEffect(() => {
    if (selectedMarker && !filteredMarkers.some((m) => m.id === selectedMarker.id)) {
      setSelectedMarker(null);
    }
  }, [filteredMarkers, selectedMarker]);

  useEffect(() => {
    setImageIndex(0);
  }, [selectedMarker?.id]);

  const stats = useMemo(() => {
    const types = markers.reduce((acc, marker) => {
      acc[marker.type] = (acc[marker.type] || 0) + 1;
      return acc;
    }, {});

    const risqueTotal = markers.reduce((sum, marker) => sum + (marker.risque || 0), 0);

    return {
      total: markers.length,
      types,
      critiques: markers.filter((marker) => (marker.risque || 0) >= 70).length,
      risqueMoyen: markers.length ? Math.round((risqueTotal / markers.length) * 10) / 10 : 0,
    };
  }, [markers]);

  const regionsOptions = ['Toutes', ...new Set(markers.map((marker) => marker.region))];
  const typeOptions = ['Tous', ...new Set(markers.map((marker) => marker.type))];

  const handleMarkerSelect = (marker) => {
    setSelectedMarker(marker);
  };

  const handleImageNav = (direction) => {
    if (!selectedMarker?.images || selectedMarker.images.length <= 1) return;
    setImageIndex((prev) => {
      const total = selectedMarker.images.length;
      if (direction === 'prev') {
        return prev === 0 ? total - 1 : prev - 1;
      }
      return prev === total - 1 ? 0 : prev + 1;
    });
  };

  return (
    <div className="space-y-6">
      <div className="card bg-white shadow-lg">
        <div className="card-body flex flex-col gap-4">
          {error && (
            <div className={`alert ${usingFallback ? 'alert-warning' : 'alert-error'} shadow-sm`}>
              <span>{error}</span>
            </div>
          )}
          <div className="flex flex-col lg:flex-row gap-4">
            <input
              type="text"
              placeholder="Rechercher par nom..."
              className="input input-bordered w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="select select-bordered"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              {typeOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <select
              className="select select-bordered"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            >
              {regionsOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {loading ? (
            <div className="flex items-center justify-center h-[600px] bg-slate-50 rounded-xl shadow-inner">
              <div className="text-center">
                <span className="loading loading-spinner loading-lg text-primary"></span>
                <p className="mt-4 text-slate-500">Chargement de la carte...</p>
              </div>
            </div>
          ) : (
            <GeoMap
              markers={filteredMarkers}
              selectedMarkerId={selectedMarker?.id}
              onMarkerSelect={handleMarkerSelect}
            />
          )}
        </div>
        <div className="card bg-white shadow-xl h-full">
          <div className="card-body space-y-4">
            <h3 className="card-title text-slate-800 flex items-center justify-between">
              {selectedMarker ? selectedMarker.name : 'Statistiques globales'}
              {selectedMarker && (
                <span className="badge badge-outline">Risque {selectedMarker.risque ?? 'N/A'}%</span>
              )}
            </h3>

            {selectedMarker ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm text-slate-600">
                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">Type</span>
                    <p className="font-semibold text-slate-800">{selectedMarker.type}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">Région</span>
                    <p className="font-semibold text-slate-800">{selectedMarker.region}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">État</span>
                    <p className="font-semibold text-slate-800">{selectedMarker.etat || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">Priorité</span>
                    <p className="font-semibold text-slate-800">{selectedMarker.priorite || 'N/A'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm text-slate-600">
                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">Inspection</span>
                    <p className="font-semibold text-slate-800">{formatDate(selectedMarker.lastInspection)}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-400">Coût maintenance</span>
                    <p className="font-semibold text-slate-800">
                      {selectedMarker.coutMaintenance ? `${selectedMarker.coutMaintenance} Mds` : 'N/A'}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-700 mb-2">Galerie</h4>
                  {selectedMarker.images && selectedMarker.images.length > 0 ? (
                    <div className="relative">
                      <img
                        src={selectedMarker.images[imageIndex]}
                        alt={`Infrastructure ${selectedMarker.name}`}
                        className="rounded-lg object-cover w-full h-48 border border-slate-200"
                      />
                      {selectedMarker.images.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="btn btn-circle btn-sm absolute left-2 top-1/2 -translate-y-1/2"
                            onClick={() => handleImageNav('prev')}
                          >
                            ❮
                          </button>
                          <button
                            type="button"
                            className="btn btn-circle btn-sm absolute right-2 top-1/2 -translate-y-1/2"
                            onClick={() => handleImageNav('next')}
                          >
                            ❯
                          </button>
                        </>
                      )}
                      <div className="flex justify-center gap-1 mt-2">
                        {selectedMarker.images.map((_, idx) => (
                          <span
                            key={idx}
                            className={`w-2 h-2 rounded-full ${idx === imageIndex ? 'bg-primary' : 'bg-slate-300'}`}
                          ></span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-lg text-sm text-slate-500 border">
                      Aucune image disponible pour cette infrastructure.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="stats stats-vertical shadow">
                  <div className="stat">
                    <div className="stat-title">Total infrastructures</div>
                    <div className="stat-value text-primary">{stats.total}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-title">Infrastructures critiques</div>
                    <div className="stat-value text-red-500">{stats.critiques}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-title">Risque moyen</div>
                    <div className="stat-value text-amber-500">{stats.risqueMoyen}%</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-700 mb-2">Répartition par type</h4>
                  <div className="space-y-2 max-h-48 overflow-auto pr-2">
                    {Object.entries(stats.types).map(([type, count]) => (
                      <div key={type} className="flex justify-between text-sm">
                        <span>{type}</span>
                        <span className="font-semibold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cartographie;
