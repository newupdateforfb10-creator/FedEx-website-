import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Search,
  MapPin,
  Calendar,
  Clock,
  User,
  Truck,
  Printer,
  AlertCircle,
  RefreshCw,
  Building2,
  Info,
  Layers,
  Package,
} from 'lucide-react';
import { Shipment } from '../types';
import { subscribeToShipmentTracking, formatDateTime } from '../services/shipmentService';
import { StatusBadge } from './StatusBadge';
import { Timeline } from './Timeline';

interface TrackingResultsPageProps {
  trackingNumber: string;
  onTrackAnother: (trackingNumber: string) => void;
  onBackHome: () => void;
}

export const TrackingResultsPage: React.FC<TrackingResultsPageProps> = ({
  trackingNumber,
  onTrackAnother,
  onBackHome,
}) => {
  const [searchInput, setSearchInput] = useState(trackingNumber);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(Boolean(trackingNumber.trim()));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(trackingNumber);
  }, [trackingNumber]);

  useEffect(() => {
    const clean = trackingNumber.trim().toUpperCase();
    if (!clean) {
      setShipment(null);
      setLoading(false);
      setErrorMsg(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    let isFirst = true;

    const unsub = subscribeToShipmentTracking(
      clean,
      (updatedShipment) => {
        setShipment(updatedShipment);
        if (isFirst) {
          setLoading(false);
          isFirst = false;
        }
      },
      () => {
        setErrorMsg(
          'Unable to retrieve tracking details right now. Please check your connection and try again.'
        );
        setLoading(false);
      }
    );

    return () => unsub();
  }, [trackingNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searchInput.trim().toUpperCase();
    if (!clean) return;
    onTrackAnother(clean);
  };

  const formattedUpdated = shipment ? formatDateTime(shipment.updatedAt) : null;

  return (
    <div className="bg-[#F7F7F7] text-[#333333] min-h-[calc(100dvh-160px)] font-sans">
      {/* Compact FedEx Tracking Sub-Header Bar */}
      <div className="bg-white border-b border-[#E5E7EB] print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4D148C] hover:text-[#3A0F6B] transition-colors cursor-pointer shrink-0 min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
            <span className="text-[#D1D5DB] hidden sm:inline">|</span>
            <span className="text-sm font-bold text-[#333333] truncate hidden sm:inline">
              FedEx<sup className="text-[9px] ml-0.5">®</sup> Tracking
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex w-full md:w-auto md:min-w-[440px]">
            <div className="relative flex-1 min-w-0">
              <Search className="w-5 h-5 text-[#4D148C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoComplete="off"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter another tracking ID"
                aria-label="Track another shipment ID"
                className="w-full h-12 sm:h-[52px] bg-[#F9FAFB] border-2 border-[#CBD5E1] border-r-0 rounded-l-[3px] pl-11 pr-3 text-sm sm:text-base font-mono font-bold text-[#111827] placeholder-[#6B7280] uppercase tracking-wider focus:outline-none focus:bg-white focus:border-[#4D148C] focus:ring-2 focus:ring-[#4D148C]/15"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="h-12 sm:h-[52px] px-6 sm:px-7 bg-[#FF6200] hover:bg-[#E05600] text-white text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] rounded-r-[3px] transition-colors disabled:opacity-60 cursor-pointer shrink-0"
            >
              Track
            </button>
          </form>
        </div>
      </div>

      {/* Main Dedicated Tracking Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {loading ? (
          <div className="bg-white rounded-md border border-[#E5E7EB] p-12 sm:p-16 text-center shadow-sm">
            <RefreshCw className="w-10 h-10 text-[#4D148C] animate-spin mx-auto mb-4" />
            <h1 className="text-xl font-bold text-[#333333]">Retrieving Shipment Details...</h1>
            <p className="text-sm text-[#595959] mt-1.5">
              Checking latest transit scans for{' '}
              <span className="font-mono font-bold text-[#4D148C]">{trackingNumber}</span>
            </p>
          </div>
        ) : errorMsg ? (
          <div className="bg-white border border-rose-200 border-l-4 border-l-rose-600 rounded-md p-8 text-center shadow-sm max-w-2xl mx-auto">
            <AlertCircle className="w-10 h-10 text-rose-600 mx-auto mb-3" />
            <h1 className="text-lg font-bold text-[#333333] mb-1">Tracking Lookup Error</h1>
            <p className="text-sm text-[#595959] mb-6">{errorMsg}</p>
            <button
              type="button"
              onClick={onBackHome}
              className="px-6 py-2.5 min-h-[44px] bg-[#4D148C] hover:bg-[#3A0F6B] text-white text-xs font-bold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer"
            >
              Return to Home
            </button>
          </div>
        ) : shipment ? (
          <div className="space-y-6">
            {/* Shipment Hero Summary Banner */}
            <div className="bg-white border border-[#E5E7EB] border-t-4 border-t-[#4D148C] rounded-md p-5 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#595959] mb-2">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold uppercase tracking-wider">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
                    Live Tracking Active
                  </span>
                  <span className="text-[#D1D5DB] hidden sm:inline">•</span>
                  <span className="hidden sm:inline">Automatic checkpoint updates enabled</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-[#1F2937] break-all sm:break-normal">
                    {shipment.trackingNumber}
                  </h1>
                  <StatusBadge status={shipment.currentStatus} size="lg" variant="light" />
                </div>
                <p className="text-xs text-[#595959] mt-2">
                  {shipment.originCity}, {shipment.originCountry}{' '}
                  <span className="mx-1.5 text-[#FF6200] font-bold">→</span>{' '}
                  {shipment.destinationCity}, {shipment.destinationCountry}
                </p>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-white hover:bg-[#F3EEF9] text-[#4D148C] border-2 border-[#4D148C] rounded-[2px] text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer shrink-0 print:hidden"
              >
                <Printer className="w-4 h-4" />
                <span>Print Airbill Summary</span>
              </button>
            </div>

            {/* Dispatch Notice */}
            {shipment.notes && (
              <div className="bg-[#FFF7ED] border border-[#FED7AA] border-l-4 border-l-[#FF6200] rounded-md p-4 text-sm flex items-start gap-3">
                <Info className="w-5 h-5 text-[#FF6200] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#9A3412]">FedEx Dispatch Notice</p>
                  <p className="text-[#7C2D12] mt-0.5 leading-relaxed">{shipment.notes}</p>
                </div>
              </div>
            )}

            {/* 4 KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-md border border-[#E5E7EB] shadow-sm">
                <div className="flex items-center gap-2 text-[#595959] text-xs font-bold uppercase tracking-wider mb-1.5">
                  <MapPin className="w-4 h-4 text-[#FF6200]" />
                  <span>Current Location</span>
                </div>
                <p className="text-base font-bold text-[#1F2937] leading-snug">
                  {shipment.currentLocation}
                </p>
              </div>

              <div className="bg-white p-5 rounded-md border border-[#E5E7EB] shadow-sm">
                <div className="flex items-center gap-2 text-[#595959] text-xs font-bold uppercase tracking-wider mb-1.5">
                  <Calendar className="w-4 h-4 text-[#4D148C]" />
                  <span>Estimated Delivery</span>
                </div>
                <p className="text-base font-bold text-[#4D148C] leading-snug">
                  {shipment.estimatedDelivery}
                </p>
              </div>

              <div className="bg-white p-5 rounded-md border border-[#E5E7EB] shadow-sm">
                <div className="flex items-center gap-2 text-[#595959] text-xs font-bold uppercase tracking-wider mb-1.5">
                  <Truck className="w-4 h-4 text-[#FF6200]" />
                  <span>Service Tier</span>
                </div>
                <p className="text-base font-bold text-[#1F2937] leading-snug">
                  {shipment.shipmentType}
                </p>
              </div>

              <div className="bg-white p-5 rounded-md border border-[#E5E7EB] shadow-sm">
                <div className="flex items-center gap-2 text-[#595959] text-xs font-bold uppercase tracking-wider mb-1.5">
                  <Clock className="w-4 h-4 text-[#4D148C]" />
                  <span>Last Updated</span>
                </div>
                <p className="text-sm font-bold text-[#1F2937] tabular-nums">
                  {formattedUpdated?.date || '—'}
                </p>
                <p className="text-xs text-[#595959] font-mono tabular-nums mt-0.5">
                  {formattedUpdated?.time || ''}
                </p>
              </div>
            </div>

            {/* Verified Cargo Photo */}
            {shipment.shipmentImage && (
              <div className="bg-white p-5 sm:p-6 rounded-md border border-[#E5E7EB] shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6">
                <img
                  src={shipment.shipmentImage}
                  alt="FedEx package photo"
                  referrerPolicy="no-referrer"
                  className="w-full md:w-64 h-48 object-cover rounded border border-[#E5E7EB] shrink-0"
                />
                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FF6200]">
                    FedEx Checked Cargo Photo
                  </p>
                  <h2 className="text-lg font-bold text-[#1F2937]">
                    Verified Cargo Inspection Photo
                  </h2>
                  <p className="text-sm text-[#595959] leading-relaxed max-w-xl">
                    Official shipment check-in photo recorded at origin terminal by FedEx handling staff.
                  </p>
                  <p className="text-xs text-[#595959] pt-1">
                    Package Description:{' '}
                    <span className="text-[#1F2937] font-bold">{shipment.packageDescription}</span>
                  </p>
                </div>
              </div>
            )}

            {/* Progress Pipeline & Chronological Checkpoints */}
            <Timeline
              currentStatus={shipment.currentStatus}
              currentLocation={shipment.currentLocation}
              history={shipment.history}
            />

            {/* Shipper & Consignee Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-md p-6 border border-[#E5E7EB] shadow-sm">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#E5E7EB] text-[#4D148C] font-bold">
                  <Building2 className="w-5 h-5" />
                  <span>Origin & Shipper Details</span>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider">
                      Sender Name
                    </span>
                    <span className="font-bold text-[#1F2937]">{shipment.senderName}</span>
                  </div>
                  {shipment.senderPhone && (
                    <div>
                      <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider">
                        Phone
                      </span>
                      <span className="text-[#333333]">{shipment.senderPhone}</span>
                    </div>
                  )}
                  {shipment.senderAddress && (
                    <div>
                      <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider">
                        Dispatch Address
                      </span>
                      <span className="text-[#333333]">{shipment.senderAddress}</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-[#E5E7EB] grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#595959] block font-semibold">Origin Country</span>
                      <span className="font-bold text-[#1F2937]">{shipment.originCountry}</span>
                    </div>
                    <div>
                      <span className="text-[#595959] block font-semibold">Origin City</span>
                      <span className="font-bold text-[#1F2937]">{shipment.originCity}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[#595959] block font-semibold">Origin Facility</span>
                      <span className="font-bold text-[#1F2937]">{shipment.originFacility}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-md p-6 border border-[#E5E7EB] shadow-sm">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#E5E7EB] text-[#4D148C] font-bold">
                  <User className="w-5 h-5 text-[#FF6200]" />
                  <span>Destination & Consignee Details</span>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider">
                      Recipient Name
                    </span>
                    <span className="font-bold text-[#1F2937]">{shipment.recipientName}</span>
                  </div>
                  {shipment.recipientPhone && (
                    <div>
                      <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider">
                        Phone
                      </span>
                      <span className="text-[#333333]">{shipment.recipientPhone}</span>
                    </div>
                  )}
                  {shipment.recipientAddress && (
                    <div>
                      <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider">
                        Delivery Address
                      </span>
                      <span className="text-[#333333]">{shipment.recipientAddress}</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-[#E5E7EB] grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#595959] block font-semibold">Destination Country</span>
                      <span className="font-bold text-[#1F2937]">{shipment.destinationCountry}</span>
                    </div>
                    <div>
                      <span className="text-[#595959] block font-semibold">Destination City</span>
                      <span className="font-bold text-[#1F2937]">{shipment.destinationCity}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[#595959] block font-semibold">Destination Facility</span>
                      <span className="font-bold text-[#1F2937]">{shipment.destinationFacility}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cargo Specifications */}
            <div className="bg-white rounded-md p-6 border border-[#E5E7EB] shadow-sm">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#E5E7EB] text-[#4D148C] font-bold">
                <Layers className="w-5 h-5" />
                <span>Cargo Specifications & Metadata</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-sm">
                <div>
                  <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider mb-0.5">
                    Package Content
                  </span>
                  <span className="font-bold text-[#1F2937]">{shipment.packageDescription}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider mb-0.5">
                    Declared Weight
                  </span>
                  <span className="font-bold text-[#1F2937] tabular-nums">
                    {shipment.weight || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#595959] block uppercase font-bold tracking-wider mb-0.5">
                    Dimensions
                  </span>
                  <span className="font-bold text-[#1F2937] tabular-nums">
                    {shipment.dimensions || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-md border border-[#E5E7EB] border-t-4 border-t-[#FF6200] p-10 sm:p-14 text-center shadow-sm max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[#FF6200] flex items-center justify-center mx-auto mb-4">
              {trackingNumber ? <AlertCircle className="w-8 h-8" /> : <Package className="w-8 h-8" />}
            </div>
            <h1 className="text-2xl font-bold text-[#1F2937] mb-2">
              {trackingNumber ? 'No Active Shipment Found' : 'Enter a Tracking Number'}
            </h1>
            <p className="text-sm text-[#595959] mb-7 leading-relaxed max-w-md mx-auto">
              {trackingNumber ? (
                <>
                  We could not find any shipment matching{' '}
                  <span className="font-mono font-bold text-[#4D148C] bg-[#F3EEF9] px-2 py-0.5 rounded border border-[#E5D9F2]">
                    {trackingNumber}
                  </span>
                  . Please double-check the tracking number on your shipping receipt and try again.
                </>
              ) : (
                'Use the tracking field above to look up real-time status and checkpoint history for your package.'
              )}
            </p>
            <button
              type="button"
              onClick={onBackHome}
              className="px-6 py-3 min-h-[44px] bg-[#4D148C] hover:bg-[#3A0F6B] text-white text-xs font-extrabold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer"
            >
              Return to Home
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
