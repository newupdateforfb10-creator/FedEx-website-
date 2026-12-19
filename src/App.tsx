/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CustomerTracking } from './components/CustomerTracking';
import { TrackingResultsPage } from './components/TrackingResultsPage';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminSidebar } from './components/admin/AdminSidebar';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ShipmentList } from './components/admin/ShipmentList';
import { CreateShipment } from './components/admin/CreateShipment';
import { ShipmentDetail } from './components/admin/ShipmentDetail';
import { CustomerManagement } from './components/admin/CustomerManagement';
import { AdminSupportChat } from './components/admin/AdminSupportChat';
import { AdminSettings } from './components/admin/AdminSettings';
import { AdminAccounts } from './components/admin/AdminAccounts';
import { PickupRequests } from './components/admin/PickupRequests';
import { LiveChatWidget } from './components/customer/LiveChatWidget';
import { ResolvedAdminPanel, Shipment } from './types';
import {
  subscribeToAllShipments,
  getAllShipments,
  seedSampleShipments,
} from './services/shipmentService';
import { resolveAdminPanel } from './services/adminService';

const VALID_ADMIN_TABS = new Set([
  'dashboard',
  'shipments',
  'create',
  'detail',
  'pickups',
  'customers',
  'chat',
  'admins',
  'settings',
]);

function normalizePath(p: string): string {
  if (!p) return '/';
  const cleaned = p.startsWith('/') ? p : `/${p}`;
  return cleaned.length > 1 ? cleaned.replace(/\/+$/, '') : cleaned;
}

function getFirstSegment(pathname: string): string {
  const norm = normalizePath(pathname);
  if (norm === '/') return '';
  return norm.slice(1).split('/')[0] || '';
}

function parseAdminRoute(
  pathname: string,
  adminBasePath: string
): { isAdminRoute: boolean; tab: string; shipmentId: string | null } {
  const norm = normalizePath(pathname).toLowerCase();
  const base = normalizePath(adminBasePath).toLowerCase();

  if (norm === base || norm.startsWith(`${base}/`)) {
    const sub = norm.slice(base.length).replace(/^\/+/, '');
    if (!sub) return { isAdminRoute: true, tab: 'dashboard', shipmentId: null };

    const parts = pathname.slice(normalizePath(adminBasePath).length).replace(/^\/+/, '').split('/');
    const first = (parts[0] || 'dashboard').toLowerCase();

    if (first === 'shipments' && parts[1]) {
      if (parts[1].toLowerCase() === 'create') {
        return { isAdminRoute: true, tab: 'create', shipmentId: null };
      }
      return { isAdminRoute: true, tab: 'detail', shipmentId: parts[1] };
    }
    if (VALID_ADMIN_TABS.has(first)) {
      return { isAdminRoute: true, tab: first, shipmentId: null };
    }
    return { isAdminRoute: true, tab: 'dashboard', shipmentId: null };
  }

  return { isAdminRoute: false, tab: 'dashboard', shipmentId: null };
}

function parseCustomerTrackingFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  const queryTrk = params.get('tracking');
  if (queryTrk) return queryTrk.trim().toUpperCase();

  const path = window.location.pathname || '';
  const match = path.match(/^\/track\/([^/?#]+)/i);
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1]).trim().toUpperCase();
    } catch {
      return match[1].trim().toUpperCase();
    }
  }
  return '';
}

