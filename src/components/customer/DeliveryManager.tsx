import React, { useState } from 'react';
import {
  Settings2,
  MapPin,
  Key,
  Clock,
  ShieldCheck,
  Check,
  AlertCircle,
  Building2,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
import { submitDeliveryPreference } from '../../services/adminService';

export const DeliveryManager: React.FC = () => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [selectedPref, setSelectedPref] = useState<'hold' | 'signature' | 'window' | 'instructions' | 'reroute'>('hold');
  const [holdLocation, setHoldLocation] = useState('FedEx Office Print & Ship Center - 450 Market St, SF');
  const [deliveryWindow, setDeliveryWindow] = useState('Morning Slot (08:00 AM - 10:30 AM)');
  const [gateCode, setGateCode] = useState('');
  const [rerouteAddress, setRerouteAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedRef, setSavedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const actionLabelMap: Record<typeof selectedPref, string> = {
    hold: 'Hold at FedEx Location',
    signature: 'Require Signature',
    window: 'Preferred Delivery Window',
    instructions: 'Special Gate / Delivery Instructions',
    reroute: 'Reroute Delivery Address',
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingNumber.trim()) {
      setErrorMsg('Please enter your tracking number.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSavedRef(null);

    const note =
      selectedPref === 'hold'
        ? `Hold location: ${holdLocation}`
        : selectedPref === 'instructions'
        ? gateCode.trim()
        : selectedPref === 'reroute'
        ? `New address: ${rerouteAddress.trim()}`
        : selectedPref === 'signature'
        ? 'Direct / Adult signature required upon delivery.'
        : '';

    try {
      const pref = await submitDeliveryPreference({
        trackingNumber: trackingNumber.trim().toUpperCase(),
        actionType: actionLabelMap[selectedPref],
        note,
        deliveryTimeWindow: selectedPref === 'window' ? deliveryWindow : undefined,
      });
      setSavedRef(pref.referenceId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save delivery preference.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0a0a0c] rounded-3xl p-4 sm:p-8 border border-purple-900/30 shadow-2xl space-y-6 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Settings2 className="w-3.5 h-3.5 text-purple-300" />
            <span>Customer Delivery Controls</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            FedEx Delivery Manager Customization
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Customize how, when, and where your package is delivered without changing your tracking number.
          </p>
        </div>

        <div className="bg-[#FF6600]/10 border border-[#FF6600]/20 px-4 py-2 rounded-2xl inline-flex items-center gap-2 text-xs font-bold text-[#FF6600] self-start sm:self-auto shrink-0">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Sent Directly to Dispatch</span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-neutral-900/60 p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-xs font-bold text-white uppercase tracking-wider shrink-0">
            Tracking Number:
          </label>
          <div className="flex-1 relative">
            <input
              type="text"
              autoComplete="off"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
              placeholder="Enter your tracking number"
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#FF6600]"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { id: 'hold', label: 'Hold at Location', icon: Building2, desc: 'Pick up at a FedEx facility' },
            { id: 'signature', label: 'Require Signature', icon: UserCheck, desc: 'Adult or direct signature' },
            { id: 'window', label: 'Delivery Window', icon: Clock, desc: 'Choose preferred time slot' },
            { id: 'instructions', label: 'Gate / Drop Notes', icon: Key, desc: 'Access code or safe spot' },
            { id: 'reroute', label: 'Reroute Address', icon: MapPin, desc: 'Redirect to a new address' },
          ].map((item) => {
            const Icon = item.icon;
            const isSel = selectedPref === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedPref(item.id as typeof selectedPref)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSel
                    ? 'bg-[#4D148C]/30 border-[#FF6600] text-white ring-2 ring-[#FF6600]/30 shadow-lg'
                    : 'bg-neutral-900/40 border-white/5 text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
                }`}
              >
                <div>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${isSel ? 'bg-[#FF6600] text-white' : 'bg-white/5 text-neutral-400'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-white mb-1">{item.label}</h4>
                  <p className="text-[11px] leading-tight text-neutral-400">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-neutral-900/80 p-5 rounded-2xl border border-white/10 space-y-4">
          {selectedPref === 'hold' && (
            <div>
              <label className="block text-xs font-bold text-white mb-1">Select Pickup Location:</label>
              <select
                value={holdLocation}
                onChange={(e) => setHoldLocation(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs font-semibold text-white focus:outline-none focus:border-[#FF6600]"
              >
                <option value="FedEx Office Print & Ship Center - 450 Market St, SF">FedEx Office Center — 450 Market St, San Francisco, CA</option>
                <option value="Walgreens Pickup Station - 1301 Van Ness Ave, SF">Walgreens Locker Station — 1301 Van Ness Ave, San Francisco, CA</option>
                <option value="Dollar General FedEx OnSite - San Jose Hub">FedEx OnSite — San Jose, CA</option>
              </select>
            </div>
          )}

          {selectedPref === 'window' && (
            <div>
              <label className="block text-xs font-bold text-white mb-1">Preferred Delivery Time Window:</label>
              <select
                value={deliveryWindow}
                onChange={(e) => setDeliveryWindow(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs font-semibold text-white focus:outline-none focus:border-[#FF6600]"
              >
                <option value="Morning Slot (08:00 AM - 10:30 AM)">Morning Slot (08:00 AM – 10:30 AM)</option>
                <option value="Midday Slot (12:00 PM - 03:00 PM)">Midday Slot (12:00 PM – 03:00 PM)</option>
                <option value="Evening Slot (04:00 PM - 07:00 PM)">Evening Slot (04:00 PM – 07:00 PM)</option>
              </select>
            </div>
          )}

          {selectedPref === 'instructions' && (
            <div>
              <label className="block text-xs font-bold text-white mb-1">Gate / Access Code & Drop Instructions:</label>
              <input
                type="text"
                value={gateCode}
                onChange={(e) => setGateCode(e.target.value)}
                placeholder="Enter gate code or placement note"
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>
          )}

          {selectedPref === 'reroute' && (
            <div>
              <label className="block text-xs font-bold text-white mb-1">New Delivery Address:</label>
              <input
                type="text"
                value={rerouteAddress}
                onChange={(e) => setRerouteAddress(e.target.value)}
                placeholder="Full street address, city, state/province, postal code"
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>
          )}

          {selectedPref === 'signature' && (
            <p className="text-xs text-neutral-300 font-medium">
              Direct / Adult Signature (21+) will be requested from the recipient upon delivery.
            </p>
          )}
        </div>

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-4 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {savedRef && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-xs font-bold flex items-center gap-2">
            <Check className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              Delivery preference saved for <span className="font-mono text-white">{trackingNumber}</span>! Reference ID:{' '}
              <span className="font-mono text-white">{savedRef}</span>
            </span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto justify-center px-8 py-3 min-h-[44px] rounded-xl bg-[#4D148C] hover:bg-[#6d1bbd] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-purple-900/30 cursor-pointer"
          >
            {submitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <span>Update Delivery Preferences</span>
                <Check className="w-4 h-4 text-[#FF6600]" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
