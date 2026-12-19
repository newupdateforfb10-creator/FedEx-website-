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
  AlertCircle,
  RefreshCw,
  Building2,
  CheckCircle,
  ArrowRight,
  Info,
  Layers,
} from 'lucide-react';
import { Shipment } from '../types';
import { subscribeToShipmentTracking, formatDateTime } from '../services/shipmentService';
import { StatusBadge } from './StatusBadge';
import { Timeline } from './Timeline';
import { RateCalculator } from './customer/RateCalculator';
import { DeliveryManager } from './customer/DeliveryManager';
import { GlobalHubs } from './customer/GlobalHubs';
import { ServicesFleet } from './customer/ServicesFleet';
import { CustomsGuide } from './customer/CustomsGuide';
import { SchedulePickup } from './customer/SchedulePickup';
import { OperationsGallery } from './customer/OperationsGallery';
import { LOGISTICS_IMAGES } from '../data/logisticsMedia';

interface CustomerTrackingProps {
  initialTrackingNumber?: string;
  onSearchSubmitted?: (trackingNumber: string) => void;
}

export const CustomerTracking: React.FC<CustomerTrackingProps> = ({
  initialTrackingNumber = '',
  onSearchSubmitted,
}) => {
  const [searchInput, setSearchInput] = useState(initialTrackingNumber);
  const [activeTrackingNumber, setActiveTrackingNumber] = useState(initialTrackingNumber);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(Boolean(initialTrackingNumber));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(initialTrackingNumber);
    setActiveTrackingNumber(initialTrackingNumber);
    setHasSearched(Boolean(initialTrackingNumber));
  }, [initialTrackingNumber]);

  useEffect(() => {
    if (!activeTrackingNumber.trim()) {
      setShipment(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    let isFirst = true;

    const unsub = subscribeToShipmentTracking(
      activeTrackingNumber,
      (updatedShipment) => {
        setShipment(updatedShipment);
        if (isFirst) {
          setLoading(false);
          isFirst = false;
        }
      },
      () => {
        setErrorMsg('Unable to retrieve tracking details right now. Please check your connection and try again.');
        setLoading(false);
      }
    );

    return () => unsub();
  }, [activeTrackingNumber]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = searchInput.trim().toUpperCase();
    if (!cleanNum) return;
    setActiveTrackingNumber(cleanNum);
    setHasSearched(true);
    if (onSearchSubmitted) onSearchSubmitted(cleanNum);
  };

  const formattedUpdated = shipment ? formatDateTime(shipment.updatedAt) : null;

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-200 pb-20 font-sans space-y-16">
      {/* Search Hero Header Section */}
      <section
        id="track"
        className="relative overflow-hidden bg-[#07050c] text-white pt-10 sm:pt-16 md:pt-20 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8 border-b border-white/10"
      >
        {/* Realistic Air Cargo Freighter Background */}
        <img
          src={LOGISTICS_IMAGES.heroCargoAirplane}
          alt="Wide-body cargo freighter loading containers at sunset"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[center_65%] opacity-45 scale-[1.02] pointer-events-none select-none"
        />
        {/* Calibrated Purple & Obsidian Scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#14082b]/88 via-[#0c0716]/72 to-[#050505] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0612]/70 via-transparent to-[#0a0612]/70 pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#FF6600] mb-3 sm:mb-4">
            FedEx Logistics · Global Express Network
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight mb-3 sm:mb-4 text-white leading-[1.08] [text-wrap:balance]">
            Track Your <span className="text-[#a855f7]">Fed</span>
            <span className="text-[#FF6600]">Ex</span> Package
          </h1>
          <p className="text-neutral-200 text-sm sm:text-base max-w-2xl mx-auto mb-7 sm:mb-9 font-normal leading-relaxed">
            Enter your tracking ID below for real-time scan locations, customs clearance progress, and scheduled delivery details across air, ocean, and ground routes.
          </p>

          {/* Search Box Form (No sample tracking suggestions or hints) */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="relative flex flex-col sm:flex-row items-center gap-2 p-2.5 bg-[#08080c]/95 backdrop-blur-md rounded-2xl border border-white/20 focus-within:border-[#FF6600] focus-within:ring-2 focus-within:ring-[#FF6600]/25 shadow-2xl transition-all">
              <div className="relative flex-1 w-full flex items-center pl-3">
                <Search className="w-5 h-5 text-purple-300 mr-2 shrink-0" />
                <input
                  type="text"
                  autoComplete="off"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter your tracking number..."
                  className="w-full bg-transparent text-white placeholder-neutral-400 text-base font-mono font-bold py-3 focus:outline-none uppercase tracking-wider"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-[#FF6600]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 shrink-0 cursor-pointer"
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

          {/* Clean 4-Column Network Metrics Strip */}
          <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 md:grid-cols-4 gap-6 text-left max-w-4xl mx-auto">
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white tabular-nums tracking-tight">
                220+
              </div>
              <div className="text-xs text-neutral-300 mt-1">Countries & territories</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white tabular-nums tracking-tight">
                680+
              </div>
              <div className="text-xs text-neutral-300 mt-1">Dedicated cargo aircraft</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#FF6600] tabular-nums tracking-tight">
                480K
              </div>
              <div className="text-xs text-neutral-300 mt-1">Packages sorted / hr</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white tabular-nums tracking-tight">
                24/7
              </div>
              <div className="text-xs text-neutral-300 mt-1">Live checkpoint updates</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Results Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-16">
        {loading ? (
          <div className="bg-[#0a0a0c] rounded-3xl p-12 border border-purple-900/40 shadow-2xl text-center">
            <RefreshCw className="w-10 h-10 text-[#FF6600] animate-spin mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white">Retrieving Shipment Details...</h3>
            <p className="text-neutral-400 text-sm mt-1">
              Checking latest transit scans for {activeTrackingNumber}
            </p>
          </div>
        ) : errorMsg ? (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-6 rounded-2xl text-center shadow-sm">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
            <p className="font-bold text-base">{errorMsg}</p>
          </div>
        ) : shipment ? (
          <div className="space-y-8">
            {/* Live Indicator Banner */}
            <div className="bg-[#0a0a0c] text-white rounded-3xl p-6 border border-purple-900/40 shadow-2xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Live Tracking Active
                  </span>
                  <span className="text-neutral-600 text-xs hidden sm:inline">·</span>
                  <span className="text-xs text-neutral-400 hidden sm:inline">
                    Automatic Status Updates
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl sm:text-3xl font-black font-mono tracking-tight text-white break-all sm:break-normal">
                    {shipment.trackingNumber}
                  </h2>
                  <StatusBadge status={shipment.currentStatus} size="lg" />
                </div>
              </div>

              <button
                onClick={() => window.print()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#4D148C]/30 hover:bg-[#4D148C]/60 text-purple-200 border border-purple-500/30 text-xs font-bold transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#FF6600]" />
                <span>Print Airbill Summary</span>
              </button>
            </div>

            {shipment.notes && (
              <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl text-amber-200 text-sm flex items-start gap-3">
                <Info className="w-5 h-5 text-[#FF6600] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#FF6600]">FedEx Dispatch Notice</p>
                  <p className="text-amber-200/90 mt-0.5">{shipment.notes}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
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

            {shipment.shipmentImage && (
              <div className="bg-[#0a0a0c] p-6 rounded-3xl border border-purple-900/30 shadow-xl flex flex-col md:flex-row items-center gap-6">
                <img
                  src={shipment.shipmentImage}
                  alt="FedEx package photo"
                  referrerPolicy="no-referrer"
                  className="w-full md:w-64 h-48 object-cover rounded-2xl border border-white/10 shadow-sm shrink-0"
                />
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF6600]">
                    FedEx Checked Cargo Photo
                  </p>
                  <h3 className="text-lg font-bold text-white">Verified Cargo Inspection Photo</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed max-w-xl">
                    Official shipment check-in photo recorded at origin terminal by FedEx handling staff.
                  </p>
                  <p className="text-xs text-neutral-300 font-medium">
                    Package Description:{' '}
                    <span className="text-white font-semibold">{shipment.packageDescription}</span>
                  </p>
                </div>
              </div>
            )}

            <Timeline
              currentStatus={shipment.currentStatus}
              currentLocation={shipment.currentLocation}
              history={shipment.history}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
          <div className="bg-[#0a0a0c] rounded-3xl p-10 sm:p-14 border border-purple-900/30 shadow-2xl text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#FF6600]/10 text-[#FF6600] flex items-center justify-center mx-auto mb-4 border border-[#FF6600]/20">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No Active Shipment Found</h3>
            <p className="text-neutral-400 text-sm mb-6 leading-relaxed">
              We could not find any shipment matching{' '}
              <span className="font-mono font-bold text-white bg-white/10 px-2 py-0.5 rounded border border-white/10">
                {activeTrackingNumber}
              </span>
              . Double-check the tracking number on your shipping receipt and try again.
            </p>

            <button
              onClick={() => {
                setSearchInput('');
                setActiveTrackingNumber('');
                setHasSearched(false);
              }}
              className="px-6 py-2.5 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="bg-[#0a0a0c] rounded-3xl p-8 sm:p-12 border border-purple-900/30 shadow-2xl text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4D148C] to-[#2e0b54] text-[#FF6600] flex items-center justify-center mx-auto mb-4 border border-purple-500/30 shadow-lg">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2">FedEx Express Air & Ground Tracking</h3>
            <p className="text-neutral-400 text-sm max-w-md mx-auto mb-6">
              Enter your tracking code above to view live transit location and checkpoint history.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left text-xs pt-6 border-t border-white/10">
              <div className="p-4 rounded-2xl bg-neutral-900/50 border border-white/5">
                <CheckCircle className="w-5 h-5 text-emerald-400 mb-2" />
                <h4 className="font-bold text-white mb-1">Live Status Updates</h4>
                <p className="text-neutral-400">
                  Updates automatically whenever dispatch logs a new scan or delivery milestone.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-900/50 border border-white/5">
                <Truck className="w-5 h-5 text-[#FF6600] mb-2" />
                <h4 className="font-bold text-white mb-1">Detailed Checkpoints</h4>
                <p className="text-neutral-400">
                  Complete chronological history log with timestamps, facilities, and notes.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-900/50 border border-white/5">
                <FileText className="w-5 h-5 text-purple-400 mb-2" />
                <h4 className="font-bold text-white mb-1">Public Access</h4>
                <p className="text-neutral-400">
                  No sign-in or payment required to track any active shipment.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 8-Item Fleet & Operations Photography Gallery */}
        <OperationsGallery />

        {/* Extended Customer Tools Section */}
        <section className="space-y-16 pt-8 border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6600]">
              FedEx Logistics Services
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-2">
              Explore FedEx Express Customer Tools
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-2">
              Shipping rate estimates, delivery preferences, hub network, pickup scheduling, and customs documentation.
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
