import crypto from 'crypto';
import { Redis } from '@upstash/redis';
import { INITIAL_SAMPLE_SHIPMENTS } from '../src/data/seedData';
import type {
  Shipment,
  TrackingEvent,
  CustomerProfile,
  ChatMessage,
  SupportChatSession,
  PickupRequest,
  DeliveryPreference,
  AdminRole,
  AdminAccount,
  AdminAccessScope,
  SupportContact,
} from '../src/types';
import { hashPassword } from './auth';

export interface StoredCustomer extends CustomerProfile {
  passwordHash: string;
}

export interface StoredAdmin extends AdminAccount {
  passwordHash: string;
  passcodeHash?: string;
}

const RESERVED_SLUGS = new Set([
  'api',
  'track',
  'rates',
  'delivery',
  'locations',
  'hubs',
  'services',
  'pickup',
  'customs',
  'network',
  'gallery',
  'assets',
  'public',
  'static',
  'health',
  'login',
  'register',
  'account',
  'signin',
  'signup',
  'favicon',
  'fedex-admin',
  'admin',
]);

const KEYS = {
  shipments: 'fedex:shipments',
  trackingIndex: 'fedex:tracking_index',
  historyPrefix: 'fedex:history:',
  customers: 'fedex:customers',
  customerEmailIndex: 'fedex:customer_email_index',
  admins: 'fedex:admins',
  adminEmailIndex: 'fedex:admin_email_index',
  adminSlugIndex: 'fedex:admin_slug_index',
  chats: 'fedex:chats',
  chatMessagesPrefix: 'fedex:chat_messages:',
  pickups: 'fedex:pickups',
  deliveryPrefs: 'fedex:delivery_prefs',
  seeded: 'fedex:meta:seeded',
  supportContact: 'fedex:meta:support_contact',
  issuedTrackingNumbers: 'fedex:issued_tracking_numbers',
};

export const DEFAULT_SUPPORT_CONTACT: SupportContact = {
  phone: '1-800-GO-FEDEX',
  email: 'support@fedex-logistics.com',
};

// In-memory fallback store used when Upstash Redis env vars are not configured yet
const memHashes = new Map<string, Map<string, string>>();
const memStrings = new Map<string, string>();
const memSets = new Map<string, Set<string>>();

let cachedRedis: Redis | null = null;
let cachedRedisSig = '';

function getUpstashEnv() {
  return {
    url: process.env.UPSTASH_REDIS_REST_URL?.trim() || '',
    token: process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || '',
  };
}

export function isUpstashConfigured(): boolean {
  const { url, token } = getUpstashEnv();
  return Boolean(url && token);
}

function getRedis(): Redis | null {
  const { url, token } = getUpstashEnv();
  if (!url || !token) return null;
  const sig = `${url}:${token.length}`;
  if (!cachedRedis || sig !== cachedRedisSig) {
    cachedRedis = new Redis({ url, token });
    cachedRedisSig = sig;
  }
  return cachedRedis;
}

function safeParse<T>(raw: unknown): T | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object') {
    return raw as T;
  }
  return null;
}

async function hGet<T>(hashKey: string, field: string): Promise<T | null> {
  const redis = getRedis();
  if (redis) {
    const val = await redis.hget(hashKey, field);
    return safeParse<T>(val);
  }
  const map = memHashes.get(hashKey);
  if (!map) return null;
  return safeParse<T>(map.get(field));
}

async function hGetRaw(hashKey: string, field: string): Promise<string | null> {
  const redis = getRedis();
  if (redis) {
    const val = await redis.hget(hashKey, field);
    if (val === null || val === undefined) return null;
    return String(val);
  }
  const map = memHashes.get(hashKey);
  if (!map) return null;
  return map.get(field) ?? null;
}

async function hSet(hashKey: string, field: string, value: unknown): Promise<void> {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  const redis = getRedis();
  if (redis) {
    await redis.hset(hashKey, { [field]: serialized });
    return;
  }
  let map = memHashes.get(hashKey);
  if (!map) {
    map = new Map<string, string>();
    memHashes.set(hashKey, map);
  }
  map.set(field, serialized);
}

async function hDel(hashKey: string, field: string): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.hdel(hashKey, field);
    return;
  }
  const map = memHashes.get(hashKey);
  if (map) {
    map.delete(field);
  }
}

async function hGetAll<T>(hashKey: string): Promise<T[]> {
  const redis = getRedis();
  if (redis) {
    const record = await redis.hgetall<Record<string, unknown>>(hashKey);
    if (!record) return [];
    const results: T[] = [];
    for (const val of Object.values(record)) {
      const parsed = safeParse<T>(val);
      if (parsed) results.push(parsed);
    }
    return results;
  }
  const map = memHashes.get(hashKey);
  if (!map) return [];
  const results: T[] = [];
  for (const val of map.values()) {
    const parsed = safeParse<T>(val);
    if (parsed) results.push(parsed);
  }
  return results;
}

