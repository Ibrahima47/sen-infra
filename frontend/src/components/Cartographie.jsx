import React, { useEffect, useMemo, useState } from 'react';
import GeoMap from './GeoMap';
import pontsData from '../data/pontsSenegal.json';

const normalize = (value = '') =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const riskColor = (risk = 0) => {
  if (risk >= 70) return '#ef4444';
  if (risk >= 40) return '#f97316';
  return '#22c55e';
};

const generateImages = (name) => {
  const base = encodeURIComponent(name || 'infrastructure senegal');
  return [0, 1, 2].map((idx) => `https://source.unsplash.com/900x600/?infrastructure,${base}&sig=${idx}`);
};

const Cartographie = ({ data }) => {
  const baseRoutes = data?.routes || [];
  const coordsByName = useMemo(
    () => new Map(pontsData.map((pont) => [normalize(pont.name || String(pont.id)), pont])),
    []
  );

  const infrastructures = useMemo(() => {
    return baseRoutes.map((infra, idx) => {
      const geo = coordsByName.get(normalize(infra.name)) || pontsData[idx % pontsData.length];
      return {
        ...infra,
        latitude: geo?.lat ?? infra.latitude ?? 14.7,
        longitude: geo?.lon ?? infra.longitude ?? -17.4,
        images: infra.images && infra.images.length ? infra.images : generateImages(infra.name),
      };
    });
  }, [baseRoutes, coordsByName]);

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('Tous');
  const [regionFilter, setRegionFilter] = useState('Toutes');
  const [selectedInfra, setSelectedInfra] = useState(null);

  const filteredInfras = useMemo(() => {
    return infrastructures.filter((infra) => {
      const haystack = `${infra.name} ${infra.type} ${infra.region}`;
      const matchesSearch = normalize(haystack).includes(normalize(searchTerm));
      const matchesType = typeFilter === 'Tous' || infra.type === typeFilter;
      const matchesRegion = regionFilter === 'Toutes' || infra.region === regionFilter;
      return matchesSearch && matchesType && matchesRegion;
    });
  }, [infrastructures, searchTerm, typeFilter, regionFilter]);

  useEffect(() => {
    if (selectedInfra && !filteredInfras.some((infra) => infra.id === selectedInfra.id)) {
      setSelectedInfra(null);
    }
  }, [filteredInfras, selectedInfra]);

  const regionsOptions = ['Toutes', ...new Set(infrastructures.map((infra) => infra.region))];
  const typeOptions = ['Tous', ...new Set(infrastructures.map((infra) => infra.type))];

  const globalStats = useMemo(() => {
    const total = infrastructures.length;
    const types = infrastructures.reduce((acc, infra) => {
      acc[infra.type] = (acc[infra.type] || 0) + 1;
      return acc;
    }, {});
    const byRisk = { critique: 0, eleve: 0, modere: 0 };
    infrastructures.forEach((infra) => {
      if (infra.risque >= 70) byRisk.critique += 1;
      else if (infra.risque >= 40) byRisk.eleve += 1;
      else byRisk.modere += 1;
    });
    return { total, types, byRisk };
  }, [infrastructures]);

  const noResult = filteredInfras.length === 0;

  return (
    <div className="space-y-6">
      <div className="card bg-white shadow-lg">
        <div className="card-body flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <input
              type="text"
              placeholder="Rechercher par nom, type ou région"
              className="input input-bordered w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select className="select select-bordered" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              {typeOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <select className="select select-bordered" value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)}>
              {regionsOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
          {noResult && <div className="alert alert-warning">Aucune infrastructure ne correspond à la recherche.</div>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {noResult ? (
            <div className="card bg-white shadow-lg h-[600px] flex items-center justify-center text-slate-500">
              Ajustez vos filtres pour afficher des infrastructures.
            </div>
          ) : (
            <GeoMap
              markers={filteredInfras}
              selectedMarkerId={selectedInfra?.id}
              onMarkerSelect={setSelectedInfra}
              colorForRisk={riskColor}
            />
          )}
        </div>

        <div className="card bg-white shadow-xl h-full">
          <div className="card-body space-y-4">
            {selectedInfra ? (
              <>
                <div>
                  <h3 className="card-title text-slate-800">{selectedInfra.name}</h3>
                  <p className="text-slate-500 text-sm">{selectedInfra.type} · {selectedInfra.region}</p>
                </div>
                <div className="badge badge-lg" style={{ backgroundColor: `${riskColor(selectedInfra.risque)}20`, color: riskColor(selectedInfra.risque) }}>
                  Risque {Math.round(selectedInfra.risque)}%
                </div>
                <div className="carousel w-full h-48 rounded-xl">
                  {selectedInfra.images?.length ? (
                    selectedInfra.images.map((url, idx) => (
                      <div key={idx} className="carousel-item w-full">
                        <img src={url} alt={`Vue ${selectedInfra.name}`} className="w-full h-48 object-cover" loading="lazy" />
                      </div>
                    ))
                  ) : (
                    <div className="w-full h-48 bg-slate-100 flex items-center justify-center text-slate-500">
                      Aucune image disponible
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-3 rounded-lg bg-slate-50">
                    <p className="text-slate-500">Longueur</p>
                    <p className="font-semibold">{selectedInfra.longueur || 'N/A'} km</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50">
                    <p className="text-slate-500">Priorité</p>
                    <p className="font-semibold">{selectedInfra.priorite}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50">
                    <p className="text-slate-500">État</p>
                    <p className="font-semibold">{selectedInfra.etat}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50">
                    <p className="text-slate-500">Inspection</p>
                    <p className="font-semibold">{selectedInfra.lastInspection || 'N/A'}</p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h3 className="card-title text-slate-800">Statistiques globales</h3>
                <div className="stats stats-vertical shadow">
                  <div className="stat">
                    <div className="stat-title">Total infrastructures</div>
                    <div className="stat-value text-primary">{globalStats.total}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-title">Types recensés</div>
                    <div className="stat-value text-secondary">{Object.keys(globalStats.types).length}</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-700 mb-2">Répartition par type</h4>
                  <div className="space-y-2 max-h-32 overflow-auto">
                    {Object.entries(globalStats.types).map(([type, count]) => (
                      <div key={type} className="flex justify-between text-sm">
                        <span>{type}</span>
                        <span className="font-semibold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-700 mb-2">Niveau de risque</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span>Critique (&gt;70%)</span><span>{globalStats.byRisk.critique}</span></div>
                    <div className="flex justify-between"><span>Élevé (40-70%)</span><span>{globalStats.byRisk.eleve}</span></div>
                    <div className="flex justify-between"><span>Modéré (&lt;40%)</span><span>{globalStats.byRisk.modere}</span></div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cartographie;
