import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapViewProps {
  center: { lat: number; lon: number };
  zoom?: number;
  style?: React.CSSProperties;
  bounds?: { minLat: number; minLon: number; maxLat: number; maxLon: number };
  markers?: Array<{ id: string; lat: number; lon: number; color?: string }>;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

export default function MapView({ center, zoom = 13, style, bounds, markers = [], selectedId = null, onSelect }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    if (instanceRef.current) return;
    const map = L.map(mapRef.current, {
      center: [center.lat, center.lon],
      zoom,
      zoomControl: true,
      attributionControl: true,
      minZoom: 6,
    });
    instanceRef.current = map;

    const imagery = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution:
          'Imagery © Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      }
    );
    imagery.addTo(map);

    const scale = L.control.scale({ imperial: false });
    scale.addTo(map);

    if (bounds) {
      const b = L.latLngBounds(
        [bounds.minLat, bounds.minLon],
        [bounds.maxLat, bounds.maxLon]
      );
      map.setMaxBounds(b.pad(0.02));
      map.fitBounds(b);
      L.rectangle(b, { color: '#0F4C5C', weight: 1, fill: false }).addTo(map);
    }

    const layer = L.layerGroup().addTo(map);
    layerRef.current = layer;

    return () => {
      map.remove();
      instanceRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (instanceRef.current) {
      instanceRef.current.setView([center.lat, center.lon], zoom);
    }
  }, [center.lat, center.lon, zoom]);

  useEffect(() => {
    if (!instanceRef.current || !layerRef.current) return;
    layerRef.current.clearLayers();
    markers.forEach(m => {
      const marker = L.circleMarker([m.lat, m.lon], {
        radius: m.id === selectedId ? 8 : 6,
        color: m.color || (m.id === selectedId ? '#C6A75E' : '#2E7D32'),
        weight: 2,
        fill: true,
        fillOpacity: 0.9,
      });
      if (onSelect) marker.on('click', () => onSelect(m.id));
      marker.addTo(layerRef.current!);
    });
  }, [markers, selectedId, onSelect]);

  return (
    <div
      ref={mapRef}
      style={{
        width: '100%',
        height: '100%',
        ...(style || {}),
      }}
    />
  );
}
