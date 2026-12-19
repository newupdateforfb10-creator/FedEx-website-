import React from 'react';
import {
  Boxes,
  Truck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  PackagePlus,
  ArrowUpRight,
  MapPin,
  Sparkles,
  Database,
} from 'lucide-react';
import { Shipment } from '../../types';
import { calculateDashboardStats } from '../../services/shipmentService';
import { StatusBadge } from '../StatusBadge';
import { useAuth } from '../../context/AuthContext';

interface AdminDashboardProps {
  shipments: Shipment[];
  onNavigateToTab: (tab: string) => void;
  onOpenShipmentDetail: (shipmentId: string) => void;
  onSeedDatabase: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  shipments,
  onNavigateToTab,
  onOpenShipmentDetail,
  onSeedDatabase,
}) => {
  const { isSuperAdmin } = useAuth();
  const stats = calculateDashboardStats(shipments);

  const recentShipments = [...shipments]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Top Banner Header */}
      <div className="bg-[#0a0a0c] text-white rounded-3xl p-5 sm:p-8 border border-purple-900/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4D148C]/30 text-purple-200 border border-purple-500/30 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#FF6600]" />
            <span>Dispatch Command Center</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white">
            Logistics Overview & Management
          </h1>
          <p className="text-neutral-400 text-xs sm:text-sm mt-1 max-w-xl">
            Create, update, track, and monitor global shipments from one unified dispatch console.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 w-full md:w-auto">
          {shipments.length === 0 && isSuperAdmin && (
            <button
              onClick={onSeedDatabase}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>Seed Sample Shipments</span>
            </button>
          )}

          <button
            onClick={() => onNavigateToTab('create')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#FF6600] hover:bg-[#e55c00] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#FF6600]/25 transition-all cursor-pointer"
          >
            <PackagePlus className="w-4 h-4 stroke-[2.5]" />
            <span>Create New Shipment</span>
          </button>
        </div>
      </div>

      {/* Overview Stats Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-[#0a0a0c] rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-neutral-400">Total Cargo</span>
            <div className="w-8 h-8 rounded-xl bg-white/5 text-white flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.totalShipments}</p>
          <p className="text-[11px] text-neutral-400 mt-1">All active & archived</p>
        </div>

        <div className="bg-[#0a0a0c] rounded-2xl p-5 border border-white/10 hover:border-purple-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-purple-300">In Transit</span>
            <div className="w-8 h-8 rounded-xl bg-[#4D148C]/30 text-purple-300 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.inTransit}</p>
          <p className="text-[11px] text-purple-300 font-medium mt-1">Active on air/road/sea</p>
        </div>

        <div className="bg-[#0a0a0c] rounded-2xl p-5 border border-white/10 hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-emerald-400">Delivered</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.delivered}</p>
          <p className="text-[11px] text-emerald-400 font-medium mt-1">Consignee confirmed</p>
        </div>

        <div className="bg-[#0a0a0c] rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-neutral-300">Pending</span>
            <div className="w-8 h-8 rounded-xl bg-white/5 text-neutral-300 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.pending}</p>
          <p className="text-[11px] text-neutral-400 font-medium mt-1">Awaiting dispatch</p>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-[#0a0a0c] rounded-2xl p-5 border border-white/10 hover:border-[#FF6600]/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-[#FF9955]">Delayed / Hold</span>
            <div className="w-8 h-8 rounded-xl bg-[#FF6600]/15 text-[#FF6600] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.delayed}</p>
          <p className="text-[11px] text-[#FF9955] font-medium mt-1">Needs dispatch review</p>
        </div>
      </div>

      {/* Recent Shipments Table Card */}
      <div className="bg-[#0a0a0c] rounded-2xl border border-white/10 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">Recent Active Shipments</h3>
            <p className="text-xs text-neutral-400">
              Latest cargo manifests ordered by recent update activity
            </p>
          </div>

          <button
            onClick={() => onNavigateToTab('shipments')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF9955] hover:text-[#FF6600] transition-colors cursor-pointer"
          >
            <span>View All ({shipments.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {recentShipments.length === 0 ? (
          <div className="p-10 text-center text-neutral-500 text-sm">
            No shipments found yet. Click &ldquo;Create New Shipment&rdquo; to register your first consignment.
          </div>
        ) : (
          <>
            {/* Mobile Card List (Phones) */}
            <div className="md:hidden divide-y divide-white/5">
              {recentShipments.map((s) => (
                <div key={s.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-bold text-sm text-white break-all">
                      {s.trackingNumber}
                    </span>
                    <StatusBadge status={s.currentStatus} size="sm" />
                  </div>
                  <div className="text-xs text-neutral-300 flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                    <span className="truncate">{s.currentLocation}</span>
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    {s.originCity}, {s.originCountry} → {s.destinationCity}, {s.destinationCountry}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-purple-300 font-semibold tabular-nums">
                      ETA: {s.estimatedDelivery}
                    </span>
                    <button
                      onClick={() => onOpenShipmentDetail(s.id)}
                      className="px-4 py-2 min-h-[38px] rounded-lg bg-[#4D148C]/35 text-purple-200 hover:bg-[#4D148C]/55 border border-purple-500/30 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Manage
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop PC Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-neutral-900/80 text-neutral-400 uppercase text-[11px] font-bold tracking-wider border-b border-white/10">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Tracking #</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Current Location</th>
                    <th className="py-3.5 px-4">Origin → Destination</th>
                    <th className="py-3.5 px-4">Est. Delivery</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-medium">
                  {recentShipments.map((s) => (
                    <tr key={s.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-white">
                        {s.trackingNumber}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={s.currentStatus} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-neutral-200 font-semibold max-w-[200px] truncate">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                          <span className="truncate">{s.currentLocation}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-400 text-xs">
                        {s.originCity}, {s.originCountry} → {s.destinationCity}, {s.destinationCountry}
                      </td>
                      <td className="py-3.5 px-4 text-purple-300 whitespace-nowrap font-semibold tabular-nums">
                        {s.estimatedDelivery}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => onOpenShipmentDetail(s.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#4D148C]/30 text-purple-200 hover:bg-[#4D148C]/50 border border-purple-500/30 font-bold text-xs transition-colors cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