async function getJson<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  if (redis) {
    const val = await redis.get(key);
    return safeParse<T>(val);
  }
  return safeParse<T>(memStrings.get(key));
}

async function setJson(key: string, value: unknown): Promise<void> {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  const redis = getRedis();
  if (redis) {
    await redis.set(key, serialized);
    return;
  }
  memStrings.set(key, serialized);
}

async function delKey(key: string): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.del(key);
    return;
  }
  memStrings.delete(key);
}

async function sAdd(setKey: string, member: string): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    const added = await redis.sadd(setKey, member);
    return Number(added) === 1;
  }
  let set = memSets.get(setKey);
  if (!set) {
    set = new Set<string>();
    memSets.set(setKey, set);
  }
  if (set.has(member)) return false;
  set.add(member);
  return true;
}

async function sIsMember(setKey: string, member: string): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    const result = await redis.sismember(setKey, member);
    return Number(result) === 1;
  }
  const set = memSets.get(setKey);
  return set ? set.has(member) : false;
}

export async function generateUniqueTrackingNumber(prefix = 'FDX'): Promise<string> {
  const cleanPrefix = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'FDX';
  for (let attempt = 0; attempt < 25; attempt++) {
    // 12 cryptographically random digits (100000000000 .. 999999999999)
    const digits = crypto.randomInt(100_000_000_000, 1_000_000_000_000).toString();
    const candidate = `${cleanPrefix}${digits}`;
    const existingId = await hGetRaw(KEYS.trackingIndex, candidate);
    if (existingId) {
      await sAdd(KEYS.issuedTrackingNumbers, candidate);
      continue;
    }
    const reserved = await sAdd(KEYS.issuedTrackingNumbers, candidate);
    if (reserved) {
      return candidate;
    }
  }
  throw new Error('Unable to generate a unique tracking number. Please try again.');
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

export function sanitizeCustomer(c: StoredCustomer): CustomerProfile {
  const { passwordHash: _removed, ...rest } = c;
  return rest;
}

export function sanitizeAdmin(a: StoredAdmin): AdminAccount {
  const { passwordHash: _pw, passcodeHash: _pc, ...rest } = a;
  return {
    ...rest,
    accessScope: rest.accessScope || 'all',
    hasPasscode: Boolean(_pc),
  };
}

export function normalizeAdminSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

export function generateRandomSlug(label: string): string {
  const base = normalizeAdminSlug(label).slice(0, 24) || 'ops-panel';
  const rand = crypto.randomBytes(3).toString('hex');
  return `${base}-${rand}`;
}

export function generateRandomPasscode(length = 10): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

// ==========================================
// SEEDING & STATUS
// ==========================================
export async function getStorageMode(): Promise<'upstash' | 'memory'> {
  return isUpstashConfigured() ? 'upstash' : 'memory';
}

export async function pingStorage(): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return true;
  try {
    await redis.ping();
    return true;
  } catch {
    return false;
  }
}

export async function seedSampleShipments(force = false): Promise<{ added: number; skipped: number }> {
  const alreadySeeded = await getJson<string>(KEYS.seeded);
  if (alreadySeeded === '1' && !force) {
    return { added: 0, skipped: INITIAL_SAMPLE_SHIPMENTS.length };
  }

  let added = 0;
  let skipped = 0;

  for (const sample of INITIAL_SAMPLE_SHIPMENTS) {
    const cleanTracking = sample.trackingNumber.trim().toUpperCase();
    const existingId = await hGetRaw(KEYS.trackingIndex, cleanTracking);
    if (existingId) {
      skipped++;
      continue;
    }

    const id = generateId('shp');
    const now = new Date().toISOString();
    const { history = [], ...shipmentData } = sample;
    const shipment: Shipment = {
      ...shipmentData,
      id,
      trackingNumber: cleanTracking,
      createdAt: sample.createdAt || now,
      updatedAt: sample.updatedAt || now,
    };

    await hSet(KEYS.shipments, id, shipment);
    await hSet(KEYS.trackingIndex, cleanTracking, id);
    await sAdd(KEYS.issuedTrackingNumbers, cleanTracking);
    await setJson(`${KEYS.historyPrefix}${id}`, history);
    added++;
  }

  await setJson(KEYS.seeded, '1');
  return { added, skipped };
}

