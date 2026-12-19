import React, { useState } from 'react';
import { Truck, Plane, Snowflake, Clock, Layers } from 'lucide-react';
import { LOGISTICS_IMAGES } from '../../data/logisticsMedia';

const SERVICE_BANNERS: Record<
  'express' | 'ground' | 'freight' | 'custom',
  { image: string; alt: string; title: string; subtitle: string; position: string }
> = {
  express: {
    image: LOGISTICS_IMAGES.heroCargoAirplane,
    alt: 'Wide-body air cargo freighter loading containers at sunset',
    title: 'Priority Overnight & International Air Lift',
    subtitle: 'Dedicated freighter fleet linking 220+ countries with morning delivery commitments.',
    position: 'object-[center_70%]',
  },
  ground: {
    image: LOGISTICS_IMAGES.expressDeliveryVan,
    alt: 'Express delivery courier and white delivery van on an urban street',
    title: 'Direct Commercial & 7-Day Residential Ground',
    subtitle: 'GPS-tracked vans delivering doorstep and loading dock parcels with photo confirmation.',
    position: 'object-[35%_center]',
  },
  freight: {
    image: LOGISTICS_IMAGES.shippingContainersPort,
    alt: 'Aerial maritime port with stacked shipping containers and gantry cranes',
    title: 'Heavy Palletized Freight & Ocean Containers',
    subtitle: 'Coordinated LTL highway freight, air cargo pallets, and deep-water port container transfers.',
    position: 'object-center',
  },
  custom: {
    image: LOGISTICS_IMAGES.coldChainCargo,
    alt: 'Temperature-controlled pharmaceutical cargo crates and thermal ULDs',
    title: 'Cold Chain & Custom Critical Handling',
    subtitle: 'Active thermal insulation from -80°C cryogenic to +25°C ambient with continuous sensor monitoring.',
    position: 'object-center',
  },
};

