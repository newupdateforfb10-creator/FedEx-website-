import React, { useState } from 'react';
import { Check, Clock, MapPin, AlertTriangle, X } from 'lucide-react';
import { ShipmentStatus, TrackingEvent } from '../types';
import { StatusBadge } from './StatusBadge';

interface TimelineProps {
  currentStatus: ShipmentStatus;
  currentLocation: string;
  history?: TrackingEvent[];
}

const MILESTONE_PIPELINE: { key: string; label: string; matches: ShipmentStatus[] }[] = [
  { key: 'created', label: 'Shipment Created', matches: ['Shipment Created', 'Processing'] },
  { key: 'picked_up', label: 'Picked Up', matches: ['Picked Up'] },
  {
    key: 'in_transit',
    label: 'In Transit',
    matches: ['In Transit', 'Departed Facility', 'Customs Clearance'],
  },
  { key: 'facility', label: 'Arrived at Facility', matches: ['Arrived at Facility'] },
  { key: 'out_delivery', label: 'Out for Delivery', matches: ['Out for Delivery'] },
  { key: 'delivered', label: 'Delivered', matches: ['Delivered'] },
];

export const Timeline: React.FC<TimelineProps> = ({
  currentStatus,
  currentLocation,
  history = [],
}) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const getMilestoneIndex = (status: ShipmentStatus) => {
    switch (status) {
      case 'Shipment Created':
      case 'Processing':
        return 0;
      case 'Picked Up':
        return 1;
      case 'In Transit':
      case 'Departed Facility':
      case 'Customs Clearance':
        return 2;
      case 'Arrived at Facility':
        return 3;
      case 'Out for Delivery':
        return 4;
      case 'Delivered':
        return 5;
      case 'On Hold':
      case 'Delayed':
      case 'Exception':
        return 2;
      default:
        return 0;
    }
  };

  const activeIndex = getMilestoneIndex(currentStatus);
  const isExceptionOrDelayed = ['On Hold', 'Delayed', 'Exception'].includes(currentStatus);
  const isDelivered = currentStatus === 'Delivered';

  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="space-y-6">
      {/* 1. Authentic FedEx Travel Progress Bar */}
      <div className="bg-white rounded-md p-5 sm:p-6 border border-[#E5E7EB] shadow-sm">
        <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-[#E5E7EB]">
          <div className="min-w-0">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#595959]">
              Shipment Progress
            </h3>
            <p className="text-sm sm:text-base font-medium text-[#333333] mt-0.5 break-words">
              Current Location:{' '}
              <span className="text-[#4D148C] font-bold">{currentLocation || 'In Transit'}</span>
            </p>
          </div>
          <StatusBadge status={currentStatus} size="lg" variant="light" />
        </div>

        {/* Desktop horizontal / Mobile vertical stepper */}
        <div className="relative">
          <div className="hidden md:block absolute top-5 left-[8%] right-[8%] h-1 bg-[#E5E7EB] z-0">
            <div
              className={`h-full transition-all duration-500 ${
                isExceptionOrDelayed
                  ? 'bg-amber-500'
                  : isDelivered
                  ? 'bg-emerald-600'
                  : 'bg-[#4D148C]'
              }`}
              style={{
                width: `${Math.min(
                  100,
                  Math.max(0, (activeIndex / (MILESTONE_PIPELINE.length - 1)) * 100)
                )}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 sm:gap-2 relative z-10">
            {MILESTONE_PIPELINE.map((step, idx) => {
              const isCompleted = idx < activeIndex || (idx === activeIndex && isDelivered);
              const isCurrent = idx === activeIndex && !isDelivered;

              return (
                <div
                  key={step.key}
                  className="flex md:flex-col items-center gap-3 md:gap-2 md:text-center"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border-2 transition-all ${
                      isCompleted
                        ? isDelivered
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                          : 'bg-[#4D148C] border-[#4D148C] text-white shadow-sm'
                        : isCurrent
                        ? isExceptionOrDelayed
                          ? 'bg-amber-500 border-amber-600 text-white ring-4 ring-amber-100'
                          : 'bg-[#FF6200] border-[#FF6200] text-white ring-4 ring-[#FF6200]/20'
                        : 'bg-[#F3F4F6] border-[#D1D5DB] text-[#9CA3AF]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5 stroke-[3]" />
                    ) : isCurrent ? (
                      isExceptionOrDelayed ? (
                        <AlertTriangle className="w-5 h-5" />
                      ) : (
                        <MapPin className="w-5 h-5" />
                      )
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1 md:flex-none">
                    <p
                      className={`text-xs font-semibold ${
                        isCompleted
                          ? isDelivered
                            ? 'text-emerald-700 font-bold'
                            : 'text-[#4D148C]'
                          : isCurrent
                          ? isExceptionOrDelayed
                            ? 'text-amber-700 font-bold'
                            : 'text-[#FF6200] font-bold'
                          : 'text-[#6B7280]'
                      }`}
                    >
                      {step.label}
                    </p>
                    {isCurrent && (
                      <span
                        className={`inline-block mt-0.5 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded border ${
                          isExceptionOrDelayed
                            ? 'bg-amber-50 text-amber-800 border-amber-300'
                            : 'bg-[#FFF7ED] text-[#C2410C] border-[#FDBA74]'
                        }`}
                      >
                        Current Step
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Chronological Travel History Log */}
      <div className="bg-white rounded-md p-5 sm:p-6 border border-[#E5E7EB] shadow-sm">
        <h3 className="text-sm sm:text-base font-bold text-[#1F2937] mb-6 flex flex-wrap items-center gap-2 pb-3 border-b border-[#E5E7EB]">
          <Clock className="w-5 h-5 text-[#4D148C] shrink-0" />
          <span>Travel History & Checkpoints</span>
          <span className="ml-auto text-xs font-semibold text-[#595959] tabular-nums">
            {history.length} Event{history.length === 1 ? '' : 's'}
          </span>
        </h3>

        {sortedHistory.length === 0 ? (
          <div className="text-center py-8 text-[#595959] text-sm">
            No detailed history entries recorded for this shipment yet.
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-4 sm:space-y-5 before:absolute before:left-[7px] sm:before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E5E7EB]">
            {sortedHistory.map((evt, index) => {
              const isLatest = index === 0;

              return (
                <div
                  key={evt.id || index}
                  className="relative flex flex-col sm:flex-row gap-2 sm:gap-6 items-start"
                >
                  <div
                    className={`absolute -left-[24px] sm:-left-[30px] top-1.5 w-4 h-4 rounded-full border-2 ${
                      isLatest
                        ? 'bg-[#FF6200] border-white ring-4 ring-[#FF6200]/20'
                        : 'bg-[#4D148C] border-white'
                    }`}
                  />

                  <div className="sm:w-36 shrink-0 pt-0.5">
                    <p className="text-xs font-bold text-[#1F2937] tabular-nums">{evt.date}</p>
                    <p className="text-xs text-[#595959] font-mono tabular-nums">{evt.time}</p>
                  </div>

                  <div className="flex-1 w-full bg-[#F9FAFB] rounded p-4 border border-[#E5E7EB]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#4D148C] shrink-0" />
                        <span className="text-sm font-bold text-[#1F2937]">{evt.location}</span>
                      </div>
                      <StatusBadge status={evt.status} size="sm" variant="light" />
                    </div>

                    <p className="text-sm text-[#4B5563] leading-relaxed">{evt.description}</p>

                    {evt.note && (
                      <div className="mt-2.5 text-xs bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA] rounded p-2.5">
                        <span className="font-bold">Note:</span> {evt.note}
                      </div>
                    )}

                    {evt.image && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => setPreviewImage(evt.image || null)}
                          className="block rounded overflow-hidden border border-[#E5E7EB] hover:border-[#4D148C] transition-colors cursor-pointer"
                          aria-label="View checkpoint photo"
                        >
                          <img
                            src={evt.image}
                            alt="Checkpoint upload"
                            referrerPolicy="no-referrer"
                            className="w-32 h-24 object-cover"
                          />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Inline Checkpoint Photo Lightbox (iPhone & iframe safe) */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-3xl w-full max-h-[90dvh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="self-end mb-2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close photo preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewImage}
              alt="Checkpoint full view"
              referrerPolicy="no-referrer"
              className="max-h-[80dvh] w-auto max-w-full rounded-md border border-white/20 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
