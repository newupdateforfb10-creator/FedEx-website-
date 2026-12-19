import React, { useState } from 'react';
import {
  LayoutDashboard,
  PackagePlus,
  Boxes,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Users,
  Headphones,
  ShieldCheck,
  CalendarClock,
  Crown,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminSidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentTab,
  onSelectTab,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { logoutAdmin, adminUser, isSuperAdmin } = useAuth();

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'shipments', label: 'All Shipments', icon: Boxes },
    { id: 'create', label: 'Create Shipment', icon: PackagePlus },
    { id: 'pickups', label: 'Pickups & Delivery', icon: CalendarClock },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'chat', label: 'Live Support', icon: Headphones },
    ...(isSuperAdmin
      ? [
          { id: 'admins', label: 'Admin Panels', icon: ShieldCheck },
          { id: 'settings', label: 'Settings & Storage', icon: Settings },
        ]
      : []),
  ];

  const handleNavClick = (tabId: string) => {
    onSelectTab(tabId);
    setMobileOpen(false);
  };

  const handleLogoutClick = async () => {
    await logoutAdmin();
    onLogout();
  };

  const initials = (adminUser?.name || 'FX')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Mobile Top Header Bar & Quick Tabs */}
      <div className="lg:hidden sticky top-0 z-30 bg-[#0a0a0c]/95 backdrop-blur-md border-b border-purple-900/30 shadow-md pt-[env(safe-area-inset-top)]">
        <div className="px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img src="/fedex-logo-white.svg" alt="FedEx Logistics" className="h-7 w-auto object-contain shrink-0" />
            <span className="text-[11px] text-purple-300 font-bold block truncate border-l border-white/10 pl-2">
              {NAV_ITEMS.find((item) => item.id === currentTab)?.label || 'Dashboard'}
            </span>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-neutral-900 border border-white/10 text-neutral-300 hover:text-white shrink-0 cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileOpen ? <X className="w-5 h-5 text-[#FF6600]" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Horizontal Quick Switch Navigation Strip for Mobile/Tablets */}
        <div className="px-3 py-1.5 bg-[#050505] border-t border-white/5 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`shrink-0 whitespace-nowrap px-3 py-2 min-h-[36px] rounded-xl font-bold flex items-center gap-1.5 transition-all text-xs cursor-pointer ${
                  isActive
                    ? 'bg-[#FF6600] text-white shadow-md'
                    : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Backdrop overlay for mobile drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-72 max-w-[85vw] lg:w-64 bg-[#08080c] border-r border-purple-900/30 text-neutral-200 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 shrink-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] lg:pt-0 lg:pb-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto">
          {/* Sidebar Top Brand Header */}
          <div className="p-5 border-b border-purple-900/30 flex items-center justify-between">
            <div>
              <img src="/fedex-logo-white.svg" alt="FedEx Logistics" className="h-8 w-auto object-contain mb-1" />
              <span className="text-[10px] uppercase font-bold text-[#FF6600] tracking-wider block">
                {isSuperAdmin ? 'Super Admin Portal' : 'Admin Portal'}
              </span>
            </div>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden text-neutral-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links List */}
          <nav className="p-4 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-xs sm:text-sm transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FF6600] text-white font-bold shadow-lg shadow-[#FF6600]/25'
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-neutral-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Info & Logout */}
        <div className="p-4 border-t border-purple-900/30 space-y-3">
          <div className="bg-neutral-900/80 rounded-xl p-3 border border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#4D148C] text-[#FF6600] flex items-center justify-center font-bold text-xs border border-purple-500/40 shrink-0">
              {initials}
            </div>
            <div className="overflow-hidden min-w-0">
              <p className="text-xs font-bold text-neutral-100 truncate">
                {adminUser?.name || 'Administrator'}
              </p>
              <p className="text-[10px] text-neutral-400 truncate">
                {adminUser?.email && !adminUser.email.endsWith('@panel.local')
                  ? adminUser.email
                  : adminUser?.slug
                  ? `/${adminUser.slug}`
                  : ''}
              </p>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold mt-1 ${
                  isSuperAdmin ? 'text-[#FF9955]' : 'text-purple-300'
                }`}
              >
                {isSuperAdmin ? (
                  <>
                    <Crown className="w-3 h-3" /> Super Admin
                  </>
                ) : (
                  <>
                    <UserCog className="w-3 h-3" />{' '}
                    {adminUser?.accessScope === 'own' ? 'Admin (Own)' : 'Admin Panel'}
                  </>
                )}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              setMobileOpen(false);
              onLogout();
            }}
            className="lg:hidden w-full flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 border border-white/10 text-xs font-semibold transition-all cursor-pointer"
          >
            <span>View Tracking Site</span>
          </button>

          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-neutral-900 hover:bg-rose-950/50 text-neutral-400 hover:text-rose-300 border border-white/10 hover:border-rose-900 text-xs font-semibold transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
