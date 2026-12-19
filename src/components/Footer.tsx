import React, { useState } from 'react';
import { Package, Shield, Globe, PhoneCall, Mail, Truck, Award, ShieldCheck, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  onGoToAdmin: () => void;
  onGoHome: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onGoToAdmin, onGoHome }) => {
  const { appConfig } = useAuth();
  const [adminClickCount, setAdminClickCount] = useState<number>(0);

  const supportPhone = appConfig.supportContact?.phone?.trim() || '1-800-GO-FEDEX';
  const supportEmail = appConfig.supportContact?.email?.trim() || 'support@fedex-logistics.com';
  const safeTelHref = `tel:${supportPhone.replace(/[^a-zA-Z0-9+]/g, '')}`;
  const safeMailHref = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(supportEmail)
    ? `mailto:${supportEmail}`
    : undefined;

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 mb-10 sm:mb-12">
          {/* Col 1: FedEx Logistics Brand */}
          <div className="sm:col-span-2 md:col-span-2 space-y-4">
            <button onClick={onGoHome} className="text-left focus:outline-none">
              <img
                src="/fedex-logo-white.svg"
                alt="FedEx Logistics"
                className="h-9 w-auto object-contain"
              />
            </button>

            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              FedEx Logistics connects 99% of global GDP across 220+ countries and territories. Providing real-time express freight tracking, customs brokerage, supply chain intelligence, and cold-chain temperature logistics.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs font-medium text-neutral-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF6600]" />
                <span>ISO 9001 Certified Security</span>
              </span>
              <span className="text-neutral-600 hidden sm:inline">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#FF6600]" />
                <span>Memphis Superhub 24/7</span>
              </span>
            </div>
          </div>

          {/* Col 2: Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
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
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Customer Operations
            </h4>
            <ul className="space-y-3 text-xs text-neutral-400">
              <li className="flex items-center gap-2 min-w-0">
                <PhoneCall className="w-4 h-4 text-[#FF6600] shrink-0" />
                <a
                  href={safeTelHref}
                  className="font-semibold text-white hover:text-[#FF6600] transition-colors break-words"
                >
                  {supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <Mail className="w-4 h-4 text-purple-400 shrink-0" />
                {safeMailHref ? (
                  <a
                    href={safeMailHref}
                    className="truncate hover:text-white transition-colors"
                    title={supportEmail}
                  >
                    {supportEmail}
                  </a>
                ) : (
                  <span className="truncate">{supportEmail}</span>
                )}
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
          <div className="sm:col-span-2 md:col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Security & Compliance
            </h4>
            <p className="text-xs text-neutral-400 mb-4 leading-relaxed">
              End-to-end telemetry encryption, automated customs brokerage clearance, and real-time shipment monitoring across international borders.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>FedEx Encrypted Telemetry</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-bold text-neutral-300">
              <span className="text-[#a855f7]">Fed</span>
              <span className="text-[#FF6600]">Ex</span> Logistics
            </span>
            <span>© {new Date().getFullYear()} FedEx Corporation. All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button onClick={onGoHome} className="hover:text-white transition-colors cursor-pointer font-medium">
              Package Tracking
            </button>
            <span className="hidden sm:inline">•</span>
            <span className="text-purple-300 font-semibold">Global Tracking Network Active</span>
            <button
              onClick={handleAdminClick}
              className="p-2 rounded-lg text-neutral-700 hover:text-neutral-400 transition-colors cursor-pointer"
              title="Staff Portal"
              aria-label="Staff Portal"
            >
              <Shield className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

