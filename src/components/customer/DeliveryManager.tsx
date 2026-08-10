import React, { useState } from 'react';
import { Settings2, MapPin, Key, Clock, ShieldCheck, Check, AlertCircle, Sparkles, Building2, UserCheck } from 'lucide-react';

export const DeliveryManager: React.FC = () => {
  const [trackingNumber, setTrackingNumber] = useState('FDX-8829-US');
  const [selectedPref, setSelectedPref] = useState<'hold' | 'signature' | 'window' | 'instructions' | 'reroute'>('hold');
  const [holdLocation, setHoldLocation] = useState('FedEx Office Print & Ship Center - 450 Market St, SF');
  const [deliveryWindow, setDeliveryWindow] = useState('morning');
  const [gateCode, setGateCode] = useState('');
  const [rerouteAddress, setRerouteAddress] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 4000);
  };

  return (
    <div className="bg-[#0a0a0c] rounded-3xl p-6 sm:p-8 border border-purple-900/30 shadow-2xl space-y-6 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Settings2 className="w-3.5 h-3.5 text-purple-400" />
            <span>Customer Delivery Controls</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            FedEx Delivery Manager® Customization
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Customize how, when, and where your package is delivered without changing tracking numbers.
          </p>
        </div>

        <div className="bg-[#FF6600]/10 border border-[#FF6600]/20 px-4 py-2 rounded-2xl flex items-center gap-2 text-xs font-bold text-[#FF6600] shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>Real-Time Driver Sync</span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Tracking Code Selector */}
        <div className="bg-neutral-900/60 p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-xs font-bold text-white uppercase tracking-wider shrink-0">
            Target Package Tracking Code:
          </label>
          <div className="flex-1 relative">
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
              placeholder="e.g. FDX-8829-US"
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#FF6600]"
              required
            />
          </div>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { id: 'hold', label: 'Hold at FedEx Location', icon: Building2, desc: 'Pick up at Walgreens or FedEx Store' },
            { id: 'signature', label: 'Require Signature', icon: UserCheck, desc: 'Adult signature or neighbor option' },
            { id: 'window', label: 'Delivery Window', icon: Clock, desc: 'Specify 2-hour delivery slot' },
            { id: 'instructions', label: 'Leave Instructions', icon: Key, desc: 'Gate code or porch location' },
            { id: 'reroute', label: 'Reroute Address', icon: MapPin, desc: 'Redirect package to new address' }
          ].map((item) => {
            const Icon = item.icon;
            const isSel = selectedPref === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedPref(item.id as any)}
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

        {/* Detail Input Panels */}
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
                <option value="Dollar General FedEx OnSite - San Jose Hub">Dollar General FedEx OnSite — San Jose, CA</option>
              </select>
              <p className="text-[11px] text-neutral-400 mt-1.5">
                • Packages held for up to 7 business days. Government-issued photo ID required at pickup.
              </p>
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
                <option value="morning">🌅 Morning Slot (08:00 AM – 10:30 AM)</option>
                <option value="afternoon">☀️ Midday Slot (12:00 PM – 03:00 PM)</option>
                <option value="evening">🌆 Evening Slot (04:00 PM – 07:00 PM)</option>
              </select>
            </div>
          )}

          {selectedPref === 'instructions' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-white mb-1">Gate / Door Access Code:</label>
                <input
                  type="text"
                  value={gateCode}
                  onChange={(e) => setGateCode(e.target.value)}
                  placeholder="e.g. #4092 or Keypad Code"
                  className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:outline-none focus:border-[#FF6600]"
                />
              </div>
              <p className="text-[11px] text-neutral-400">
                Courier driver will receive this note directly on their handheld dispatch terminal.
              </p>
            </div>
          )}

          {selectedPref === 'reroute' && (
            <div>
              <label className="block text-xs font-bold text-white mb-1">New Delivery Address:</label>
              <input
                type="text"
                value={rerouteAddress}
                onChange={(e) => setRerouteAddress(e.target.value)}
                placeholder="Enter full street, city, state and zip code"
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>
          )}

          {selectedPref === 'signature' && (
            <div className="space-y-2">
              <p className="text-xs text-neutral-300 font-semibold">
                Signature Option Enabled: Adult Signature (21+) or Direct Signature Required.
              </p>
              <p className="text-[11px] text-neutral-400">
                If not available at delivery, courier will leave a door tag with pickup instructions.
              </p>
            </div>
          )}
        </div>

        {/* Feedback message */}
        {savedSuccess && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-xs font-bold flex items-center gap-2">
            <Check className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Delivery preference for package {trackingNumber} successfully transmitted to FedEx Courier Terminal! Reference ID: FDX-PREF-{Math.floor(1000 + Math.random() * 9000)}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-8 py-3 rounded-xl bg-[#4D148C] hover:bg-[#6d1bbd] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-purple-900/30 cursor-pointer"
          >
            <span>Update Delivery Preferences</span>
            <Check className="w-4 h-4 text-[#FF6600]" />
          </button>
        </div>
      </form>
    </div>
  );
};
