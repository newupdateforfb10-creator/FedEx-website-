import { apiRequest, ApiError } from './api';
import { Shipment, TrackingEvent } from '../types';

export function generateTrackingNumber(prefix = 'FDX'): string {
  const cleanPrefix = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'FDX';
  const buf = new Uint32Array(2);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    buf[0] = Math.floor(Math.random() * 0xffffffff);
    buf[1] = Math.floor(Math.random() * 0xffffffff);
  }
  const high = (buf[0] % 900_000) + 100_000;
  const low = String(buf[1] % 1_000_000).padStart(6, '0');
  return `${cleanPrefix}${high}${low}`;
}

export async function requestUniqueTrackingNumber(): Promise<string> {
  const data = await apiRequest<{ trackingNumber: string }>('/api/admin/tracking/generate', {
    method: 'POST',
  });
  return data.trackingNumber;
}

export async function getShipmentByTrackingNumber(trackingNumber: string): Promise<Shipment | null> {
  const clean = trackingNumber.trim().toUpperCase();
  if (!clean) return null;
  try {
    const data = await apiRequest<{ shipment: Shipment }>(`/api/track/${encodeURIComponent(clean)}`);
    return data.shipment || null;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export function subscribeToShipmentTracking(
  trackingNumber: string,
  onUpdate: (shipment: Shipment | null) => void,
  onError?: (err: Error) => void,
  intervalMs = 5000
): () => void {
  const clean = trackingNumber.trim().toUpperCase();
  if (!clean) {
    onUpdate(null);
    return () => {};
  }

  let active = true;
  let timer: number | undefined;

  const poll = async () => {
    if (!active) return;
    if (typeof document !== 'undefined' && document.hidden) {
      timer = window.setTimeout(poll, intervalMs);
      return;
    }
    try {
      const shipment = await getShipmentByTrackingNumber(clean);
      if (active) onUpdate(shipment);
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

export async function getAllShipments(): Promise<Shipment[]> {
  const data = await apiRequest<{ shipments: Shipment[] }>('/api/shipments');
  return data.shipments || [];
}

export function subscribeToAllShipments(
  onUpdate: (shipments: Shipment[]) => void,
  onError?: (err: Error) => void,
  intervalMs = 6000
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
      const list = await getAllShipments();
      if (active) onUpdate(list);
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

export async function getShipmentById(id: string): Promise<Shipment | null> {
  try {
    const data = await apiRequest<{ shipment: Shipment }>(`/api/shipments/${encodeURIComponent(id)}`);
    return data.shipment || null;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function createShipment(
  shipmentData: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt' | 'history'>
): Promise<Shipment> {
  const data = await apiRequest<{ shipment: Shipment }>('/api/shipments', {
    method: 'POST',
    body: JSON.stringify(shipmentData),
  });
  return data.shipment;
}

export async function updateShipment(id: string, updates: Partial<Shipment>): Promise<Shipment> {
  const data = await apiRequest<{ shipment: Shipment }>(`/api/shipments/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return data.shipment;
}

export async function deleteShipment(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/shipments/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function addTrackingEvent(
  shipmentId: string,
  event: Omit<TrackingEvent, 'id' | 'date' | 'time'> & { timestamp?: string }
): Promise<{ shipment: Shipment; event: TrackingEvent }> {
  return apiRequest<{ shipment: Shipment; event: TrackingEvent }>(
    `/api/shipments/${encodeURIComponent(shipmentId)}/events`,
    {
      method: 'POST',
      body: JSON.stringify(event),
    }
  );
}

export async function seedSampleShipments(): Promise<{ added: number; skipped: number }> {
  return apiRequest<{ added: number; skipped: number }>('/api/admin/seed', {
    method: 'POST',
  });
}

export async function uploadShipmentImage(
  imageDataUrl: string,
  folder = 'shipments'
): Promise<{ url: string; publicId: string; provider: 'cloudinary' | 'inline' }> {
  return apiRequest<{ url: string; publicId: string; provider: 'cloudinary' | 'inline' }>('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ imageDataUrl, folder }),
  });
}

export async function updateShipmentAndAddEvent(
  shipmentId: string,
  shipmentPatch: Partial<Shipment>,
  eventInput: {
    status: Shipment['currentStatus'];
    location: string;
    description: string;
    timestamp?: string;
    dateTime?: string;
    note?: string;
    image?: string;
  }
): Promise<Shipment> {
  await updateShipment(shipmentId, shipmentPatch);
  const result = await addTrackingEvent(shipmentId, {
    status: eventInput.status,
    location: eventInput.location,
    description: eventInput.description,
    timestamp: eventInput.timestamp || eventInput.dateTime,
    note: eventInput.note,
    image: eventInput.image,
  });
  return result.shipment;
}

export function calculateDashboardStats(shipments: Shipment[]) {
  const totalShipments = shipments.length;
  let inTransit = 0;
  let delivered = 0;
  let pending = 0;
  let delayed = 0;

  for (const s of shipments) {
    if (s.currentStatus === 'Delivered') {
      delivered++;
    } else if (
      s.currentStatus === 'In Transit' ||
      s.currentStatus === 'Picked Up' ||
      s.currentStatus === 'Arrived at Facility' ||
      s.currentStatus === 'Departed Facility' ||
      s.currentStatus === 'Customs Clearance' ||
      s.currentStatus === 'Out for Delivery'
    ) {
      inTransit++;
    } else if (
      s.currentStatus === 'On Hold' ||
      s.currentStatus === 'Delayed' ||
      s.currentStatus === 'Exception'
    ) {
      delayed++;
    } else {
      pending++;
    }
  }

  return { totalShipments, inTransit, delivered, pending, delayed };
}

export function formatDateTime(iso: string | undefined): { date: string; time: string } {
  if (!iso) return { date: '—', time: '' };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: iso, time: '' };
  return {
    date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
  };
}

