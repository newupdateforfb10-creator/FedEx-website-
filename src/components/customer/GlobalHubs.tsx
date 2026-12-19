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
      activeFlight: 'FDX-719 Boeing 77F (Inbound from Frankfurt)',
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
      activeFlight: 'FDX-402 Airbus A300 (Inbound from San Jose)',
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
      activeFlight: 'FDX-120 Boeing 767F (En Route to Cologne)',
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
      activeFlight: 'FDX-881 Boeing 77F (Inbound from Haneda)',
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
      activeFlight: 'FDX-309 Boeing 757F (Inbound from Paris)',
    },
  ];

  const currentHubData = HUBS.find((h) => h.id === selectedHub) || HUBS[0];

  return (
    <div className="bg-white rounded-md p-5 sm:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6200] mb-1.5 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" />
            <span>Global Air & Cargo Operations</span>
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-[#1F2937] tracking-tight">
            FedEx Global Hub Network & Locations
          </h3>
          <p className="text-xs sm:text-sm text-[#595959] mt-1">
            Explore primary international sorting superhubs, air cargo flight corridors, and customs clearance capacity.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 shrink-0 tabular-nums">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          <span>Network Operational • 99.98%</span>
        </div>
      </div>

      {/* Hub selector tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {HUBS.map((hub) => (
          <button
            key={hub.id}
            onClick={() => setSelectedHub(hub.id)}
            className={`p-3 rounded-[2px] border text-center transition-colors cursor-pointer ${
              selectedHub === hub.id
                ? 'bg-[#FF6200] border-[#FF6200] text-white font-bold'
                : 'bg-[#F9FAFB] border-[#E5E7EB] text-[#333333] hover:bg-[#F3EEF9] hover:border-[#4D148C]'
            }`}
          >
            <p className="text-xs font-black uppercase tracking-wider">{hub.code}</p>
            <p className="text-[10px] truncate opacity-90">{hub.name}</p>
          </button>
        ))}
      </div>

      {/* Selected Hub Detail Box with Airport Sorting Hub Banner */}
      <div className="rounded border border-[#E5E7EB] overflow-hidden bg-white">
        <div className="relative h-44 sm:h-56 w-full overflow-hidden">
          <img
            src={LOGISTICS_IMAGES.hubAirportSorting}
            alt="Automated airport parcel sorting facility"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 pointer-events-none" />
          <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#FF8C42]" />
                <h4 className="text-lg sm:text-xl font-bold text-white">
                  {currentHubData.name} ({currentHubData.code})
                </h4>
              </div>
              <p className="text-xs text-white/90 mt-0.5">
                {currentHubData.city} •{' '}
                <span className="font-semibold text-[#FED7AA]">{currentHubData.role}</span>
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-200 bg-black/55 border border-emerald-400/40 px-3 py-1.5 rounded">
              <Activity className="w-3.5 h-3.5" />
              <span>{currentHubData.status}</span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5 bg-[#F9FAFB]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-white p-4 rounded border border-[#E5E7EB]">
              <span className="text-[#595959] block font-semibold mb-1">Sorting Capacity</span>
              <span className="text-sm font-bold text-[#1F2937] tabular-nums">
                {currentHubData.sortCapacity}
              </span>
            </div>

            <div className="bg-white p-4 rounded border border-[#E5E7EB]">
              <span className="text-[#595959] block font-semibold mb-1">Daily Air Sort Flights</span>
              <span className="text-sm font-bold text-[#FF6200] tabular-nums">
                {currentHubData.dailyFlights}
              </span>
            </div>

            <div className="bg-white p-4 rounded border border-[#E5E7EB]">
              <span className="text-[#595959] block font-semibold mb-1">Hub Weather Status</span>
              <span className="text-sm font-bold text-[#1F2937] flex items-center gap-1">
                <CloudSun className="w-4 h-4 text-[#4D148C]" />
                <span>{currentHubData.weather}</span>
              </span>
            </div>

            <div className="bg-white p-4 rounded border border-[#E5E7EB]">
              <span className="text-[#595959] block font-semibold mb-1">Avg Customs Clear Speed</span>
              <span className="text-sm font-bold text-[#4D148C] tabular-nums">
                {currentHubData.customsTime}
              </span>
            </div>
          </div>

          <div className="bg-[#F3EEF9] border border-[#D8C7EE] p-4 rounded flex items-center gap-3">
            <Plane className="w-5 h-5 text-[#FF6200] shrink-0" />
            <div className="overflow-hidden text-xs">
              <span className="text-[#4D148C] block font-extrabold uppercase text-[10px] tracking-wider">
                Scheduled Inbound / Outbound Flight
              </span>
              <span className="font-bold text-[#1F2937] font-mono">
                {currentHubData.activeFlight}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
