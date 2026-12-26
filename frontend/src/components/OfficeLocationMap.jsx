import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, Minus, Plus } from 'lucide-react';

const OFFICE_COORDS = [24.65047, 46.74066];
const DEFAULT_ZOOM = 16;

export default function OfficeLocationMap({ officeTitle, address, directionsLabel, directionsUrl }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return undefined;

    const map = L.map(el, {
      center: OFFICE_COORDS,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    mapRef.current = map;

    // Real street-level OpenStreetMap tiles
    const osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    });
    osmLayer.addTo(map);

    // Ensure Leaflet recalculates container size after layout/motion settle
    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(el);
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 250);

    // Custom YAS Green Location Marker
    const markerIcon = L.divIcon({
      className: 'ct-leaflet-pin-wrap',
      html: `
        <div class="ct-leaflet-pin" aria-hidden="true">
          <span class="ct-leaflet-pin__pulse"></span>
          <span class="ct-leaflet-pin__core">
            <span class="ct-leaflet-pin__inner"></span>
          </span>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -20],
    });

    const marker = L.marker(OFFICE_COORDS, { icon: markerIcon }).addTo(map);
    marker.bindPopup(
      `<div class="ct-leaflet-popup">
        <strong>${officeTitle}</strong>
        <span>${address}</span>
      </div>`,
      { closeButton: false, offset: [0, -6] }
    );

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [officeTitle, address]);

  const handleZoomIn = () => {
    if (mapRef.current) mapRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapRef.current) mapRef.current.zoomOut();
  };

  const handleRecenter = () => {
    if (mapRef.current) {
      mapRef.current.setView(OFFICE_COORDS, DEFAULT_ZOOM, { animate: true });
    }
  };

  return (
    <div className="ct-real-map">
      <div ref={containerRef} className="ct-real-map__canvas" />

      {/* Custom YAS-branded Zoom & Recenter Controls */}
      <div className="ct-real-map__controls" aria-label="Map controls">
        <button
          type="button"
          className="ct-real-map__ctrl-btn"
          onClick={handleZoomIn}
          aria-label="Zoom in"
        >
          <Plus size={16} />
        </button>
        <button
          type="button"
          className="ct-real-map__ctrl-btn"
          onClick={handleZoomOut}
          aria-label="Zoom out"
        >
          <Minus size={16} />
        </button>
        <button
          type="button"
          className="ct-real-map__ctrl-btn"
          onClick={handleRecenter}
          aria-label="Center map on YAS Logistics office"
        >
          <LocateFixed size={15} />
        </button>
      </div>

      {/* Subtle floating coordinates badge */}
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="ct-real-map__badge"
        dir="ltr"
      >
        <span className="ct-real-map__badge-dot" aria-hidden="true" />
        <span>24.6505° N, 46.7407° E · {directionsLabel}</span>
      </a>
    </div>
  );
}
