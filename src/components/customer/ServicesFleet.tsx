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
        badge: 'Priority #1',
      },
      {
        name: 'FedEx Priority Overnight®',
        speed: 'Next Business Day 10:30 AM',
        coverage: 'Worldwide Door-to-Door Delivery',
        limit: 'Up to 68 kg (150 lbs)',
        benefit: 'Industry gold standard for urgent express documents and high-value parcels.',
        badge: 'Most Popular',
      },
      {
        name: 'FedEx International Priority®',
        speed: '1 – 3 Business Days Globally',
        coverage: '220+ Countries & Territories',
        limit: 'Customs cleared cargo up to 1,000 kg',
        benefit: 'Express air transport with integrated FedEx Trade Networks customs brokerage.',
        badge: 'Global Express',
      },
    ],
    ground: [
      {
        name: 'FedEx Ground® Commercial',
        speed: '1 – 5 Business Days',
        coverage: '100% of continental US business addresses',
        limit: 'Up to 68 kg (150 lbs) / 108" length',
        benefit: 'Cost-effective reliable ground delivery faster to more locations than competitors.',
        badge: 'B2B Standard',
      },
      {
        name: 'FedEx Home Delivery®',
        speed: '1 – 5 Business Days (Includes Weekends)',
        coverage: 'Every US residential address',
        limit: 'Up to 68 kg (150 lbs)',
        benefit: 'Delivers 7 days a week directly to residential doorsteps with picture proof.',
        badge: '7-Day Delivery',
      },
    ],
    freight: [
      {
        name: 'FedEx Freight® Priority',
        speed: 'Fastest LTL Freight Option',
        coverage: 'US, Canada, Mexico palletized freight',
        limit: 'Palletized cargo over 68 kg (150 lbs)',
        benefit: 'Direct highway intermodal fleet with air suspension for fragile heavy cargo.',
        badge: 'Heavy LTL',
      },
      {
        name: 'FedEx Express Freight Air Crate',
        speed: '1 – 3 Days Scheduled Air Freight',
        coverage: 'Major airport hubs worldwide',
        limit: 'No upper weight limit for air pallets',
        benefit: 'Dedicated aircraft charter & priority cargo hold booking.',
        badge: 'Air Pallets',
      },
    ],
    custom: [
      {
        name: 'FedEx Custom Critical ColdChain®',
        speed: '24/7 Dedicated Direct Van/Truck',
        coverage: 'Global Precision Temperature Control',
        limit: '-80°C Cryogenic to +25°C Ambient',
        benefit: 'Temperature monitored GPS telemetry with continuous re-icing and active thermal insulation.',
        badge: 'Pharma & Bio',
      },
      {
        name: 'FedEx White Glove Services®',
        speed: 'Scheduled Precision Time Slot',
        coverage: 'North America & Europe Luxury Retail',
        limit: 'Unpack, Position & Debris Removal',
        benefit: 'Two-person uniformed technician delivery team for delicate high-value art and electronics.',
        badge: 'White Glove',
      },
    ],
  };

  return (
    <div className="bg-white rounded-md p-5 sm:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
      <div className="pb-6 border-b border-[#E5E7EB]">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6200] mb-1.5 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" />
          <span>Service Capabilities</span>
        </p>
        <h3 className="text-xl sm:text-2xl font-bold text-[#1F2937] tracking-tight">
          FedEx Express, Ground & Special Logistics Fleet
        </h3>
        <p className="text-xs sm:text-sm text-[#595959] mt-1">
          Choose from overnight air express, 7-day ground delivery, heavy LTL freight, and temperature-controlled cold chain logistics.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5E7EB] pb-4">
        {[
          { id: 'express', label: 'Air Express', icon: Plane },
          { id: 'ground', label: 'Ground Overland', icon: Truck },
          { id: 'freight', label: 'Heavy Freight', icon: Layers },
          { id: 'custom', label: 'Custom Critical & Cold Chain', icon: Snowflake },
        ].map((t) => {
          const Icon = t.icon;
          const isAct = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as 'express' | 'ground' | 'freight' | 'custom')}
              className={`px-4 py-2.5 rounded-[2px] text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer ${
                isAct
                  ? 'bg-[#4D148C] text-white'
                  : 'bg-[#F3F4F6] text-[#333333] hover:bg-[#E5E7EB]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isAct ? 'text-[#FF8C42]' : 'text-[#4D148C]'}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Service Photo Banner */}
      <div className="relative h-48 sm:h-56 w-full rounded overflow-hidden border border-[#E5E7EB]">
        <img
          src={SERVICE_BANNERS[activeTab].image}
          alt={SERVICE_BANNERS[activeTab].alt}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover ${SERVICE_BANNERS[activeTab].position}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
        <div className="absolute bottom-4 left-5 right-5 max-w-2xl">
          <h4 className="text-lg sm:text-xl font-bold text-white leading-snug">
            {SERVICE_BANNERS[activeTab].title}
          </h4>
          <p className="text-xs text-white/90 mt-1 leading-relaxed">
            {SERVICE_BANNERS[activeTab].subtitle}
          </p>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SERVICES[activeTab].map((svc, idx) => (
          <div
            key={idx}
            className="bg-[#F9FAFB] p-5 rounded border border-[#E5E7EB] hover:border-[#4D148C] transition-colors flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-[11px]">
                <span className="uppercase font-extrabold tracking-wider text-[#FF6200]">
                  {svc.badge}
                </span>
                <span className="text-[#4D148C] font-bold flex items-center gap-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#FF6200]" />
                  <span>{svc.speed}</span>
                </span>
              </div>

              <h4 className="text-base font-bold text-[#1F2937] mb-2">{svc.name}</h4>
              <p className="text-xs text-[#4B5563] leading-relaxed mb-4">{svc.benefit}</p>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] text-[11px] space-y-1 text-[#595959]">
              <p>
                <strong className="text-[#1F2937]">Coverage:</strong> {svc.coverage}
              </p>
              <p>
                <strong className="text-[#1F2937]">Weight Allowance:</strong> {svc.limit}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