export async function ensureInitialSeed(): Promise<void> {
  try {
    const all = await hGetAll<Shipment>(KEYS.shipments);
    const alreadySeeded = await getJson<string>(KEYS.seeded);
    if (all.length === 0 && alreadySeeded !== '1') {
      await seedSampleShipments(false);
    }
  } catch (err) {
    console.warn('Initial seed check skipped:', err instanceof Error ? err.message : err);
  }
}

// ==========================================
// SHIPMENTS & TRACKING HISTORY
// ==========================================
export async function listShipments(ownerAdminId?: string): Promise<Shipment[]> {
  const list = await hGetAll<Shipment>(KEYS.shipments);
  const filtered = ownerAdminId
    ? list.filter((s) => s.createdByAdminId === ownerAdminId)
    : list;
  return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getShipmentHistory(shipmentId: string): Promise<TrackingEvent[]> {
  const events = await getJson<TrackingEvent[]>(`${KEYS.historyPrefix}${shipmentId}`);
  if (!Array.isArray(events)) return [];
  return [...events].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function getShipmentById(id: string): Promise<Shipment | null> {
  const shipment = await hGet<Shipment>(KEYS.shipments, id);
  if (!shipment) return null;
  const history = await getShipmentHistory(id);
  return { ...shipment, history };
}

export async function getShipmentByTracking(trackingNumber: string): Promise<Shipment | null> {
  const clean = trackingNumber.trim().toUpperCase();
  if (!clean) return null;
  let id = await hGetRaw(KEYS.trackingIndex, clean);
  if (!id) {
    // Fallback linear scan in case index drifted
    const all = await hGetAll<Shipment>(KEYS.shipments);
    const match = all.find((s) => s.trackingNumber.trim().toUpperCase() === clean);
    if (!match) return null;
    id = match.id;
    await hSet(KEYS.trackingIndex, clean, id);
  }
  return getShipmentById(id);
}

function formatDateAndTime(isoDate: string): { date: string; time: string } {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) {
    return { date: isoDate, time: '' };
  }
  const date = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const time = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return { date, time };
}

export async function createShipment(input: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt' | 'history'> & { createdBy?: string }): Promise<Shipment> {
  const rawTracking = (input.trackingNumber || '').trim().toUpperCase();
  const cleanTracking = rawTracking || (await generateUniqueTrackingNumber('FDX'));

  const existingId = await hGetRaw(KEYS.trackingIndex, cleanTracking);
  if (existingId) {
    throw new Error(`Tracking number "${cleanTracking}" already exists.`);
  }
  if (rawTracking && (await sIsMember(KEYS.issuedTrackingNumbers, cleanTracking))) {
    throw new Error(`Tracking number "${cleanTracking}" was already issued previously and cannot be reused.`);
  }

  const now = new Date().toISOString();
  const id = generateId('shp');
  const { date, time } = formatDateAndTime(now);

  const shipment: Shipment = {
    id,
    trackingNumber: cleanTracking,
    senderName: input.senderName.trim(),
    senderPhone: input.senderPhone?.trim() || '',
    senderAddress: input.senderAddress?.trim() || '',
    recipientName: input.recipientName.trim(),
    recipientPhone: input.recipientPhone?.trim() || '',
    recipientAddress: input.recipientAddress?.trim() || '',
    originCountry: input.originCountry.trim(),
    originCity: input.originCity.trim(),
    originFacility: input.originFacility?.trim() || '',
    destinationCountry: input.destinationCountry.trim(),
    destinationCity: input.destinationCity.trim(),
    destinationFacility: input.destinationFacility?.trim() || '',
    shipmentType: input.shipmentType?.trim() || 'FedEx International Priority',
    packageDescription: input.packageDescription?.trim() || '',
    weight: input.weight?.trim() || '',
    dimensions: input.dimensions?.trim() || '',
    estimatedDelivery: input.estimatedDelivery?.trim() || '',
    currentLocation: input.currentLocation?.trim() || `${input.originCity}, ${input.originCountry}`,
    currentStatus: input.currentStatus || 'Shipment Created',
    shipmentImage: input.shipmentImage || '',
    notes: input.notes?.trim() || '',
    createdAt: now,
    updatedAt: now,
    createdByAdminId: input.createdByAdminId,
  };

  const initialEvent: TrackingEvent = {
    id: generateId('evt'),
    status: shipment.currentStatus,
    location: shipment.currentLocation,
    description: `Shipment registered and scheduled from ${shipment.originCity}, ${shipment.originCountry} to ${shipment.destinationCity}, ${shipment.destinationCountry}.`,
    timestamp: now,
    date,
    time,
    note: input.notes?.trim() || undefined,
    image: shipment.shipmentImage || undefined,
  };

  await hSet(KEYS.shipments, id, shipment);
  await hSet(KEYS.trackingIndex, cleanTracking, id);
  await sAdd(KEYS.issuedTrackingNumbers, cleanTracking);
  await setJson(`${KEYS.historyPrefix}${id}`, [initialEvent]);

  return { ...shipment, history: [initialEvent] };
}

export async function updateShipment(id: string, patch: Partial<Shipment>): Promise<Shipment | null> {
  const existing = await hGet<Shipment>(KEYS.shipments, id);
  if (!existing) return null;

  let nextTracking = existing.trackingNumber;
  if (patch.trackingNumber && patch.trackingNumber.trim().toUpperCase() !== existing.trackingNumber) {
    const candidate = patch.trackingNumber.trim().toUpperCase();
    const conflictId = await hGetRaw(KEYS.trackingIndex, candidate);
    if (conflictId && conflictId !== id) {
      throw new Error(`Tracking number "${candidate}" is already assigned to another shipment.`);
    }
    if (await sIsMember(KEYS.issuedTrackingNumbers, candidate)) {
      throw new Error(`Tracking number "${candidate}" was already issued previously and cannot be reused.`);
    }
    await hDel(KEYS.trackingIndex, existing.trackingNumber);
    await hSet(KEYS.trackingIndex, candidate, id);
    await sAdd(KEYS.issuedTrackingNumbers, candidate);
    nextTracking = candidate;
  }

  const updated: Shipment = {
    ...existing,
    ...patch,
    id: existing.id,
    createdAt: existing.createdAt,
    trackingNumber: nextTracking,
    updatedAt: new Date().toISOString(),
  };
  delete updated.history;

  await hSet(KEYS.shipments, id, updated);
  const history = await getShipmentHistory(id);
  return { ...updated, history };
}

export async function deleteShipment(id: string): Promise<boolean> {
  const existing = await hGet<Shipment>(KEYS.shipments, id);
  if (!existing) return false;
  await hDel(KEYS.trackingIndex, existing.trackingNumber.trim().toUpperCase());
  await hDel(KEYS.shipments, id);
  await delKey(`${KEYS.historyPrefix}${id}`);
  return true;
}

export async function addTrackingEvent(
  shipmentId: string,
  eventInput: {
    status: Shipment['currentStatus'];
    location: string;
    description: string;
    timestamp?: string;
    note?: string;
    image?: string;
  }
): Promise<{ shipment: Shipment; event: TrackingEvent } | null> {
  const existing = await hGet<Shipment>(KEYS.shipments, shipmentId);
  if (!existing) return null;

  const timestamp = eventInput.timestamp || new Date().toISOString();
  const { date, time } = formatDateAndTime(timestamp);

  const event: TrackingEvent = {
    id: generateId('evt'),
    status: eventInput.status,
    location: eventInput.location.trim(),
    description: eventInput.description.trim(),
    timestamp,
    date,
    time,
    note: eventInput.note?.trim() || undefined,
    image: eventInput.image || undefined,
  };

  const history = await getShipmentHistory(shipmentId);
  const nextHistory = [event, ...history].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const updated: Shipment = {
    ...existing,
    currentStatus: event.status,
    currentLocation: event.location,
    updatedAt: new Date().toISOString(),
  };

  await setJson(`${KEYS.historyPrefix}${shipmentId}`, nextHistory);
  await hSet(KEYS.shipments, shipmentId, updated);

  return { shipment: { ...updated, history: nextHistory }, event };
}

// ==========================================
// ADMIN ACCOUNTS (RBAC: super_admin / admin)
// ==========================================
export async function listAdmins(): Promise<AdminAccount[]> {
  const admins = await hGetAll<StoredAdmin>(KEYS.admins);
  return admins
    .map(sanitizeAdmin)
    .sort((a, b) => {
      if (a.role !== b.role) return a.role === 'super_admin' ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
}

export async function getAdminById(id: string): Promise<StoredAdmin | null> {
  return hGet<StoredAdmin>(KEYS.admins, id);
}

export async function getAdminByEmail(email: string): Promise<StoredAdmin | null> {
  const clean = email.trim().toLowerCase();
  if (!clean) return null;
  const id = await hGetRaw(KEYS.adminEmailIndex, clean);
  if (!id) return null;
  return hGet<StoredAdmin>(KEYS.admins, id);
}

export async function getAdminBySlug(slug: string): Promise<StoredAdmin | null> {
  const clean = normalizeAdminSlug(slug);
  if (!clean) return null;
  let id = await hGetRaw(KEYS.adminSlugIndex, clean);
  if (!id) {
    // Fallback linear check in case index drifted
    const all = await hGetAll<StoredAdmin>(KEYS.admins);
    const match = all.find((a) => a.slug && normalizeAdminSlug(a.slug) === clean);
    if (!match) return null;
    id = match.id;
    await hSet(KEYS.adminSlugIndex, clean, id);
  }
  return hGet<StoredAdmin>(KEYS.admins, id);
}

export async function hasSuperAdmin(): Promise<boolean> {
  const admins = await hGetAll<StoredAdmin>(KEYS.admins);
  return admins.some((a) => a.role === 'super_admin' && a.status === 'Active');
}

export async function createAdmin(input: {
  name: string;
  email?: string;
  password?: string;
  passcode?: string;
  slug?: string;
  accessScope?: AdminAccessScope;
  role: AdminRole;
  createdBy?: string;
}): Promise<{ admin: AdminAccount; generatedPasscode?: string }> {
  const role: AdminRole = input.role === 'super_admin' ? 'super_admin' : 'admin';
  const name = input.name.trim();
  if (!name) {
    throw new Error('Panel / administrator name is required.');
  }

  // Handle unique slug for generated admin panels
  let cleanSlug: string | undefined;
  if (input.slug !== undefined && input.slug.trim()) {
    cleanSlug = normalizeAdminSlug(input.slug);
    if (cleanSlug.length < 3) {
      throw new Error('Panel link slug must be at least 3 characters.');
    }
    if (RESERVED_SLUGS.has(cleanSlug)) {
      throw new Error(`The link "/${cleanSlug}" is reserved. Please pick another.`);
    }
    const existingBySlug = await hGetRaw(KEYS.adminSlugIndex, cleanSlug);
    if (existingBySlug) {
      throw new Error(`The link "/${cleanSlug}" is already in use.`);
    }
  } else if (role === 'admin') {
    // Auto-generate a hard-to-guess unique link for every generated admin panel
    for (let i = 0; i < 6; i++) {
      const candidate = generateRandomSlug(name);
      if (!RESERVED_SLUGS.has(candidate) && !(await hGetRaw(KEYS.adminSlugIndex, candidate))) {
        cleanSlug = candidate;
        break;
      }
    }
    if (!cleanSlug) {
      cleanSlug = `panel-${crypto.randomBytes(5).toString('hex')}`;
    }
  }

  // Email is required for super_admin, optional for generated admin panels
  let cleanEmail = (input.email || '').trim().toLowerCase();
  if (role === 'super_admin') {
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('A valid email address is required for Super Admin accounts.');
    }
  } else if (!cleanEmail) {
    cleanEmail = `${cleanSlug || generateId('panel')}@panel.local`;
  }

  const existingId = await hGetRaw(KEYS.adminEmailIndex, cleanEmail);
  if (existingId) {
    throw new Error('An admin account with this email already exists.');
  }

  // Password (for super_admin) or Passcode (for generated admin panel)
  let rawPassword = (input.password || '').trim();
  let rawPasscode = (input.passcode || '').trim();
  let generatedPasscode: string | undefined;

  if (role === 'super_admin') {
    if (!rawPassword || rawPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }
  } else {
    if (!rawPasscode && !rawPassword) {
      rawPasscode = generateRandomPasscode(10);
      generatedPasscode = rawPasscode;
    } else if (rawPasscode) {
      if (rawPasscode.length < 4) {
        throw new Error('Passcode must be at least 4 characters long.');
      }
    }
    if (!rawPassword) {
      rawPassword = crypto.randomBytes(24).toString('hex');
    }
  }

  const id = generateId('adm');
  const now = new Date().toISOString();
  const record: StoredAdmin = {
    id,
    name,
    email: cleanEmail,
    role,
    slug: cleanSlug,
    accessScope: input.accessScope === 'own' ? 'own' : 'all',
    status: 'Active',
    createdAt: now,
    createdBy: input.createdBy || 'system',
    passwordHash: hashPassword(rawPassword),
    passcodeHash: rawPasscode ? hashPassword(rawPasscode) : undefined,
  };

  await hSet(KEYS.admins, id, record);
  await hSet(KEYS.adminEmailIndex, cleanEmail, id);
  if (cleanSlug) {
    await hSet(KEYS.adminSlugIndex, cleanSlug, id);
  }
  return { admin: sanitizeAdmin(record), generatedPasscode };
}

export async function updateAdmin(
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
    lastLoginAt?: string;
  }
): Promise<{ admin: AdminAccount; generatedPasscode?: string } | null> {
  const existing = await hGet<StoredAdmin>(KEYS.admins, id);
  if (!existing) return null;

  // Safeguard: never remove or suspend the last active Super Admin
  const willLoseSuper =
    existing.role === 'super_admin' &&
    existing.status === 'Active' &&
    ((patch.role && patch.role !== 'super_admin') || patch.status === 'Suspended');

  if (willLoseSuper) {
    const all = await hGetAll<StoredAdmin>(KEYS.admins);
    const activeSuperCount = all.filter((a) => a.role === 'super_admin' && a.status === 'Active').length;
    if (activeSuperCount <= 1) {
      throw new Error('Cannot demote or suspend the sole active Super Admin account.');
    }
  }

  // Handle slug rename safely
  let nextSlug = existing.slug;
  if (patch.slug !== undefined) {
    const candidate = normalizeAdminSlug(patch.slug);
    if (!candidate) {
      if (existing.slug) {
        await hDel(KEYS.adminSlugIndex, existing.slug);
      }
      nextSlug = undefined;
    } else {
      if (candidate.length < 3) {
        throw new Error('Panel link slug must be at least 3 characters.');
      }
      if (RESERVED_SLUGS.has(candidate)) {
        throw new Error(`The link "/${candidate}" is reserved. Please pick another.`);
      }
      if (candidate !== existing.slug) {
        const conflictId = await hGetRaw(KEYS.adminSlugIndex, candidate);
        if (conflictId && conflictId !== id) {
          throw new Error(`The link "/${candidate}" is already in use.`);
        }
        if (existing.slug) {
          await hDel(KEYS.adminSlugIndex, existing.slug);
        }
        await hSet(KEYS.adminSlugIndex, candidate, id);
      }
      nextSlug = candidate;
    }
  }

  if (patch.password !== undefined && patch.password.length > 0 && patch.password.length < 8) {
    throw new Error('New password must be at least 8 characters long.');
  }
  if (patch.passcode !== undefined && patch.passcode.length > 0 && patch.passcode.length < 4) {
    throw new Error('New passcode must be at least 4 characters long.');
  }

  let nextPasscodeHash = existing.passcodeHash;
  let generatedPasscode: string | undefined;
  if (patch.regeneratePasscode) {
    generatedPasscode = generateRandomPasscode(10);
    nextPasscodeHash = hashPassword(generatedPasscode);
  } else if (patch.passcode && patch.passcode.length >= 4) {
    nextPasscodeHash = hashPassword(patch.passcode.trim());
  }

  const updated: StoredAdmin = {
    ...existing,
    name: patch.name !== undefined ? patch.name.trim() : existing.name,
    role: patch.role ?? existing.role,
    slug: nextSlug,
    accessScope: patch.accessScope ?? existing.accessScope ?? 'all',
    status: patch.status ?? existing.status,
    lastLoginAt: patch.lastLoginAt ?? existing.lastLoginAt,
    passwordHash:
      patch.password && patch.password.length >= 8
        ? hashPassword(patch.password)
        : existing.passwordHash,
    passcodeHash: nextPasscodeHash,
  };

  await hSet(KEYS.admins, id, updated);
  return { admin: sanitizeAdmin(updated), generatedPasscode };
}

export async function deleteAdmin(id: string): Promise<boolean> {
  const existing = await hGet<StoredAdmin>(KEYS.admins, id);
  if (!existing) return false;

  if (existing.role === 'super_admin' && existing.status === 'Active') {
    const all = await hGetAll<StoredAdmin>(KEYS.admins);
    const activeSuperCount = all.filter((a) => a.role === 'super_admin' && a.status === 'Active').length;
    if (activeSuperCount <= 1) {
      throw new Error('Cannot delete the sole active Super Admin account.');
    }
  }

  await hDel(KEYS.adminEmailIndex, existing.email.trim().toLowerCase());
  if (existing.slug) {
    await hDel(KEYS.adminSlugIndex, existing.slug);
  }
  await hDel(KEYS.admins, id);
  return true;
}

// ==========================================
// CUSTOMERS
// ==========================================
export async function listCustomers(): Promise<CustomerProfile[]> {
  const customers = await hGetAll<StoredCustomer>(KEYS.customers);
  return customers
    .map(sanitizeCustomer)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getCustomerById(uid: string): Promise<StoredCustomer | null> {
  return hGet<StoredCustomer>(KEYS.customers, uid);
}

export async function getCustomerByEmail(email: string): Promise<StoredCustomer | null> {
  const clean = email.trim().toLowerCase();
  if (!clean) return null;
  const uid = await hGetRaw(KEYS.customerEmailIndex, clean);
  if (!uid) return null;
  return hGet<StoredCustomer>(KEYS.customers, uid);
}

export async function createCustomer(input: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  company?: string;
  address?: string;
  status?: CustomerProfile['status'];
  notes?: string;
}): Promise<CustomerProfile> {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('A valid email address is required.');
  }
  const existingUid = await hGetRaw(KEYS.customerEmailIndex, cleanEmail);
  if (existingUid) {
    throw new Error('An account with this email address already exists.');
  }
  if (!input.password || input.password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const uid = generateId('cust');
  const now = new Date().toISOString();
  const record: StoredCustomer = {
    uid,
    fullName: input.fullName.trim(),
    email: cleanEmail,
    phone: input.phone?.trim() || '',
    company: input.company?.trim() || '',
    address: input.address?.trim() || '',
    role: 'customer',
    status: input.status || 'Active',
    createdAt: now,
    notes: input.notes?.trim() || '',
    trackingNumbers: [],
    passwordHash: hashPassword(input.password),
  };

  await hSet(KEYS.customers, uid, record);
  await hSet(KEYS.customerEmailIndex, cleanEmail, uid);
  return sanitizeCustomer(record);
}

export async function updateCustomer(
  uid: string,
  patch: Partial<Pick<CustomerProfile, 'fullName' | 'phone' | 'company' | 'address' | 'status' | 'notes' | 'trackingNumbers'>>
): Promise<CustomerProfile | null> {
  const existing = await hGet<StoredCustomer>(KEYS.customers, uid);
  if (!existing) return null;

  const updated: StoredCustomer = {
    ...existing,
    fullName: patch.fullName !== undefined ? patch.fullName.trim() : existing.fullName,
    phone: patch.phone !== undefined ? patch.phone.trim() : existing.phone,
    company: patch.company !== undefined ? patch.company.trim() : existing.company,
    address: patch.address !== undefined ? patch.address.trim() : existing.address,
    status: patch.status ?? existing.status,
    notes: patch.notes !== undefined ? patch.notes.trim() : existing.notes,
    trackingNumbers: patch.trackingNumbers ?? existing.trackingNumbers,
  };

  await hSet(KEYS.customers, uid, updated);
  return sanitizeCustomer(updated);
}

// ==========================================
// LIVE SUPPORT CHATS
// ==========================================
export async function listChats(): Promise<SupportChatSession[]> {
  const chats = await hGetAll<SupportChatSession>(KEYS.chats);
  return chats.sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());
}

