import React, { useState, useEffect, useRef } from 'react';
import {
  LogOut,
  ChevronDown,
  ChevronUp,
  Search,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  onGoHome: () => void;
  onTrackNumber: (trackingNumber: string) => void;
  onNavigate: (path: string) => void;
}

interface MenuItem {
  label: string;
  path?: string;
  action?: 'signin' | 'signup' | 'logout' | 'home';
}

interface MenuGroup {
  id: 'shipping' | 'tracking' | 'support' | 'account';
  label: string;
  items: MenuItem[];
  footerLink: {
    label: string;
    path?: string;
    action?: 'signup' | 'home';
  };
}

export const Header: React.FC<HeaderProps> = ({ onGoHome, onTrackNumber, onNavigate }) => {
  const { customerProfile, logoutUser } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [desktopGroup, setDesktopGroup] = useState<string | null>(null);
  const [headerSearch, setHeaderSearch] = useState('');
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);

  const MENU_GROUPS: MenuGroup[] = [
    {
      id: 'shipping',
      label: 'Shipping',
      items: [
        { label: 'Rates & Transit Times', path: '/rates' },
        { label: 'Schedule & Manage Pickups', path: '/pickup' },
        { label: 'Express & Freight Services', path: '/services' },
        { label: 'Fleet & Operations Network', path: '/network' },
      ],
      footerLink: { label: 'ALL SHIPPING SERVICES', path: '/services' },
    },
    {
      id: 'tracking',
      label: 'Tracking',
      items: [
        { label: 'Track a Package', action: 'home' },
        { label: 'Manage Delivery Preferences', path: '/delivery' },
        { label: 'Global Hub Locations', path: '/locations' },
      ],
      footerLink: { label: 'ALL TRACKING SERVICES', action: 'home' },
    },
    {
      id: 'support',
      label: 'Support',
      items: [
        { label: 'Customs Tools & Compliance', path: '/customs' },
        { label: 'Locations & Superhubs', path: '/locations' },
        { label: 'FAQs & Trade Documents', path: '/customs' },
      ],
      footerLink: { label: 'CUSTOMER SUPPORT', path: '/customs' },
    },
    {
      id: 'account',
      label: 'Account',
      items: customerProfile
        ? [
            { label: `My Account (${customerProfile.fullName})`, path: '/account' },
            { label: 'Manage Delivery Preferences', path: '/delivery' },
            { label: 'Sign Out', action: 'logout' },
          ]
        : [
            { label: 'Log In to Portal', action: 'signin' },
            { label: 'Create a FedEx Account', action: 'signup' },
            { label: 'Billing & Shipping Rates', path: '/rates' },
          ],
      footerLink: customerProfile
        ? { label: 'MY ACCOUNT OVERVIEW', path: '/account' }
        : { label: 'OPEN AN ACCOUNT', action: 'signup' },
    },
  ];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (desktopNavRef.current && !desktopNavRef.current.contains(e.target as Node)) {
        setDesktopGroup(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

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

  const handleOpenAuth = (mode: 'signin' | 'signup' | 'account') => {
    setMobileNavOpen(false);
    setDesktopGroup(null);
    setExpandedGroup(null);
    setMenuOpen(false);
    if (mode === 'signup') {
      onNavigate('/register');
    } else if (mode === 'account') {
      onNavigate('/account');
    } else {
      onNavigate('/login');
    }
  };

  const runMenuAction = (item: { path?: string; action?: string }) => {
    setMobileNavOpen(false);
    setDesktopGroup(null);
    setExpandedGroup(null);
    if (item.action === 'signin') {
      handleOpenAuth('signin');
    } else if (item.action === 'signup') {
      handleOpenAuth('signup');
    } else if (item.action === 'logout') {
      logoutUser();
    } else if (item.action === 'home') {
      onGoHome();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (item.path) {
      onNavigate(item.path);
    }
  };

  const handleHeaderSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = headerSearch.trim().toUpperCase();
    if (!clean) return;
    setHeaderSearch('');
    setMobileNavOpen(false);
    setDesktopSearchOpen(false);
    onTrackNumber(clean);
  };

  return (
    <>
      {/* Official FedEx Solid Purple Header Bar */}
      <header className="bg-[#4D148C] sticky top-0 z-50 text-white font-sans pt-[env(safe-area-inset-top)] print:hidden shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Official FedEx Logistics Logo */}
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              setDesktopGroup(null);
              onGoHome();
            }}
            className="flex items-center text-left focus:outline-none cursor-pointer shrink-0 min-h-[40px]"
            aria-label="FedEx Logistics Home"
          >
            <img
              src="/fedex-logo-white.svg"
              alt="FedEx Logistics"
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </button>

          {/* Desktop Official Accordion-Style Dropdown Navigation */}
          <nav
            ref={desktopNavRef}
            className="hidden lg:flex items-center h-full gap-1"
            aria-label="Primary navigation"
          >
            {MENU_GROUPS.map((group) => {
              const isOpen = desktopGroup === group.id;
              return (
                <div key={group.id} className="relative h-full flex items-center">
                  <button
                    type="button"
                    onClick={() => setDesktopGroup(isOpen ? null : group.id)}
                    className={`h-full px-4 text-[14px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      isOpen
                        ? 'text-white bg-[#3B0F6E] border-b-[3px] border-[#FF6200]'
                        : 'text-white/95 hover:text-white border-b-[3px] border-transparent hover:border-[#FF6200]'
                    }`}
                  >
                    <span>{group.label}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 stroke-[2]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 stroke-[2]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full w-64 bg-white text-[#333333] border border-[#E5E7EB] shadow-xl z-50">
                      <div className="divide-y divide-[#E5E7EB]">
                        {group.items.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => runMenuAction(item)}
                            className="w-full px-5 py-3.5 text-left text-[14px] font-normal text-[#333333] hover:bg-[#F7F7F7] hover:text-[#4D148C] transition-colors cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => runMenuAction(group.footerLink)}
                          className="w-full px-5 py-3.5 text-left text-[12px] font-bold uppercase tracking-[0.06em] text-[#007AB7] hover:bg-[#F0F7FB] transition-colors cursor-pointer"
                        >
                          {group.footerLink.label}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Controls: Desktop Sign In + Search / Mobile Account Circle + Classic 3-Bar Hamburger */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Desktop Account Button */}
            <div className="hidden lg:flex items-center gap-2">
              {customerProfile ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 px-3 py-2 text-[14px] font-medium text-white hover:text-[#FF8C42] transition-colors cursor-pointer"
                  >
                    <UserCircle2 className="w-6 h-6 stroke-[1.5]" />
                    <span className="max-w-[120px] truncate">{customerProfile.fullName}</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5E7EB] shadow-xl p-2 z-50 text-[#333333]">
                      <div className="px-3 py-2 border-b border-[#E5E7EB]">
                        <div className="text-sm font-bold text-[#1F2937] truncate">
                          {customerProfile.fullName}
                        </div>
                        <div className="text-xs text-[#595959] truncate">
                          {customerProfile.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate('/account');
                        }}
                        className="w-full mt-1 px-3 py-2.5 text-left text-xs font-bold text-[#333333] hover:bg-[#F7F7F7] flex items-center gap-2 cursor-pointer"
                      >
                        <UserCircle2 className="w-4 h-4 text-[#4D148C]" />
                        <span>My Account</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          logoutUser();
                          setMenuOpen(false);
                        }}
                        className="w-full px-3 py-2.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleOpenAuth('signin')}
                  className="flex items-center gap-2 px-3 py-2 text-[14px] font-medium text-white hover:text-[#FF8C42] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Sign Up or Log In</span>
                  <UserCircle2 className="w-6 h-6 stroke-[1.5]" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setDesktopSearchOpen((v) => !v)}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-[#FF8C42] transition-colors cursor-pointer"
                aria-label="Toggle tracking search"
              >
                <Search className="w-5 h-5 stroke-[1.75]" />
              </button>
            </div>

            {/* Mobile/Tablet Circular White Profile Icon (Matches Official fedex.com Screenshot) */}
            <button
              type="button"
              onClick={() => handleOpenAuth(customerProfile ? 'account' : 'signin')}
              className="lg:hidden w-11 h-11 flex items-center justify-center text-white hover:text-[#FF8C42] transition-colors cursor-pointer"
              aria-label={customerProfile ? 'Account' : 'Sign in or create account'}
            >
              <UserCircle2 className="w-7 h-7 stroke-[1.35]" />
            </button>

            {/* Classic Original Bare 3-Line Hamburger Icon (Mobile/Tablet) */}
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen((prev) => {
                  if (prev) setExpandedGroup(null);
                  return !prev;
                });
              }}
              className="lg:hidden relative w-11 h-11 -mr-1.5 flex items-center justify-center text-white focus:outline-none cursor-pointer shrink-0"
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
            >
              <span className="relative w-6 h-[18px] block">
                <span
                  className={`absolute left-0 block h-[2px] w-6 bg-white transition-all duration-200 ${
                    mobileNavOpen ? 'top-[8px] rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute left-0 top-[8px] block h-[2px] w-6 bg-white transition-all duration-150 ${
                    mobileNavOpen ? 'opacity-0 scale-x-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`absolute left-0 block h-[2px] w-6 bg-white transition-all duration-200 ${
                    mobileNavOpen ? 'top-[8px] -rotate-45' : 'top-[16px]'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Toggleable Purple Search Bar */}
        {desktopSearchOpen && (
          <div className="hidden lg:block bg-[#4D148C] border-t border-white/25">
            <form
              onSubmit={handleHeaderSearchSubmit}
              className="max-w-7xl mx-auto px-8 flex items-stretch"
            >
              <input
                type="text"
                autoComplete="off"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search or Tracking Numbers"
                aria-label="Search or Tracking Numbers"
                autoFocus
                className="flex-1 h-14 bg-transparent text-white placeholder-white/80 italic text-base focus:outline-none tracking-wide"
              />
              <button
                type="submit"
                className="w-16 h-14 border-l border-white/25 flex items-center justify-center text-white hover:bg-[#3B0F6E] transition-colors cursor-pointer"
                aria-label="Search tracking number"
              >
                <Search className="w-6 h-6 stroke-[1.6]" />
              </button>
            </form>
          </div>
        )}

        {/* Official fedex.com Full-Width Mobile Accordion Menu (Matches Screenshots 1, 2, 4, 7) */}
        {mobileNavOpen && (
          <div
            className="lg:hidden fixed inset-x-0 bottom-0 top-[calc(4rem+env(safe-area-inset-top))] sm:top-[calc(72px+env(safe-area-inset-top))] z-40 bg-white overflow-y-auto pb-[env(safe-area-inset-bottom)]"
            aria-label="Mobile navigation"
          >
            {/* Purple Search or Tracking Numbers Bar */}
            <form
              onSubmit={handleHeaderSearchSubmit}
              className="bg-[#4D148C] border-t border-white/30 flex items-stretch"
            >
              <input
                type="text"
                autoComplete="off"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search or Tracking Numbers"
                aria-label="Search or Tracking Numbers"
                className="flex-1 h-14 px-5 bg-transparent text-white placeholder-white/85 italic text-[16px] focus:outline-none"
              />
              <button
                type="submit"
                className="w-16 h-14 border-l border-white/40 flex items-center justify-center text-white hover:bg-[#3B0F6E] transition-colors cursor-pointer shrink-0"
                aria-label="Search tracking number"
              >
                <Search className="w-6 h-6 stroke-[1.6]" />
              </button>
            </form>

            {/* Clean White Accordion Menu Sections */}
            <div className="divide-y divide-[#E5E7EB] border-b border-[#E5E7EB]">
              {MENU_GROUPS.map((group) => {
                const isExpanded = expandedGroup === group.id;
                return (
                  <div key={group.id}>
                    <button
                      type="button"
                      onClick={() => setExpandedGroup(isExpanded ? null : group.id)}
                      className={`w-full px-6 py-4 text-left text-[16px] flex items-center gap-2 transition-colors cursor-pointer ${
                        isExpanded
                          ? 'bg-[#4D148C] text-white font-medium'
                          : 'bg-white text-[#333333] font-normal hover:bg-[#F7F7F7]'
                      }`}
                    >
                      <span className={isExpanded ? 'underline underline-offset-4' : ''}>
                        {group.label}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 stroke-[2]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 stroke-[2]" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="bg-white divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
                        {group.items.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => runMenuAction(item)}
                            className="w-full px-5 py-4 text-left text-[15px] font-normal text-[#333333] hover:bg-[#F7F7F7] active:bg-[#F3EEF9] transition-colors cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => runMenuAction(group.footerLink)}
                          className="w-full px-5 py-4 text-left text-[14px] font-extrabold uppercase tracking-[0.04em] text-[#007AB7] hover:bg-[#F0F7FB] transition-colors cursor-pointer"
                        >
                          {group.footerLink.label}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </header>
    </>
  );
};
