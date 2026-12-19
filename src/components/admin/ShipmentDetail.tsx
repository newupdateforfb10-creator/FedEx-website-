import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  RefreshCw,
  MapPin,
  Clock,
  Calendar,
  Save,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  History,
  Sparkles,
  CloudUpload,
} from 'lucide-react';
import { Shipment, ShipmentStatus } from '../../types';
import {
  getShipmentById,
  updateShipmentAndAddEvent,
  deleteShipment,
  uploadShipmentImage,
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
  'Exception',
];

export const ShipmentDetail: React.FC<ShipmentDetailProps> = ({
  shipmentId,
  onBack,
  onShipmentDeleted,
}) => {
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);

  const [newStatus, setNewStatus] = useState<ShipmentStatus>('In Transit');
  const [newLocation, setNewLocation] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventDateTime, setEventDateTime] = useState('');
  const [eventNote, setEventNote] = useState('');
  const [eventImage, setEventImage] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState<'live_update' | 'history'>('live_update');

  const loadShipmentData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getShipmentById(shipmentId);
      if (data) {
        setShipment(data);
        setNewStatus(data.currentStatus);
        setNewLocation(data.currentLocation);
        setEstimatedDelivery(data.estimatedDelivery);
        setAdminNotes(data.notes || '');
        setEventImage(data.shipmentImage || '');
        setEventDescription(`Shipment updated: ${data.currentStatus} at ${data.currentLocation}`);
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        setEventDateTime(now.toISOString().slice(0, 16));
      } else {
        setShipment(null);
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load shipment details.',
      });
    } finally {
      setLoading(false);
    }
  }, [shipmentId]);

  useEffect(() => {
    loadShipmentData();
  }, [loadShipmentData]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'File size exceeds 5MB limit.' });
      return;
    }
    setUploadingImage(true);
    setFeedback(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const res = await uploadShipmentImage(reader.result as string, 'checkpoints');
        setEventImage(res.url);
        setFeedback({
          type: 'success',
          text:
            res.provider === 'cloudinary'
              ? 'Photo uploaded to Cloudinary.'
              : 'Photo attached to checkpoint.',
        });
      } catch (err) {
        setFeedback({
          type: 'error',
          text: err instanceof Error ? err.message : 'Image upload failed.',
        });
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveLiveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipment) return;

    setSavingUpdate(true);
    setFeedback(null);

    try {
      const parsedEventDate = eventDateTime ? new Date(eventDateTime) : null;
      const safeIsoDate =
        parsedEventDate && !Number.isNaN(parsedEventDate.getTime())
          ? parsedEventDate.toISOString()
          : undefined;

      await updateShipmentAndAddEvent(
        shipment.id,
        {
          currentStatus: newStatus,
          currentLocation: newLocation.trim(),
          estimatedDelivery,
          notes: adminNotes.trim(),
          shipmentImage: eventImage || shipment.shipmentImage,
        },
        {
          status: newStatus,
          location: newLocation.trim(),
          description: eventDescription.trim() || `Shipment checkpoint reached: ${newStatus}`,
          dateTime: safeIsoDate,
          image: eventImage || undefined,
          note: eventNote.trim() || undefined,
        }
      );

      setEventNote('');
      setFeedback({
        type: 'success',
        text: 'Shipment updated successfully. Customer tracking view is now up to date.',
      });
      await loadShipmentData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save shipment update.',
      });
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
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete shipment.',
      });
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#0a0a0c] rounded-2xl p-12 border border-white/10 text-center">
        <RefreshCw className="w-8 h-8 text-[#FF6600] animate-spin mx-auto mb-3" />
        <p className="text-sm font-bold text-neutral-300">Loading shipment manifest details...</p>
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="bg-[#0a0a0c] rounded-2xl p-12 border border-white/10 text-center">
        <AlertTriangle className="w-8 h-8 text-[#FF6600] mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white mb-2">Shipment Not Found</h3>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-[#4D148C] hover:bg-[#5f1ca8] text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          Return to All Shipments
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Card */}
      <div className="bg-[#0a0a0c] text-white p-4 sm:p-8 rounded-3xl border border-purple-900/30 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-5 border-b border-white/10">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-neutral-400 hover:text-white transition-colors cursor-pointer min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shipments</span>
          </button>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-3.5 py-2 min-h-[40px] rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            <span>Delete Shipment</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl sm:text-3xl font-black font-mono tracking-tight text-white break-all sm:break-normal">
                {shipment.trackingNumber}
              </h1>
              <StatusBadge status={shipment.currentStatus} size="lg" />
            </div>
            <p className="text-xs text-neutral-400 mt-1 font-medium">
              Route:{' '}
              <span className="text-neutral-200 font-semibold">
                {shipment.originCity}, {shipment.originCountry}
              </span>{' '}
              →{' '}
              <span className="text-neutral-200 font-semibold">
                {shipment.destinationCity}, {shipment.destinationCountry}
              </span>
            </p>
          </div>

          <div className="text-left sm:text-right text-xs text-neutral-400 space-y-1">
            <p>
              Current Location:{' '}
              <span className="font-bold text-[#FF9955]">{shipment.currentLocation}</span>
            </p>
            <p>
              Est. Delivery: <span className="font-bold text-white">{shipment.estimatedDelivery}</span>
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          <button
            onClick={() => setActiveTab('live_update')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'live_update'
                ? 'bg-[#FF6600] text-white shadow-md shadow-[#FF6600]/20'
                : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Dispatch Update</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-[#FF6600] text-white shadow-md shadow-[#FF6600]/20'
                : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Tracking History ({shipment.history?.length || 0})</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {activeTab === 'live_update' && (
        <div className="bg-[#0a0a0c] rounded-3xl p-6 sm:p-8 border border-white/10 shadow-sm">
          <div className="pb-4 mb-6 border-b border-white/10">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF6600]" />
              <span>Add Tracking Checkpoint & Update Status</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Changes saved here immediately reflect on the customer tracking view.
            </p>
          </div>

          <form onSubmit={handleSaveLiveUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Current Location *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#FF6600] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Memphis World Hub, TN"
                    className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-[#FF6600]"
                    required
                  />
                </div>
              </div>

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
                  className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#FF6600] cursor-pointer"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Tracking Event Description *
                </label>
                <input
                  type="text"
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  placeholder="Describe the transit scan or checkpoint update"
                  className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6600]"
                  required
                />
              </div>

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
                    className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-[#FF6600]"
                  />
                </div>
              </div>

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
                    className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-[#FF6600]"
                  />
                </div>
              </div>

              {/* Cloudinary Photo Upload + URL */}
              <div className="md:col-span-2 space-y-2.5">
                <label className="block text-xs font-bold text-neutral-300 uppercase">
                  Checkpoint / Shipment Photo (Cloudinary Upload or URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={eventImage}
                    onChange={(e) => setEventImage(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="flex-1 bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6600]"
                  />
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] text-white text-xs font-bold cursor-pointer transition-colors shrink-0">
                    {uploadingImage ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <CloudUpload className="w-4 h-4 text-[#FF6600]" />
                        <span>Upload Photo</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>
                {eventImage && (
                  <img
                    src={eventImage}
                    alt="Checkpoint preview"
                    className="w-32 h-20 object-cover rounded-xl border border-white/10"
                  />
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Checkpoint Note (Optional)
                </label>
                <input
                  type="text"
                  value={eventNote}
                  onChange={(e) => setEventNote(e.target.value)}
                  placeholder="Optional note specific to this tracking scan..."
                  className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1">
                  Administrator Notice / Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Notice displayed on the customer tracking panel..."
                  className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl p-3 text-xs font-medium focus:outline-none focus:border-[#FF6600]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end pt-4 border-t border-white/10">
              <button
                type="submit"
                disabled={savingUpdate || uploadingImage}
                className="w-full sm:w-auto justify-center px-8 py-3.5 min-h-[46px] rounded-xl bg-[#FF6600] hover:bg-[#e55c00] text-white font-bold text-sm shadow-lg shadow-[#FF6600]/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {savingUpdate ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving Update...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save & Publish Update</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'history' && (
        <Timeline
          currentStatus={shipment.currentStatus}
          currentLocation={shipment.currentLocation}
          history={shipment.history}
        />
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0a0a0c] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4 border border-rose-500/20">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-white mb-2">Delete Shipment Manifest?</h3>
            <p className="text-xs text-neutral-400 leading-relaxed mb-6">
              Are you sure you want to delete shipment{' '}
              <span className="font-mono font-bold text-white bg-white/10 px-1.5 py-0.5 rounded border border-white/10">
                {shipment.trackingNumber}
              </span>
              ? This will permanently erase the shipment record and all tracking history logs.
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
