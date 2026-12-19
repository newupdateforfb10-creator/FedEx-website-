import React, { useState } from 'react';
import { Plane, Building2, CloudSun, Activity, Radio } from 'lucide-react';
import { LOGISTICS_IMAGES } from '../../data/logisticsMedia';

export const GlobalHubs: React.FC = () => {
  const [selectedHub, setSelectedHub] = useState('MEM');

  const HUBS = [
    {
      id: 'MEM',
      name: 'World Hub Memphis',
      code: 'MEM',
      city: 'Memphis, TN, USA',
      role: 'Global Primary Superhub',
      sortCapacity: '480,000 packages/hr',
      dailyFlights: '320 Cargo Sort Flights',
      status: '100% Operational',
      weather: 'Clear, 24°C',
      customsTime: '< 18 minutes avg',
      coordinates: '35.0424° N, 89.9767° W',
      activeFlight: 'FDX-719 Boeing 77F (Inbound from Frankfurt)'
    },
    {
      id: 'IND',
      name: 'Indianapolis Hub',
      code: 'IND',
      city: 'Indianapolis, IN, USA',
      role: 'North American Central Hub',
      sortCapacity: '160,000 packages/hr',
      dailyFlights: '110 Cargo Flights',
      status: '100% Operational',
      weather: 'Partly Cloudy, 21°C',
      customsTime: '< 15 minutes avg',
      coordinates: '39.7173° N, 86.2944° W',
      activeFlight: 'FDX-402 Airbus A300 (Inbound from San Jose)'
    },
    {
      id: 'CDG',
      name: 'Paris Charles de Gaulle Hub',
      code: 'CDG',
      city: 'Paris, France',
      role: 'European Primary Hub',
      sortCapacity: '105,000 packages/hr',
      dailyFlights: '85 Air Express Routes',
      status: 'Optimal Uptime',
      weather: 'Clear, 19°C',
      customsTime: '< 22 minutes avg',
      coordinates: '49.0097° N, 2.5479° E',
      activeFlight: 'FDX-120 Boeing 767F (En Route to Cologne)'
    },
    {
      id: 'CAN',
      name: 'Guangzhou Asia Hub',
      code: 'CAN',
      city: 'Guangzhou, China',
      role: 'Asia-Pacific Primary Gateway',
      sortCapacity: '136,000 packages/hr',
      dailyFlights: '98 Regional Cargo Routes',
      status: 'High Volume Operations',
      weather: 'Humid, 28°C',
      customsTime: '< 30 minutes avg',
      coordinates: '23.3924° N, 113.2988° E',
      activeFlight: 'FDX-881 Boeing 77F (Inbound from Haneda)'
    },
    {
      id: 'STN',
      name: 'Stansted Airport Hub',
      code: 'STN',
      city: 'London, United Kingdom',
      role: 'UK & Transatlantic Express Depot',
      sortCapacity: '75,000 packages/hr',
      dailyFlights: '52 Cargo Flights',
      status: '100% Operational',
      weather: 'Light Mist, 16°C',
      customsTime: '< 20 minutes avg',
      coordinates: '51.8860° N, 0.2389° E',
      activeFlight: 'FDX-309 Boeing 757F (Inbound from Paris)'
    }
  ];

  const currentHubData = HUBS.find((h) => h.id === selectedHub) || HUBS[0];

  return (
    <div className="bg-[#0a0a0c] rounded-3xl p-6 sm:p-8 border border-purple-900/30 shadow-2xl space-y-6 relative overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6600] mb-1.5 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[#FF6600]" />
            <span>Global Air & Cargo Operations</span>
          </p>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            FedEx Global Hub Network & Flight Radar
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Monitor primary international sorting superhubs, air cargo flight corridors, and customs clearance capacity.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 shrink-0 tabular-nums">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Network Operational · 99.98%</span>
        </div>
      </div>

      {/* Hub selector tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {HUBS.map((hub) => (
          <button
            key={hub.id}
            onClick={() => setSelectedHub(hub.id)}
            className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
              selectedHub === hub.id
                ? 'bg-[#FF6600] border-orange-400 text-white font-bold shadow-lg shadow-[#FF6600]/20'
                : 'bg-neutral-900/60 border-white/5 text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
            }`}
          >
            <p className="text-xs font-black uppercase tracking-wider">{hub.code}</p>
            <p className="text-[10px] truncate opacity-90">{hub.name}</p>
          </button>
        ))}
      </div>

      {/* Selected Hub Detail Box with Real Airport Sorting Hub Banner */}
      <div className="bg-gradient-to-br from-[#120826] to-[#0a0a10] rounded-2xl overflow-hidden border border-purple-500/25">
        <div className="relative h-44 sm:h-56 w-full overflow-hidden">
          <img
            src={LOGISTICS_IMAGES.hubAirportSorting}
            alt="Automated airport parcel sorting facility"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#120826] via-[#0c0716]/55 to-black/25 pointer-events-none" />
          <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#FF6600]" />
                <h4 className="text-lg sm:text-xl font-extrabold text-white">
                  {currentHubData.name} ({currentHubData.code})
                </h4>
              </div>
              <p className="text-xs text-neutral-200 mt-0.5">
                {currentHubData.city} · <span className="text-purple-200 font-semibold">{currentHubData.role}</span>
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-black/50 backdrop-blur-sm border border-emerald-400/25 px-3 py-1.5 rounded-xl">
              <Activity className="w-3.5 h-3.5" />
              <span>{currentHubData.status}</span>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Specs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-black/40 p-4 rounded-xl border border-white/5">
              <span className="text-neutral-400 block font-medium mb-1">Sorting Capacity</span>
              <span className="text-sm font-bold text-white tabular-nums">{currentHubData.sortCapacity}</span>
            </div>

            <div className="bg-black/40 p-4 rounded-xl border border-white/5">
              <span className="text-neutral-400 block font-medium mb-1">Daily Air Sort Flights</span>
              <span className="text-sm font-bold text-[#FF6600] tabular-nums">{currentHubData.dailyFlights}</span>
            </div>

            <div className="bg-black/40 p-4 rounded-xl border border-white/5">
              <span className="text-neutral-400 block font-medium mb-1">Hub Weather Status</span>
              <span className="text-sm font-bold text-cyan-300 flex items-center gap-1">
                <CloudSun className="w-3.5 h-3.5 text-cyan-400" />
                <span>{currentHubData.weather}</span>
              </span>
            </div>

            <div className="bg-black/40 p-4 rounded-xl border border-white/5">
              <span className="text-neutral-400 block font-medium mb-1">Avg Customs Clear Speed</span>
              <span className="text-sm font-bold text-purple-300 tabular-nums">{currentHubData.customsTime}</span>
            </div>
          </div>

          {/* Active Flight Telemetry */}
          <div className="bg-[#4D148C]/20 border border-purple-500/30 p-4 rounded-xl flex items-center gap-3">
            <Plane className="w-5 h-5 text-[#FF6600] shrink-0" />
            <div className="overflow-hidden text-xs">
              <span className="text-neutral-400 block font-semibold uppercase text-[10px] tracking-wider">
                Scheduled Inbound / Outbound Flight
              </span>
              <span className="font-bold text-white font-mono">{currentHubData.activeFlight}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