export const ServicesFleet: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'express' | 'ground' | 'freight' | 'custom'>('express');

  const SERVICES = {
    express: [
      {
        name: 'FedEx First Overnight®',
        speed: 'Next Business Day 8:00 AM',
        coverage: '50 US States & Top Global Metros',
        limit: 'Up to 68 kg (150 lbs) per package',
        benefit: 'Earliest morning delivery commitment for critical medical, legal, and tech cargo.',
        badge: 'Priority #1'
      },
      {
        name: 'FedEx Priority Overnight®',
        speed: 'Next Business Day 10:30 AM',
        coverage: 'Worldwide Door-to-Door Delivery',
        limit: 'Up to 68 kg (150 lbs)',
        benefit: 'Industry gold standard for urgent express documents and high-value parcels.',
        badge: 'Most Popular'
      },
      {
        name: 'FedEx International Priority®',
        speed: '1 – 3 Business Days Globally',
        coverage: '220+ Countries & Territories',
        limit: 'Customs cleared cargo up to 1,000 kg',
        benefit: 'Express air transport with integrated FedEx Trade Networks customs brokerage.',
        badge: 'Global Express'
      }
    ],
    ground: [
      {
        name: 'FedEx Ground® Commercial',
        speed: '1 – 5 Business Days',
        coverage: '100% of continental US business addresses',
        limit: 'Up to 68 kg (150 lbs) / 108" length',
        benefit: 'Cost-effective reliable ground delivery faster to more locations than competitors.',
        badge: 'B2B Standard'
      },
      {
        name: 'FedEx Home Delivery®',
        speed: '1 – 5 Business Days (Includes Weekends)',
        coverage: 'Every US residential address',
        limit: 'Up to 68 kg (150 lbs)',
        benefit: 'Delivers 7 days a week directly to residential doorsteps with picture proof.',
        badge: '7-Day Delivery'
      }
    ],
    freight: [
      {
        name: 'FedEx Freight® Priority',
        speed: 'Fastest LTL Freight Option',
        coverage: 'US, Canada, Mexico palletized freight',
        limit: 'Palletized cargo over 68 kg (150 lbs)',
        benefit: 'Direct highway intermodal fleet with air suspension for fragile heavy cargo.',
        badge: 'Heavy LTL'
      },
      {
        name: 'FedEx Express Freight Air Crate',
        speed: '1 – 3 Days Scheduled Air Freight',
        coverage: 'Major airport hubs worldwide',
        limit: 'No upper weight limit for air pallets',
        benefit: 'Dedicated aircraft charter & priority cargo hold booking.',
        badge: 'Air Pallets'
      }
    ],
    custom: [
      {
        name: 'FedEx Custom Critical ColdChain®',
        speed: '24/7 Dedicated Direct Van/Truck',
        coverage: 'Global Precision Temperature Control',
        limit: '-80°C Cryogenic to +25°C Ambient',
        benefit: 'Temperature monitored GPS telemetry with continuous re-icing and active thermal insulation.',
        badge: 'Pharma & Bio'
      },
      {
        name: 'FedEx White Glove Services®',
        speed: 'Scheduled Precision Time Slot',
        coverage: 'North America & Europe Luxury Retail',
        limit: 'Unpack, Position & Debris Removal',
        benefit: 'Two-person uniformed technician delivery team for delicate high-value art and electronics.',
        badge: 'White Glove'
      }
    ]
  };

  return (
    <div className="bg-[#0a0a0c] rounded-3xl p-6 sm:p-8 border border-purple-900/30 shadow-2xl space-y-6 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6600] mb-1.5 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#FF6600]" />
            <span>Service Capabilities</span>
          </p>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            FedEx Express, Ground & Special Logistics Fleet
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Choose from overnight air express, 7-day ground delivery, heavy LTL freight, and temperature-controlled cold chain logistics.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'express', label: 'Air Express', icon: Plane },
          { id: 'ground', label: 'Ground Overland', icon: Truck },
          { id: 'freight', label: 'Heavy Freight', icon: Layers },
          { id: 'custom', label: 'Custom Critical & Cold Chain', icon: Snowflake }
        ].map((t) => {
          const Icon = t.icon;
          const isAct = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                isAct
                  ? 'bg-[#4D148C] text-white border border-purple-400/50 shadow-lg shadow-purple-900/30'
                  : 'bg-neutral-900/60 text-neutral-400 hover:bg-neutral-900 hover:text-white border border-white/5'
              }`}
            >
              <Icon className={`w-4 h-4 ${isAct ? 'text-[#FF6600]' : 'text-neutral-400'}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Service Category Photo Banner */}
      <div className="relative h-48 sm:h-56 w-full rounded-2xl overflow-hidden border border-white/10">
        <img
          src={SERVICE_BANNERS[activeTab].image}
          alt={SERVICE_BANNERS[activeTab].alt}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover ${SERVICE_BANNERS[activeTab].position}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/50 to-transparent pointer-events-none" />
        <div className="absolute bottom-4 left-5 right-5 max-w-2xl">
          <h4 className="text-lg sm:text-xl font-black text-white leading-snug">
            {SERVICE_BANNERS[activeTab].title}
          </h4>
          <p className="text-xs text-neutral-200 mt-1 leading-relaxed">
            {SERVICE_BANNERS[activeTab].subtitle}
          </p>
        </div>
      </div>

      {/* Grid of cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SERVICES[activeTab].map((svc, idx) => (
          <div
            key={idx}
            className="bg-neutral-900/60 p-5 rounded-2xl border border-white/10 hover:border-purple-500/40 transition-all flex flex-col justify-between group space-y-4"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-[11px]">
                <span className="uppercase font-bold tracking-wider text-[#FF6600]">
                  {svc.badge}
                </span>
                <span className="text-purple-300 font-semibold flex items-center gap-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#FF6600]" />
                  <span>{svc.speed}</span>
                </span>
              </div>

              <h4 className="text-base font-extrabold text-white group-hover:text-[#FF6600] transition-colors mb-2">
                {svc.name}
              </h4>
              <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                {svc.benefit}
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 text-[11px] space-y-1 text-neutral-400">
              <p><strong className="text-neutral-200">Coverage:</strong> {svc.coverage}</p>
              <p><strong className="text-neutral-200">Weight Allowance:</strong> {svc.limit}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
