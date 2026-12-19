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
  const [selectedPref, setSelectedPref] = useState<
    'hold' | 'signature' | 'window' | 'instructions' | 'reroute'
  >('hold');
  const [holdLocation, setHoldLocation] = useState(
    'FedEx Office Print & Ship Center - 450 Market St, SF'
  );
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
    <div className="bg-white rounded-md p-5 sm:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#4D148C] mb-1.5">
            <Settings2 className="w-4 h-4 text-[#FF6200]" />
            <span>Customer Delivery Controls</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#1F2937] tracking-tight">
            FedEx Delivery Manager Customization
          </h3>
          <p className="text-xs sm:text-sm text-[#595959] mt-1">
            Customize how, when, and where your package is delivered without changing your tracking number.
          </p>
        </div>

        <div className="bg-[#FFF7ED] border border-[#FED7AA] px-4 py-2 rounded inline-flex items-center gap-2 text-xs font-bold text-[#C2410C] self-start sm:self-auto shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#FF6200] shrink-0" />
          <span>Sent Directly to Dispatch</span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-[#F9FAFB] p-4 rounded border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="text-xs font-extrabold text-[#333333] uppercase tracking-wider shrink-0">
            Tracking Number:
          </label>
          <input
            type="text"
            autoComplete="off"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
            placeholder="Enter your tracking number"
            className="flex-1 h-11 bg-white border border-[#9CA3AF] rounded-[2px] px-3.5 text-xs font-mono font-bold text-[#1F2937] focus:outline-none focus:border-[#4D148C] focus:ring-1 focus:ring-[#4D148C]"
            required
          />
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
                className={`p-4 rounded border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSel
                    ? 'bg-[#F3EEF9] border-[#4D148C] ring-1 ring-[#4D148C]'
                    : 'bg-white border-[#E5E7EB] hover:bg-[#F9FAFB] hover:border-[#9CA3AF]'
                }`}
              >
                <div>
                  <div
                    className={`w-9 h-9 rounded flex items-center justify-center mb-3 ${
                      isSel ? 'bg-[#4D148C] text-white' : 'bg-[#F3F4F6] text-[#4D148C]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-[#1F2937] mb-1">{item.label}</h4>
                  <p className="text-[11px] leading-tight text-[#595959]">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-[#F9FAFB] p-5 rounded border border-[#E5E7EB] space-y-4">
          {selectedPref === 'hold' && (
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1.5">
                Select Pickup Location:
              </label>
              <select
                value={holdLocation}
                onChange={(e) => setHoldLocation(e.target.value)}
                className="w-full h-11 bg-white border border-[#9CA3AF] rounded-[2px] px-3 text-xs font-semibold text-[#1F2937] focus:outline-none focus:border-[#4D148C]"
              >
                <option value="FedEx Office Print & Ship Center - 450 Market St, SF">
                  FedEx Office Center — 450 Market St, San Francisco, CA
                </option>
                <option value="Walgreens Pickup Station - 1301 Van Ness Ave, SF">
                  Walgreens Locker Station — 1301 Van Ness Ave, San Francisco, CA
                </option>
                <option value="Dollar General FedEx OnSite - San Jose Hub">
                  FedEx OnSite — San Jose, CA
                </option>
              </select>
            </div>
          )}

          {selectedPref === 'window' && (
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1.5">
                Preferred Delivery Time Window:
              </label>
              <select
                value={deliveryWindow}
                onChange={(e) => setDeliveryWindow(e.target.value)}
                className="w-full h-11 bg-white border border-[#9CA3AF] rounded-[2px] px-3 text-xs font-semibold text-[#1F2937] focus:outline-none focus:border-[#4D148C]"
              >
                <option value="Morning Slot (08:00 AM - 10:30 AM)">
                  Morning Slot (08:00 AM – 10:30 AM)
                </option>
                <option value="Midday Slot (12:00 PM - 03:00 PM)">
                  Midday Slot (12:00 PM – 03:00 PM)
                </option>
                <option value="Evening Slot (04:00 PM - 07:00 PM)">
                  Evening Slot (04:00 PM – 07:00 PM)
                </option>
              </select>
            </div>
          )}

          {selectedPref === 'instructions' && (
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1.5">
                Gate / Access Code & Drop Instructions:
              </label>
              <input
                type="text"
                value={gateCode}
                onChange={(e) => setGateCode(e.target.value)}
                placeholder="Enter gate code or placement note"
                className="w-full h-11 bg-white border border-[#9CA3AF] rounded-[2px] px-3 text-xs font-mono text-[#1F2937] focus:outline-none focus:border-[#4D148C]"
              />
            </div>
          )}

          {selectedPref === 'reroute' && (
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1.5">
                New Delivery Address:
              </label>
              <input
                type="text"
                value={rerouteAddress}
                onChange={(e) => setRerouteAddress(e.target.value)}
                placeholder="Full street address, city, state/province, postal code"
                className="w-full h-11 bg-white border border-[#9CA3AF] rounded-[2px] px-3 text-xs text-[#1F2937] focus:outline-none focus:border-[#4D148C]"
              />
            </div>
          )}

          {selectedPref === 'signature' && (
            <p className="text-xs text-[#333333] font-medium">
              Direct / Adult Signature (21+) will be requested from the recipient upon delivery.
            </p>
          )}
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 border-l-4 border-l-rose-600 text-rose-700 p-4 rounded text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {savedRef && (
          <div className="bg-emerald-50 border border-emerald-200 border-l-4 border-l-emerald-600 text-emerald-800 p-4 rounded text-xs font-bold flex items-center gap-2">
            <Check className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Delivery preference saved for <span className="font-mono">{trackingNumber}</span>! Reference ID:{' '}
              <span className="font-mono">{savedRef}</span>
            </span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto justify-center px-8 py-3 min-h-[44px] rounded-[2px] bg-[#4D148C] hover:bg-[#3A0F6B] disabled:opacity-50 text-white font-extrabold text-xs uppercase tracking-[0.12em] flex items-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <span>Update Delivery Preferences</span>
                <Check className="w-4 h-4 text-[#FF8C42]" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
