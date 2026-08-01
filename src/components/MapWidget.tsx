"use client";

import { useEffect, useRef } from 'react';
import { Place } from '../types';
import { mockGnnEdges } from '../lib/mockData';

interface MapWidgetProps {
  places: Place[];
  selectedPlace: Place | null;
  activeOverlay: 'none' | 'transit' | 'gnn';
  itinerary: { steps: { placeId: number }[] } | null;
  userCoords: [number, number];
  onSelectPlace: (place: Place) => void;
  isDarkMode: boolean;
}

export default function MapWidget({
  places,
  selectedPlace,
  activeOverlay,
  itinerary,
  userCoords,
  onSelectPlace,
  isDarkMode,
}: MapWidgetProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const layerGroupsRef = useRef<{
    transit: any;
    gnn: any;
    itinerary: any;
  }>({ transit: null, gnn: null, itinerary: null });

  useEffect(() => {
    let active = true;

    const initLeaflet = async () => {
      const L = await import('leaflet');
      await import('leaflet/dist/leaflet.css');

      if (!active || !mapContainerRef.current) return;

      // Fix default marker icon issues in Webpack/Next.js builds
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });

      // Avoid double initialization
      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          zoomControl: false,
          attributionControl: false,
        }).setView(userCoords, 13);

        // Tile layer reference
        tileLayerRef.current = L.tileLayer(
          isDarkMode
            ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
          { maxZoom: 20 }
        ).addTo(map);

        layerGroupsRef.current.transit = L.layerGroup().addTo(map);
        layerGroupsRef.current.gnn = L.layerGroup().addTo(map);
        layerGroupsRef.current.itinerary = L.layerGroup().addTo(map);

        mapInstanceRef.current = map;
      } else {
        // Update existing tiles style
        tileLayerRef.current.setUrl(
          isDarkMode
            ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
        );
      }

      const map = mapInstanceRef.current;
      const transitLinesGroup = layerGroupsRef.current.transit;
      const gnnEdgesGroup = layerGroupsRef.current.gnn;
      const itineraryPathGroup = layerGroupsRef.current.itinerary;

      // Clear existing layers & markers
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];
      transitLinesGroup.clearLayers();
      gnnEdgesGroup.clearLayers();
      itineraryPathGroup.clearLayers();

      // Render User Pin
      const pulseHtml = `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-6 h-6 bg-sky-500 rounded-full animate-ping opacity-60"></div>
          <div class="relative w-4 h-4 bg-sky-400 border border-white rounded-full shadow-lg"></div>
        </div>
      `;
      const userIcon = L.divIcon({
        html: pulseHtml,
        className: 'custom-user-icon',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      L.marker(userCoords, { icon: userIcon })
        .addTo(map)
        .bindPopup('<b class="text-slate-900">Your Location (MG Road Metro)</b>');

      // Render Geofence (Safe Zone) Circle
      L.circle(userCoords, {
        color: '#0ea5e9',
        fillColor: '#0ea5e9',
        fillOpacity: isDarkMode ? 0.02 : 0.04,
        opacity: 0.25,
        radius: 3500,
        weight: 1,
        dashArray: '3 6',
      }).addTo(map);

      // Custom icon colors & glyphs based on categories
      const getCategoryDetails = (cat: string) => {
        switch (cat.toLowerCase()) {
          case 'nature':
            return { color: '#10b981', glyph: '🌲' }; // Emerald/Park
          case 'museum':
            return { color: '#3b82f6', glyph: '🔬' }; // Blue/Science
          case 'shopping':
            return { color: '#f59e0b', glyph: '🛍️' }; // Amber/Shopping
          case 'historical':
            return { color: '#ec4899', glyph: '🏰' }; // Pink/Palace
          default:
            return { color: '#8b5cf6', glyph: '💻' }; // Purple/Business
        }
      };

      // Draw Places Markers with Glyphs
      places.forEach(place => {
        const { color, glyph } = getCategoryDetails(place.category);
        const markerHtml = `
          <div class="relative flex items-center justify-center cursor-pointer group">
            <!-- Glow effect -->
            <div class="absolute w-8 h-8 rounded-full opacity-40 animate-pulse transition-transform duration-300 group-hover:scale-125" style="background-color: ${color}"></div>
            <!-- Glyph container -->
            <div class="relative w-7 h-7 rounded-full border-2 border-white flex items-center justify-center shadow-md transition-all duration-300 transform group-hover:-translate-y-0.5" style="background-color: ${color}">
              <span class="text-xs">${glyph}</span>
            </div>
          </div>
        `;

        const placeIcon = L.divIcon({
          html: markerHtml,
          className: 'custom-place-icon',
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });

        const marker = L.marker([place.latitude, place.longitude], { icon: placeIcon })
          .addTo(map)
          .on('click', () => onSelectPlace(place));

        markersRef.current.push(marker);

        // Bind quick popup
        marker.bindTooltip(`
          <div class="p-1 font-semibold text-xs text-slate-100 bg-slate-900 rounded border border-slate-700 shadow-xl">
            ${place.name} <span class="ml-1 text-[10px] px-1 rounded bg-slate-800 text-slate-300">AQI: ${place.aqi}</span>
          </div>
        `, {
          permanent: false,
          direction: 'top',
          className: 'custom-tooltip',
          opacity: 0.9,
        });
      });

      // Render Overlays
      if (activeOverlay === 'transit') {
        const metroLineRed: [number, number][] = [
          userCoords,
          [12.9507, 77.5848], // garden
          [12.8946, 77.5978], // hospital
        ];
        const metroLineGreen: [number, number][] = [
          [12.9842, 77.7262], // tech district
          [12.9731, 77.5855], // library
          [12.9592, 77.5912],
        ];
        L.polyline(metroLineRed, { color: '#0ea5e9', weight: 3, dashArray: '5 5', opacity: 0.8 }).addTo(transitLinesGroup);
        L.polyline(metroLineGreen, { color: '#10b981', weight: 3, dashArray: '5 5', opacity: 0.8 }).addTo(transitLinesGroup);
      }

      if (activeOverlay === 'gnn') {
        mockGnnEdges.forEach(edge => {
          const n1 = places.find(p => p.id === edge.from);
          const n2 = places.find(p => p.id === edge.to);
          if (n1 && n2) {
            L.polyline([[n1.latitude, n1.longitude], [n2.latitude, n2.longitude]], {
              color: '#a855f7',
              weight: edge.weight * 4,
              opacity: edge.weight * 0.8,
            }).addTo(gnnEdgesGroup);
          }
        });
      }

      // Draw Itinerary Path
      if (itinerary && itinerary.steps.length > 1) {
        const pathPoints: [number, number][] = [];
        itinerary.steps.forEach(s => {
          const p = places.find(item => item.id === s.placeId);
          if (p) pathPoints.push([p.latitude, p.longitude]);
        });

        if (pathPoints.length > 1) {
          L.polyline(pathPoints, {
            color: '#a855f7',
            weight: 4,
            opacity: 0.95,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(itineraryPathGroup);
        }
      }

      // Smooth pan to selected place
      if (selectedPlace) {
        map.panTo([selectedPlace.latitude, selectedPlace.longitude], { animate: true, duration: 0.8 });
      }
    };

    initLeaflet();

    return () => {
      active = false;
    };
  }, [places, selectedPlace, activeOverlay, itinerary, userCoords, onSelectPlace, isDarkMode]);

  return <div ref={mapContainerRef} className="w-full h-full z-10 bg-slate-950" />;
}
