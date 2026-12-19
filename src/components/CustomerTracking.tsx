import React, { useState } from 'react';
import {
  Calculator,
  Settings2,
  MapPin,
  Layers,
  Truck,
  Globe,
  ShieldCheck,
  Clock,
  Plane,
  ArrowRight,
  Search,
} from 'lucide-react';
import { RateCalculator } from './customer/RateCalculator';
import { DeliveryManager } from './customer/DeliveryManager';
import { GlobalHubs } from './customer/GlobalHubs';
import { ServicesFleet } from './customer/ServicesFleet';
import { CustomsGuide } from './customer/CustomsGuide';
import { SchedulePickup } from './customer/SchedulePickup';
import { OperationsGallery } from './customer/OperationsGallery';
import { LOGISTICS_IMAGES } from '../data/logisticsMedia';

interface CustomerTrackingProps {
  onSearchSubmitted: (trackingNumber: string) => void;
}

const QUICK_ACTIONS = [
  { id: 'rates', label: 'Rate & Transit', icon: Calculator },
  { id: 'pickup', label: 'Schedule Pickup', icon: Truck },
  { id: 'delivery', label: 'Manage Delivery', icon: Settings2 },
  { id: 'hubs', label: 'Locations', icon: MapPin },
  { id: 'services', label: 'Services', icon: Layers },
  { id: 'customs', label: 'Customs Guide', icon: Globe },
];

export const CustomerTracking: React.FC<CustomerTrackingProps> = ({
  onSearchSubmitted,
}) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = searchInput.trim().toUpperCase();
    if (!cleanNum) return;
    onSearchSubmitted(cleanNum);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#F7F7F7] text-[#333333] pb-12 font-sans">
      {/* Authentic Real FedEx Hero Banner with Joined White Input + Solid Orange TRACK Button */}
      <section
        id="track"
        className="relative overflow-hidden bg-[#4D148C] text-white pt-14 sm:pt-20 md:pt-24 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-8"
      >
        {/* Photorealistic Cargo Freighter Backdrop */}
        <img
          src={LOGISTICS_IMAGES.heroCargoAirplane}
          alt="Wide-body cargo freighter loading containers at sunset"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[center_62%] opacity-35 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#4D148C]/85 via-[#3B0F6E]/70 to-[#280A4D]/92 pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-3xl sm:text-5xl md:text-[54px] font-light tracking-tight text-white leading-[1.12] mb-4 [text-wrap:balance]">
            Ship, manage, track, deliver
          </h1>
          <p className="text-white/90 text-sm sm:text-base max-w-xl mx-auto mb-8 sm:mb-10 leading-relaxed font-normal">
            Enter your tracking ID for real-time scan locations, customs clearance progress, and scheduled delivery details worldwide.
          </p>

          {/* Prominent, Unmistakable FedEx Tracking ID Box (No sample tracking number suggestions) */}
          <form onSubmit={handleSearch} className="max-w-[740px] mx-auto">
            <div className="bg-white rounded-[4px] p-3 sm:p-4 shadow-2xl border border-white/80 text-left">
              <label
                htmlFor="hero-tracking-input"
                className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#4D148C] mb-2 px-1"
              >
                Track a Shipment — Enter Your Tracking ID
              </label>
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-5 h-5 text-[#4D148C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-tracking-input"
                    type="text"
                    autoComplete="off"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Enter your tracking ID here"
                    aria-label="Tracking ID"
                    className="w-full h-16 sm:h-[72px] bg-[#F9FAFB] text-[#111827] placeholder-[#6B7280] text-base sm:text-xl font-bold font-mono pl-12 pr-5 rounded-[3px] border-2 border-[#CBD5E1] uppercase tracking-wider focus:outline-none focus:bg-white focus:border-[#4D148C] focus:ring-4 focus:ring-[#4D148C]/15 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="h-14 sm:h-[72px] px-9 sm:px-11 bg-[#FF6200] hover:bg-[#E05600] text-white font-extrabold text-sm sm:text-base uppercase tracking-[0.14em] rounded-[3px] flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 shadow-md"
                >
                  <span>Track</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Overlapping Authentic FedEx Quick-Action Utility Strip */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="bg-white rounded-[2px] shadow-md border border-[#E5E7EB] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-y lg:divide-y-0 divide-[#E5E7EB]">
          {QUICK_ACTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="group p-4 sm:p-5 flex flex-col items-center justify-center gap-2 text-center hover:bg-[#F3EEF9] transition-colors cursor-pointer min-h-[96px]"
              >
                <Icon className="w-6 h-6 text-[#4D148C] group-hover:text-[#FF6200] transition-colors stroke-[1.75]" />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#333333] group-hover:text-[#4D148C]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main White/Light-Gray Service Showcase & Interactive Tools */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 space-y-14">
        {/* Global Network Metrics Strip */}
        <section className="bg-white border border-[#E5E7EB] rounded-md shadow-sm p-6 sm:p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 lg:divide-x divide-[#E5E7EB]">
            <div className="flex items-start gap-3 pt-2 sm:pt-0">
              <Globe className="w-6 h-6 text-[#4D148C] shrink-0 mt-0.5" />
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-[#1F2937] tabular-nums tracking-tight">
                  220+
                </div>
                <div className="text-xs text-[#595959] font-medium mt-0.5">
                  Countries & territories served
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4 sm:pt-0 lg:pl-6">
              <Plane className="w-6 h-6 text-[#FF6200] shrink-0 mt-0.5" />
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-[#1F2937] tabular-nums tracking-tight">
                  680+
                </div>
                <div className="text-xs text-[#595959] font-medium mt-0.5">
                  Dedicated cargo aircraft
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4 sm:pt-0 lg:pl-6">
              <Clock className="w-6 h-6 text-[#4D148C] shrink-0 mt-0.5" />
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-[#4D148C] tabular-nums tracking-tight">
                  480K
                </div>
                <div className="text-xs text-[#595959] font-medium mt-0.5">
                  Packages sorted per hour
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4 sm:pt-0 lg:pl-6">
              <ShieldCheck className="w-6 h-6 text-[#FF6200] shrink-0 mt-0.5" />
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-[#1F2937] tabular-nums tracking-tight">
                  24/7
                </div>
                <div className="text-xs text-[#595959] font-medium mt-0.5">
                  Live checkpoint monitoring
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8-Item Fleet & Operations Photography Gallery */}
        <OperationsGallery />

        {/* Extended Customer Tools Section */}
        <section className="space-y-12 pt-4">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FF6200]">
              FedEx Logistics Tools
            </p>
            <h2 className="text-2xl sm:text-4xl font-light text-[#1F2937] tracking-tight mt-2">
              Manage every step of your shipment
            </h2>
            <p className="text-sm text-[#595959] mt-2">
              Shipping rate estimates, delivery preferences, global hub network, pickup scheduling, and customs documentation.
            </p>
          </div>

          <div id="rates" className="scroll-mt-24">
            <RateCalculator />
          </div>

          <div id="delivery" className="scroll-mt-24">
            <DeliveryManager />
          </div>

          <div id="hubs" className="scroll-mt-24">
            <GlobalHubs />
          </div>

          <div id="services" className="scroll-mt-24">
            <ServicesFleet />
          </div>

          <div id="pickup" className="scroll-mt-24">
            <SchedulePickup />
          </div>

          <div id="customs" className="scroll-mt-24">
            <CustomsGuide />
          </div>
        </section>
      </main>
    </div>
  );
};
