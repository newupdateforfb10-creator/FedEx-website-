import React, { useState } from 'react';
import { Package, ShieldCheck, Truck, User, LogOut, UserPlus, LogIn, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CustomerAuthModal } from './customer/CustomerAuthModal';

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
  const { customerProfile, logoutUser } = useAuth();
  const isAdminPath = currentPath.startsWith('/admin');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminClickCount, setAdminClickCount] = useState<number>(0);

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAdminClick = () => {
    const nextCount = adminClickCount + 1;
    if (nextCount >= 3) {
      setAdminClickCount(0);
      onGoToAdmin();
    } else {
      setAdminClickCount(nextCount);
      // Auto-reset click count after 3 seconds if inactive
      setTimeout(() => {
        setAdminClickCount(0);
      }, 3000);
    }
  };

  return (
    <>
      <header className="bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 text-white shadow-xl font-sans">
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

          {/* Action Controls & Customer Auth */}
          <div className="flex items-center gap-3">
            {!isAdminPath ? (
              <div className="flex items-center gap-2">
                {/* Customer Login / Register or Profile */}
                {customerProfile ? (
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpen(!menuOpen)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition-all cursor-pointer"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#4D148C] flex items-center justify-center text-white text-xs font-bold">
                        {customerProfile.fullName.charAt(0).toUpperCase()}
                      </div>
                      <span className="hidden sm:inline max-w-[120px] truncate">
                        {customerProfile.fullName}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FF6600]/20 text-[#FF6600] font-bold">
                        {customerProfile.status}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                    </button>

                    {/* Customer Profile Dropdown */}
                    {menuOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-[#0d0d0d] border border-white/10 rounded-2xl shadow-2xl p-2 z-50 animate-fade-in">
                        <div className="p-2 border-b border-white/10">
                          <div className="text-xs font-bold text-white">{customerProfile.fullName}</div>
                          <div className="text-[10px] text-neutral-400 truncate">{customerProfile.email}</div>
                          {customerProfile.company && (
                            <div className="text-[10px] text-[#FF6600] font-medium mt-0.5">
                              {customerProfile.company}
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => {
                            logoutUser();
                            setMenuOpen(false);
                          }}
                          className="w-full mt-1 px-3 py-2 text-left text-xs text-red-400 hover:bg-red-500/10 rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenAuth('signin')}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-neutral-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5 text-[#FF6600]" />
                      <span>Customer Sign In</span>
                    </button>
                    <button
                      onClick={() => handleOpenAuth('signup')}
                      className="hidden sm:flex px-3 py-1.5 rounded-xl bg-[#4D148C] hover:bg-[#3B0F6E] border border-purple-400/30 text-xs font-semibold text-white transition-all items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#FF6600]" />
                      <span>Register</span>
                    </button>
                  </div>
                )}

                {/* Staff Portal trigger button (Requires 3 clicks to open admin passcode screen) */}
                <button
                  onClick={handleAdminClick}
                  className={`relative transition-all p-1.5 rounded-xl border cursor-pointer ${
                    adminClickCount > 0
                      ? 'bg-[#FF6600]/20 border-[#FF6600] text-[#FF6600] opacity-100 scale-105'
                      : 'opacity-40 hover:opacity-100 text-neutral-400 hover:text-[#FF6600] bg-white/5 hover:bg-white/10 border-white/5'
                  }`}
                  title={
                    adminClickCount > 0
                      ? `Click ${3 - adminClickCount} more time(s) for Staff Access`
                      : 'FedEx Staff Dispatch Portal'
                  }
                  aria-label="Staff Access"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {adminClickCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FF6600] text-white text-[9px] font-bold flex items-center justify-center shadow-md">
                      {adminClickCount}
                    </span>
                  )}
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

      {/* Customer Auth Modal */}
      <CustomerAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />
    </>
  );
};
