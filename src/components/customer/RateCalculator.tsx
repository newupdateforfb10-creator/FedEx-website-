import React, { useState } from 'react';
import { Calculator, DollarSign, Clock, ArrowRight, ShieldCheck, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

export const RateCalculator: React.FC = () => {
  const [originRegion, setOriginRegion] = useState('US');
  const [destRegion, setDestRegion] = useState('EU');
  const [weightKg, setWeightKg] = useState<number>(5);
  const [serviceTier, setServiceTier] = useState('priority');
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [quoteRef, setQuoteRef] = useState<string | null>(null);

  // Calculation logic
  const baseRates: Record<string, number> = {
    'US-US': 18,
    'US-EU': 65,
    'US-AFRICA': 75,
    'US-ASIA': 82,
    'EU-US': 70,
    'EU-EU': 22,
    'EU-ASIA': 88,
    'ASIA-US': 85,
    'ASIA-EU': 90,
    'ASIA-AFRICA': 95
  };

  const routeKey = `${originRegion}-${destRegion}`;
  const base = baseRates[routeKey] || 45;

  const multiplier = serviceTier === 'first' ? 1.8 : serviceTier === 'priority' ? 1.3 : serviceTier === 'ground' ? 0.7 : 1.0;
  const calculatedSubtotal = Math.round((base + weightKg * 4.5) * multiplier);
  const insuranceFee = includeInsurance ? Math.max(8, Math.round(calculatedSubtotal * 0.05)) : 0;
  const fuelSurcharge = Math.round(calculatedSubtotal * 0.08);
  const grandTotal = calculatedSubtotal + insuranceFee + fuelSurcharge;

  const estimatedDays = serviceTier === 'first' ? 'Next Day 8:00 AM' : serviceTier === 'priority' ? '1 - 2 Business Days' : serviceTier === 'ground' ? '3 - 5 Business Days' : '2 - 3 Business Days';

  return (
    <div className="bg-[#0a0a0c] rounded-3xl p-4 sm:p-8 border border-purple-900/30 shadow-2xl space-y-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-[#FF6600]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 relative z-10">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6600]/10 text-[#FF6600] border border-[#FF6600]/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Calculator className="w-3.5 h-3.5 text-[#FF6600]" />
            <span>Interactive Freight Tool</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            FedEx Shipping Rate & Delivery Estimator
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Calculate instant shipping costs, transit times, and door-to-door delivery quotes across 220+ countries.
          </p>
        </div>

        <div className="bg-[#4D148C]/20 border border-purple-500/30 px-4 py-2 rounded-2xl inline-flex items-center gap-2 text-xs font-bold text-purple-300 self-start sm:self-auto shrink-0">
          <Sparkles className="w-4 h-4 text-[#FF6600] shrink-0" />
          <span>Money-Back Guarantee Included</span>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        {/* Origin & Destination */}
        <div className="space-y-4 bg-neutral-900/60 p-5 rounded-2xl border border-white/5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF6600] flex items-center gap-2">
            <span>1. Route Selection</span>
          </h4>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">Origin Country/Region</label>
            <select
              value={originRegion}
              onChange={(e) => setOriginRegion(e.target.value)}
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-[#FF6600]"
            >
              <option value="US">🇺🇸 United States (North America)</option>
              <option value="EU">🇪🇺 Europe (Germany, UK, France)</option>
              <option value="ASIA">🇯🇵 Asia Pacific (Japan, China, SG)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">Destination Country/Region</label>
            <select
              value={destRegion}
              onChange={(e) => setDestRegion(e.target.value)}
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-[#FF6600]"
            >
              <option value="EU">🇪🇺 Europe (Germany, UK, France)</option>
              <option value="US">🇺🇸 United States (North America)</option>
              <option value="ASIA">🇯🇵 Asia Pacific (Japan, China, SG)</option>
              <option value="AFRICA">🇳🇬 Africa (Nigeria, South Africa)</option>
            </select>
          </div>
        </div>

        {/* Package Specs */}
        <div className="space-y-4 bg-neutral-900/60 p-5 rounded-2xl border border-white/5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
            <span>2. Package & Weight</span>
          </h4>

          <div>
            <div className="flex justify-between text-xs font-semibold text-neutral-300 mb-1">
              <span>Gross Weight:</span>
              <span className="text-[#FF6600] font-bold">{weightKg} kg ({(weightKg * 2.20462).toFixed(1)} lbs)</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-[#FF6600] cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">FedEx Service Tier</label>
            <select
              value={serviceTier}
              onChange={(e) => setServiceTier(e.target.value)}
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-purple-500"
            >
              <option value="first">⚡ FedEx First Overnight (Earliest Delivery)</option>
              <option value="priority">🚀 FedEx Priority Express (Recommended)</option>
              <option value="economy">✈️ FedEx Economy Cargo</option>
              <option value="ground">🚚 FedEx Ground Freight</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-neutral-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={includeInsurance}
              onChange={(e) => setIncludeInsurance(e.target.checked)}
              className="rounded bg-black border-white/20 text-[#FF6600] focus:ring-0"
            />
            <span>Include FedEx Declared Value Protection</span>
          </label>
        </div>

        {/* Calculated Output Card */}
        <div className="bg-gradient-to-br from-[#120724] to-[#0a0a12] p-6 rounded-2xl border border-purple-500/30 flex flex-col justify-between shadow-xl">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">Estimated Door-to-Door Quote</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-black text-white">${grandTotal}</span>
              <span className="text-xs text-neutral-400 font-semibold">USD</span>
            </div>

            <div className="mt-4 space-y-2 text-xs text-neutral-300 border-t border-white/10 pt-3">
              <div className="flex justify-between">
                <span className="text-neutral-400">Base Freight:</span>
                <span className="font-semibold text-white">${calculatedSubtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Fuel Surcharge (8%):</span>
                <span className="font-semibold text-white">${fuelSurcharge}</span>
              </div>
              {includeInsurance && (
                <div className="flex justify-between">
                  <span className="text-neutral-400">Declared Value Protection:</span>
                  <span className="font-semibold text-emerald-400">${insuranceFee}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="font-bold text-neutral-200">Guaranteed Transit:</span>
                <span className="font-bold text-[#FF6600] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{estimatedDays}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setQuoteRef(`FDX-QUOTE-${Math.floor(100000 + Math.random() * 900000)}`)}
            className="mt-6 w-full py-3 px-4 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#FF6600]/25 cursor-pointer"
          >
            <span>Reserve This Quote</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {quoteRef && (
            <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <span>
                Quote reserved (<strong className="font-mono text-white">{quoteRef}</strong>). Mention this reference when scheduling a courier pickup or contacting support.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
