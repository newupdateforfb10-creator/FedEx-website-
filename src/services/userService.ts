import { apiRequest } from './api';
import { CustomerProfile } from '../types';

export async function getAllCustomers(): Promise<CustomerProfile[]> {
  const data = await apiRequest<{ customers: CustomerProfile[] }>('/api/customers');
  return data.customers || [];
}

export function subscribeToCustomers(
  onUpdate: (customers: CustomerProfile[]) => void,
  onError?: (err: Error) => void,
  intervalMs = 8000
): () => void {
  let active = true;
  let timer: number | undefined;

  const poll = async () => {
    if (!active) return;
    if (typeof document !== 'undefined' && document.hidden) {
      timer = window.setTimeout(poll, intervalMs);
      return;
    }
    try {
      const customers = await getAllCustomers();
      if (active) onUpdate(customers);
    } catch (err) {
      if (active && onError && err instanceof Error) onError(err);
    } finally {
      if (active) {
        timer = window.setTimeout(poll, intervalMs);
      }
    }
  };

  poll();

  return () => {
    active = false;
    if (timer !== undefined) window.clearTimeout(timer);
  };
}

export async function updateCustomerStatus(
  uid: string,
  status: CustomerProfile['status']
): Promise<CustomerProfile> {
  const data = await apiRequest<{ customer: CustomerProfile }>(`/api/customers/${encodeURIComponent(uid)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data.customer;
}

export async function updateCustomerNotes(uid: string, notes: string): Promise<CustomerProfile> {
  const data = await apiRequest<{ customer: CustomerProfile }>(`/api/customers/${encodeURIComponent(uid)}`, {
    method: 'PATCH',
    body: JSON.stringify({ notes }),
  });
  return data.customer;
}

export async function createCustomerByAdmin(payload: {
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  status?: CustomerProfile['status'];
  notes?: string;
}): Promise<CustomerProfile> {
  const data = await apiRequest<{ customer: CustomerProfile }>('/api/customers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.customer;
}