function MainAppContent() {
  const { appConfig, adminUser, isAdmin, isSuperAdmin, adminAuthReady } = useAuth();
  const superAdminBasePath = normalizePath(appConfig.adminPath || '/FedEx-Admin');

  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [customerTrackingNum, setCustomerTrackingNum] = useState<string>(() =>
    parseCustomerTrackingFromUrl()
  );

  const [shipments, setShipments] = useState<Shipment[]>([]);

  // Dynamic generated admin panel resolution for unknown top-level slugs (e.g., /lagos-branch-4f9c)
  const panelCacheRef = useRef<Map<string, { data: ResolvedAdminPanel; at: number }>>(new Map());
  const [resolvedPanel, setResolvedPanel] = useState<ResolvedAdminPanel | null>(null);
  const [panelChecking, setPanelChecking] = useState<boolean>(false);

  const firstSegment = getFirstSegment(currentPath);
  const lowerFirst = firstSegment.toLowerCase();
  const superRouteInfo = parseAdminRoute(currentPath, superAdminBasePath);
  const shouldProbePanel =
    Boolean(firstSegment) &&
    lowerFirst !== 'track' &&
    !superRouteInfo.isAdminRoute;

  useEffect(() => {
    let active = true;
    if (!shouldProbePanel) {
      setResolvedPanel(null);
      setPanelChecking(false);
      return;
    }

    const cached = panelCacheRef.current.get(lowerFirst);
    if (cached && Date.now() - cached.at < 5000) {
      setResolvedPanel(cached.data.exists && cached.data.type === 'admin' ? cached.data : null);
      setPanelChecking(false);
      return;
    }

    setPanelChecking(true);
    resolveAdminPanel(lowerFirst)
      .then((res) => {
        if (!active) return;
        panelCacheRef.current.set(lowerFirst, { data: res, at: Date.now() });
        setResolvedPanel(res.exists && res.type === 'admin' ? res : null);
      })
      .catch(() => {
        if (!active) return;
        setResolvedPanel(null);
      })
      .finally(() => {
        if (active) setPanelChecking(false);
      });

    return () => {
      active = false;
    };
  }, [shouldProbePanel, lowerFirst]);

  const isGeneratedPanelRoute = Boolean(
    shouldProbePanel &&
      resolvedPanel &&
      resolvedPanel.exists &&
      resolvedPanel.slug.toLowerCase() === lowerFirst
  );

  const activeBasePath = isGeneratedPanelRoute && resolvedPanel
    ? `/${resolvedPanel.slug}`
    : superAdminBasePath;

  const routeInfo = isGeneratedPanelRoute && resolvedPanel
    ? parseAdminRoute(currentPath, `/${resolvedPanel.slug}`)
    : superRouteInfo;

  const isAdminRoute = isGeneratedPanelRoute || superRouteInfo.isAdminRoute;

  // Bind generated panel sessions strictly to their matching URL slug
  const isAuthorizedForCurrentAdminRoute = isGeneratedPanelRoute
    ? Boolean(
        isAdmin &&
          resolvedPanel &&
          adminUser?.slug &&
          adminUser.slug.toLowerCase() === resolvedPanel.slug.toLowerCase()
      )
    : isAdmin;

  // Super Admin-only tabs only appear on the main Super Admin portal (never on generated links)
  const canViewSuperTabs = isSuperAdmin && !isGeneratedPanelRoute;

  // Keep admin tab synced whenever URL or resolved panel changes
  useEffect(() => {
    if (routeInfo.isAdminRoute) {
      let nextTab = routeInfo.tab;
      if ((nextTab === 'admins' || nextTab === 'settings') && adminAuthReady && !canViewSuperTabs) {
        nextTab = 'dashboard';
      }
      setAdminTab(nextTab);
      setSelectedShipmentId(routeInfo.shipmentId);
    }
  }, [routeInfo.isAdminRoute, routeInfo.tab, routeInfo.shipmentId, adminAuthReady, canViewSuperTabs]);

  const navigateTo = useCallback(
    (path: string, trackingParam?: string) => {
      const targetUrl = trackingParam
        ? `${path}?tracking=${encodeURIComponent(trackingParam)}`
        : path;
      window.history.pushState({}, '', targetUrl);
      setCurrentPath(path);
      if (trackingParam !== undefined) {
        setCustomerTrackingNum(trackingParam);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const navigateToAdminTab = useCallback(
    (tab: string, shipmentId?: string | null) => {
      if ((tab === 'admins' || tab === 'settings') && !canViewSuperTabs) {
        return;
      }
      setAdminTab(tab);
      if (tab === 'detail' && shipmentId) {
        setSelectedShipmentId(shipmentId);
        navigateTo(`${activeBasePath}/shipments/${encodeURIComponent(shipmentId)}`);
      } else if (tab === 'dashboard') {
        setSelectedShipmentId(null);
        navigateTo(activeBasePath);
      } else {
        setSelectedShipmentId(null);
        navigateTo(`${activeBasePath}/${tab}`);
      }
    },
    [activeBasePath, canViewSuperTabs, navigateTo]
  );

  // Sync browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      const trk = parseCustomerTrackingFromUrl();
      setCustomerTrackingNum(trk);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Poll shipments list ONLY while authorized on the active Admin Console or generated panel
  useEffect(() => {
    if (!isAuthorizedForCurrentAdminRoute || !isAdminRoute) return;
    const unsub = subscribeToAllShipments((list) => {
      setShipments(list);
    });
    return () => unsub();
  }, [isAuthorizedForCurrentAdminRoute, isAdminRoute]);

  const refreshShipments = useCallback(async () => {
    if (!isAuthorizedForCurrentAdminRoute) return;
    try {
      const list = await getAllShipments();
      setShipments(list);
    } catch {
      // handled silently
    }
  }, [isAuthorizedForCurrentAdminRoute]);

  // Wait briefly while resolving a dynamic panel slug or checking auth session to prevent flicker
  if ((shouldProbePanel && panelChecking) || (isAdminRoute && !adminAuthReady)) {
    return (
      <div className="min-h-screen bg-[#050505] text-neutral-300 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#FF6600] border-t-transparent animate-spin" />
          <span className="text-xs font-semibold tracking-wide text-neutral-400">
            Verifying access...
          </span>
        </div>
      </div>
    );
  }

  // Generated admin panel link -> clean passcode-only unlock screen
  if (isGeneratedPanelRoute && resolvedPanel && !isAuthorizedForCurrentAdminRoute) {
    return (
      <AdminLogin
        panelSlug={resolvedPanel.slug}
        panelName={resolvedPanel.name}
        panelSuspended={resolvedPanel.suspended}
        onSuccessLogin={() => navigateTo(`/${resolvedPanel.slug}`)}
        onBackToCustomer={() => navigateTo('/')}
      />
    );
  }

  // Main Super Admin route unauthenticated -> AdminLogin (or first-run Super Admin setup)
  if (superRouteInfo.isAdminRoute && !isAdmin) {
    return (
      <AdminLogin
        onSuccessLogin={() => navigateTo(superAdminBasePath)}
        onBackToCustomer={() => navigateTo('/')}
      />
    );
  }

  // Authenticated Admin / Generated Panel / Super Admin Console
  if (isAdminRoute && isAuthorizedForCurrentAdminRoute) {
    const headerTitle =
      adminTab === 'detail'
        ? 'Shipment Details & Dispatch'
        : adminTab === 'create'
        ? 'Create Shipment'
        : adminTab === 'shipments'
        ? 'Shipment Management Directory'
        : adminTab === 'pickups'
        ? 'Pickup Requests & Delivery Instructions'
        : adminTab === 'customers'
        ? 'Customer Directory & Accounts'
        : adminTab === 'chat'
        ? 'Live Customer Support'
        : adminTab === 'admins'
        ? 'Admin Panels & Accounts'
        : adminTab === 'settings'
        ? 'System Integrations & Settings'
        : isGeneratedPanelRoute && resolvedPanel
        ? `${resolvedPanel.name} — Dashboard`
        : 'Dashboard Overview';

    return (
      <div className="min-h-screen bg-[#050505] text-neutral-200 flex flex-col lg:flex-row font-sans">
        <AdminSidebar
          currentTab={adminTab}
          onSelectTab={(tabId) => navigateToAdminTab(tabId)}
          onLogout={() => navigateTo('/')}
        />

        <div className="flex-1 min-w-0 flex flex-col bg-[#050505]">
          <header className="hidden lg:flex bg-[#0a0a0c]/85 backdrop-blur-md border-b border-white/10 px-6 py-4 items-center justify-between sticky top-0 z-20">
            <h1 className="text-base font-bold text-white tracking-tight">{headerTitle}</h1>
            <button
              onClick={() => navigateTo('/')}
              className="px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
            >
              View Tracking Site
            </button>
          </header>

          <main className="p-3 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
            {adminTab === 'dashboard' && (
              <AdminDashboard
                shipments={shipments}
                onNavigateToTab={(tab) => navigateToAdminTab(tab)}
                onOpenShipmentDetail={(shipmentId) => navigateToAdminTab('detail', shipmentId)}
                onSeedDatabase={async () => {
                  if (!canViewSuperTabs) return;
                  await seedSampleShipments();
                  await refreshShipments();
                }}
              />
            )}

            {adminTab === 'shipments' && (
              <ShipmentList
                shipments={shipments}
                onOpenShipmentDetail={(shipmentId) => navigateToAdminTab('detail', shipmentId)}
                onCreateNewShipment={() => navigateToAdminTab('create')}
                onRefreshList={refreshShipments}
              />
            )}

            {adminTab === 'create' && (
              <CreateShipment
                onShipmentCreated={(newId) => {
                  refreshShipments();
                  navigateToAdminTab('detail', newId);
                }}
                onCancel={() => navigateToAdminTab('shipments')}
              />
            )}

            {adminTab === 'detail' && selectedShipmentId && (
              <ShipmentDetail
                shipmentId={selectedShipmentId}
                onBack={() => {
                  refreshShipments();
                  navigateToAdminTab('shipments');
                }}
                onShipmentDeleted={() => {
                  refreshShipments();
                  navigateToAdminTab('shipments');
                }}
              />
            )}

            {adminTab === 'pickups' && <PickupRequests />}

            {adminTab === 'customers' && (
              <CustomerManagement
                shipments={shipments}
                onOpenCustomerChat={(chatId) => {
                  setSelectedChatId(chatId);
                  navigateToAdminTab('chat');
                }}
              />
            )}

            {adminTab === 'chat' && <AdminSupportChat initialChatId={selectedChatId} />}

            {adminTab === 'admins' && canViewSuperTabs && <AdminAccounts />}

            {adminTab === 'settings' && canViewSuperTabs && (
              <AdminSettings onRefreshData={refreshShipments} />
            )}
          </main>
        </div>
      </div>
    );
  }

  const isTrackingResultsRoute =
    /^\/track\/[^/?#]+/i.test(currentPath) ||
    (currentPath === '/' && Boolean(new URLSearchParams(window.location.search).get('tracking')));

  // Public Customer Tracking Portal (normal clean URLs)
  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#333333] flex flex-col justify-between font-sans relative">
      <div>
        <Header
          onGoHome={() => {
            setCustomerTrackingNum('');
            navigateTo('/');
          }}
        />

        {isTrackingResultsRoute ? (
          <TrackingResultsPage
            trackingNumber={customerTrackingNum || parseCustomerTrackingFromUrl()}
            onTrackAnother={(trk) => {
              const clean = trk.trim().toUpperCase();
              if (!clean) return;
              setCustomerTrackingNum(clean);
              window.history.pushState({}, '', `/track/${encodeURIComponent(clean)}`);
              setCurrentPath(`/track/${encodeURIComponent(clean)}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackHome={() => {
              setCustomerTrackingNum('');
              navigateTo('/');
            }}
          />
        ) : (
          <CustomerTracking
            onSearchSubmitted={(trk) => {
              const clean = trk.trim().toUpperCase();
              if (!clean) return;
              setCustomerTrackingNum(clean);
              window.history.pushState({}, '', `/track/${encodeURIComponent(clean)}`);
              setCurrentPath(`/track/${encodeURIComponent(clean)}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>

      <Footer
        onGoHome={() => {
          setCustomerTrackingNum('');
          navigateTo('/');
        }}
      />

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
