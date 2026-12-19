import React, { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  Trash2,
  Edit,
  Eye,
  AlertTriangle,
  MapPin,
  RefreshCw,
  Package,
  X
} from 'lucide-react';
import { Shipment, ShipmentStatus } from '../../types';
import { deleteShipment } from '../../services/shipmentService';
import { StatusBadge } from '../StatusBadge';

interface ShipmentListProps {
  shipments: Shipment[];
  onOpenShipmentDetail: (shipmentId: string) => void;
  onCreateNewShipment: () => void;
  onRefreshList?: () => void;
}

const ALL_STATUSES: ShipmentStatus[] = [
  'Shipment Created',
  'Processing',
  'Picked Up',
  'In Transit',
  'Arrived at Facility',
  'Departed Facility',
  'Customs Clearance',
  'Out for Delivery',
  'Delivered',
  'On Hold',
  'Delayed',
  'Exception'
];

export const ShipmentList: React.FC<ShipmentListProps> = ({
  shipments,
  onOpenShipmentDetail,
  onCreateNewShipment,
  onRefreshList
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [deleteModalShipment, setDeleteModalShipment] = useState<Shipment | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filter logic
  const filteredShipments = shipments.filter((s) => {
    const matchesSearch =
      s.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.senderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.recipientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.currentLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.originCity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.destinationCity.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || s.currentStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDeleteConfirm = async () => {
    if (!deleteModalShipment) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      await deleteShipment(deleteModalShipment.id);
      setDeleteModalShipment(null);
      if (onRefreshList) onRefreshList();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete shipment. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0a0a0c] p-5 sm:p-6 rounded-2xl border border-white/10 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white">Shipment Management Directory</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Total {shipments.length} registered cargo shipments
          </p>
        </div>

        <button
          onClick={onCreateNewShipment}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#FF6600] hover:bg-[#e55c00] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#FF6600]/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Create New Shipment</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-[#0a0a0a] p-4 sm:p-5 rounded-2xl border border-white/10 shadow-sm flex flex-col md:flex-row items-center gap-4">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-5 h-5 text-neutral-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by tracking number, sender, recipient, location..."
            className="w-full bg-[#050505] text-white placeholder-neutral-500 text-sm font-medium rounded-xl pl-10 pr-4 py-2.5 border border-white/10 focus:outline-none focus:border-blue-500 transition-all"
          />
        </div>

        {/* Status Dropdown Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <Filter className="w-4 h-4 text-neutral-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-56 bg-[#050505] text-white text-xs sm:text-sm font-semibold rounded-xl px-3.5 py-2.5 border border-white/10 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="ALL">All Statuses ({shipments.length})</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Shipments Table Card */}
      <div className="bg-[#0a0a0a] rounded-2xl border border-white/10 shadow-sm overflow-hidden">
        {filteredShipments.length === 0 ? (
          <div className="p-10 text-center text-neutral-500 text-sm">
            No shipments match your search and filter criteria.
          </div>
        ) : (
          <>
            {/* Mobile Card List (Phones) */}
            <div className="md:hidden divide-y divide-white/5">
              {filteredShipments.map((s) => (
                <div key={s.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-bold text-sm text-white break-all">
                      {s.trackingNumber}
                    </span>
                    <StatusBadge status={s.currentStatus} size="sm" />
                  </div>
                  <div className="text-xs text-neutral-200 flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                    <span className="truncate">{s.currentLocation}</span>
                  </div>
                  <div className="text-[11px] text-neutral-400 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>From: <strong className="text-neutral-200">{s.senderName}</strong></span>
                    <span>To: <strong className="text-neutral-200">{s.recipientName}</strong></span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-purple-300 font-semibold tabular-nums">
                      ETA: {s.estimatedDelivery}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onOpenShipmentDetail(s.id)}
                        className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#4D148C]/35 hover:bg-[#4D148C]/55 text-purple-200 border border-purple-500/30 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Update</span>
                      </button>
                      <button
                        onClick={() => setDeleteModalShipment(s)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors cursor-pointer"
                        title="Delete Shipment"
                        aria-label={`Delete ${s.trackingNumber}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop PC Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-neutral-900/80 text-neutral-400 uppercase text-[11px] font-bold tracking-wider border-b border-white/10">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Tracking Code</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Current Location</th>
                    <th className="py-3.5 px-4">Sender / Recipient</th>
                    <th className="py-3.5 px-4">Est. Delivery</th>
                    <th className="py-3.5 px-4 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-medium">
                  {filteredShipments.map((s) => (
                    <tr key={s.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-4 px-4 sm:px-6 font-mono font-bold text-white">
                        {s.trackingNumber}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <StatusBadge status={s.currentStatus} size="sm" />
                      </td>
                      <td className="py-4 px-4 text-neutral-200 font-semibold max-w-[180px] truncate">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                          <span className="truncate">{s.currentLocation}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-neutral-300 text-xs leading-snug">
                        <div>
                          <span className="text-neutral-500 font-medium">From:</span> {s.senderName}
                        </div>
                        <div>
                          <span className="text-neutral-500 font-medium">To:</span> {s.recipientName}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-purple-300 font-semibold whitespace-nowrap tabular-nums">
                        {s.estimatedDelivery}
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onOpenShipmentDetail(s.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#4D148C]/30 hover:bg-[#4D148C]/50 text-purple-200 border border-purple-500/30 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                            title="Open Dispatch Update Panel"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Update</span>
                          </button>

                          <button
                            onClick={() => setDeleteModalShipment(s)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors cursor-pointer"
                            title="Delete Shipment"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalShipment && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0a0a0c] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4 border border-rose-500/20">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-white mb-2">Delete Shipment Permanently?</h3>
            <p className="text-xs text-neutral-400 leading-relaxed mb-6">
              Are you sure you want to delete shipment{' '}
              <span className="font-mono font-bold text-white bg-white/10 px-1.5 py-0.5 rounded border border-white/10">
                {deleteModalShipment.trackingNumber}
              </span>
              ? This action will permanently remove the shipment record and all associated tracking event logs.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                disabled={deleting}
                onClick={() => setDeleteModalShipment(null)}
                className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-semibold text-xs border border-white/10 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                {deleting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
