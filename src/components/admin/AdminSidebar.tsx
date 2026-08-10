import React, { useState } from 'react';
import {
  LayoutDashboard,
  PackagePlus,
  Boxes,
  RefreshCw,
  Settings,
  LogOut,
  Package,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
  Truck,
  Users,
  Headphones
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
  onLogout
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { logoutAdmin } = useAuth();

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'shipments', label: 'All Shipments', icon: Boxes },
    { id: 'create', label: 'Create Shipment', icon: PackagePlus },
    { id: 'customers', label: 'Customer Accounts', icon: Users },
    { id: 'chat', label: 'Live Support Chat', icon: Headphones },
    { id: 'updates', label: 'Live Updates', icon: RefreshCw },
    { id: 'settings', label: 'Settings & Seeds', icon: Settings }
  ];

  const handleNavClick = (tabId: string) => {
    onSelectTab(tabId);
    setMobileOpen(false);
  };

  const handleLogoutClick = async () => {
    await logoutAdmin();
    onLogout();
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden bg-[#0a0a0c] text-white px-4 py-3 border-b border-purple-900/30 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#4D148C] flex items-center justify-center text-white font-bold">
            <Truck className="w-4 h-4 text-[#FF6600]" />
          </div>
          <span className="font-bold text-sm tracking-tight text-white">
            <span className="text-[#a855f7]">Fed</span><span className="text-[#FF6600]">Ex</span> Logistics Admin
          </span>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg bg-neutral-900 border border-white/10 text-neutral-300 hover:text-white"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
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
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-64 bg-[#08080c] border-r border-purple-900/30 text-neutral-200 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Sidebar Top Brand Header */}
          <div className="p-6 border-b border-purple-900/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4D148C] to-[#2e0b54] flex items-center justify-center text-white shadow-md border border-purple-500/30">
                <ShieldCheck className="w-5 h-5 text-[#FF6600]" />
              </div>
              <div>
                <h2 className="font-black text-white text-base tracking-tight leading-none">
                  <span className="text-[#a855f7]">Fed</span><span className="text-[#FF6600]">Ex</span> Admin
                </h2>
                <span className="text-[10px] uppercase font-bold text-[#FF6600] tracking-wider">
                  Dispatch Portal
                </span>
              </div>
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
            <div className="w-8 h-8 rounded-full bg-[#4D148C] text-[#FF6600] flex items-center justify-center font-bold text-xs border border-purple-500/40">
              FX
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-neutral-200 truncate">FedEx Dispatch Officer</p>
              <p className="text-[10px] text-neutral-400 truncate">officer@fedex-logistics.com</p>
            </div>
          </div>

          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-rose-950/50 text-neutral-400 hover:text-rose-300 border border-white/10 hover:border-rose-900 text-xs font-semibold transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Sign Out Admin</span>
          </button>
        </div>
      </aside>
    </>
  );
};

