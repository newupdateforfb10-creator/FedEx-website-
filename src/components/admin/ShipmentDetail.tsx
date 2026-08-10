import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  RefreshCw,
  MapPin,
  Clock,
  Calendar,
  Save,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  History,
  Building2,
  User,
  Edit,
  Sparkles,
  Info
} from 'lucide-react';
import { Shipment, ShipmentStatus } from '../../types';
import {
  getShipmentById,
  updateShipmentAndAddEvent,
  deleteShipment,
  formatDateTime
} from '../../services/shipmentService';
import { StatusBadge } from '../StatusBadge';
import { Timeline } from '../Timeline';

interface ShipmentDetailProps {
  shipmentId: string;
  onBack: () => void;
  onShipmentDeleted: () => void;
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

export const ShipmentDetail: React.FC<ShipmentDetailProps> = ({
  shipmentId,
  onBack,
  onShipmentDeleted
}) => {
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states for Live Update Tab
  const [newStatus, setNewStatus] = useState<ShipmentStatus>('In Transit');
  const [newLocation, setNewLocation] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventDateTime, setEventDateTime] = useState('');
  const [eventNote, setEventNote] = useState('');
  const [eventImage, setEventImage] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const [savingUpdate, setSavingUpdate] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Active view tab: 'live_update' | 'history' | 'edit_meta'
  const [activeTab, setActiveTab] = useState<'live_update' | 'history' | 'edit_meta'>('live_update');

  const loadShipmentData = async () => {
    setLoading(true);
    const data = await getShipmentById(shipmentId);
    if (data) {
      setShipment(data);
      setNewStatus(data.currentStatus);
      setNewLocation(data.currentLocation);
      setEstimatedDelivery(data.estimatedDelivery);
      setAdminNotes(data.notes || '');
      setEventImage(data.shipmentImage || '');
      // Set default event description
      setEventDescription(`Shipment updated: ${data.currentStatus} at ${data.currentLocation}`);
      // Default ISO string for datetime picker
      const now = new Date();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      setEventDateTime(now.toISOString().slice(0, 16));
    }
    setLoading(false);
  };

  useEffect(() => {
    loadShipmentData();
  }, [shipmentId]);

