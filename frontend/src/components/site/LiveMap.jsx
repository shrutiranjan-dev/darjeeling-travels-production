import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const DARJEELING = [27.036, 88.263];

export const LiveMap = ({ driver, pickup, drop, height = 380 }) => {
  const center = driver ? [driver.lat, driver.lng] : DARJEELING;
  return (
    <div className="rounded-2xl overflow-hidden border border-gray-100" style={{ height }} data-testid="live-map">
      <MapContainer center={center} zoom={12} style={{ height: "100%", width: "100%" }}>
        <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
        {driver && (
          <Marker position={[driver.lat, driver.lng]}>
            <Popup>{driver.name} · Live</Popup>
          </Marker>
        )}
        {pickup && <Marker position={pickup}><Popup>Pickup</Popup></Marker>}
        {drop && <Marker position={drop}><Popup>Drop</Popup></Marker>}
        {pickup && drop && <Polyline positions={[pickup, drop]} pathOptions={{ color: "#1B3B2B", weight: 3 }}/>}
      </MapContainer>
    </div>
  );
};
