import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  GalleryCategory,
  OPERATIONS_GALLERY,
  OperationsGalleryItem,
} from '../../data/logisticsMedia';

const CustomsVisual: React.FC = () => (
  <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#1b0c33] via-[#120d1f] to-[#0a0a0f] flex items-center justify-center p-6">
    <svg
      viewBox="0 0 420 240"
      className="w-full h-full max-w-[380px] opacity-90"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="customsArc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FF6600" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <rect x="20" y="20" width="380" height="200" rx="14" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <line x1="20" y1="70" x2="400" y2="70" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
      <line x1="20" y1="120" x2="400" y2="120" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
      <line x1="20" y1="170" x2="400" y2="170" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

      {/* Electronic clearance checklist lanes */}
      <rect x="44" y="42" width="146" height="44" rx="8" fill="rgba(77,20,140,0.32)" stroke="rgba(168,85,247,0.45)" />
      <text x="58" y="61" fill="#e9d5ff" fontSize="9" fontWeight="700" letterSpacing="1.2">
        HS TARIFF FILING
      </text>
      <text x="58" y="76" fill="#9ca3af" fontSize="8">
        Electronic Pre-Arrival
      </text>

      <rect x="230" y="42" width="146" height="44" rx="8" fill="rgba(255,102,0,0.14)" stroke="rgba(255,102,0,0.45)" />
      <text x="244" y="61" fill="#fdba74" fontSize="9" fontWeight="700" letterSpacing="1.2">
        PORT RELEASE
      </text>
      <text x="244" y="76" fill="#9ca3af" fontSize="8">
        Bonded Hub Cleared
      </text>

      <path d="M190 64 H230" stroke="url(#customsArc)" strokeWidth="2.5" strokeDasharray="4 3" />

      {/* Manifest bars */}
      <rect x="44" y="106" width="332" height="88" rx="10" fill="rgba(5,5,8,0.65)" stroke="rgba(255,255,255,0.08)" />
      <text x="60" y="128" fill="#a855f7" fontSize="9" fontWeight="700" letterSpacing="1.4">
        GLOBAL CLEARANCE GATEWAYS
      </text>
      {[
        { label: 'MEM · US CBP', pct: 230, val: '18m' },
        { label: 'CDG · EU ICS2', pct: 205, val: '22m' },
        { label: 'STN · UK CDS', pct: 220, val: '20m' },
      ].map((row, idx) => (
        <g key={row.label} transform={`translate(60, ${142 + idx * 16})`}>
          <text x="0" y="7" fill="#d4d4d8" fontSize="8.5" fontFamily="monospace">
            {row.label}
          </text>
          <rect x="92" y="1" width="175" height="6" rx="3" fill="rgba(255,255,255,0.08)" />
          <rect x="92" y="1" width={row.pct * 0.65} height="6" rx="3" fill="url(#customsArc)" />
          <text x="280" y="7" fill="#FF6600" fontSize="8.5" fontFamily="monospace" fontWeight="700">
            {row.val}
          </text>
        </g>
      ))}
    </svg>
  </div>
);

