import React, { useState } from 'react';
import { Truck, Clock, MapPin, Phone, Send, CheckCircle2, ShieldCheck, Headphones, Calendar } from 'lucide-react';

export const SchedulePickup: React.FC = () => {
  const [address, setAddress] = useState('');
  const [packagesCount, setPackagesCount] = useState(1);
  const [pickupDate, setPickupDate] = useState('2026-08-11');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [specialNote, setSpecialNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setAddress('');
      setContactName('');
      setContactPhone('');
      setSpecialNote('');
    }, 5000);
  };

  return (
    <div className="bg-[#0a0a0c] rounded-3xl p-6 sm:p-8 border border-purple-900/30 shadow-2xl space-y-6 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6600]/10 text-[#FF6600] border border-[#FF6600]/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Truck className="w-3.5 h-3.5 text-[#FF6600]" />
            <span>On-Demand Express Pickup</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Schedule FedEx Courier Pickup
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Request an express FedEx courier truck to collect outgoing packages directly from your office, warehouse, or residence.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#4D148C]/30 border border-purple-500/30 px-3.5 py-2 rounded-2xl text-xs font-bold text-purple-200 shrink-0">
          <Headphones className="w-4 h-4 text-[#FF6600]" />
          <span>Dispatch Support 24/7</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-white mb-1">Full Pickup Address</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#FF6600] absolute left-3 top-3" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="100 Industrial Parkway, Suite 200, City, Zip"
                className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1">Contact Name & Company</label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="e.g. Sarah Jenkins (Logistics Manager)"
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1">Contact Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-white mb-1">Packages Count</label>
              <input
                type="number"
                min={1}
                max={50}
                value={packagesCount}
                onChange={(e) => setPackagesCount(Number(e.target.value))}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white mb-1">Pickup Date</label>
              <input
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-white mb-1">Courier Pickup Instructions (Optional)</label>
          <textarea
            value={specialNote}
            onChange={(e) => setSpecialNote(e.target.value)}
            rows={2}
            placeholder="Loading dock #3, call contact upon arrival, heavy lift gate needed, etc."
            className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#FF6600]"
          />
        </div>

        {submitted && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Pickup Request Scheduled! FedEx Dispatch Ticket ID: FDX-PICKUP-{Math.floor(100000 + Math.random() * 900000)}. Courier vehicle assigned for {pickupDate}.</span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-8 py-3 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-[#FF6600]/25 cursor-pointer"
          >
            <span>Confirm Courier Pickup Schedule</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
