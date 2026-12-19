import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AdminAccount, AdminUser, CustomerProfile, AppConfig, SupportContact } from '../types';
import { apiRequest } from '../services/api';

interface AdminAuthStatusResponse {
  needsSetup: boolean;
  envAuthEnabled: boolean;
  passcodeModeEnabled: boolean;
  authenticated: boolean;
  admin: AdminAccount | null;
}

interface AuthContextType {
  appConfig: AppConfig;
  adminUser: AdminUser | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  needsAdminSetup: boolean;
  passcodeModeEnabled: boolean;
  customerProfile: CustomerProfile | null;
  isCustomer: boolean;
  loading: boolean;
  adminAuthReady: boolean;
  loginAdminWithCredentials: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginAdminWithPasscode: (passcode: string) => Promise<{ success: boolean; error?: string }>;
  loginAdminPanel: (slug: string, passcode: string) => Promise<{ success: boolean; error?: string }>;
  setupSuperAdmin: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  refreshAdminAuth: () => Promise<void>;
  signUpCustomer: (
    fullName: string,
    email: string,
    password: string,
    phone?: string,
    company?: string,
    address?: string
  ) => Promise<{ success: boolean; error?: string }>;
  loginCustomer: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logoutUser: () => Promise<void>;
  updateAppSupportContact: (next: SupportContact) => void;
}

const DEFAULT_SUPPORT_CONTACT: SupportContact = {
  phone: '1-800-GO-FEDEX',
  email: 'support@fedex-logistics.com',
};

const DEFAULT_CONFIG: AppConfig = {
  adminPath: '/FedEx-Admin',
  storageMode: 'memory',
  cloudinaryEnabled: false,
  supportContact: DEFAULT_SUPPORT_CONTACT,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapAdminAccountToUser(account: AdminAccount): AdminUser {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    slug: account.slug,
    accessScope: account.accessScope || 'all',
    isAdmin: true,
    isSuperAdmin: account.role === 'super_admin',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appConfig, setAppConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [passcodeModeEnabled, setPasscodeModeEnabled] = useState(false);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminAuthReady, setAdminAuthReady] = useState(false);

  const refreshAdminAuth = useCallback(async () => {
    try {
      const status = await apiRequest<AdminAuthStatusResponse>('/api/admin/auth/status');
      setNeedsAdminSetup(Boolean(status.needsSetup));
      setPasscodeModeEnabled(Boolean(status.passcodeModeEnabled));
      if (status.authenticated && status.admin) {
        setAdminUser(mapAdminAccountToUser(status.admin));
      } else {
        setAdminUser(null);
      }
    } catch {
      setAdminUser(null);
    } finally {
      setAdminAuthReady(true);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const boot = async () => {
      try {
        const [configRes, custRes, adminRes] = await Promise.allSettled([
          apiRequest<AppConfig>('/api/config'),
          apiRequest<{ customer: CustomerProfile | null }>('/api/auth/me'),
          apiRequest<AdminAuthStatusResponse>('/api/admin/auth/status'),
        ]);

        if (!mounted) return;

        if (configRes.status === 'fulfilled' && configRes.value) {
          const incoming = configRes.value;
          setAppConfig({
            ...DEFAULT_CONFIG,
            ...incoming,
            supportContact: {
              ...DEFAULT_SUPPORT_CONTACT,
              ...(incoming.supportContact || {}),
            },
          });
        }

        if (custRes.status === 'fulfilled') {
          setCustomerProfile(custRes.value.customer || null);
        }

        if (adminRes.status === 'fulfilled') {
          setNeedsAdminSetup(Boolean(adminRes.value.needsSetup));
          setPasscodeModeEnabled(Boolean(adminRes.value.passcodeModeEnabled));
          setAdminUser(
            adminRes.value.authenticated && adminRes.value.admin
              ? mapAdminAccountToUser(adminRes.value.admin)
              : null
          );
        }
      } finally {
        if (mounted) {
          setAdminAuthReady(true);
          setLoading(false);
        }
      }
    };

    boot();
    return () => {
      mounted = false;
    };
  }, []);

  const loginAdminWithCredentials = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const data = await apiRequest<{ admin: AdminAccount }>('/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAdminUser(mapAdminAccountToUser(data.admin));
      setNeedsAdminSetup(false);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to sign in. Please check your credentials.',
      };
    }
  };

  const loginAdminWithPasscode = async (passcode: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const data = await apiRequest<{ admin: AdminAccount }>('/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ passcode }),
      });
      setAdminUser(mapAdminAccountToUser(data.admin));
      setNeedsAdminSetup(false);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Invalid access credentials.',
      };
    }
  };

  const loginAdminPanel = async (
    slug: string,
    passcode: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const data = await apiRequest<{ admin: AdminAccount }>('/api/panel/login', {
        method: 'POST',
        body: JSON.stringify({ slug, passcode }),
      });
      setAdminUser(mapAdminAccountToUser(data.admin));
      setNeedsAdminSetup(false);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Incorrect passcode for this admin panel.',
      };
    }
  };

  const setupSuperAdmin = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const data = await apiRequest<{ admin: AdminAccount }>('/api/admin/auth/setup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setAdminUser(mapAdminAccountToUser(data.admin));
      setNeedsAdminSetup(false);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Setup failed. Please try again.',
      };
    }
  };

  const logoutAdmin = async () => {
    try {
      await apiRequest('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // clear local state regardless
    }
    setAdminUser(null);
  };

  const signUpCustomer = async (
    fullName: string,
    email: string,
    password: string,
    phone?: string,
    company?: string,
    address?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const data = await apiRequest<{ customer: CustomerProfile }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password, phone, company, address }),
      });
      setCustomerProfile(data.customer);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Sign up failed. Please try again.',
      };
    }
  };

  const loginCustomer = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const data = await apiRequest<{ customer: CustomerProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setCustomerProfile(data.customer);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Invalid email or password.',
      };
    }
  };

  const logoutUser = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // clear local state regardless
    }
    setCustomerProfile(null);
  };

  const updateAppSupportContact = useCallback((next: SupportContact) => {
    setAppConfig((prev) => ({
      ...prev,
      supportContact: {
        ...DEFAULT_SUPPORT_CONTACT,
        ...next,
      },
    }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        appConfig,
        adminUser,
        isAdmin: Boolean(adminUser),
        isSuperAdmin: Boolean(adminUser?.isSuperAdmin),
        needsAdminSetup,
        passcodeModeEnabled,
        customerProfile,
        isCustomer: Boolean(customerProfile),
        loading,
        adminAuthReady,
        loginAdminWithCredentials,
        loginAdminWithPasscode,
        loginAdminPanel,
        setupSuperAdmin,
        logoutAdmin,
        refreshAdminAuth,
        signUpCustomer,
        loginCustomer,
        logoutUser,
        updateAppSupportContact,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