const CorridorsVisual: React.FC = () => (
  <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0f111c] via-[#120922] to-[#0a0a0f] flex items-center justify-center p-6">
    <svg
      viewBox="0 0 420 240"
      className="w-full h-full max-w-[380px] opacity-95"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="routeLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="50%" stopColor="#FF6600" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      {/* Subtle latitude/longitude grid */}
      {[48, 96, 144, 192].map((y) => (
        <line key={y} x1="16" y1={y} x2="404" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}
      {[84, 168, 252, 336].map((x) => (
        <line key={x} x1={x} y1="16" x2={x} y2="224" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}

      {/* Great-circle air corridors */}
      <path d="M74 112 Q140 52 214 96" stroke="url(#routeLine)" strokeWidth="2" strokeDasharray="5 4" />
      <path d="M214 96 Q285 48 348 122" stroke="url(#routeLine)" strokeWidth="2" strokeDasharray="5 4" />
      <path d="M74 112 Q94 148 118 134" stroke="#a855f7" strokeWidth="1.5" opacity="0.7" />
      <path d="M214 96 Q196 138 184 128" stroke="#FF6600" strokeWidth="1.5" opacity="0.75" />
      <path d="M118 134 Q220 182 348 122" stroke="rgba(255,102,0,0.45)" strokeWidth="1.5" />

      {/* Hub Nodes */}
      {[
        { x: 74, y: 112, code: 'MEM', label: 'World Hub' },
        { x: 118, y: 134, code: 'IND', label: 'North America' },
        { x: 184, y: 128, code: 'STN', label: 'UK Gateway' },
        { x: 214, y: 96, code: 'CDG', label: 'Europe Hub' },
        { x: 348, y: 122, code: 'CAN', label: 'Asia Hub' },
      ].map((hub) => (
        <g key={hub.code} transform={`translate(${hub.x}, ${hub.y})`}>
          <circle r="10" fill="rgba(255,102,0,0.16)" />
          <circle r="4.5" fill="#FF6600" stroke="#fff" strokeWidth="1.5" />
          <text
            x="0"
            y="-14"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="9.5"
            fontWeight="800"
            fontFamily="monospace"
          >
            {hub.code}
          </text>
          <text x="0" y="21" textAnchor="middle" fill="#a1a1aa" fontSize="7.5">
            {hub.label}
          </text>
        </g>
      ))}
    </svg>
  </div>
);

export const OperationsGallery: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredItems =
    selectedCategory === 'All'
      ? OPERATIONS_GALLERY
      : OPERATIONS_GALLERY.filter((item) => item.category === selectedCategory);

  const activeItem: OperationsGalleryItem | null =
    activeIndex !== null && filteredItems[activeIndex] ? filteredItems[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, filteredItems.length]);

  const handleCategorySelect = (category: GalleryCategory) => {
    setSelectedCategory(category);
    setActiveIndex(null);
  };

  const renderVisual = (item: OperationsGalleryItem, isModal = false) => {
    if (item.kind === 'capability') {
      return item.capabilityVariant === 'customs' ? <CustomsVisual /> : <CorridorsVisual />;
    }

    if (!item.image || brokenImages[item.id]) {
      return (
        <div className="h-full w-full bg-[#120d1d] flex flex-col items-center justify-center text-neutral-400 gap-2">
          <ImageOff className="w-7 h-7 text-purple-400/70" />
          <span className="text-xs font-medium">Media unavailable</span>
        </div>
      );
    }

    return (
      <img
        src={item.image}
        alt={item.imageAlt || item.title}
        loading={isModal ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
        className={`h-full w-full object-cover ${item.objectPosition || 'object-center'} ${
          isModal ? '' : 'transition-transform duration-500 ease-out group-hover:scale-105'
        }`}
      />
    );
  };

  return (
    <section
      id="gallery"
      className="scroll-mt-20 bg-[#0a0a0c] rounded-3xl p-4 sm:p-8 lg:p-10 border border-white/10 shadow-2xl space-y-6 sm:space-y-8"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6600] mb-2">
            Global Fleet & Facilities
          </p>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            Inside Our Air, Sea & Ground Operations
          </h2>
          <p className="text-sm text-neutral-400 mt-2 leading-relaxed">
            Explore eight pillars of our logistics network — cargo aircraft, automated airport sorting hubs, maritime container ports, express courier fleets, fulfillment centers, and cold-chain handling.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap items-center gap-1 border-b lg:border-b-0 border-white/10 pb-3 lg:pb-0"
          role="tablist"
          aria-label="Filter operations gallery"
        >
          {GALLERY_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategorySelect(category)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FF6600] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Bento Gallery Grid (8 items on 'All') */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
        {filteredItems.map((item, idx) => {
          const isWide = selectedCategory === 'All' && idx < 2;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d12] text-left transition-colors hover:border-[#FF6600]/60 focus:outline-none focus:ring-2 focus:ring-[#FF6600] cursor-pointer flex flex-col ${
                isWide ? 'lg:col-span-3' : 'lg:col-span-2'
              }`}
            >
              {/* Visual Frame */}
              <div
                className={`relative w-full overflow-hidden ${
                  isWide ? 'aspect-[16/9]' : 'aspect-[4/3]'
                }`}
              >
                {renderVisual(item)}
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/25 to-transparent pointer-events-none" />

                {/* Subtle top-right expand affordance */}
                <span className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-black/55 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white/80 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>

                {/* Clean bottom index & location overlay */}
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-[11px] font-semibold text-neutral-200">
                  <span className="font-mono text-[#FF6600] tabular-nums">{item.indexLabel}</span>
                  <span className="text-neutral-300 truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-purple-300 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold text-purple-300 uppercase tracking-wider mb-1.5">
                    {item.category}
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-[#FF6600] transition-colors leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
                    {item.caption}
                  </p>
                </div>

                {/* Unboxed metadata footer */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                  <span className="text-neutral-400">{item.specLabel}</span>
                  <span className="font-bold text-white tabular-nums text-right">
                    {item.specValue}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[92dvh] overflow-y-auto bg-[#0c0c10] border border-white/15 rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Media viewport */}
            <div className="relative aspect-[16/9] w-full bg-black">
              {renderVisual(activeItem, true)}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c10] via-transparent to-black/40 pointer-events-none" />

              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close gallery preview"
                className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-black/65 hover:bg-black border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-black/65 hover:bg-black border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % filteredItems.length)}
                    aria-label="Next image"
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-black/65 hover:bg-black border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Caption & Specs */}
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
                <div className="flex items-center gap-2 font-semibold">
                  <span className="font-mono text-[#FF6600] tabular-nums">
                    {activeItem.indexLabel} / 08
                  </span>
                  <span>·</span>
                  <span className="text-purple-300 uppercase tracking-wider">
                    {activeItem.category}
                  </span>
                  <span>·</span>
                  <span>{activeItem.location}</span>
                </div>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {activeItem.title}
                </h3>
                <p className="text-sm text-neutral-300 mt-2 leading-relaxed max-w-3xl">
                  {activeItem.detailText}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
                <div>
                  <span className="text-neutral-500 uppercase tracking-wider font-semibold block">
                    {activeItem.specLabel}
                  </span>
                  <span className="text-white font-bold text-sm mt-0.5 block tabular-nums">
                    {activeItem.specValue}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 uppercase tracking-wider font-semibold block">
                    {activeItem.secondarySpecLabel}
                  </span>
                  <span className="text-white font-bold text-sm mt-0.5 block tabular-nums">
                    {activeItem.secondarySpecValue}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
