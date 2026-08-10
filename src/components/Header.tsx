import React from 'react';
import { Package, ShieldCheck, Search, Building, Truck } from 'lucide-react';

interface HeaderProps {
  onGoToAdmin: () => void;
  onGoHome: () => void;
  onQuickTrack?: (trackingNum: string) => void;
  currentPath: string;
}

export const Header: React.FC<HeaderProps> = ({
  onGoToAdmin,
  onGoHome,
  currentPath
}) => {
  const isAdminPath = currentPath.startsWith('/admin');

  return (
    <header className="bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* FedEx Brand Logo & Title */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-3 text-left focus:outline-none group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4D148C] to-[#2e0b54] p-0.5 flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform border border-purple-500/30">
            <div className="w-full h-full bg-[#0a0a0a] rounded-[10px] flex items-center justify-center">
              <Truck className="w-5 h-5 text-[#FF6600]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-2xl tracking-tight text-white leading-none">
                <span className="text-[#a855f7]">Fed</span>
                <span className="text-[#FF6600]">Ex</span>
              </span>
              <span className="text-white text-base font-extrabold tracking-tight">Logistics</span>
              <span className="bg-[#FF6600]/15 text-[#FF6600] border border-[#FF6600]/30 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider hidden sm:inline-block">
                Express Cargo
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 font-medium hidden md:block">
              Global Supply Chain & Real-Time Tracking Network
            </p>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {!isAdminPath ? (
            <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-purple-950/40 text-purple-300 border border-purple-500/20 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="hidden sm:inline font-bold">Global Logistics Network</span>
              <span className="text-emerald-400 font-bold">Online</span>
              <button
                onClick={onGoToAdmin}
                className="ml-1.5 opacity-40 hover:opacity-100 transition-opacity text-neutral-400 hover:text-[#FF6600] p-0.5 rounded cursor-pointer"
                title="Staff Portal Access"
                aria-label="Staff Portal Access"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white transition-all shadow-lg shadow-[#FF6600]/25 cursor-pointer font-bold"
            >
              <Package className="w-4 h-4" />
              <span>Customer Tracking</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

