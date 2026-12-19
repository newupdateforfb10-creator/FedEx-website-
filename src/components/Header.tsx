import React, { useState, useEffect, useRef } from 'react';
import { LogOut, UserPlus, LogIn, ChevronDown, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CustomerAuthModal } from './customer/CustomerAuthModal';

interface HeaderProps {
  onGoHome: () => void;
}

const NAV_SECTIONS = [
  { id: 'track', label: 'Track' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'rates', label: 'Rates' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'hubs', label: 'Hubs' },
  { id: 'services', label: 'Services' },
  { id: 'pickup', label: 'Pickup' },
  { id: 'customs', label: 'Customs' },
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
      }, 100);
    }
  };

  return (
    <>
      <header className="bg-[#0a0a0c]/95 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 text-white shadow-xl font-sans pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Official FedEx Logistics Logo */}
          <button
            onClick={() => {
              setMobileNavOpen(false);
              onGoHome();
            }}
            className="flex items-center text-left focus:outline-none group cursor-pointer shrink-0 min-h-[40px]"
            aria-label="FedEx Logistics Home"
          >
            <img
              src="/fedex-logo-white.svg"
              alt="FedEx Logistics"
              className="h-8 sm:h-10 w-auto object-contain group-hover:scale-105 transition-transform"
            />
          </button>

          {/* Clean Desktop Section Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                onClick={() => scrollToSection(sec.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {sec.label}
              </button>
            ))}
          </nav>

          {/* Right Controls: Account + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            {customerProfile ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition-all cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-full bg-[#4D148C] flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {customerProfile.fullName.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline max-w-[120px] truncate">
                    {customerProfile.fullName}
                  </span>
                  <span className="hidden md:inline text-[10px] px-1.5 py-0.5 rounded bg-[#FF6600]/20 text-[#FF6600] font-bold">
                    {customerProfile.status}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#0d0d10] border border-white/10 rounded-2xl shadow-2xl p-2 z-50">
                    <div className="p-2 border-b border-white/10">
                      <div className="text-xs font-bold text-white truncate">{customerProfile.fullName}</div>
                      <div className="text-[10px] text-neutral-400 truncate">{customerProfile.email}</div>
                      {customerProfile.company && (
                        <div className="text-[10px] text-[#FF6600] font-medium mt-0.5 truncate">
                          {customerProfile.company}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        logoutUser();
                        setMenuOpen(false);
                      }}
                      className="w-full mt-1 px-3 py-2.5 text-left text-xs text-red-400 hover:bg-red-500/10 rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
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
                  className="px-3 py-2 min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-neutral-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#FF6600]" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => handleOpenAuth('signup')}
                  className="hidden sm:flex px-3 py-2 min-h-[40px] rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] border border-purple-400/30 text-xs font-semibold text-white transition-all items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#FF6600]" />
                  <span>Register</span>
                </button>
              </div>
            )}

            {/* Mobile / Tablet Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="lg:hidden w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-200 hover:text-white cursor-pointer shrink-0"
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X className="w-5 h-5 text-[#FF6600]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Slide-Down Drawer Navigation */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-sm flex justify-end"
          onClick={() => setMobileNavOpen(false)}
        >
          <nav
            className="w-[82vw] max-w-xs h-full bg-[#0a0a0e] border-l border-white/10 flex flex-col justify-between shadow-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile navigation"
          >
            <div className="overflow-y-auto">
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <img
                  src="/fedex-logo-white.svg"
                  alt="FedEx Logistics"
                  className="h-8 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 space-y-1">
                {NAV_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="w-full px-4 py-3.5 rounded-xl text-left text-sm font-semibold text-neutral-200 hover:text-white hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer"
                  >
                    {sec.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-white/10 space-y-2.5">
              {customerProfile ? (
                <>
                  <div className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs font-bold text-white truncate">{customerProfile.fullName}</div>
                    <div className="text-[11px] text-neutral-400 truncate">{customerProfile.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setMobileNavOpen(false);
                    }}
                    className="w-full py-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenAuth('signin')}
                    className="py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-[#FF6600]" />
                    <span>Sign In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenAuth('signup')}
                    className="py-3 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Register</span>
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
