import React from 'react';
import { Globe, PhoneCall, Mail, Award, ShieldCheck, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  onGoHome: () => void;
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onGoHome, onNavigate }) => {
  const { appConfig } = useAuth();

  const supportPhone = appConfig.supportContact?.phone?.trim() || '1-800-GO-FEDEX';
  const supportEmail = appConfig.supportContact?.email?.trim() || 'support@fedex-logistics.com';
  const safeTelHref = `tel:${supportPhone.replace(/[^a-zA-Z0-9+]/g, '')}`;
  const safeMailHref = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(supportEmail)
    ? `mailto:${supportEmail}`
    : undefined;

  return (
    <footer className="bg-[#F2F2F2] text-[#333333] border-t border-[#E5E7EB] mt-16 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8">
          {/* Col 1: FedEx Logistics Summary */}
          <div className="sm:col-span-2 md:col-span-2 space-y-4">
            <button
              type="button"
              onClick={onGoHome}
              className="text-left focus:outline-none cursor-pointer"
            >
              <span className="text-3xl font-black tracking-tighter leading-none">
                <span className="text-[#4D148C]">Fed</span>
                <span className="text-[#FF6200]">Ex</span>
                <span className="text-[#333333] font-bold text-xl ml-1.5 tracking-tight">
                  Logistics
                </span>
              </span>
            </button>

            <p className="text-xs text-[#595959] leading-relaxed max-w-sm">
              FedEx Logistics connects 99% of global GDP across 220+ countries and territories — providing real-time express freight tracking, customs brokerage, supply chain intelligence, and cold-chain temperature logistics.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-semibold text-[#333333]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#4D148C]" />
                <span>ISO 9001 Certified</span>
              </span>
              <span className="text-[#D1D5DB] hidden sm:inline">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#FF6200]" />
                <span>Memphis Superhub 24/7</span>
              </span>
            </div>
          </div>

          {/* Col 2: Services */}
          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#4D148C] mb-4">
              Our Company
            </h4>
            <ul className="space-y-2.5 text-xs text-[#333333]">
              <li>
                <button type="button" onClick={() => onNavigate('/services')} className="hover:text-[#4D148C] hover:underline transition-colors cursor-pointer text-left">
                  Express & Freight Services
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/rates')} className="hover:text-[#4D148C] hover:underline transition-colors cursor-pointer text-left">
                  Rates & Transit Times
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/pickup')} className="hover:text-[#4D148C] hover:underline transition-colors cursor-pointer text-left">
                  Schedule a Pickup
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/delivery')} className="hover:text-[#4D148C] hover:underline transition-colors cursor-pointer text-left">
                  FedEx Delivery Manager
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/locations')} className="hover:text-[#4D148C] hover:underline transition-colors cursor-pointer text-left">
                  Global Hub Locations
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/customs')} className="hover:text-[#4D148C] hover:underline transition-colors cursor-pointer text-left">
                  Trade Networks Customs
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Support (Dynamic Super Admin Managed) */}
          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#4D148C] mb-4">
              Customer Support
            </h4>
            <ul className="space-y-3 text-xs text-[#333333]">
              <li className="flex items-center gap-2 min-w-0">
                <PhoneCall className="w-4 h-4 text-[#FF6200] shrink-0" />
                <a
                  href={safeTelHref}
                  className="font-bold text-[#4D148C] hover:text-[#FF6200] transition-colors break-words"
                >
                  {supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <Mail className="w-4 h-4 text-[#4D148C] shrink-0" />
                {safeMailHref ? (
                  <a
                    href={safeMailHref}
                    className="truncate hover:text-[#4D148C] hover:underline transition-colors"
                    title={supportEmail}
                  >
                    {supportEmail}
                  </a>
                ) : (
                  <span className="truncate">{supportEmail}</span>
                )}
              </li>
              <li className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#FF6200] shrink-0" />
                <span>World Hub Memphis (MEM)</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#4D148C] shrink-0" />
                <span>220+ Countries Served</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Security & Compliance */}
          <div className="sm:col-span-2 md:col-span-1">
            <h4 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#4D148C] mb-4">
              Security & Compliance
            </h4>
            <p className="text-xs text-[#595959] mb-4 leading-relaxed">
              End-to-end encrypted tracking, electronic customs pre-clearance, and continuous shipment monitoring across international borders.
            </p>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Encrypted Telemetry</span>
            </div>
          </div>
        </div>
      </div>

      {/* Authentic FedEx Solid Purple Bottom Legal Bar */}
      <div className="bg-[#4D148C] text-white/90 pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-bold text-white">© {new Date().getFullYear()} FedEx Corporation.</span>
            <span className="text-white/80">All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onGoHome}
              className="text-white/90 hover:text-white hover:underline transition-colors cursor-pointer font-medium"
            >
              Package Tracking
            </button>
            <span className="hidden sm:inline text-white/40">|</span>
            <span className="text-white/90 font-medium">Global Tracking Network Active</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
