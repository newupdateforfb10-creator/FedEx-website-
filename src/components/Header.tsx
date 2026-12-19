import React, { useState } from 'react';
import { LogOut, UserPlus, LogIn, ChevronDown } from 'lucide-react';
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

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const scrollToSection = (id: string) => {
    if (id === 'track') {
      onGoHome();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header className="bg-[#0a0a0c]/95 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 text-white shadow-xl font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Official FedEx Logistics Logo */}
          <button
            onClick={onGoHome}
            className="flex items-center gap-3 text-left focus:outline-none group cursor-pointer shrink-0"
          >
            <img
              src="/fedex-logo-white.svg"
              alt="FedEx Logistics"
              className="h-9 sm:h-10 w-auto object-contain group-hover:scale-105 transition-transform"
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

          {/* Customer Account Controls */}
          <div className="flex items-center gap-2 shrink-0">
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

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#0d0d10] border border-white/10 rounded-2xl shadow-2xl p-2 z-50">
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
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => handleOpenAuth('signup')}
                  className="hidden sm:flex px-3 py-1.5 rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] border border-purple-400/30 text-xs font-semibold text-white transition-all items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#FF6600]" />
                  <span>Register</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <CustomerAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />
    </>
  );
};
