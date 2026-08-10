import React, { useState, useEffect } from 'react';
import {
  Search,
  Package,
  MapPin,
  Calendar,
  Clock,
  User,
  Truck,
  FileText,
  Printer,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Building2,
  CheckCircle,
  ArrowRight,
  Info,
  Layers,
  ShieldCheck,
  Headphones,
  Zap,
  Globe
} from 'lucide-react';
import { Shipment } from '../types';
import { subscribeToShipmentByTrackingNumber, formatDateTime } from '../services/shipmentService';
import { StatusBadge } from './StatusBadge';
import { Timeline } from './Timeline';
import { RateCalculator } from './customer/RateCalculator';
import { DeliveryManager } from './customer/DeliveryManager';
import { GlobalHubs } from './customer/GlobalHubs';
import { ServicesFleet } from './customer/ServicesFleet';
import { CustomsGuide } from './customer/CustomsGuide';
import { SchedulePickup } from './customer/SchedulePickup';

interface CustomerTrackingProps {
  initialTrackingNumber?: string;
  onSearchSubmitted?: (trackingNumber: string) => void;
}

export const CustomerTracking: React.FC<CustomerTrackingProps> = ({
  initialTrackingNumber = '',
  onSearchSubmitted
}) => {
  const [searchInput, setSearchInput] = useState(initialTrackingNumber);
  const [activeTrackingNumber, setActiveTrackingNumber] = useState(initialTrackingNumber);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(Boolean(initialTrackingNumber));
  const [liveSync, setLiveSync] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Subscribe to real-time Firestore updates when activeTrackingNumber changes
  useEffect(() => {
    if (!activeTrackingNumber.trim()) {
      setShipment(null);
      setLiveSync(false);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const unsub = subscribeToShipmentByTrackingNumber(
      activeTrackingNumber,
      (updatedShipment) => {
        setShipment(updatedShipment);
        setLoading(false);
        setLiveSync(Boolean(updatedShipment));
      },
      (err) => {
        console.error('Customer tracking subscription error:', err);
        setErrorMsg('Failed to fetch real-time tracking data. Please verify your connection.');
        setLoading(false);
        setLiveSync(false);
      }
    );

    return () => {
      unsub();
    };
  }, [activeTrackingNumber]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    const cleanNum = searchInput.trim().toUpperCase();
    setActiveTrackingNumber(cleanNum);
    setHasSearched(true);
    if (onSearchSubmitted) onSearchSubmitted(cleanNum);
  };

  const handleQuickSampleSelect = (sampleTracking: string) => {
    setSearchInput(sampleTracking);
    setActiveTrackingNumber(sampleTracking);
    setHasSearched(true);
    if (onSearchSubmitted) onSearchSubmitted(sampleTracking);
  };

  const formattedCreated = shipment ? formatDateTime(shipment.createdAt) : null;
  const formattedUpdated = shipment ? formatDateTime(shipment.updatedAt) : null;

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-200 pb-20 font-sans space-y-16">
      {/* Search Hero Header Section */}
      <section className="bg-gradient-to-b from-[#120826] via-[#0a0a0f] to-[#050505] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 border-b border-purple-900/30 relative overflow-hidden">
        {/* Background ambient light */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-64 bg-[#4D148C]/20 blur-3xl pointer-events-none rounded-full" />
        <div className="absolute bottom-0 right-10 w-80 h-80 bg-[#FF6600]/10 blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF6600]/15 text-[#FF6600] border border-[#FF6600]/30 text-xs font-extrabold uppercase tracking-wider mb-4 shadow-sm">
            <Truck className="w-4 h-4 text-[#FF6600]" />
            <span>FedEx Logistics Live Tracking</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight mb-4 text-white leading-tight">
            Track Your <span className="text-[#a855f7]">Fed</span><span className="text-[#FF6600]">Ex</span> Package
          </h1>
          <p className="text-neutral-300 text-sm sm:text-base max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
            Enter your airbill or tracking number below for instant location tracking, customs brokerage status, and live courier delivery updates.
          </p>

          {/* Search Box Form */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-6">
            <div className="relative flex flex-col sm:flex-row items-center gap-2 p-2.5 bg-[#08080c] rounded-2xl border border-purple-500/30 focus-within:border-[#FF6600] focus-within:ring-2 focus-within:ring-[#FF6600]/20 shadow-2xl transition-all">
              <div className="relative flex-1 w-full flex items-center pl-3">
                <Search className="w-5 h-5 text-purple-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter tracking number (e.g. FDX-8829-US)..."
                  className="w-full bg-transparent text-white placeholder-neutral-500 text-base font-mono font-bold py-3 focus:outline-none uppercase tracking-wider"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-[#FF6600]/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 shrink-0 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <span>Track Shipment</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Sample Tracking Numbers Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-neutral-400 font-semibold">Try Sample FedEx Tracking Numbers:</span>
            {['FDX-8829-US', 'FDX-1092-NG', 'FDX-4401-DE', 'FDX-9912-JP'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleQuickSampleSelect(sample)}
                className={`px-3 py-1.5 rounded-xl border font-mono font-extrabold transition-all cursor-pointer ${
                  activeTrackingNumber === sample
                    ? 'bg-[#FF6600] text-white border-orange-400 shadow-md scale-105'
                    : 'bg-white/5 text-purple-300 border-purple-500/30 hover:bg-[#4D148C]/40 hover:text-white'
                }`}
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Results Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20 space-y-16">
        {loading ? (
          <div className="bg-[#0a0a0c] rounded-3xl p-12 border border-purple-900/40 shadow-2xl text-center">
            <RefreshCw className="w-10 h-10 text-[#FF6600] animate-spin mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white">Querying FedEx Logistics Database...</h3>
            <p className="text-neutral-400 text-sm mt-1">Retrieving real-time location and air cargo telemetry for {activeTrackingNumber}</p>
          </div>
        ) : errorMsg ? (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-6 rounded-2xl text-center shadow-sm">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
            <p className="font-bold text-base">{errorMsg}</p>
          </div>
        ) : shipment ? (
          /* Shipment Found View */
          <div className="space-y-8">
            {/* Live Indicator Banner */}
            <div className="bg-[#0a0a0c] text-white rounded-3xl p-6 border border-purple-900/40 shadow-2xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    FedEx Real-Time Firestore Sync
                  </span>
                  <span className="text-neutral-600 text-xs hidden sm:inline">•</span>
                  <span className="text-xs text-neutral-400 hidden sm:inline">
                    Live Courier Auto-Updates Enabled
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white">
                    {shipment.trackingNumber}
                  </h2>
                  <StatusBadge status={shipment.currentStatus} size="lg" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4D148C]/30 hover:bg-[#4D148C]/60 text-purple-200 border border-purple-500/30 text-xs font-bold transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#FF6600]" />
                  <span>Print Airbill Summary</span>
                </button>
              </div>
            </div>

            {/* Administrator Note Banner if provided */}
            {shipment.notes && (
              <div className="bg-amber-500/10 border-l-4 border-[#FF6600] p-4 rounded-r-2xl text-amber-200 text-sm shadow-sm flex items-start gap-3 border border-amber-500/20">
                <Info className="w-5 h-5 text-[#FF6600] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#FF6600]">FedEx Dispatch Notice:</p>
                  <p className="text-amber-200/90 mt-0.5">{shipment.notes}</p>
                </div>
              </div>
            )}

            {/* Top Key Specs Overview Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 shadow-sm">
                <div className="flex items-center gap-2 text-neutral-400 text-xs font-bold uppercase mb-1">
                  <MapPin className="w-4 h-4 text-[#FF6600]" />
                  <span>Current Location</span>
                </div>
                <p className="text-base font-bold text-white leading-snug">{shipment.currentLocation}</p>
              </div>

              <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 shadow-sm">
                <div className="flex items-center gap-2 text-neutral-400 text-xs font-bold uppercase mb-1">
                  <Calendar className="w-4 h-4 text-purple-400" />
                  <span>Estimated Delivery</span>
                </div>
                <p className="text-base font-bold text-[#FF6600] leading-snug">{shipment.estimatedDelivery}</p>
              </div>

              <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 shadow-sm">
                <div className="flex items-center gap-2 text-neutral-400 text-xs font-bold uppercase mb-1">
                  <Truck className="w-4 h-4 text-emerald-400" />
                  <span>Service Tier</span>
                </div>
                <p className="text-base font-bold text-white leading-snug">{shipment.shipmentType}</p>
              </div>

              <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 shadow-sm">
                <div className="flex items-center gap-2 text-neutral-400 text-xs font-bold uppercase mb-1">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>Last Updated</span>
                </div>
                <p className="text-sm font-bold text-white">{formattedUpdated?.date || ''}</p>
                <p className="text-xs text-neutral-400 font-mono">{formattedUpdated?.time || ''}</p>
              </div>
            </div>

            {/* Shipment Image Preview if available */}
            {shipment.shipmentImage && (
              <div className="bg-[#0a0a0c] p-6 rounded-3xl border border-purple-900/30 shadow-xl flex flex-col md:flex-row items-center gap-6">
                <img
                  src={shipment.shipmentImage}
                  alt="FedEx package photo"
                  className="w-full md:w-64 h-48 object-cover rounded-2xl border border-white/10 shadow-sm"
                />
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#FF6600] bg-[#FF6600]/10 px-2.5 py-1 rounded border border-[#FF6600]/20">
                    FedEx Checked Cargo Photo
                  </span>
                  <h3 className="text-lg font-bold text-white">Verified Cargo Inspection Photo</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed max-w-xl">
                    Official shipment check-in photo recorded at origin terminal by FedEx handling staff.
                  </p>
                  <p className="text-xs text-neutral-300 font-medium">
                    Package Description: <span className="text-white font-semibold">{shipment.packageDescription}</span>
                  </p>
                </div>
              </div>
            )}

            {/* Visual Timeline and Chronological Events */}
            <Timeline
              currentStatus={shipment.currentStatus}
              currentLocation={shipment.currentLocation}
              history={shipment.history}
            />

            {/* Detailed Origin / Destination & Party Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Origin & Sender Card */}
              <div className="bg-[#0a0a0c] rounded-3xl p-6 border border-white/10 shadow-sm">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-white/10 text-white font-bold">
                  <Building2 className="w-5 h-5 text-purple-400" />
                  <span>Origin & Shipper Details</span>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-xs text-neutral-400 block uppercase font-semibold">Sender Name</span>
                    <span className="font-bold text-white">{shipment.senderName}</span>
                  </div>
                  {shipment.senderPhone && (
                    <div>
                      <span className="text-xs text-neutral-400 block uppercase font-semibold">Phone</span>
                      <span className="text-neutral-300">{shipment.senderPhone}</span>
                    </div>
                  )}
                  {shipment.senderAddress && (
                    <div>
                      <span className="text-xs text-neutral-400 block uppercase font-semibold">Dispatch Address</span>
                      <span className="text-neutral-300">{shipment.senderAddress}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-neutral-400 block font-medium">Origin Country</span>
                      <span className="font-semibold text-white">{shipment.originCountry}</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block font-medium">Origin City</span>
                      <span className="font-semibold text-white">{shipment.originCity}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-neutral-400 block font-medium">Origin Facility</span>
                      <span className="font-semibold text-white">{shipment.originFacility}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Destination & Recipient Card */}
              <div className="bg-[#0a0a0c] rounded-3xl p-6 border border-white/10 shadow-sm">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-white/10 text-white font-bold">
                  <User className="w-5 h-5 text-[#FF6600]" />
                  <span>Destination & Consignee Details</span>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-xs text-neutral-400 block uppercase font-semibold">Recipient Name</span>
                    <span className="font-bold text-white">{shipment.recipientName}</span>
                  </div>
                  {shipment.recipientPhone && (
                    <div>
                      <span className="text-xs text-neutral-400 block uppercase font-semibold">Phone</span>
                      <span className="text-neutral-300">{shipment.recipientPhone}</span>
                    </div>
                  )}
                  {shipment.recipientAddress && (
                    <div>
                      <span className="text-xs text-neutral-400 block uppercase font-semibold">Delivery Address</span>
                      <span className="text-neutral-300">{shipment.recipientAddress}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-neutral-400 block font-medium">Destination Country</span>
                      <span className="font-semibold text-white">{shipment.destinationCountry}</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block font-medium">Destination City</span>
                      <span className="font-semibold text-white">{shipment.destinationCity}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-neutral-400 block font-medium">Destination Facility</span>
                      <span className="font-semibold text-white">{shipment.destinationFacility}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cargo Specs Box */}
            <div className="bg-[#0a0a0c] rounded-3xl p-6 border border-white/10 shadow-sm">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-white/10 text-white font-bold">
                <Layers className="w-5 h-5 text-purple-400" />
                <span>Cargo Specifications & Metadata</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-neutral-400 block font-medium">Package Content</span>
                  <span className="font-semibold text-white">{shipment.packageDescription}</span>
                </div>
                <div>
                  <span className="text-xs text-neutral-400 block font-medium">Declared Weight</span>
                  <span className="font-semibold text-white">{shipment.weight || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-neutral-400 block font-medium">Dimensions</span>
                  <span className="font-semibold text-white">{shipment.dimensions || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        ) : hasSearched ? (
          /* Shipment Not Found View */
          <div className="bg-[#0a0a0c] rounded-3xl p-10 sm:p-14 border border-purple-900/30 shadow-2xl text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#FF6600]/10 text-[#FF6600] flex items-center justify-center mx-auto mb-4 border border-[#FF6600]/20">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No Active FedEx Shipment Found</h3>
            <p className="text-neutral-400 text-sm mb-6 leading-relaxed">
              We could not find any active shipment registered with tracking number{' '}
              <span className="font-mono font-bold text-white bg-white/10 px-2 py-0.5 rounded border border-white/10">
                {activeTrackingNumber}
              </span>
              . Please verify the tracking number and try again.
            </p>

            <div className="bg-neutral-900/50 rounded-xl p-4 border border-white/10 text-left text-xs space-y-2 mb-6">
              <p className="font-bold text-white">Quick Guidance:</p>
              <ul className="list-disc list-inside text-neutral-400 space-y-1">
                <li>FedEx tracking numbers usually start with FDX- (e.g. FDX-8829-US).</li>
                <li>Tracking numbers are case-insensitive.</li>
                <li>Try selecting one of the sample tracking buttons above.</li>
              </ul>
            </div>

            <button
              onClick={() => setSearchInput('')}
              className="px-6 py-2.5 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          /* Initial Welcome State */
          <div className="bg-[#0a0a0c] rounded-3xl p-8 sm:p-12 border border-purple-900/30 shadow-2xl text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4D148C] to-[#2e0b54] text-[#FF6600] flex items-center justify-center mx-auto mb-4 border border-purple-500/30 shadow-lg">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2">FedEx Express Air & Ground Tracking</h3>
            <p className="text-neutral-400 text-sm max-w-md mx-auto mb-6">
              Enter your tracking code above or click any of the sample tracking codes to view real-time location and timeline updates.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left text-xs pt-6 border-t border-white/10">
              <div className="p-4 rounded-2xl bg-neutral-900/50 border border-white/5">
                <CheckCircle className="w-5 h-5 text-emerald-400 mb-2" />
                <h4 className="font-bold text-white mb-1">Live Firestore Sync</h4>
                <p className="text-neutral-400">
                  Updates automatically when FedEx dispatch updates status or checkpoint location.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-900/50 border border-white/5">
                <Truck className="w-5 h-5 text-[#FF6600] mb-2" />
                <h4 className="font-bold text-white mb-1">Detailed Checkpoints</h4>
                <p className="text-neutral-400">
                  Complete chronological history log with timestamps and notes.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-900/50 border border-white/5">
                <FileText className="w-5 h-5 text-purple-400 mb-2" />
                <h4 className="font-bold text-white mb-1">Public Access</h4>
                <p className="text-neutral-400">
                  No login or account payment required for customer tracking.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Extended Rich Customer Tools & Features Section */}
        <section className="space-y-16 pt-8 border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-[#FF6600] bg-[#FF6600]/10 px-3 py-1 rounded-full border border-[#FF6600]/20">
              FedEx Logistics Ecosystem
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-3">
              Explore FedEx Express Customer Tools
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-2">
              Everything you need for global shipping, rate calculations, delivery customization, and courier dispatch.
            </p>
          </div>

          {/* 1. Rate Calculator */}
          <RateCalculator />

          {/* 2. Delivery Manager */}
          <DeliveryManager />

          {/* 3. Global Hubs Network Radar */}
          <GlobalHubs />

          {/* 4. Services & Fleet Portfolio */}
          <ServicesFleet />

          {/* 5. Schedule Courier Pickup */}
          <SchedulePickup />

          {/* 6. Customs & Import Guide */}
          <CustomsGuide />
        </section>
      </main>
    </div>
  );
};

