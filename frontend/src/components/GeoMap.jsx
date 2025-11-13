import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const SelectedIcon = new L.Icon({
  iconUrl: markerIcon2x,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const MapClickHandler = ({ enableAddMode, onAdd }) => {
  useMapEvents({
    click: (event) => {
      if (!enableAddMode) return;
      onAdd(event.latlng);
    },
  });
  return null;
};

const GeoMap = ({
  markers,
  selectedMarkerId,
  onMarkerSelect,
  onMarkerDrag,
  onMarkerDelete,
  onAddMarker,
  enableAddMode,
}) => {
  const center = [14.6937, -17.44406];

  return (
    <MapContainer center={center} zoom={6} className="w-full h-[600px] rounded-xl overflow-hidden shadow-lg">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler enableAddMode={enableAddMode} onAdd={onAddMarker} />
      {markers.map((marker) => {
        const markerProps = marker.id === selectedMarkerId ? { icon: SelectedIcon } : {};
        return (
          <Marker
            key={marker.id}
            position={[marker.latitude, marker.longitude]}
            draggable
            {...markerProps}
            eventHandlers={{
              dragend: (event) => onMarkerDrag(marker.id, event.target.getLatLng()),
              click: () => onMarkerSelect(marker),
            }}
          >
          <Popup>
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-slate-800">{marker.name}</p>
              <p className="text-slate-500">Type : {marker.type}</p>
              <p className="text-slate-500">Région : {marker.region}</p>
              <p className="text-slate-500">Lat/Lon : {marker.latitude.toFixed(4)}, {marker.longitude.toFixed(4)}</p>
              <button
                className="btn btn-error btn-xs w-full"
                onClick={() => onMarkerDelete(marker.id)}
              >
                Supprimer
              </button>
            </div>
          </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default GeoMap;
