import React, { useEffect, useState, useCallback } from 'react';
import {
  Truck,
  CalendarClock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Package,
  X,
} from 'lucide-react';
import { DeliveryPreference, PickupRequest } from '../../types';
import {
  listDeliveryPreferences,
  listPickupRequests,
  updateDeliveryPreferenceStatus,
  updatePickupRequestStatus,
} from '../../services/adminService';

export const PickupRequests: React.FC = () => {
  const [tab, setTab] = useState<'pickups' | 'delivery'>('pickups');
  const [pickups, setPickups] = useState<PickupRequest[]>([]);
  const [preferences, setPreferences] = useState<DeliveryPreference[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pkuList, prefList] = await Promise.all([
        listPickupRequests(),
        listDeliveryPreferences(),
      ]);
      setPickups(pkuList);
      setPreferences(prefList);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load requests.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setBanner({ type, text });
    window.setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const handlePickupStatus = async (id: string, status: PickupRequest['status']) => {
    try {
      const updated = await updatePickupRequestStatus(id, status);
      setPickups((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showNotice('success', `Pickup ${updated.ticketId} marked as ${status}.`);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to update pickup.');
    }
  };

  const handlePrefStatus = async (id: string, status: DeliveryPreference['status']) => {
    try {
      const updated = await updateDeliveryPreferenceStatus(id, status);
      setPreferences((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showNotice('success', `Instruction ${updated.referenceId} marked as ${status}.`);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to update instruction.');
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
      case 'Applied':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'Confirmed':
        return 'bg-[#4D148C]/30 text-purple-200 border-purple-500/30';
      case 'Cancelled':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      default:
        return 'bg-[#FF6600]/15 text-[#FF9955] border-[#FF6600]/30';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <CalendarClock className="w-6 h-6 text-[#FF6600]" />
            Pickups & Delivery Instructions
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Review and dispatch customer-submitted courier pickups and delivery redirects.
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[42px] w-full sm:w-auto rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-sm font-medium transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {banner && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
            banner.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button onClick={() => setBanner(null)} className="opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        <button
          onClick={() => setTab('pickups')}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] flex-1 sm:flex-none whitespace-nowrap rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'pickups'
              ? 'bg-[#4D148C] text-white'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <Truck className="w-4 h-4 shrink-0" />
          <span>Pickup Requests ({pickups.length})</span>
        </button>
        <button
          onClick={() => setTab('delivery')}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] flex-1 sm:flex-none whitespace-nowrap rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'delivery'
              ? 'bg-[#4D148C] text-white'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <MapPin className="w-4 h-4 shrink-0" />
          <span>Delivery Instructions ({preferences.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-12 text-center text-zinc-500 text-sm">
          Loading customer requests...
        </div>
      ) : tab === 'pickups' ? (
        pickups.length === 0 ? (
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-12 text-center text-zinc-400 text-sm">
            No courier pickup requests submitted yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {pickups.map((p) => (
              <div
                key={p.id}
                className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-white">{p.ticketId}</span>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${statusBadge(p.status)}`}>
                      {p.status}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {new Date(p.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm text-white font-medium break-words">
                    {p.contactName}
                    {p.company ? <span className="text-zinc-400"> · {p.company}</span> : null}
                  </div>
                  <div className="text-xs text-zinc-400 break-words">
                    {p.email} {p.phone ? `· ${p.phone}` : ''}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-300 pt-1">
                    <span className="inline-flex items-start gap-1.5 break-words">
                      <MapPin className="w-3.5 h-3.5 text-[#FF6600] shrink-0 mt-0.5" />
                      <span>{p.streetAddress}, {p.city}, {p.country}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="w-3.5 h-3.5 text-[#9e77ed] shrink-0" />
                      {p.pickupDate} ({p.timeWindow})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      {p.packagesCount} pkg · {p.totalWeightKg} kg
                    </span>
                  </div>
                  {p.instructions && (
                    <p className="text-xs text-zinc-400 bg-zinc-950/60 border border-zinc-800 rounded-lg px-3 py-2 mt-2 break-words">
                      {p.instructions}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
                  <select
                    value={p.status}
                    onChange={(e) => handlePickupStatus(p.id, e.target.value as PickupRequest['status'])}
                    className="w-full lg:w-auto min-h-[42px] px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-semibold text-white focus:outline-none focus:border-[#FF6600]"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )
      ) : preferences.length === 0 ? (
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-12 text-center text-zinc-400 text-sm">
          No delivery preference updates submitted yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {preferences.map((pref) => (
            <div
              key={pref.id}
              className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-white">{pref.referenceId}</span>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700 break-all">
                    {pref.trackingNumber}
                  </span>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${statusBadge(pref.status)}`}>
                    {pref.status}
                  </span>
                </div>
                <div className="text-sm text-white font-medium break-words">{pref.actionType}</div>
                {pref.deliveryTimeWindow && (
                  <div className="text-xs text-zinc-400">Preferred Window: {pref.deliveryTimeWindow}</div>
                )}
                {pref.note && (
                  <p className="text-xs text-zinc-400 bg-zinc-950/60 border border-zinc-800 rounded-lg px-3 py-2 mt-1 break-words">
                    {pref.note}
                  </p>
                )}
                <div className="text-xs text-zinc-500">{new Date(pref.createdAt).toLocaleString()}</div>
              </div>

              <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
                <select
                  value={pref.status}
                  onChange={(e) =>
                    handlePrefStatus(pref.id, e.target.value as DeliveryPreference['status'])
                  }
                  className="w-full lg:w-auto min-h-[42px] px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-semibold text-white focus:outline-none focus:border-[#FF6600]"
                >
                  <option value="Pending">Pending</option>
                  <option value="Applied">Applied</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
