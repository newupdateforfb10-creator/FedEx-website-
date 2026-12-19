import React, { useState } from 'react';
import { Calculator, Clock, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

export const RateCalculator: React.FC = () => {
  const [originRegion, setOriginRegion] = useState('US');
  const [destRegion, setDestRegion] = useState('EU');
  const [weightKg, setWeightKg] = useState<number>(5);
  const [serviceTier, setServiceTier] = useState('priority');
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [quoteRef, setQuoteRef] = useState<string | null>(null);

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
    'ASIA-AFRICA': 95,
  };

  const routeKey = `${originRegion}-${destRegion}`;
  const base = baseRates[routeKey] || 45;

  const multiplier =
    serviceTier === 'first'
      ? 1.8
      : serviceTier === 'priority'
      ? 1.3
      : serviceTier === 'ground'
      ? 0.7
      : 1.0;
  const calculatedSubtotal = Math.round((base + weightKg * 4.5) * multiplier);
  const insuranceFee = includeInsurance ? Math.max(8, Math.round(calculatedSubtotal * 0.05)) : 0;
  const fuelSurcharge = Math.round(calculatedSubtotal * 0.08);
  const grandTotal = calculatedSubtotal + insuranceFee + fuelSurcharge;

  const estimatedDays =
    serviceTier === 'first'
      ? 'Next Day 8:00 AM'
      : serviceTier === 'priority'
      ? '1 - 2 Business Days'
      : serviceTier === 'ground'
      ? '3 - 5 Business Days'
      : '2 - 3 Business Days';

  return (
    <div className="bg-white rounded-none p-5 sm:p-8 border border-[#E5E7EB] border-t-4 border-t-[#4D148C] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6200] mb-1.5">
            <Calculator className="w-4 h-4" />
            <span>Interactive Freight Tool</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-light text-[#333333] tracking-tight">
            FedEx Shipping Rate & Delivery Estimator
          </h3>
          <p className="text-xs sm:text-sm text-[#595959] mt-1">
            Calculate instant shipping costs, transit times, and door-to-door delivery quotes across 220+ countries.
          </p>
        </div>

        <div className="bg-[#F3EEF9] border border-[#D8C7EE] px-4 py-2 rounded-none inline-flex items-center gap-2 text-xs font-bold text-[#4D148C] self-start sm:self-auto shrink-0">
          <Sparkles className="w-4 h-4 text-[#FF6200] shrink-0" />
          <span>Money-Back Guarantee Included</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-4 bg-[#F9FAFB] p-5 rounded-none border border-[#E5E7EB]">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#4D148C]">
            1. Route Selection
          </h4>

          <div>
            <label className="block text-sm font-semibold text-[#333333] mb-1.5">
              Origin Country/Region
            </label>
            <select
              value={originRegion}
              onChange={(e) => setOriginRegion(e.target.value)}
              className="w-full h-12 bg-white border border-[#767676] rounded-none px-3.5 text-sm font-medium text-[#1F2937] focus:outline-none focus:border-[#4D148C] focus:ring-1 focus:ring-[#4D148C]"
            >
              <option value="US">United States (North America)</option>
              <option value="EU">Europe (Germany, UK, France)</option>
              <option value="ASIA">Asia Pacific (Japan, China, SG)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#333333] mb-1.5">
              Destination Country/Region
            </label>
            <select
              value={destRegion}
              onChange={(e) => setDestRegion(e.target.value)}
              className="w-full h-12 bg-white border border-[#767676] rounded-none px-3.5 text-sm font-medium text-[#1F2937] focus:outline-none focus:border-[#4D148C] focus:ring-1 focus:ring-[#4D148C]"
            >
              <option value="EU">Europe (Germany, UK, France)</option>
              <option value="US">United States (North America)</option>
              <option value="ASIA">Asia Pacific (Japan, China, SG)</option>
              <option value="AFRICA">Africa (Nigeria, South Africa)</option>
            </select>
          </div>
        </div>

        <div className="space-y-4 bg-[#F9FAFB] p-5 rounded border border-[#E5E7EB]">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#4D148C]">
            2. Package & Weight
          </h4>

          <div>
            <div className="flex justify-between text-xs font-bold text-[#333333] mb-1.5">
              <span>Gross Weight:</span>
              <span className="text-[#FF6200] tabular-nums">
                {weightKg} kg ({(weightKg * 2.20462).toFixed(1)} lbs)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-[#FF6200] cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#333333] mb-1">
              FedEx Service Tier
            </label>
            <select
              value={serviceTier}
              onChange={(e) => setServiceTier(e.target.value)}
              className="w-full h-11 bg-white border border-[#9CA3AF] rounded-[2px] px-3 text-xs font-semibold text-[#1F2937] focus:outline-none focus:border-[#4D148C] focus:ring-1 focus:ring-[#4D148C]"
            >
              <option value="first">FedEx First Overnight (Earliest Delivery)</option>
              <option value="priority">FedEx Priority Express (Recommended)</option>
              <option value="economy">FedEx Economy Cargo</option>
              <option value="ground">FedEx Ground Freight</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#333333] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={includeInsurance}
              onChange={(e) => setIncludeInsurance(e.target.checked)}
              className="accent-[#4D148C] w-4 h-4"
            />
            <span>Include Declared Value Protection</span>
          </label>
        </div>

        <div className="bg-[#4D148C] text-white p-6 rounded flex flex-col justify-between shadow-sm">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-200 block mb-1">
              Estimated Door-to-Door Quote
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-bold text-white tabular-nums">${grandTotal}</span>
              <span className="text-xs text-purple-200 font-semibold">USD</span>
            </div>

            <div className="mt-4 space-y-2 text-xs text-white/90 border-t border-white/20 pt-3">
              <div className="flex justify-between">
                <span className="text-purple-200">Base Freight:</span>
                <span className="font-bold tabular-nums">${calculatedSubtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-200">Fuel Surcharge (8%):</span>
                <span className="font-bold tabular-nums">${fuelSurcharge}</span>
              </div>
              {includeInsurance && (
                <div className="flex justify-between">
                  <span className="text-purple-200">Declared Value Protection:</span>
                  <span className="font-bold text-emerald-300 tabular-nums">${insuranceFee}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-white/20">
                <span className="font-bold text-white">Estimated Transit:</span>
                <span className="font-bold text-[#FF8C42] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{estimatedDays}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setQuoteRef(`FDX-QUOTE-${Math.floor(100000 + Math.random() * 900000)}`)}
            className="mt-6 w-full py-3 px-4 min-h-[44px] rounded-[2px] bg-[#FF6200] hover:bg-[#E05600] text-white font-extrabold text-xs uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Reserve This Quote</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {quoteRef && (
            <div className="mt-3 p-3 rounded bg-white/10 border border-white/20 text-white text-[11px] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
              <span>
                Quote reserved (<strong className="font-mono">{quoteRef}</strong>). Share this reference when scheduling a pickup.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
