"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Place, RouteOption, ItineraryPlan } from '../types';
import { mockPlaces, mockGnnEdges } from '../lib/mockData';
import {
  Compass,
  MapPin,
  Wind,
  Shield,
  Activity,
  Navigation,
  FileText,
  Clock,
  Sparkles,
  TrendingDown,
  Layers,
  Heart,
  TrendingUp,
  Map as MapIcon,
  Search,
  SlidersHorizontal,
  Plus,
  Moon,
  Sun,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const MapWidget = dynamic(() => import('../components/MapWidget'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-slate-500 font-mono">Spawning GIS Map Engine...</p>
      </div>
    </div>
  )
});

export default function Dashboard() {
  const [places, setPlaces] = useState<Place[]>(mockPlaces);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(mockPlaces[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [settingFilter, setSettingFilter] = useState<'all' | 'indoor' | 'outdoor'>('all');
  const [activeOverlay, setActiveOverlay] = useState<'none' | 'transit' | 'gnn'>('none');
  
  // UI states
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Route comparison state
  const [selectedMode, setSelectedMode] = useState('transit');
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([
    { mode: 'transit', duration: 18, cost: 20, co2: 0.15 },
    { mode: 'cab', duration: 32, cost: 180, co2: 1.85 },
    { mode: 'eco-walk', duration: 42, cost: 0, co2: 0.0 }
  ]);

  // AI itinerary generator states
  const [itineraryPreference, setItineraryPreference] = useState<'indoor' | 'outdoor'>('outdoor');
  const [itinerary, setItinerary] = useState<ItineraryPlan | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // Loading animation overlay
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showLoader, setShowLoader] = useState(true);

  // Static user location: Hussain Sagar, Hyderabad
  const userCoords: [number, number] = [17.4241, 78.4746];

  // Loader loop
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setShowLoader(false), 300);
          return 100;
        }
        return prev + 8;
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // Filter logic
  const filteredPlaces = places.filter(place => {
    const matchesSearch = place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.subcategory.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || place.category === categoryFilter;
    const matchesSetting = settingFilter === 'all' || place.setting === settingFilter;
    return matchesSearch && matchesCategory && matchesSetting;
  });

  // Calculate distance based on Haversine formula
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
  };

  // Generate itinerary
  const generateItinerary = async () => {
    setIsGeneratingPlan(true);
    try {
      const response = await fetch('/api/ai-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ setting: itineraryPreference, startHour: '9' }),
      });
      const data = await response.json();
      setItinerary(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Helper styles for standardized pills
  const pillClass = (active: boolean) => 
    `py-1.5 px-3 rounded-lg text-[10px] font-bold tracking-wide uppercase transition-all ${
      active
        ? (isDarkMode ? 'bg-slate-800 text-slate-100 shadow-md' : 'bg-white text-slate-900 shadow-sm border border-slate-200/60')
        : 'text-slate-400 hover:text-slate-700'
    }`;

  const containerClass = `flex rounded-xl p-1 border transition-colors ${
    isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-100 border-slate-200'
  }`;

  return (
    <div className={`relative w-screen h-screen flex flex-col overflow-hidden font-sans select-none transition-colors duration-300 ${isDarkMode ? 'bg-[#050b18] text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Dynamic Loading Screen */}
      {showLoader && (
        <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center transition-all duration-300 ${isDarkMode ? 'bg-[#050b18]' : 'bg-slate-50'}`}>
          <div className="flex flex-col items-center max-w-sm w-full px-6 text-center">
            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center mb-6 animate-pulse border ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-100 border-emerald-200'}`}>
              <Compass className={`w-8 h-8 animate-spin ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`} style={{ animationDuration: '3s' }} />
            </div>
            <h2 className={`text-xl font-bold tracking-tight mb-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>Smart Hyderabad Dashboard</h2>
            <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'} text-xs mb-8`}>Synchronizing IoT sensors & mapping systems...</p>
            <div className={`w-full rounded-full h-1 relative overflow-hidden ${isDarkMode ? 'bg-slate-850' : 'bg-slate-200'}`}>
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-100"
                style={{ width: `${loadingProgress}%` }}
              ></div>
            </div>
            <span className={`text-[10px] font-mono mt-2 tracking-wider ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>{loadingProgress}%</span>
          </div>
        </div>
      )}

      {/* Header bar */}
      <header className={`flex-shrink-0 flex items-center justify-between px-6 py-3.5 border-b transition-colors ${isDarkMode ? 'bg-slate-900/60 border-slate-800/80 backdrop-blur-md' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-100'}`}>
            <Compass className={`w-5 h-5 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`} />
          </div>
          <div>
            <h1 className={`text-sm font-extrabold tracking-tight ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>HYDERABAD SMART-GUIDE</h1>
            <p className={`text-[10px] font-mono tracking-wider ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>LIVE DATA STREAM • HUSSAIN SAGAR GRID</p>
          </div>
        </div>

        {/* Filters & Toggles */}
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search locations..."
              className={`border rounded-xl py-2 pl-9 pr-4 text-xs w-48 focus:outline-none focus:border-emerald-500 transition-colors ${isDarkMode ? 'bg-slate-950/60 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white'}`}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className={containerClass}>
            <button
              onClick={() => setSettingFilter('all')}
              className={pillClass(settingFilter === 'all')}
            >
              ALL
            </button>
            <button
              onClick={() => setSettingFilter('indoor')}
              className={pillClass(settingFilter === 'indoor')}
            >
              INDOOR
            </button>
            <button
              onClick={() => setSettingFilter('outdoor')}
              className={pillClass(settingFilter === 'outdoor')}
            >
              OUTDOOR
            </button>
          </div>

          {/* Dark / Light Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${isDarkMode ? 'bg-slate-900 border-slate-800 hover:bg-slate-850' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm'}`}
            title="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      {/* Main dashboard content (Height constrained, no screen scrolling) */}
      <main className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Sidebar: Location search & lists */}
        <section className={`border-r flex flex-col transition-all duration-300 relative min-h-0 ${sidebarCollapsed ? 'w-0 border-none' : 'w-80'} ${isDarkMode ? 'border-slate-800/80 bg-slate-900/10' : 'border-slate-200 bg-slate-50'}`}>
          
          {/* Quick list header */}
          <div className={`flex-shrink-0 p-3.5 border-b flex items-center justify-between transition-colors ${isDarkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}>
            <span className={`text-xs font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>Monitored Locations</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${isDarkMode ? 'bg-slate-850 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>{filteredPlaces.length} online</span>
          </div>

          {/* List items (Scrollable internally) */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredPlaces.map(place => (
              <div
                key={place.id}
                onClick={() => setSelectedPlace(place)}
                className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer ${selectedPlace?.id === place.id ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/40 shadow-emerald-500/5' : 'bg-emerald-50 border-emerald-300 shadow-sm text-slate-900') : (isDarkMode ? 'bg-slate-950/40 border-slate-850 hover:bg-slate-900/60' : 'bg-white border-slate-200 hover:bg-slate-100/50')}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-xs font-bold truncate pr-2">{place.name}</h4>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${place.aqi < 50 ? 'bg-emerald-100 text-emerald-800' : place.aqi < 100 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                    AQI {place.aqi}
                  </span>
                </div>
                <p className={`text-[10px] line-clamp-1 mb-2 ${isDarkMode ? 'text-slate-300 font-medium' : 'text-slate-600'}`}>{place.description}</p>
                <div className="flex items-center justify-between text-[9px] text-slate-505">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{getDistance(userCoords[0], userCoords[1], place.latitude, place.longitude)} km</span>
                  </div>
                  <span className="capitalize">{place.setting} • {place.crowdLevel}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Layer switcher */}
          <div className={`flex-shrink-0 p-4 border-t transition-colors ${isDarkMode ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200 bg-white'}`}>
            <span className="text-[10px] font-bold text-slate-400 tracking-wider block mb-2">MAP RENDER OVERLAYS</span>
            <div className={containerClass}>
              <button
                onClick={() => setActiveOverlay('none')}
                className={pillClass(activeOverlay === 'none')}
              >
                STANDARD
              </button>
              <button
                onClick={() => setActiveOverlay('transit')}
                className={pillClass(activeOverlay === 'transit')}
              >
                METRO
              </button>
              <button
                onClick={() => setActiveOverlay('gnn')}
                className={pillClass(activeOverlay === 'gnn')}
              >
                GNN
              </button>
            </div>
          </div>
        </section>

        {/* Center Section: Map & Selected Place Details */}
        <section className="flex-1 flex flex-col p-4 gap-4 overflow-hidden relative min-h-0">
          
          {/* Collapse sidebar toggle bar trigger */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={`absolute left-0 top-1/2 transform -translate-y-1/2 z-20 w-4 h-12 flex items-center justify-center rounded-r-md border border-l-0 shadow-md cursor-pointer transition-colors ${isDarkMode ? 'bg-slate-900 border-slate-800 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-100'}`}
          >
            {sidebarCollapsed ? <ChevronRight className="w-3 h-3 text-slate-400" /> : <ChevronLeft className="w-3 h-3 text-slate-400" />}
          </button>

          {/* Top KPI widgets */}
          <div className="flex-shrink-0 grid grid-cols-4 gap-4">
            <div className={`border rounded-xl p-3 flex items-center justify-between shadow-sm transition-colors ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block">WEATHER</span>
                <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>27°C • Sunny</span>
              </div>
              <Wind className="w-5 h-5 text-sky-500" />
            </div>
            
            <div className={`border rounded-xl p-3 flex items-center justify-between shadow-sm transition-colors ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block">AVG AQI INDEX</span>
                <span className="text-sm font-bold text-emerald-600">62 • Safe</span>
              </div>
              <Activity className="w-5 h-5 text-emerald-600" />
            </div>

            <div className={`border rounded-xl p-3 flex items-center justify-between shadow-sm transition-colors ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block">ACTIVE STATIONS</span>
                <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>10 / 10 Online</span>
              </div>
              <Shield className="w-5 h-5 text-emerald-600" />
            </div>

            <div className={`border rounded-xl p-3 flex items-center justify-between shadow-sm transition-colors ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block">GNN TRAFFIC FLOW</span>
                <span className="text-sm font-bold text-purple-600">Optimal Load</span>
              </div>
              <Layers className="w-5 h-5 text-purple-600" />
            </div>
          </div>

          {/* Map Mount Point (Stretches to take maximum remaining height, minimum bounds are zero to avoid overflow!) */}
          <div className={`flex-1 min-h-0 relative border rounded-[32px] overflow-hidden shadow-2xl transition-colors ${isDarkMode ? 'border-emerald-500/20 bg-slate-950 shadow-emerald-500/5' : 'border-slate-200 bg-slate-100 shadow-slate-300'}`}>
            <MapWidget
              places={places}
              selectedPlace={selectedPlace}
              activeOverlay={activeOverlay}
              itinerary={itinerary}
              userCoords={userCoords}
              onSelectPlace={(place) => setSelectedPlace(place)}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* Place Specific Details (Locked height container) */}
          {selectedPlace && (
            <div className={`flex-shrink-0 border rounded-2xl p-4 shadow-sm transition-colors grid grid-cols-1 md:grid-cols-2 gap-4 ${isDarkMode ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'}`}>
              
              {/* Left Column: Core Identity and Description */}
              <div className="space-y-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className={`text-sm font-bold tracking-tight ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{selectedPlace.name}</h3>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded capitalize ${selectedPlace.setting === 'outdoor' ? 'bg-sky-50 text-sky-600 border border-sky-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                      {selectedPlace.setting}
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-650'}`}>
                      Crowd: {selectedPlace.crowdLevel}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 capitalize">{selectedPlace.subcategory} • Located {getDistance(userCoords[0], userCoords[1], selectedPlace.latitude, selectedPlace.longitude)} km away</span>
                </div>
                
                <p className={`text-[11px] leading-normal line-clamp-2 ${isDarkMode ? 'text-slate-200 font-medium' : 'text-slate-700'}`}>{selectedPlace.description}</p>
              </div>

              {/* Right Column: Protocols & Live Insights */}
              <div className={`flex flex-col justify-between pl-0 md:pl-4 border-t md:border-t-0 md:border-l pt-2.5 md:pt-0 gap-2 ${isDarkMode ? 'border-slate-800/80' : 'border-slate-150'}`}>
                <div className="space-y-0.5">
                  <span className="text-slate-400 block text-[9px] font-bold tracking-wider">OPERATIONAL PROTOCOLS</span>
                  <span className={`text-[11px] block ${isDarkMode ? 'text-slate-250 font-medium' : 'text-slate-700'}`}>{selectedPlace.detailsEventTimeOrEvent || 'Standard business hours'}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-400 block text-[9px] font-bold tracking-wider">ADDITIONAL LIVE INSIGHTS</span>
                  <span className={`text-[11px] block ${isDarkMode ? 'text-slate-250 font-medium' : 'text-slate-700'}`}>{selectedPlace.detailsAdditionalInfo || 'Air filtration systems functioning optimally.'}</span>
                </div>
              </div>

            </div>
          )}
        </section>

        {/* Right Section: Route switcher & AI Plan generator */}
        <section className={`w-80 border-l flex flex-col transition-colors min-h-0 ${isDarkMode ? 'border-slate-800/80 bg-slate-900/10' : 'border-slate-200 bg-slate-50'}`}>
          
          {/* Unified Eco-Route Tab Switcher */}
          <div className={`flex-shrink-0 p-4 border-b space-y-3 transition-colors ${isDarkMode ? 'border-slate-800 bg-slate-900/20' : 'border-slate-200 bg-white'}`}>
            <span className={`text-xs font-semibold block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>Eco-Route Optimization</span>
            
            <div className={containerClass}>
              {routeOptions.map((opt) => (
                <button
                  key={opt.mode}
                  onClick={() => setSelectedMode(opt.mode)}
                  className={`flex-1 ${pillClass(selectedMode === opt.mode)}`}
                >
                  {opt.mode.replace('eco-', '')}
                </button>
              ))}
            </div>

            {/* Displaying selected route option metrics */}
            {selectedMode && (() => {
              const opt = routeOptions.find(o => o.mode === selectedMode);
              if (!opt) return null;
              return (
                <div className={`p-3 rounded-xl border flex flex-col gap-1 transition-colors ${isDarkMode ? 'bg-slate-950/40 border-slate-850' : 'bg-slate-50 border-slate-150'}`}>
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className={`capitalize ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{selectedMode.replace('-', ' ')} Summary</span>
                    <span className="text-sky-600 font-bold">{opt.duration} mins</span>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-550">
                    <span>CO₂ Saved: {opt.co2} kg</span>
                    <span className="text-emerald-600 font-bold">{opt.cost > 0 ? `₹${opt.cost}` : 'FREE'}</span>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* AI Itinerary planning widget (Scrolls internally if necessary) */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span className={`text-xs font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>AI Itinerary Planner</span>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[9px] text-slate-400 block font-bold mb-1">CHOOSE PREFERRED ENVIRONMENT</span>
                <div className={containerClass}>
                  <button
                    onClick={() => setItineraryPreference('indoor')}
                    className={`flex-1 ${pillClass(itineraryPreference === 'indoor')}`}
                  >
                    INDOOR
                  </button>
                  <button
                    onClick={() => setItineraryPreference('outdoor')}
                    className={`flex-1 ${pillClass(itineraryPreference === 'outdoor')}`}
                  >
                    OUTDOOR
                  </button>
                </div>
              </div>

              <button
                onClick={generateItinerary}
                disabled={isGeneratingPlan}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-md hover:shadow-purple-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isGeneratingPlan ? 'Optimizing Routes...' : 'Generate Smart Itinerary'}
              </button>

              {/* Rendering plan steps */}
              {itinerary && (
                <div className={`border rounded-xl p-3 shadow-sm animate-fade-in transition-colors ${isDarkMode ? 'bg-slate-950/40 border-slate-850' : 'bg-white border-slate-200'}`}>
                  <div className="flex justify-between items-center text-[10px] font-bold text-purple-600 mb-2">
                    <span>Low Pollution Path</span>
                    <span>CO₂ saved: {itinerary.co2Saved}kg</span>
                  </div>
                  <div className={`space-y-3 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] ${isDarkMode ? 'before:bg-slate-800' : 'before:bg-slate-200'}`}>
                    {itinerary.steps.map((step, idx) => {
                      const place = places.find(p => p.id === step.placeId);
                      return (
                        <div key={idx} className="relative pl-6 space-y-0.5">
                          <div className="absolute left-[5px] top-[5px] w-2 h-2 rounded-full bg-purple-500 border border-white"></div>
                          <span className="text-[9px] text-slate-400 font-mono block">{step.timeSlot}</span>
                          <span className={`text-[10px] font-bold text-slate-800 block`}>{place?.name}</span>
                          <span className={`text-[9px] block leading-tight ${isDarkMode ? 'text-slate-350' : 'text-slate-650'}`}>{step.activity}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
