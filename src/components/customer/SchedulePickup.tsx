import React, { useState } from 'react';
import {
  Truck,
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  Headphones,
  Mail,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { submitPickupRequest } from '../../services/adminService';

export const SchedulePickup: React.FC = () => {
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('United States');
  const [packagesCount, setPackagesCount] = useState(1);
  const [totalWeightKg, setTotalWeightKg] = useState(5);
  const [pickupDate, setPickupDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [timeWindow, setTimeWindow] = useState('13:00 - 17:00');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setTicketId(null);

    try {
      const pickup = await submitPickupRequest({
        contactName: contactName.trim(),
        email: email.trim(),
        phone: contactPhone.trim(),
        streetAddress: streetAddress.trim(),
        city: city.trim(),
        country: country.trim(),
        pickupDate,
        timeWindow,
        packagesCount: Math.max(1, Number(packagesCount) || 1),
        totalWeightKg: Math.max(0.5, Number(totalWeightKg) || 1),
        instructions: instructions.trim(),
      });
      setTicketId(pickup.ticketId);
      setStreetAddress('');
      setCity('');
      setContactName('');
      setEmail('');
      setContactPhone('');
      setInstructions('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to schedule pickup right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0a0a0c] rounded-3xl p-4 sm:p-8 border border-purple-900/30 shadow-2xl space-y-6 relative overflow-hidden">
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
            Request a courier to collect outgoing packages directly from your office, warehouse, or residence.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-[#4D148C]/30 border border-purple-500/30 px-3.5 py-2 rounded-2xl text-xs font-bold text-purple-200 self-start sm:self-auto shrink-0">
          <Headphones className="w-4 h-4 text-[#FF6600] shrink-0" />
          <span>Dispatch Support 24/7</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-white mb-1">Contact Name *</label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Full name or company contact"
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1">Street Address *</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#FF6600] absolute left-3 top-3" />
              <input
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="Street address & suite"
                className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-white mb-1">City *</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white mb-1">Country *</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1">Phone Number *</label>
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-white mb-1">Packages</label>
              <input
                type="number"
                min={1}
                max={100}
                value={packagesCount}
                onChange={(e) => setPackagesCount(Number(e.target.value))}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white mb-1">Weight (kg)</label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={totalWeightKg}
                onChange={(e) => setTotalWeightKg(Number(e.target.value))}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white mb-1">Window</label>
              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6600]"
              >
                <option value="09:00 - 12:00">9AM–12PM</option>
                <option value="13:00 - 17:00">1PM–5PM</option>
                <option value="17:00 - 20:00">5PM–8PM</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-white mb-1">Pickup Date *</label>
            <input
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="w-full sm:w-64 bg-[#050505] border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-[#FF6600]"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-white mb-1">Courier Pickup Instructions (Optional)</label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={2}
            placeholder="Loading dock details, contact notes, or lift gate requirements"
            className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#FF6600]"
          />
        </div>

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-4 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {ticketId && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              Pickup Scheduled! Dispatch Ticket ID: <span className="font-mono text-white">{ticketId}</span>. Courier window reserved for {pickupDate}.
            </span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto justify-center px-8 py-3 min-h-[44px] rounded-xl bg-[#FF6600] hover:bg-[#e05500] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-[#FF6600]/25 cursor-pointer"
          >
            {submitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Scheduling...</span>
              </>
            ) : (
              <>
                <span>Confirm Courier Pickup Schedule</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
