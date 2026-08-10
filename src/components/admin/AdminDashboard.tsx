import React from 'react';
import {
  Boxes,
  Truck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  PackagePlus,
  ArrowUpRight,
  TrendingUp,
  MapPin,
  Sparkles,
  Database
} from 'lucide-react';
import { Shipment } from '../../types';
import { calculateDashboardStats, formatDateTime } from '../../services/shipmentService';
import { StatusBadge } from '../StatusBadge';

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
  onSeedDatabase
}) => {
  const stats = calculateDashboardStats(shipments);

  // Top 5 recent shipments
  const recentShipments = [...shipments]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Top Banner Header */}
      <div className="bg-[#0a0a0a] text-white rounded-3xl p-6 sm:p-8 border border-white/10 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 text-blue-400 border border-blue-600/20 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Live Dispatch Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Logistics Overview & Management
          </h1>
          <p className="text-neutral-400 text-xs sm:text-sm mt-1 max-w-xl">
            Real-time Firestore dispatch control system. Create, update, track, and monitor shipments live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {shipments.length === 0 && (
            <button
              onClick={onSeedDatabase}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>Seed Sample Shipments</span>
            </button>
          )}

          <button
            onClick={() => onNavigateToTab('create')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
          >
            <PackagePlus className="w-4 h-4 stroke-[3]" />
            <span>Create New Shipment</span>
          </button>
        </div>
      </div>

      {/* Overview Stats Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Total */}
        <div className="bg-[#0a0a0a] rounded-2xl p-5 border border-white/10 shadow-sm hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-neutral-400">Total Cargo</span>
            <div className="w-8 h-8 rounded-xl bg-white/5 text-white flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.totalShipments}</p>
          <p className="text-[11px] text-neutral-400 mt-1">All active & archived manifests</p>
        </div>

        {/* In Transit */}
        <div className="bg-[#0a0a0a] rounded-2xl p-5 border border-white/10 shadow-sm hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-blue-400">In Transit</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.inTransit}</p>
          <p className="text-[11px] text-blue-400 font-medium mt-1">Active on road/air/sea</p>
        </div>

        {/* Delivered */}
        <div className="bg-[#0a0a0a] rounded-2xl p-5 border border-white/10 shadow-sm hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-emerald-400">Delivered</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.delivered}</p>
          <p className="text-[11px] text-emerald-400 font-medium mt-1">Consignee confirmed</p>
        </div>

        {/* Pending */}
        <div className="bg-[#0a0a0a] rounded-2xl p-5 border border-white/10 shadow-sm hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-indigo-400">Pending</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.pending}</p>
          <p className="text-[11px] text-indigo-400 font-medium mt-1">Awaiting dispatch intake</p>
        </div>

        {/* Delayed / Holds */}
        <div className="bg-[#0a0a0a] rounded-2xl p-5 border border-white/10 shadow-sm hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-amber-400">Delayed / Holds</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.delayed}</p>
          <p className="text-[11px] text-amber-400 font-medium mt-1">Requires dispatch review</p>
        </div>
      </div>

      {/* Recent Shipments Table Card */}
      <div className="bg-[#0a0a0a] rounded-2xl border border-white/10 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">Recent Active Shipments</h3>
            <p className="text-xs text-neutral-400">
              Latest cargo manifests ordered by recent update activity
            </p>
          </div>

          <button
            onClick={() => onNavigateToTab('shipments')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
          >
            <span>View All ({shipments.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {recentShipments.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 text-sm">
            No shipments found in database. Click "Seed Sample Shipments" or "Create New Shipment" to populate.
          </div>
        ) : (
          <div className="overflow-x-auto">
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
                        <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="truncate">{s.currentLocation}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-400 text-xs">
                      {s.originCity}, {s.originCountry} → {s.destinationCity}, {s.destinationCountry}
                    </td>
                    <td className="py-3.5 px-4 text-blue-400 whitespace-nowrap font-semibold">
                      {s.estimatedDelivery}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onOpenShipmentDetail(s.id)}
                        className="px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-600/20 font-bold text-xs transition-colors cursor-pointer"
                      >
                        Manage / Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
