import React from 'react';
import { Check, Clock, MapPin, AlertTriangle, ArrowDown } from 'lucide-react';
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
  { key: 'in_transit', label: 'In Transit', matches: ['In Transit', 'Departed Facility', 'Customs Clearance'] },
  { key: 'facility', label: 'Arrived at Facility', matches: ['Arrived at Facility'] },
  { key: 'out_delivery', label: 'Out for Delivery', matches: ['Out for Delivery'] },
  { key: 'delivered', label: 'Delivered', matches: ['Delivered'] }
];

export const Timeline: React.FC<TimelineProps> = ({ currentStatus, currentLocation, history = [] }) => {
  // Determine active milestone index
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
        return 2; // Mid-way alert state
      default:
        return 0;
    }
  };

  const activeIndex = getMilestoneIndex(currentStatus);
  const isExceptionOrDelayed = ['On Hold', 'Delayed', 'Exception'].includes(currentStatus);

  // Sorted history chronological (newest first for detailed timeline view)
  const sortedHistory = [...history].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-8">
      {/* 1. Visual Progress Pipeline */}
      <div className="bg-[#0a0a0a] text-white rounded-2xl p-5 sm:p-6 border border-white/10 shadow-xl">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Shipment Progress</h3>
            <p className="text-base sm:text-lg font-medium text-white mt-0.5">
              Current Location: <span className="text-blue-400 font-bold">{currentLocation || 'In Transit'}</span>
            </p>
          </div>
          <StatusBadge status={currentStatus} size="lg" />
        </div>

        {/* Milestone Steps Desktop Grid / Mobile Stack */}
        <div className="relative">
          {/* Connecting line desktop */}
          <div className="hidden md:block absolute top-5 left-[8%] right-[8%] h-1 bg-neutral-800 -z-0">
            <div
              className={`h-full transition-all duration-500 ${
                isExceptionOrDelayed ? 'bg-amber-500' : 'bg-blue-600'
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, (activeIndex / (MILESTONE_PIPELINE.length - 1)) * 100))}%`
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 sm:gap-2 relative z-10">
            {MILESTONE_PIPELINE.map((step, idx) => {
              const isCompleted = idx < activeIndex || (idx === activeIndex && currentStatus === 'Delivered');
              const isCurrent = idx === activeIndex && currentStatus !== 'Delivered';

              return (
                <div key={step.key} className="flex md:flex-col items-center gap-3 md:gap-2 md:text-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border-2 transition-all ${
                      isCompleted
                        ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/30'
                        : isCurrent
                        ? isExceptionOrDelayed
                          ? 'bg-amber-500 border-amber-300 text-slate-950 ring-4 ring-amber-500/30'
                          : 'bg-blue-600 border-white text-white ring-4 ring-blue-500/30 animate-pulse'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-500'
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
                          ? 'text-blue-400'
                          : isCurrent
                          ? isExceptionOrDelayed
                            ? 'text-amber-400 font-bold'
                            : 'text-blue-400 font-bold'
                          : 'text-neutral-500'
                      }`}
                    >
                      {step.label}
                    </p>
                    {isCurrent && (
                      <span className="inline-block mt-0.5 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-600/20 text-blue-300 border border-blue-600/30">
                        Current Status
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Chronological Detailed Tracking History Log */}
      <div className="bg-[#0a0a0a] rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg">
        <h3 className="text-base font-bold text-white mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-400" />
          <span>Tracking History & Checkpoints</span>
          <span className="ml-auto text-xs font-medium text-neutral-400">
            {history.length} Event{history.length === 1 ? '' : 's'} Recorded
          </span>
        </h3>

        {sortedHistory.length === 0 ? (
          <div className="text-center py-8 text-neutral-500 text-sm">
            No detailed history entries recorded for this shipment yet.
          </div>
        ) : (
          <div className="relative pl-4 sm:pl-6 space-y-6 before:absolute before:left-[19px] sm:before:left-[27px] before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
            {sortedHistory.map((evt, index) => {
              const isLatest = index === 0;

              return (
                <div key={evt.id || index} className="relative flex flex-col sm:flex-row gap-2 sm:gap-6 items-start">
                  {/* Timeline Dot */}
                  <div
                    className={`absolute -left-[20px] sm:-left-[28px] top-1.5 w-4 h-4 rounded-full border-2 ${
                      isLatest
                        ? 'bg-blue-600 border-white ring-4 ring-blue-600/30'
                        : 'bg-neutral-800 border-neutral-700'
                    }`}
                  />

                  {/* Date/Time Column */}
                  <div className="sm:w-36 shrink-0 pt-0.5">
                    <p className="text-xs font-bold text-white">{evt.date}</p>
                    <p className="text-xs text-neutral-400 font-mono">{evt.time}</p>
                  </div>

                  {/* Event Details Card */}
                  <div className="flex-1 bg-neutral-900/50 rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                        <span className="text-sm font-semibold text-white">{evt.location}</span>
                      </div>
                      <StatusBadge status={evt.status} size="sm" />
                    </div>

                    <p className="text-sm text-neutral-300 font-normal leading-relaxed">{evt.description}</p>

                    {evt.note && (
                      <div className="mt-2 text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20 rounded-lg p-2.5">
                        <span className="font-semibold">Note:</span> {evt.note}
                      </div>
                    )}

                    {evt.image && (
                      <div className="mt-3">
                        <img
                          src={evt.image}
                          alt="Checkpoint upload"
                          className="w-32 h-24 object-cover rounded-lg border border-white/10 shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                          onClick={() => window.open(evt.image, '_blank')}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
