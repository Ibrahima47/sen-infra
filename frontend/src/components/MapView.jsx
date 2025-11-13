import { useState, useMemo } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';

// Coordonnées du Sénégal (centrée sur Dakar)
const senegalCenter = {
  lat: 14.713189,
  lng: -17.491577
};

const mapContainerStyle = {
  width: '100%',
  height: '500px',
  borderRadius: '0.5rem'
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: true,
  scaleControl: true,
  streetViewControl: false,
  rotateControl: false,
  fullscreenControl: true,
  styles: [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }]
    }
  ]
};

const MapView = ({ infrastructures }) => {
  const [selectedInfra, setSelectedInfra] = useState(null);
  const [mapMode, setMapMode] = useState('iframe'); // 'iframe' ou 'api'

  // Clé API Google Maps - À remplacer par votre propre clé
  // Obtenez une clé sur: https://console.cloud.google.com/google/maps-apis
  const GOOGLE_MAPS_API_KEY = 'VOTRE_CLE_API_ICI';

  // Fonction pour déterminer la couleur du marqueur selon le risque
  const getMarkerColor = (risque) => {
    if (risque > 70) return '#ef4444'; // Rouge
    if (risque > 40) return '#f59e0b'; // Ambre
    return '#10b981'; // Vert
  };

  // Créer l'URL de l'iframe avec des marqueurs
  const createIframeUrl = useMemo(() => {
    const baseUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d46104.6218340071!2d-17.49157693655478!3d14.713188867257543!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xec172f5b3c5bb71%3A0xb17c17d92d5db21f!2sDakar!5e0!3m2!1sfr!2ssn!4v1761656086294!5m2!1sfr!2ssn';
    return baseUrl;
  }, []);

  // Version avec iframe (simple, sans clé API nécessaire)
  if (mapMode === 'iframe' || GOOGLE_MAPS_API_KEY === 'VOTRE_CLE_API_ICI') {
    return (
      <div className="relative rounded-lg overflow-hidden">
        {/* Carte Google Maps via iframe */}
        <iframe
          src={createIframeUrl}
          width="100%"
          height="500"
          style={{ border: 0, borderRadius: '0.5rem' }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Carte des infrastructures du Sénégal"
        />

        {/* Légende superposée */}
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm p-4 rounded-lg shadow-lg z-10 max-w-[250px]">
          <h3 className="text-sm font-bold text-slate-800 mb-3">Légende</h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500 shadow"></div>
              <span className="text-slate-700 font-medium">État bon (risque &lt; 40%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500 shadow"></div>
              <span className="text-slate-700 font-medium">État moyen (40-70%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500 shadow"></div>
              <span className="text-slate-700 font-medium">État critique (&gt; 70%)</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-300">
            <div className="text-xs text-slate-600">
              <div className="font-semibold">Infrastructures surveillées:</div>
              <div className="mt-1">{infrastructures.length} sites</div>
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-500 italic">
            Cliquez sur une infrastructure ci-dessous pour voir les détails
          </div>
        </div>

        {/* Liste interactive des infrastructures avec scroll */}
        <div className="absolute bottom-4 right-4 max-w-sm space-y-2 max-h-[420px] overflow-y-auto pr-2">
          <div className="space-y-2">
            {infrastructures.map(infra => (
              <div
                key={infra.id}
                onClick={() => setSelectedInfra(selectedInfra?.id === infra.id ? null : infra)}
                className={`bg-white/95 backdrop-blur-sm px-4 py-3 rounded-lg shadow-lg text-xs border-l-4 cursor-pointer transition-all hover:scale-[1.02] hover:shadow-xl ${
                  selectedInfra?.id === infra.id ? 'ring-2 ring-blue-500' : ''
                }`}
                style={{ borderLeftColor: getMarkerColor(infra.risque) }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse"
                      style={{ backgroundColor: getMarkerColor(infra.risque) }}
                    />
                    <span className="text-slate-800 font-semibold truncate">{infra.name}</span>
                  </div>
                  <span className={`badge badge-sm ${
                    infra.risque > 70 ? 'badge-error' :
                    infra.risque > 40 ? 'badge-warning' : 'badge-success'
                  }`}>
                    {infra.risque}%
                  </span>
                </div>

                {/* Informations de base toujours visibles */}
                <div className="text-slate-600 mt-2 space-y-1 ml-4">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700">Région:</span>
                    <span>{infra.region}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700">Type:</span>
                    <span>{infra.type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700">État:</span>
                    <span className={`badge badge-xs ${
                      infra.etat === 'Bon' ? 'badge-success' :
                      infra.etat === 'Moyen' ? 'badge-warning' : 'badge-error'
                    }`}>
                      {infra.etat}
                    </span>
                  </div>
                </div>

                {/* Détails supplémentaires quand sélectionné */}
                {selectedInfra?.id === infra.id && (
                  <div className="mt-3 pt-3 border-t border-slate-200 space-y-2 text-xs">
                    <div className="bg-blue-50 p-2 rounded">
                      <div className="font-bold text-blue-900 mb-1">📍 Coordonnées GPS</div>
                      <div className="text-blue-800">
                        Lat: {infra.latitude.toFixed(4)}, Long: {infra.longitude.toFixed(4)}
                      </div>
                    </div>

                    <div className="bg-amber-50 p-2 rounded">
                      <div className="font-bold text-amber-900 mb-1">⚠️ Détérioration probable</div>
                      <div className="text-amber-800">{infra.deteriorationProbable}</div>
                      <div className="text-amber-600 text-[10px] mt-1">
                        Prédiction basée sur l'historique et l'état actuel
                      </div>
                    </div>

                    <div className="bg-green-50 p-2 rounded">
                      <div className="font-bold text-green-900 mb-1">💰 Coût maintenance estimé</div>
                      <div className="text-green-800">{infra.coutMaintenance}</div>
                    </div>

                    <div className="bg-slate-50 p-2 rounded">
                      <div className="font-bold text-slate-900 mb-1">📋 Détails techniques</div>
                      <div className="text-slate-700 space-y-1">
                        <div>Longueur: {infra.longueur} km</div>
                        <div>Dernière inspection: {infra.lastInspection}</div>
                        <div>Priorité: <span className={`badge badge-xs ${
                          infra.priorite === 'Haute' ? 'badge-error' :
                          infra.priorite === 'Moyenne' ? 'badge-warning' : 'badge-success'
                        }`}>{infra.priorite}</span></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bouton pour basculer vers le mode API (si clé disponible) */}
        {GOOGLE_MAPS_API_KEY !== 'VOTRE_CLE_API_ICI' && (
          <button
            onClick={() => setMapMode('api')}
            className="absolute top-4 right-4 btn btn-sm btn-primary shadow-lg z-10"
          >
            Mode interactif
          </button>
        )}
      </div>
    );
  }

  // Version avec API JavaScript (nécessite une clé API)
  return (
    <div className="relative rounded-lg overflow-hidden">
      <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={senegalCenter}
          zoom={8}
          options={mapOptions}
        >
          {/* Marqueurs pour chaque infrastructure */}
          {infrastructures.map(infra => {
            if (!infra.latitude || !infra.longitude) return null;

            return (
              <Marker
                key={infra.id}
                position={{ lat: infra.latitude, lng: infra.longitude }}
                onClick={() => setSelectedInfra(infra)}
                icon={{
                  path: window.google.maps.SymbolPath.CIRCLE,
                  fillColor: getMarkerColor(infra.risque),
                  fillOpacity: 0.8,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 8,
                }}
              />
            );
          })}

          {/* InfoWindow pour afficher les détails */}
          {selectedInfra && (
            <InfoWindow
              position={{
                lat: selectedInfra.latitude,
                lng: selectedInfra.longitude
              }}
              onCloseClick={() => setSelectedInfra(null)}
            >
              <div className="p-3 max-w-sm">
                <h4 className="font-bold text-slate-800 mb-3 text-base border-b pb-2">{selectedInfra.name}</h4>

                <div className="space-y-3">
                  {/* Informations de base */}
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center gap-2">
                      <strong>Type:</strong>
                      <span className="badge badge-sm badge-outline">{selectedInfra.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <strong>État:</strong>
                      <span className={`badge badge-sm ${
                        selectedInfra.etat === 'Bon' ? 'badge-success' :
                        selectedInfra.etat === 'Moyen' ? 'badge-warning' : 'badge-error'
                      }`}>{selectedInfra.etat}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <strong>Niveau de risque:</strong>
                      <span className={`font-bold ${
                        selectedInfra.risque > 70 ? 'text-red-600' :
                        selectedInfra.risque > 40 ? 'text-amber-600' : 'text-green-600'
                      }`}>{selectedInfra.risque}%</span>
                    </div>
                    <div><strong>Région:</strong> {selectedInfra.region}</div>
                  </div>

                  {/* Détérioration probable */}
                  <div className="bg-amber-50 p-2 rounded border border-amber-200">
                    <div className="font-bold text-amber-900 text-sm mb-1">⚠️ Détérioration probable</div>
                    <div className="text-amber-800 text-sm">{selectedInfra.deteriorationProbable}</div>
                    <div className="text-amber-600 text-xs mt-1 italic">
                      Prédiction basée sur l'IA et l'historique
                    </div>
                  </div>

                  {/* Coût de maintenance */}
                  <div className="bg-green-50 p-2 rounded border border-green-200">
                    <div className="font-bold text-green-900 text-sm mb-1">💰 Coût maintenance</div>
                    <div className="text-green-800 text-sm font-bold">{selectedInfra.coutMaintenance}</div>
                  </div>

                  {/* Détails techniques */}
                  <div className="text-xs text-slate-600 space-y-1 pt-2 border-t">
                    <div><strong>Longueur:</strong> {selectedInfra.longueur} km</div>
                    <div><strong>Dernière inspection:</strong> {selectedInfra.lastInspection}</div>
                    <div>
                      <strong>Priorité:</strong>
                      <span className={`ml-1 badge badge-xs ${
                        selectedInfra.priorite === 'Haute' ? 'badge-error' :
                        selectedInfra.priorite === 'Moyenne' ? 'badge-warning' : 'badge-success'
                      }`}>{selectedInfra.priorite}</span>
                    </div>
                    <div className="pt-1 text-[10px] text-slate-500">
                      GPS: {selectedInfra.latitude.toFixed(4)}, {selectedInfra.longitude.toFixed(4)}
                    </div>
                  </div>
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </LoadScript>

      {/* Légende */}
      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm p-4 rounded-lg shadow-lg">
        <h3 className="text-sm font-bold text-slate-800 mb-3">Légende</h3>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500 shadow"></div>
            <span className="text-slate-700 font-medium">État bon</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500 shadow"></div>
            <span className="text-slate-700 font-medium">État moyen</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 shadow"></div>
            <span className="text-slate-700 font-medium">État critique</span>
          </div>
        </div>
      </div>

      {/* Bouton pour revenir au mode iframe */}
      <button
        onClick={() => setMapMode('iframe')}
        className="absolute top-4 right-4 btn btn-sm btn-secondary shadow-lg"
      >
        Mode simple
      </button>
    </div>
  );
};

export default MapView;