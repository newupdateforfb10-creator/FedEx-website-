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

  const inputClass =
    'w-full h-11 bg-white border border-[#9CA3AF] rounded-[2px] px-3 text-xs text-[#1F2937] placeholder-[#6B7280] focus:outline-none focus:border-[#4D148C] focus:ring-1 focus:ring-[#4D148C]';

  return (
    <div className="bg-white rounded-md p-5 sm:p-8 border border-[#E5E7EB] border-t-4 border-t-[#FF6200] shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6200] mb-1.5">
            <Truck className="w-4 h-4" />
            <span>On-Demand Express Pickup</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#1F2937] tracking-tight">
            Schedule FedEx Courier Pickup
          </h3>
          <p className="text-xs sm:text-sm text-[#595959] mt-1">
            Request a courier to collect outgoing packages directly from your office, warehouse, or residence.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-[#F3EEF9] border border-[#D8C7EE] px-4 py-2 rounded text-xs font-bold text-[#4D148C] self-start sm:self-auto shrink-0">
          <Headphones className="w-4 h-4 text-[#FF6200] shrink-0" />
          <span>Dispatch Support 24/7</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#333333] mb-1">Contact Name *</label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Full name or company contact"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#333333] mb-1">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4D148C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className={`${inputClass} pl-9`}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#333333] mb-1">Street Address *</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#FF6200] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="Street address & suite"
                className={`${inputClass} pl-9`}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1">City *</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1">Country *</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
                className={inputClass}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#333333] mb-1">Phone Number *</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#4D148C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className={`${inputClass} pl-9`}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1">Packages</label>
              <input
                type="number"
                min={1}
                max={100}
                value={packagesCount}
                onChange={(e) => setPackagesCount(Number(e.target.value))}
                className={`${inputClass} font-bold`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1">Weight (kg)</label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={totalWeightKg}
                onChange={(e) => setTotalWeightKg(Number(e.target.value))}
                className={`${inputClass} font-bold`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#333333] mb-1">Window</label>
              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className={inputClass}
              >
                <option value="09:00 - 12:00">9AM–12PM</option>
                <option value="13:00 - 17:00">1PM–5PM</option>
                <option value="17:00 - 20:00">5PM–8PM</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#333333] mb-1">Pickup Date *</label>
            <input
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="w-full sm:w-64 h-11 bg-white border border-[#9CA3AF] rounded-[2px] px-3 text-xs font-bold text-[#1F2937] focus:outline-none focus:border-[#4D148C]"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#333333] mb-1">
            Courier Pickup Instructions (Optional)
          </label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={2}
            placeholder="Loading dock details, contact notes, or lift gate requirements"
            className="w-full bg-white border border-[#9CA3AF] rounded-[2px] p-3 text-xs text-[#1F2937] placeholder-[#6B7280] focus:outline-none focus:border-[#4D148C] focus:ring-1 focus:ring-[#4D148C]"
          />
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 border-l-4 border-l-rose-600 text-rose-700 p-4 rounded text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {ticketId && (
          <div className="bg-emerald-50 border border-emerald-200 border-l-4 border-l-emerald-600 text-emerald-800 p-4 rounded text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Pickup Scheduled! Dispatch Ticket ID: <span className="font-mono">{ticketId}</span>. Courier window reserved for {pickupDate}.
            </span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto justify-center px-8 py-3 min-h-[44px] rounded-[2px] bg-[#FF6200] hover:bg-[#E05600] disabled:opacity-50 text-white font-extrabold text-xs uppercase tracking-[0.12em] flex items-center gap-2 transition-colors cursor-pointer"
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
