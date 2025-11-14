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

const normalizeData = (data) =>
  data.map((point, idx) => ({
    id: point.id || `infra-${idx}`,
    name: point.name || `Infrastructure ${idx + 1}`,
    type: highwayToType(point.highway || ''),
    region: inferRegion(point.lat, point.lon),
    latitude: point.lat,
    longitude: point.lon,
  }));

const Cartographie = () => {
  const initialFallback = useMemo(() => normalizeData(pontsData), []);
  const [markers, setMarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('Tous');
  const [regionFilter, setRegionFilter] = useState('Toutes');
  const [addMode, setAddMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadMarkers = async () => {
      try {
        setLoading(true);
        const infrastructures = await fetchInfrastructures({ limit: 200 });
        if (!isMounted) return;

        const normalized = infrastructures
          .filter((infra) => typeof infra.latitude === 'number' && typeof infra.longitude === 'number')
          .map((infra) => ({
            id: infra.id,
            name: infra.name,
            type: infra.type,
            region: infra.region || 'Non renseignée',
            latitude: infra.latitude,
            longitude: infra.longitude,
          }));

        if (normalized.length === 0) {
          setMarkers(initialFallback);
          setUsingFallback(true);
          setError('Aucune donnée géolocalisée côté API, utilisation du jeu de démonstration.');
        } else {
          setMarkers(normalized);
          setUsingFallback(false);
          setError(null);
        }
      } catch (err) {
        if (!isMounted) return;
        setMarkers(initialFallback);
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
  }, [initialFallback]);

  const filteredMarkers = useMemo(() => {
    return markers.filter((marker) => {
      const matchesSearch = marker.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'Tous' || marker.type === typeFilter;
      const matchesRegion = regionFilter === 'Toutes' || marker.region === regionFilter;
      return matchesSearch && matchesType && matchesRegion;
    });
  }, [markers, searchTerm, typeFilter, regionFilter]);

  const stats = useMemo(() => {
    const types = markers.reduce((acc, marker) => {
      acc[marker.type] = (acc[marker.type] || 0) + 1;
      return acc;
    }, {});
    return {
      total: markers.length,
      types,
      regions: markers.reduce((acc, marker) => {
        acc[marker.region] = (acc[marker.region] || 0) + 1;
        return acc;
      }, {}),
    };
  }, [markers]);

  const handleMarkerDrag = (id, latlng) => {
    setMarkers((prev) =>
      prev.map((marker) =>
        marker.id === id
          ? { ...marker, latitude: latlng.lat, longitude: latlng.lng, region: inferRegion(latlng.lat, latlng.lng) }
          : marker
      )
    );
  };

  const handleMarkerDelete = (id) => {
    setMarkers((prev) => prev.filter((marker) => marker.id !== id));
    if (selectedMarker?.id === id) {
      setSelectedMarker(null);
    }
  };

  const handleAddMarker = (latlng) => {
    const newMarker = {
      id: `new-${Date.now()}`,
      name: 'Nouvelle infrastructure',
      type: 'À qualifier',
      region: inferRegion(latlng.lat, latlng.lng),
      latitude: latlng.lat,
      longitude: latlng.lng,
    };
    setMarkers((prev) => [...prev, newMarker]);
    setSelectedMarker(newMarker);
    setAddMode(false);
  };

  const handleSelectedUpdate = (field, value) => {
    if (!selectedMarker) return;
    setMarkers((prev) =>
      prev.map((marker) =>
        marker.id === selectedMarker.id
          ? { ...marker, [field]: value }
          : marker
      )
    );
    setSelectedMarker((prev) => ({ ...prev, [field]: value }));
  };

  const regionsOptions = ['Toutes', ...new Set(markers.map((marker) => marker.region))];
  const typeOptions = ['Tous', ...new Set(markers.map((marker) => marker.type))];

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
            <button
              className={`btn ${addMode ? 'btn-warning' : 'btn-primary'}`}
              onClick={() => setAddMode((prev) => !prev)}
            >
              {addMode ? 'Cliquez sur la carte pour placer' : 'Ajouter un point'}
            </button>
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
              onMarkerSelect={setSelectedMarker}
              onMarkerDrag={handleMarkerDrag}
              onMarkerDelete={handleMarkerDelete}
              onAddMarker={handleAddMarker}
              enableAddMode={addMode}
            />
          )}
        </div>
        <div className="card bg-white shadow-xl h-full">
          <div className="card-body space-y-4">
            <h3 className="card-title text-slate-800">Synthèse</h3>
            <div className="stats stats-vertical shadow">
              <div className="stat">
                <div className="stat-title">Total infrastructures</div>
                <div className="stat-value text-primary">{stats.total}</div>
              </div>
              <div className="stat">
                <div className="stat-title">Types recensés</div>
                <div className="stat-value text-secondary">{Object.keys(stats.types).length}</div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-700 mb-2">Répartition par type</h4>
              <div className="space-y-2 max-h-40 overflow-auto pr-2">
                {Object.entries(stats.types).map(([type, count]) => (
                  <div key={type} className="flex justify-between text-sm">
                    <span>{type}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedMarker ? (
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-700">Infrastructure sélectionnée</h4>
                <input
                  className="input input-bordered w-full"
                  value={selectedMarker.name}
                  onChange={(e) => handleSelectedUpdate('name', e.target.value)}
                />
                <input
                  className="input input-bordered w-full"
                  value={selectedMarker.type}
                  onChange={(e) => handleSelectedUpdate('type', e.target.value)}
                />
                <input
                  className="input input-bordered w-full"
                  value={selectedMarker.region}
                  onChange={(e) => handleSelectedUpdate('region', e.target.value)}
                />
                <div className="text-sm text-slate-500">
                  Lat/Lon : {selectedMarker.latitude.toFixed(4)}, {selectedMarker.longitude.toFixed(4)}
                </div>
                <button className="btn btn-error btn-outline w-full" onClick={() => handleMarkerDelete(selectedMarker.id)}>
                  Supprimer cette infrastructure
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Sélectionnez un marqueur pour afficher les détails.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cartographie;
