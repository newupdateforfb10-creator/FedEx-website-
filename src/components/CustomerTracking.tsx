import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  Globe,
  Layers,
  MapPin,
  Package,
  Search,
  Settings2,
  Tag,
} from 'lucide-react';
import { LOGISTICS_IMAGES } from '../data/logisticsMedia';

interface CustomerTrackingProps {
  onSearchSubmitted: (trackingNumber: string) => void;
  onNavigate: (path: string) => void;
}

const EXPLORE_LINKS = [
  {
    path: '/locations',
    title: 'Global Hub Locations',
    desc: 'Monitor our international superhubs and airport sort gateways.',
    icon: MapPin,
  },
  {
    path: '/services',
    title: 'Shipping Services',
    desc: 'Express overnight air, 7-day ground, freight, and cold chain.',
    icon: Layers,
  },
  {
    path: '/delivery',
    title: 'Manage Delivery',
    desc: 'Hold at location, require signature, or update delivery notes.',
    icon: Settings2,
  },
  {
    path: '/network',
    title: 'Operations Network',
    desc: 'Explore aircraft, sorting hubs, container ports, and vans.',
    icon: Globe,
  },
];

export const CustomerTracking: React.FC<CustomerTrackingProps> = ({
  onSearchSubmitted,
  onNavigate,
}) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = searchInput.trim().toUpperCase();
    if (!cleanNum) return;
    onSearchSubmitted(cleanNum);
  };

  return (
    <div className="bg-white text-[#333333] font-sans">
      {/* Official fedex.com Hero Banner */}
      <section className="relative overflow-hidden bg-[#4D148C] min-h-[260px] sm:min-h-[360px] md:min-h-[420px] flex items-center justify-center px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 pt-12 sm:pt-16">
        <img
          src={LOGISTICS_IMAGES.heroCargoAirplane}
          alt="FedEx global air cargo operations"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[center_58%] pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-black/40 pointer-events-none" />

        <div className="relative z-10 text-center max-w-3xl mx-auto">
          <h1 className="text-[40px] sm:text-6xl md:text-[64px] font-light tracking-tight text-white leading-[1.08] drop-shadow-sm">
            Welcome to FedEx
          </h1>
        </div>
      </section>

      {/* Iconic Overlapping 3-Tile Action Switcher (Each routes to its dedicated page) */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-12 sm:-mt-16 relative z-20">
        <div className="grid grid-cols-3 items-end shadow-lg">
          {/* Tile 1: RATE & TRANSIT TIMES -> /rates */}
          <button
            type="button"
            onClick={() => onNavigate('/rates')}
            className="flex flex-col items-center justify-center gap-2 sm:gap-2.5 px-2 sm:px-4 text-center transition-colors cursor-pointer border-r border-[#E5E7EB] bg-white text-[#333333] hover:bg-[#F7F7F7] h-[112px] sm:h-[130px]"
          >
            <Calculator className="w-7 h-7 sm:w-9 sm:h-9 stroke-[1.4] text-[#333333]" />
            <span className="text-[10px] sm:text-[12px] font-bold uppercase tracking-[0.04em] leading-tight">
              Rate & Transit Times
            </span>
          </button>

          {/* Tile 2: TRACK (Default Elevated Solid Purple Active Tile) */}
          <button
            type="button"
            onClick={() => document.getElementById('hero-tracking-input')?.focus()}
            className="flex flex-col items-center justify-center gap-2 sm:gap-2.5 px-2 sm:px-4 text-center transition-colors cursor-pointer bg-[#4D148C] text-white h-[126px] sm:h-[146px] shadow-md"
          >
            <div className="relative">
              <Package className="w-7 h-7 sm:w-9 sm:h-9 stroke-[1.4] text-white" />
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2] absolute -bottom-1 -right-1 rounded-full bg-[#4D148C] text-white" />
            </div>
            <span className="text-[11px] sm:text-[13px] font-bold uppercase tracking-[0.05em] leading-tight">
              Track
            </span>
          </button>

          {/* Tile 3: SHIP -> /pickup */}
          <button
            type="button"
            onClick={() => onNavigate('/pickup')}
            className="flex flex-col items-center justify-center gap-2 sm:gap-2.5 px-2 sm:px-4 text-center transition-colors cursor-pointer border-l border-[#E5E7EB] bg-white text-[#333333] hover:bg-[#F7F7F7] h-[112px] sm:h-[130px]"
          >
            <Package className="w-7 h-7 sm:w-9 sm:h-9 stroke-[1.4] text-[#333333]" />
            <span className="text-[11px] sm:text-[13px] font-bold uppercase tracking-[0.05em] leading-tight">
              Ship
            </span>
          </button>
        </div>
      </div>

      {/* Prominent Clean White Tracking ID Bar (Navigates to dedicated /track/<CODE> page) */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-10 sm:pt-10 sm:pb-12">
        <form onSubmit={handleSearch} className="w-full">
          <div className="flex items-stretch">
            <input
              id="hero-tracking-input"
              type="text"
              autoComplete="off"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="TRACKING ID"
              aria-label="Tracking ID"
              className="flex-1 min-w-0 h-16 sm:h-[66px] bg-white text-[#1F2937] placeholder-[#6B7280] placeholder:italic text-base sm:text-lg font-medium px-5 sm:px-6 border border-[#767676] border-r-0 rounded-none uppercase tracking-wider focus:outline-none focus:border-[#4D148C] focus:ring-2 focus:ring-inset focus:ring-[#4D148C]/20"
            />
            <button
              type="submit"
              className="h-16 sm:h-[66px] px-7 sm:px-11 bg-[#FF6200] hover:bg-[#E05600] text-white font-bold text-sm sm:text-base uppercase tracking-[0.12em] rounded-none flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <span>Track</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </form>
      </section>

      {/* Solid FedEx Purple Promo Callout Block */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16">
        <div className="bg-[#4D148C] text-white px-6 sm:px-12 py-10 sm:py-14 text-center">
          <Tag className="w-14 h-14 sm:w-16 sm:h-16 stroke-[1.1] text-white mx-auto mb-5 -rotate-90" />
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight max-w-xl mx-auto leading-snug">
            Sign up now to enjoy personalized shipping rates!
          </h2>
          <p className="text-sm sm:text-base text-white/90 mt-3 max-w-lg mx-auto leading-relaxed">
            Benefit from our services and solutions designed to meet all of your shipping needs.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/register')}
            className="mt-7 px-8 py-3 min-h-[44px] border-2 border-white text-white hover:bg-white hover:text-[#4D148C] text-xs font-extrabold uppercase tracking-[0.12em] rounded-full transition-colors cursor-pointer"
          >
            Sign Up Now
          </button>
        </div>
      </section>

      {/* Official fedex.com Editorial Feature Sections (Navigate to /customs and /pickup) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20 space-y-14 sm:space-y-20">
        <article className="text-center max-w-3xl mx-auto">
          <div className="w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-[#F2F2F2] mb-6 sm:mb-8">
            <img
              src={LOGISTICS_IMAGES.warehouseParcelProducts}
              alt="FedEx warehouse clearance and package handling specialist"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <h2 className="text-2xl sm:text-3xl font-light text-[#333333] tracking-tight mb-3">
            Navigate international shipping with ease
          </h2>
          <p className="text-sm sm:text-base text-[#595959] leading-relaxed max-w-xl mx-auto mb-5">
            In today&apos;s dynamic trade environment, having expertise in clearance and compliance is crucial. We&apos;re here to assist your business every step of the way.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/customs')}
            className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.08em] text-[#007AB7] hover:underline cursor-pointer"
          >
            Get Essential Tips
          </button>
        </article>

        <article className="text-center max-w-3xl mx-auto">
          <div className="w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-[#F2F2F2] mb-6 sm:mb-8">
            <img
              src={LOGISTICS_IMAGES.expressDeliveryVan}
              alt="Express delivery courier completing doorstep delivery"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[35%_center]"
            />
          </div>
          <h2 className="text-2xl sm:text-3xl font-light text-[#333333] tracking-tight mb-3">
            Door-to-door global courier pickup & delivery
          </h2>
          <p className="text-sm sm:text-base text-[#595959] leading-relaxed max-w-xl mx-auto mb-5">
            Schedule an on-demand pickup from your office, warehouse, or residence with live tracking updates from collection straight to final delivery.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/pickup')}
            className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.08em] text-[#007AB7] hover:underline cursor-pointer"
          >
            Schedule a Pickup
          </button>
        </article>
      </section>

      {/* Clean Dedicated-Page Directory Strip */}
      <section className="bg-[#F7F7F7] border-t border-[#E5E7EB] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-2xl sm:text-3xl font-light text-[#333333] mb-8 sm:mb-10">
            Explore more FedEx services
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXPLORE_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className="group text-left bg-white border border-[#E5E7EB] hover:border-[#4D148C] p-6 transition-colors cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div>
                    <Icon className="w-7 h-7 text-[#4D148C] group-hover:text-[#FF6200] transition-colors stroke-[1.5] mb-4" />
                    <h3 className="text-base font-bold text-[#333333] group-hover:text-[#4D148C]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#595959] mt-1.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-[0.06em] text-[#007AB7] group-hover:underline">
                    <span>Open Page</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
