import React, { useState, useEffect, useRef } from 'react';
import {
  LogOut,
  UserPlus,
  LogIn,
  ChevronDown,
  ChevronRight,
  X,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CustomerAuthModal } from './customer/CustomerAuthModal';

interface HeaderProps {
  onGoHome: () => void;
}

const NAV_SECTIONS = [
  { id: 'track', label: 'Tracking' },
  { id: 'rates', label: 'Shipping Rates' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'hubs', label: 'Locations' },
  { id: 'services', label: 'Services' },
  { id: 'pickup', label: 'Pickup' },
  { id: 'customs', label: 'Customs' },
  { id: 'gallery', label: 'Network' },
];

export const Header: React.FC<HeaderProps> = ({ onGoHome }) => {
  const { customerProfile, logoutUser } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileNavOpen]);

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setMobileNavOpen(false);
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    if (id === 'track') {
      onGoHome();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onGoHome();
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  };

  return (
    <>
      {/* Authentic Solid FedEx Purple Navigation Bar */}
      <header className="bg-[#4D148C] sticky top-0 z-40 text-white shadow-md font-sans pt-[env(safe-area-inset-top)] print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Official FedEx Logistics Logo */}
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              onGoHome();
            }}
            className="flex items-center text-left focus:outline-none cursor-pointer shrink-0 min-h-[40px]"
            aria-label="FedEx Logistics Home"
          >
            <img
              src="/fedex-logo-white.svg"
              alt="FedEx Logistics"
              className="h-9 sm:h-11 w-auto object-contain"
            />
          </button>

          {/* Clean FedEx Desktop Navigation with crisp bottom orange hover rule */}
          <nav className="hidden lg:flex items-center h-full gap-1" aria-label="Primary navigation">
            {NAV_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="relative h-full px-3 text-[13px] font-semibold text-white/95 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center after:content-[''] after:absolute after:bottom-0 after:left-2.5 after:right-2.5 after:h-[3px] after:bg-[#FF6200] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
              >
                {sec.label}
              </button>
            ))}
          </nav>

          {/* Right Controls: Account + Classic Original 3-Line Hamburger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {customerProfile ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 min-h-[40px] rounded-[2px] hover:bg-white/10 text-[13px] font-semibold text-white transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-white text-[#4D148C] flex items-center justify-center text-xs font-black shrink-0">
                    {customerProfile.fullName.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline max-w-[120px] truncate">
                    {customerProfile.fullName}
                  </span>
                  <ChevronDown className="w-4 h-4 text-white/80 shrink-0" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E5E7EB] rounded-md shadow-xl p-2 z-50 text-[#333333]">
                    <div className="px-3 py-2.5 border-b border-[#E5E7EB]">
                      <div className="text-sm font-bold text-[#1F2937] truncate">
                        {customerProfile.fullName}
                      </div>
                      <div className="text-xs text-[#595959] truncate">{customerProfile.email}</div>
                      {customerProfile.company && (
                        <div className="text-[11px] text-[#4D148C] font-semibold mt-0.5 truncate">
                          {customerProfile.company}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        logoutUser();
                        setMenuOpen(false);
                      }}
                      className="w-full mt-1 px-3 py-2.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 rounded transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenAuth('signin')}
                  className="px-3 py-2 min-h-[40px] text-[13px] font-semibold text-white hover:text-[#FF6200] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserCircle2 className="w-5 h-5" />
                  <span>Sign Up or Log In</span>
                </button>
              </div>
            )}

            {/* Classic Original Bare 3-Line Hamburger Icon (Mobile & Tablet) */}
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="lg:hidden relative w-11 h-11 -mr-1.5 flex items-center justify-center text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer shrink-0"
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
            >
              <span className="sr-only">Toggle navigation</span>
              <span className="relative w-6 h-[18px] block">
                <span
                  className={`absolute left-0 block h-[2px] w-6 bg-white transition-all duration-200 ease-in-out ${
                    mobileNavOpen ? 'top-[8px] rotate-45' : 'top-0 rotate-0'
                  }`}
                />
                <span
                  className={`absolute left-0 top-[8px] block h-[2px] w-6 bg-white transition-all duration-150 ease-in-out ${
                    mobileNavOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
                  }`}
                />
                <span
                  className={`absolute left-0 block h-[2px] w-6 bg-white transition-all duration-200 ease-in-out ${
                    mobileNavOpen ? 'top-[8px] -rotate-45' : 'top-[16px] rotate-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Authentic White FedEx Slide-Out Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/55 flex justify-end"
          onClick={() => setMobileNavOpen(false)}
        >
          <nav
            className="w-[86vw] max-w-[340px] h-full bg-white text-[#333333] flex flex-col justify-between shadow-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile navigation"
          >
            <div className="overflow-y-auto flex-1">
              {/* Solid FedEx Purple Drawer Header */}
              <div className="px-5 h-16 bg-[#4D148C] flex items-center justify-between">
                <img
                  src="/fedex-logo-white.svg"
                  alt="FedEx Logistics"
                  className="h-8 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="w-10 h-10 -mr-2 flex items-center justify-center text-white hover:text-[#FF6200] transition-colors cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-6 h-6 stroke-[2]" />
                </button>
              </div>

              {/* Crisp Hairline Navigation Rows */}
              <div className="divide-y divide-[#E5E7EB]">
                {NAV_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="w-full px-6 py-4 text-left text-[15px] font-semibold text-[#333333] hover:text-[#4D148C] hover:bg-[#F7F7F7] active:bg-[#F3EEF9] transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>{sec.label}</span>
                    <ChevronRight className="w-4 h-4 text-[#4D148C]" />
                  </button>
                ))}
              </div>
            </div>

            {/* Drawer Account Footer */}
            <div className="p-5 bg-[#F7F7F7] border-t border-[#E5E7EB] space-y-2.5">
              {customerProfile ? (
                <>
                  <div className="px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded">
                    <div className="text-sm font-bold text-[#1F2937] truncate">
                      {customerProfile.fullName}
                    </div>
                    <div className="text-xs text-[#595959] truncate">{customerProfile.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setMobileNavOpen(false);
                    }}
                    className="w-full py-3 min-h-[44px] bg-white border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-extrabold uppercase tracking-wider rounded-[2px] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenAuth('signin')}
                    className="py-3 min-h-[44px] bg-white hover:bg-[#F3EEF9] border-2 border-[#4D148C] text-[#4D148C] text-xs font-extrabold uppercase tracking-wider rounded-[2px] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Log In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenAuth('signup')}
                    className="py-3 min-h-[44px] bg-[#FF6200] hover:bg-[#E05600] text-white text-xs font-extrabold uppercase tracking-wider rounded-[2px] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Sign Up</span>
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}

      <CustomerAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />
    </>
  );
};
