import React from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';

const interpolateColor = (start, end, factor) => {
  const result = start.map((startVal, index) =>
    Math.round(startVal + factor * (end[index] - startVal))
  );
  return `rgb(${result[0]}, ${result[1]}, ${result[2]})`;
};

const getRiskColor = (risk = 0) => {
  const safe = [16, 185, 129]; // #10b981
  const danger = [239, 68, 68]; // #ef4444
  const factor = Math.min(Math.max(risk, 0), 100) / 100;
  return interpolateColor(safe, danger, factor);
};

const createRiskIcon = (risk = 0, isSelected = false) =>
  L.divIcon({
    className: 'risk-marker',
    html: `
      <div
        style="
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: ${getRiskColor(risk)};
          border: ${isSelected ? '3px solid #2563eb' : '2px solid #ffffff'};
          box-shadow: 0 4px 6px rgba(0,0,0,0.25);
        "
      ></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 18],
    popupAnchor: [0, -18],
  });

const GeoMap = ({
  markers,
  selectedMarkerId,
  onMarkerSelect,
}) => {
  const center = [14.6937, -17.44406];

  return (
    <MapContainer center={center} zoom={6} className="w-full h-[600px] rounded-xl overflow-hidden shadow-lg">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {markers.map((marker) => {
        return (
          <Marker
            key={marker.id}
            position={[marker.latitude, marker.longitude]}
            icon={createRiskIcon(marker.risque, marker.id === selectedMarkerId)}
            eventHandlers={{
              click: () => onMarkerSelect(marker),
            }}
          >
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default GeoMap;
