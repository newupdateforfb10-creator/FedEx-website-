import { apiRequest } from './api';
import {
  AdminAccessScope,
  AdminAccount,
  AdminRole,
  AppConfig,
  DeliveryPreference,
  IntegrationStatus,
  PickupRequest,
  ResolvedAdminPanel,
  SupportContact,
} from '../types';

export async function fetchAppConfig(): Promise<AppConfig> {
  return apiRequest<AppConfig>('/api/config');
}

export async function resolveAdminPanel(slugOrPath: string): Promise<ResolvedAdminPanel> {
  return apiRequest<ResolvedAdminPanel>(
    `/api/panel/resolve?slug=${encodeURIComponent(slugOrPath)}`
  );
}

export async function fetchIntegrationStatus(): Promise<IntegrationStatus> {
  return apiRequest<IntegrationStatus>('/api/admin/settings/status');
}

export async function updateSupportContact(payload: {
  phone: string;
  email: string;
}): Promise<SupportContact> {
  const data = await apiRequest<{ supportContact: SupportContact }>('/api/admin/settings/contact', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.supportContact;
}

// ==========================================
// SUPER ADMIN: ADMIN PANELS & ACCOUNT MANAGEMENT
// ==========================================
export async function listAdminAccounts(): Promise<AdminAccount[]> {
  const data = await apiRequest<{ admins: AdminAccount[] }>('/api/admins');
  return data.admins || [];
}

export async function createAdminAccount(input: {
  name: string;
  email?: string;
  password?: string;
  passcode?: string;
  slug?: string;
  accessScope?: AdminAccessScope;
  role: AdminRole;
}): Promise<{ admin: AdminAccount; generatedPasscode?: string }> {
  return apiRequest<{ admin: AdminAccount; generatedPasscode?: string }>('/api/admins', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateAdminAccount(
  id: string,
  patch: {
    name?: string;
    role?: AdminRole;
    slug?: string;
    accessScope?: AdminAccessScope;
    status?: 'Active' | 'Suspended';
    password?: string;
    passcode?: string;
    regeneratePasscode?: boolean;
  }
): Promise<{ admin: AdminAccount; generatedPasscode?: string }> {
  return apiRequest<{ admin: AdminAccount; generatedPasscode?: string }>(
    `/api/admins/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }
  );
}

export async function deleteAdminAccount(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/admins/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// ==========================================
// PICKUP REQUESTS & DELIVERY PREFERENCES
// ==========================================
export async function submitPickupRequest(payload: {
  contactName: string;
  company?: string;
  email: string;
  phone?: string;
  streetAddress: string;
  city: string;
  postalCode?: string;
  country: string;
  pickupDate: string;
  timeWindow: string;
  packagesCount: number;
  totalWeightKg: number;
  instructions?: string;
}): Promise<PickupRequest> {
  const data = await apiRequest<{ pickup: PickupRequest }>('/api/pickups', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.pickup;
}

export async function listPickupRequests(): Promise<PickupRequest[]> {
  const data = await apiRequest<{ pickups: PickupRequest[] }>('/api/pickups');
  return data.pickups || [];
}

export async function updatePickupRequestStatus(
  id: string,
  status: PickupRequest['status']
): Promise<PickupRequest> {
  const data = await apiRequest<{ pickup: PickupRequest }>(`/api/pickups/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data.pickup;
}

export async function submitDeliveryPreference(payload: {
  trackingNumber: string;
  actionType: string;
  note?: string;
  deliveryTimeWindow?: string;
}): Promise<DeliveryPreference> {
  const data = await apiRequest<{ preference: DeliveryPreference }>('/api/delivery-preferences', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.preference;
}

export async function listDeliveryPreferences(): Promise<DeliveryPreference[]> {
  const data = await apiRequest<{ preferences: DeliveryPreference[] }>('/api/delivery-preferences');
  return data.preferences || [];
}

export async function updateDeliveryPreferenceStatus(
  id: string,
  status: DeliveryPreference['status']
): Promise<DeliveryPreference> {
  const data = await apiRequest<{ preference: DeliveryPreference }>(
    `/api/delivery-preferences/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
  return data.preference;
}