export async function getChat(chatId: string): Promise<SupportChatSession | null> {
  return hGet<SupportChatSession>(KEYS.chats, chatId);
}

export async function getOrCreateChatSession(input: {
  chatId?: string;
  userId: string;
  userName: string;
  userEmail: string;
}): Promise<SupportChatSession> {
  const targetId = input.chatId || `chat-${input.userId}`;
  const existing = await getChat(targetId);
  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const session: SupportChatSession = {
    chatId: targetId,
    userId: input.userId,
    userName: input.userName.trim() || 'Guest Customer',
    userEmail: input.userEmail.trim() || 'guest@customer',
    lastMessage: 'Chat conversation initiated.',
    lastMessageTime: now,
    unreadAdmin: true,
    unreadCustomer: false,
    status: 'open',
  };

  const welcome: ChatMessage = {
    id: generateId('msg'),
    sender: 'admin',
    senderName: 'FedEx Support Desk',
    text: `Hello ${session.userName}! Welcome to FedEx Logistics live support. How can we assist you with your shipment today?`,
    timestamp: now,
  };

  await hSet(KEYS.chats, targetId, session);
  await setJson(`${KEYS.chatMessagesPrefix}${targetId}`, [welcome]);
  return session;
}

export async function getChatMessages(chatId: string): Promise<ChatMessage[]> {
  const msgs = await getJson<ChatMessage[]>(`${KEYS.chatMessagesPrefix}${chatId}`);
  if (!Array.isArray(msgs)) return [];
  return msgs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

export async function appendChatMessage(
  chatId: string,
  input: {
    sender: 'customer' | 'admin';
    senderName: string;
    text: string;
  }
): Promise<ChatMessage | null> {
  const session = await getChat(chatId);
  if (!session) return null;

  const now = new Date().toISOString();
  const msg: ChatMessage = {
    id: generateId('msg'),
    sender: input.sender,
    senderName: input.senderName.trim() || (input.sender === 'admin' ? 'FedEx Support Agent' : session.userName),
    text: input.text.trim(),
    timestamp: now,
  };

  const existingMsgs = await getChatMessages(chatId);
  existingMsgs.push(msg);

  const updatedSession: SupportChatSession = {
    ...session,
    lastMessage: msg.text,
    lastMessageTime: now,
    unreadAdmin: input.sender === 'customer' ? true : session.unreadAdmin,
    unreadCustomer: input.sender === 'admin' ? true : session.unreadCustomer,
    status: input.sender === 'customer' ? 'open' : session.status,
  };

  await setJson(`${KEYS.chatMessagesPrefix}${chatId}`, existingMsgs);
  await hSet(KEYS.chats, chatId, updatedSession);
  return msg;
}

export async function markChatRead(chatId: string, viewer: 'customer' | 'admin'): Promise<void> {
  const session = await getChat(chatId);
  if (!session) return;
  const updated: SupportChatSession = {
    ...session,
    unreadAdmin: viewer === 'admin' ? false : session.unreadAdmin,
    unreadCustomer: viewer === 'customer' ? false : session.unreadCustomer,
  };
  await hSet(KEYS.chats, chatId, updated);
}

export async function updateChatStatus(chatId: string, status: SupportChatSession['status']): Promise<SupportChatSession | null> {
  const session = await getChat(chatId);
  if (!session) return null;
  const updated: SupportChatSession = { ...session, status };
  await hSet(KEYS.chats, chatId, updated);
  return updated;
}

// ==========================================
// PICKUP REQUESTS & DELIVERY PREFERENCES
// ==========================================
export async function listPickups(): Promise<PickupRequest[]> {
  const list = await hGetAll<PickupRequest>(KEYS.pickups);
  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createPickupRequest(input: Omit<PickupRequest, 'id' | 'ticketId' | 'status' | 'createdAt'>): Promise<PickupRequest> {
  const id = generateId('pku');
  const ticketId = `PKU-${Math.floor(100000 + Math.random() * 900000)}`;
  const record: PickupRequest = {
    ...input,
    id,
    ticketId,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };
  await hSet(KEYS.pickups, id, record);
  return record;
}

export async function updatePickupStatus(id: string, status: PickupRequest['status']): Promise<PickupRequest | null> {
  const existing = await hGet<PickupRequest>(KEYS.pickups, id);
  if (!existing) return null;
  const updated: PickupRequest = { ...existing, status };
  await hSet(KEYS.pickups, id, updated);
  return updated;
}

export async function listDeliveryPreferences(): Promise<DeliveryPreference[]> {
  const list = await hGetAll<DeliveryPreference>(KEYS.deliveryPrefs);
  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createDeliveryPreference(
  input: Omit<DeliveryPreference, 'id' | 'referenceId' | 'status' | 'createdAt'>
): Promise<DeliveryPreference> {
  const id = generateId('dlp');
  const referenceId = `DLV-${Math.floor(100000 + Math.random() * 900000)}`;
  const record: DeliveryPreference = {
    ...input,
    trackingNumber: input.trackingNumber.trim().toUpperCase(),
    id,
    referenceId,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };
  await hSet(KEYS.deliveryPrefs, id, record);
  return record;
}

export async function updateDeliveryPreferenceStatus(
  id: string,
  status: DeliveryPreference['status']
): Promise<DeliveryPreference | null> {
  const existing = await hGet<DeliveryPreference>(KEYS.deliveryPrefs, id);
  if (!existing) return null;
  const updated: DeliveryPreference = { ...existing, status };
  await hSet(KEYS.deliveryPrefs, id, updated);
  return updated;
}

// ==========================================
// SITE SETTINGS: CUSTOMER SUPPORT CONTACT
// ==========================================
const PHONE_REGEX = /^[+()0-9A-Za-z\s.\-]{3,40}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function getSupportContact(): Promise<SupportContact> {
  try {
    const saved = await getJson<SupportContact>(KEYS.supportContact);
    if (!saved || typeof saved !== 'object') {
      return { ...DEFAULT_SUPPORT_CONTACT };
    }
    const phone = typeof saved.phone === 'string' && saved.phone.trim()
      ? saved.phone.trim()
      : DEFAULT_SUPPORT_CONTACT.phone;
    const email = typeof saved.email === 'string' && saved.email.trim()
      ? saved.email.trim()
      : DEFAULT_SUPPORT_CONTACT.email;
    return {
      phone,
      email,
      updatedAt: typeof saved.updatedAt === 'string' ? saved.updatedAt : undefined,
    };
  } catch {
    return { ...DEFAULT_SUPPORT_CONTACT };
  }
}

export async function updateSupportContact(input: {
  phone: string;
  email: string;
}): Promise<SupportContact> {
  const phone = input.phone.trim();
  const email = input.email.trim();

  if (!phone || phone.length > 40 || !PHONE_REGEX.test(phone)) {
    throw new Error('Please enter a valid support phone number (3–40 characters).');
  }
  if (!email || email.length > 120 || !EMAIL_REGEX.test(email)) {
    throw new Error('Please enter a valid support email address.');
  }

  const record: SupportContact = {
    phone,
    email,
    updatedAt: new Date().toISOString(),
  };

  await setJson(KEYS.supportContact, record);
  return record;
}
