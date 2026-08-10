import React, { useState } from 'react';
import { Package, Shield, Globe, PhoneCall, Mail, Truck, Award, ShieldCheck, MapPin } from 'lucide-react';

interface FooterProps {
  onGoToAdmin: () => void;
  onGoHome: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onGoToAdmin, onGoHome }) => {
  const [adminClickCount, setAdminClickCount] = useState<number>(0);

  const handleAdminClick = () => {
    const nextCount = adminClickCount + 1;
    if (nextCount >= 3) {
      setAdminClickCount(0);
      onGoToAdmin();
    } else {
      setAdminClickCount(nextCount);
      setTimeout(() => {
        setAdminClickCount(0);
      }, 3000);
    }
  };
  return (
    <footer className="bg-[#08080c] text-neutral-400 border-t border-purple-900/30 mt-20 relative overflow-hidden">
      {/* Decorative top gradient bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#4D148C] via-[#FF6600] to-[#4D148C]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Col 1: FedEx Logistics Brand */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4D148C] to-[#2e0b54] p-0.5 flex items-center justify-center text-white shadow-lg">
                <div className="w-full h-full bg-[#08080c] rounded-[10px] flex items-center justify-center">
                  <Truck className="w-5 h-5 text-[#FF6600]" />
                </div>
              </div>
              <div>
                <span className="font-black text-2xl text-white tracking-tight leading-none block">
                  <span className="text-[#a855f7]">Fed</span>
                  <span className="text-[#FF6600]">Ex</span>
                  <span className="text-white font-light text-xl ml-1">Logistics</span>
                </span>
                <span className="text-[11px] text-[#FF6600] font-semibold tracking-wider uppercase">
                  Global Supply Chain & Cargo Solutions
                </span>
              </div>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              FedEx Logistics connects 99% of global GDP across 220+ countries and territories. Providing real-time express freight tracking, customs brokerage, supply chain intelligence, and cold-chain temperature logistics.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-xs font-semibold text-purple-300">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF6600]" />
                <span>ISO 9001 Certified Security</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-950/40 border border-orange-500/30 text-xs font-semibold text-orange-300">
                <Award className="w-3.5 h-3.5 text-[#FF6600]" />
                <span>Memphis Superhub 24/7</span>
              </div>
            </div>
          </div>

          {/* Col 2: Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4 border-l-2 border-[#FF6600] pl-2">
              FedEx Services
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              <li className="hover:text-white transition-colors cursor-pointer">FedEx First Overnight</li>
              <li className="hover:text-white transition-colors cursor-pointer">FedEx Priority Overnight</li>
              <li className="hover:text-white transition-colors cursor-pointer">FedEx International Priority</li>
              <li className="hover:text-white transition-colors cursor-pointer">FedEx Custom Critical ColdChain</li>
              <li className="hover:text-white transition-colors cursor-pointer">FedEx Express Freight Cargo</li>
              <li className="hover:text-white transition-colors cursor-pointer">FedEx Trade Networks Customs</li>
            </ul>
          </div>

          {/* Col 3: Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4 border-l-2 border-[#4D148C] pl-2">
              Customer Operations
            </h4>
            <ul className="space-y-3 text-xs text-neutral-400">
              <li className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#FF6600] shrink-0" />
                <span className="font-semibold text-white">1-800-GO-FEDEX</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-purple-400 shrink-0" />
                <span>support@fedex-logistics.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#FF6600] shrink-0" />
                <span>World Hub Memphis (MEM)</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
                <span>220+ Countries Served</span>
              </li>
            </ul>
          </div>

          {/* Col 4: FedEx Global Security & Compliance */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4 border-l-2 border-[#FF6600] pl-2">
              Security & Compliance
            </h4>
            <p className="text-xs text-neutral-400 mb-4 leading-relaxed">
              End-to-end telemetry encryption, automated customs brokerage clearance, and real-time shipment monitoring across international borders.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>FedEx Encrypted Telemetry</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-neutral-300">
              <span className="text-[#a855f7]">Fed</span>
              <span className="text-[#FF6600]">Ex</span> Logistics
            </span>
            <span>© {new Date().getFullYear()} FedEx Corporation. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={onGoHome} className="hover:text-white transition-colors cursor-pointer font-medium">
              Customer Tracking Panel
            </button>
            <span>•</span>
            <span className="text-purple-400 font-semibold">Real-Time Firestore Sync Active</span>
            <span>•</span>
            <button
              onClick={handleAdminClick}
              className="text-neutral-600 hover:text-neutral-400 text-[11px] transition-colors cursor-pointer"
              title={
                adminClickCount > 0
                  ? `Click ${3 - adminClickCount} more time(s) for Staff Access`
                  : 'Staff Access'
              }
            >
              Staff {adminClickCount > 0 ? `(${adminClickCount}/3)` : ''}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

