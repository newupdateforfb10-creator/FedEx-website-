/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CustomerTracking } from './components/CustomerTracking';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminSidebar } from './components/admin/AdminSidebar';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ShipmentList } from './components/admin/ShipmentList';
import { CreateShipment } from './components/admin/CreateShipment';
import { ShipmentDetail } from './components/admin/ShipmentDetail';
import { CustomerManagement } from './components/admin/CustomerManagement';
import { AdminSupportChat } from './components/admin/AdminSupportChat';
import { AdminSettings } from './components/admin/AdminSettings';
import { LiveChatWidget } from './components/customer/LiveChatWidget';
import { Shipment } from './types';
import {
  subscribeToAllShipments,
  seedDatabaseIfEmpty
} from './services/shipmentService';

function MainAppContent() {
  const { isAdmin } = useAuth();

  // Current URL path simulation or real browser history
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  // Helper to extract active admin tab from URL
  const getDerivedAdminTab = (path: string) => {
    if (path.includes('/admin/')) {
      const sub = path.split('/admin/')[1]?.split('/')[0];
      if (sub) return sub;
    }
    return 'dashboard';
  };

  // Admin sub-tab state: 'dashboard' | 'shipments' | 'create' | 'detail' | 'customers' | 'chat' | 'updates' | 'settings'
  const [adminTab, setAdminTab] = useState<string>(() => {
    return getDerivedAdminTab(window.location.pathname || '/');
  });
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(() => {
    const path = window.location.pathname || '';
    if (path.includes('/admin/shipments/')) {
      return path.split('/admin/shipments/')[1] || null;
    }
    return null;
  });
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  // Customer tracking query state
  const [customerTrackingNum, setCustomerTrackingNum] = useState<string>('');

  // Real-time shipments state for Admin
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loadingShipments, setLoadingShipments] = useState(false);

  // Sync window location
  const navigateTo = (path: string, searchParam?: string) => {
    window.history.pushState({}, '', searchParam ? `${path}?tracking=${searchParam}` : path);
    setCurrentPath(path);
    if (path.includes('/admin/')) {
      setAdminTab(getDerivedAdminTab(path));
    }
    if (searchParam) {
      setCustomerTrackingNum(searchParam);
    }
  };

  // Listen to browser popstate (back/forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      const newPath = window.location.pathname || '/';
      setCurrentPath(newPath);
      if (newPath.includes('/admin/')) {
        setAdminTab(getDerivedAdminTab(newPath));
      }
      const params = new URLSearchParams(window.location.search);
      const trk = params.get('tracking');
      if (trk) setCustomerTrackingNum(trk);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Parse initial query params on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const trk = params.get('tracking');
    if (trk) setCustomerTrackingNum(trk);
  }, []);

  // Initial seed check & Real-time subscription to all shipments
  useEffect(() => {
    // Check if initial seeding needed
    seedDatabaseIfEmpty().then((seeded) => {
      if (seeded) console.log('Sample database seeded.');
    });

    setLoadingShipments(true);
    const unsub = subscribeToAllShipments(
      (updatedList) => {
        setShipments(updatedList);
        setLoadingShipments(false);
      },
      (err) => {
        console.error('Error in all shipments subscription:', err);
        setLoadingShipments(false);
      }
    );

    return () => unsub();
  }, []);

  // Determine view rendering for FedEx Admin (accessible via /FedEx-Admin or /admin or ?FedEx-Admin or #FedEx-Admin)
  const lowerPath = currentPath.toLowerCase();
  const lowerSearch = typeof window !== 'undefined' ? window.location.search.toLowerCase() : '';
  const lowerHash = typeof window !== 'undefined' ? window.location.hash.toLowerCase() : '';

  const isAdminPath =
    lowerPath.includes('fedex-admin') ||
    lowerPath.startsWith('/admin') ||
    lowerSearch.includes('fedex-admin') ||
    lowerHash.includes('fedex-admin');

  // If accessing FedEx-Admin route without admin auth, show Admin Login
  if (isAdminPath && !isAdmin) {
    return (
      <AdminLogin
        onSuccessLogin={() => navigateTo('/FedEx-Admin')}
        onBackToCustomer={() => navigateTo('/')}
      />
    );
  }

  // Render Admin Control Panel layout if authenticated and on FedEx-Admin route
  if (isAdminPath && isAdmin) {
    return (
      <div className="min-h-screen bg-[#050505] text-neutral-200 flex flex-col lg:flex-row font-sans">
        {/* Admin Navigation Sidebar */}
        <AdminSidebar
          currentTab={adminTab}
          onSelectTab={(tabId) => {
            setAdminTab(tabId);
            if (tabId !== 'detail') setSelectedShipmentId(null);
            navigateTo(`/admin/${tabId}`);
          }}
          onLogout={() => {
            navigateTo('/');
          }}
        />

        {/* Admin Content Canvas */}
        <div className="flex-1 min-w-0 flex flex-col bg-[#050505]">
          {/* Top Admin Header Bar (Desktop View) */}
          <header className="hidden lg:flex bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/10 px-6 py-4 items-center justify-between sticky top-0 z-20">
            <div>
              <h1 className="text-base font-bold text-white capitalize tracking-tight">
                {adminTab === 'detail'
                  ? 'Shipment Details & Live Dispatch'
                  : adminTab === 'create'
                  ? 'Create Shipment'
                  : adminTab === 'shipments'
                  ? 'Shipment Management Directory'
                  : adminTab === 'customers'
                  ? 'Customer Directory & Accounts'
                  : adminTab === 'chat'
                  ? 'Live Customer Support Chat'
                  : adminTab === 'settings'
                  ? 'Admin Settings & Seeder'
                  : 'Dashboard Overview'}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigateTo('/')}
                className="px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Customer Tracking View
              </button>
            </div>
          </header>

          <main className="p-3 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
            {adminTab === 'dashboard' && (
              <AdminDashboard
                shipments={shipments}
                onNavigateToTab={(tab) => {
                  setAdminTab(tab);
                  navigateTo(`/admin/${tab}`);
                }}
                onOpenShipmentDetail={(shipmentId) => {
                  setSelectedShipmentId(shipmentId);
                  setAdminTab('detail');
                  navigateTo(`/admin/shipments/${shipmentId}`);
                }}
                onSeedDatabase={() => seedDatabaseIfEmpty()}
              />
            )}

            {adminTab === 'shipments' && (
              <ShipmentList
                shipments={shipments}
                onOpenShipmentDetail={(shipmentId) => {
                  setSelectedShipmentId(shipmentId);
                  setAdminTab('detail');
                  navigateTo(`/admin/shipments/${shipmentId}`);
                }}
                onCreateNewShipment={() => {
                  setAdminTab('create');
                  navigateTo('/admin/shipments/create');
                }}
              />
            )}

            {adminTab === 'create' && (
              <CreateShipment
                onShipmentCreated={(newId) => {
                  setSelectedShipmentId(newId);
                  setAdminTab('detail');
                  navigateTo(`/admin/shipments/${newId}`);
                }}
                onCancel={() => {
                  setAdminTab('shipments');
                  navigateTo('/admin/shipments');
                }}
              />
            )}

            {adminTab === 'detail' && selectedShipmentId && (
              <ShipmentDetail
                shipmentId={selectedShipmentId}
                onBack={() => {
                  setAdminTab('shipments');
                  navigateTo('/admin/shipments');
                }}
                onShipmentDeleted={() => {
                  setAdminTab('shipments');
                  navigateTo('/admin/shipments');
                }}
              />
            )}

            {adminTab === 'customers' && (
              <CustomerManagement
                shipments={shipments}
                onOpenCustomerChat={(chatId) => {
                  setSelectedChatId(chatId);
                  setAdminTab('chat');
                  navigateTo('/admin/chat');
                }}
              />
            )}

            {adminTab === 'chat' && (
              <AdminSupportChat initialChatId={selectedChatId} />
            )}

            {(adminTab === 'settings' || adminTab === 'updates') && (
              <AdminSettings
                onRefreshData={() => {
                  // Trigger refresh if needed
                }}
              />
            )}
          </main>
        </div>
      </div>
    );
  }

  // Default View: Customer Tracking Panel
  return (
    <div className="min-h-screen bg-[#050505] text-neutral-200 flex flex-col justify-between font-sans relative">
      <div>
        <Header
          currentPath={currentPath}
          onGoHome={() => navigateTo('/')}
          onGoToAdmin={() => navigateTo('/FedEx-Admin')}
        />

        <CustomerTracking
          initialTrackingNumber={customerTrackingNum}
          onSearchSubmitted={(trk) => {
            setCustomerTrackingNum(trk);
          }}
        />
      </div>

      <Footer
        onGoHome={() => navigateTo('/')}
        onGoToAdmin={() => navigateTo('/FedEx-Admin')}
      />

      {/* Floating Live Chat Support Widget for Customers */}
      <LiveChatWidget />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