  const handleSaveLiveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipment) return;

    setSavingUpdate(true);
    setSuccessMsg(null);

    try {
      await updateShipmentAndAddEvent(
        shipment.id,
        {
          currentStatus: newStatus,
          currentLocation: newLocation.trim(),
          estimatedDelivery,
          notes: adminNotes.trim(),
          shipmentImage: eventImage || shipment.shipmentImage
        },
        {
          status: newStatus,
          location: newLocation.trim(),
          description: eventDescription.trim() || `Shipment checkpoint reached: ${newStatus}`,
          dateTime: eventDateTime ? new Date(eventDateTime).toISOString() : undefined,
          image: eventImage || undefined,
          note: eventNote.trim() || undefined
        }
      );

      setSuccessMsg('Shipment updated successfully! Live customer tracking refreshed.');
      await loadShipmentData(); // Refresh local view

      setTimeout(() => {
        setSuccessMsg(null);
      }, 5000);
    } catch (err) {
      console.error('Error saving shipment update:', err);
      alert('Failed to save shipment update. Please try again.');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleDeleteShipment = async () => {
    if (!shipment) return;
    setDeleting(true);
    try {
      await deleteShipment(shipment.id);
      onShipmentDeleted();
    } catch (err) {
      console.error('Error deleting shipment:', err);
      alert('Failed to delete shipment.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-12 border border-slate-200 shadow-sm text-center">
        <RefreshCw className="w-8 h-8 text-sky-500 animate-spin mx-auto mb-3" />
        <p className="text-sm font-bold text-slate-700">Loading shipment manifest details...</p>
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="bg-white rounded-2xl p-12 border border-slate-200 shadow-sm text-center">
        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-900 mb-2">Shipment Not Found</h3>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
        >
          Return to All Shipments
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Card */}
      <div className="bg-slate-950 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shipments</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Delete Shipment</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white">
                {shipment.trackingNumber}
              </h1>
              <StatusBadge status={shipment.currentStatus} size="lg" />
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              Route: <span className="text-slate-200 font-semibold">{shipment.originCity}, {shipment.originCountry}</span> →{' '}
              <span className="text-slate-200 font-semibold">{shipment.destinationCity}, {shipment.destinationCountry}</span>
            </p>
          </div>

          <div className="text-right text-xs text-slate-400 space-y-1">
            <p>
              Current Location: <span className="font-bold text-sky-400">{shipment.currentLocation}</span>
            </p>
            <p>
              Est. Delivery: <span className="font-bold text-white">{shipment.estimatedDelivery}</span>
            </p>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="mt-8 flex items-center gap-2 border-t border-slate-800/80 pt-4">
          <button
            onClick={() => setActiveTab('live_update')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'live_update'
                ? 'bg-sky-500 text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Live Dispatch Update</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-sky-500 text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Tracking History ({shipment.history?.length || 0})</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tab Content 1: Live Dispatch Update Form */}
      {activeTab === 'live_update' && (
        <div className="bg-[#0a0a0a] rounded-3xl p-6 sm:p-8 border border-white/10 shadow-sm">
          <div className="pb-4 mb-6 border-b border-white/10 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-400" />
                <span>Core Requirement: Live Shipment Dispatch Update</span>
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Updating location or status here automatically syncs to connected customer tracking screens via Firestore real-time listeners.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveLiveUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Current Location */}
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Current Location *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-blue-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Lagos International Airport, Nigeria"
                    className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <p className="text-[11px] text-neutral-500 mt-1">
                  Example: "Lagos International Airport, Nigeria" or "Customs Clearing Bay 4"
                </p>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Status *
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => {
                    const st = e.target.value as ShipmentStatus;
                    setNewStatus(st);
                    setEventDescription(`${newLocation || shipment.currentLocation} — Status updated to ${st}`);
                  }}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Event Description */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Tracking Event Log Description *
                </label>
                <input
                  type="text"
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  placeholder="e.g. Lagos, Nigeria — Shipment departed facility on intercity transport"
                  className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              {/* Event Date & Time */}
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Event Date and Time
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
                  <input
                    type="datetime-local"
                    value={eventDateTime}
                    onChange={(e) => setEventDateTime(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Estimated Delivery Date */}
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Estimated Delivery Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
                  <input
                    type="date"
                    value={estimatedDelivery}
                    onChange={(e) => setEstimatedDelivery(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Photo Image URL or custom update */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Checkpoint Image (Optional URL / Upload)
                </label>
                <input
                  type="text"
                  value={eventImage}
                  onChange={(e) => setEventImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Additional Administrator Notes */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Administrator Notes / Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Notice displayed on the customer tracking panel..."
                  className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl p-3 text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="flex items-center justify-end pt-4 border-t border-white/10">
              <button
                type="submit"
                disabled={savingUpdate}
                className="px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {savingUpdate ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Syncing Live Update...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Update & Broadcast Live</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab Content 2: Chronological History & Timeline View */}
      {activeTab === 'history' && (
        <Timeline
          currentStatus={shipment.currentStatus}
          currentLocation={shipment.currentLocation}
          history={shipment.history}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0a0a0a] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4 border border-rose-500/20">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-white mb-2">Delete Shipment Manifest?</h3>
            <p className="text-xs text-neutral-400 leading-relaxed mb-6">
              Are you sure you want to delete shipment{' '}
              <span className="font-mono font-bold text-white bg-white/10 px-1.5 py-0.5 rounded border border-white/10">{shipment.trackingNumber}</span>? This will permanently erase the shipment record and all associated tracking history entries from Firestore.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl bg-neutral-900 text-neutral-300 border border-white/10 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>

              <button
                disabled={deleting}
                onClick={handleDeleteShipment}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md"
              >
                {deleting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Permanently</span>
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
