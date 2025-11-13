import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';

const GeoMap = ({
  markers,
  selectedMarkerId,
  onMarkerSelect,
  colorForRisk,
}) => {
  const center = [14.6937, -17.44406];

  return (
    <MapContainer center={center} zoom={6} className="w-full h-[600px] rounded-xl overflow-hidden shadow-lg">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {markers.map((marker) => {
        const color = colorForRisk(marker.risque);
        return (
          <CircleMarker
            key={marker.id}
            center={[marker.latitude, marker.longitude]}
            pathOptions={{
              color,
              fillColor: color,
              fillOpacity: marker.id === selectedMarkerId ? 0.9 : 0.7,
              weight: marker.id === selectedMarkerId ? 3 : 1,
            }}
            radius={marker.id === selectedMarkerId ? 12 : 8}
            eventHandlers={{
              click: () => onMarkerSelect(marker),
            }}
          >
            <Popup>
              <div className="space-y-2 text-sm">
                <p className="font-semibold text-slate-800">{marker.name}</p>
                <p className="text-slate-500">Type : {marker.type}</p>
                <p className="text-slate-500">Région : {marker.region}</p>
                <p className="text-slate-500">Risque : {marker.risque ?? 'N/A'}%</p>
                <p className="text-slate-500">Lat/Lon : {marker.latitude.toFixed(4)}, {marker.longitude.toFixed(4)}</p>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
};

export default GeoMap;
