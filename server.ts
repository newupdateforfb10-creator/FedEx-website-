import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import {
  ADMIN_COOKIE_NAME,
  CUSTOMER_COOKIE_NAME,
  GUEST_CHAT_COOKIE_NAME,
  clearSessionCookie,
  csrfProtect,
  getAdminSession,
  getCustomerSession,
  getGuestChatSession,
  requireAdmin,
  requireSuperAdmin,
  safeCompareString,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  type AuthedRequest,
} from './server/auth';
import {
  isCloudinaryConfigured,
  isSafeImageUrl,
  uploadImageDataUrl,
} from './server/cloudinary';
import {
  addTrackingEvent,
  appendChatMessage,
  createAdmin,
  createCustomer,
  createDeliveryPreference,
  createPickupRequest,
  createShipment,
  deleteAdmin,
  deleteShipment,
  ensureInitialSeed,
  generateUniqueTrackingNumber,
  getAdminByEmail,
  getAdminById,
  getAdminBySlug,
  getChat,
  getChatMessages,
  getCustomerByEmail,
  getCustomerById,
  getOrCreateChatSession,
  getShipmentById,
  getShipmentByTracking,
  getStorageMode,
  getSupportContact,
  hasSuperAdmin,
  isUpstashConfigured,
  listAdmins,
  listChats,
  listCustomers,
  listDeliveryPreferences,
  listPickups,
  listShipments,
  markChatRead,
  normalizeAdminSlug,
  pingStorage,
  sanitizeAdmin,
  sanitizeCustomer,
  seedSampleShipments,
  updateAdmin,
  updateChatStatus,
  updateCustomer,
  updateDeliveryPreferenceStatus,
  updatePickupStatus,
  updateShipment,
  updateSupportContact,
} from './server/store';
import type { AdminAccessScope, AdminRole, DeliveryPreference, PickupRequest, Shipment, ShipmentStatus } from './src/types';

function normalizeAdminPath(raw?: string): string {
  const cleaned = (raw || '/FedEx-Admin').trim();
  if (!cleaned) return '/FedEx-Admin';
  const withSlash = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const trimmedTrailing = withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : withSlash;
  return trimmedTrailing;
}

const ADMIN_PATH = normalizeAdminPath(process.env.ADMIN_PATH);

const VALID_STATUSES = new Set<ShipmentStatus>([
  'Shipment Created',
  'Processing',
  'Picked Up',
  'In Transit',
  'Arrived at Facility',
  'Departed Facility',
  'Customs Clearance',
  'Out for Delivery',
  'Delivered',
  'On Hold',
  'Delayed',
  'Exception',
]);

function isEnvAuthConfigured(): boolean {
  const envEmail = process.env.SUPER_ADMIN_EMAIL?.trim();
  const envPass = process.env.SUPER_ADMIN_PASSWORD?.trim();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  return Boolean((envEmail && envPass) || envPasscode);
}

function getSafeErrorMessage(err: unknown, fallback = 'An unexpected error occurred.'): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

async function resolveAdminAccessScope(req: AuthedRequest): Promise<{
  isSuper: boolean;
  adminId: string;
  scope: AdminAccessScope;
  active: boolean;
}> {
  const session = req.adminSession;
  if (!session) {
    return { isSuper: false, adminId: '', scope: 'own', active: false };
  }
  if (session.sub === 'env-super-admin') {
    return { isSuper: true, adminId: session.sub, scope: 'all', active: true };
  }
  const found = await getAdminById(session.sub);
  if (!found || found.status !== 'Active') {
    return { isSuper: false, adminId: session.sub, scope: 'own', active: false };
  }
  const isSuper = found.role === 'super_admin';
  return {
    isSuper,
    adminId: found.id,
    scope: isSuper ? 'all' : found.accessScope || 'all',
    active: true,
  };
}

function canAdminAccessShipment(
  access: { isSuper: boolean; adminId: string; scope: AdminAccessScope },
  shipment: Shipment
): boolean {
  if (access.isSuper || access.scope === 'all') return true;
  return Boolean(shipment.createdByAdminId && shipment.createdByAdminId === access.adminId);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Render and AI Studio run behind reverse proxies
  app.set('trust proxy', 1);

  // Larger JSON body limit specifically for base64 image uploads (validated at 5MB inside cloudinary helper)
  app.use(express.json({ limit: '8mb' }));

  // Basic security headers (kept iframe-friendly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // CSRF check on mutating API routes
  app.use('/api', csrfProtect);

  // Initial sample shipment seeding (idempotent, non-blocking)
  await ensureInitialSeed();

  // ==========================================
  // PUBLIC CONFIG & HEALTH
  // ==========================================
  app.get('/api/health', async (_req: Request, res: Response) => {
    const ok = await pingStorage();
    res.status(ok ? 200 : 503).json({
      status: ok ? 'ok' : 'degraded',
      storage: await getStorageMode(),
      time: new Date().toISOString(),
    });
  });

  app.get('/api/config', async (_req: Request, res: Response) => {
    const [storageMode, supportContact] = await Promise.all([
      getStorageMode(),
      getSupportContact(),
    ]);
    res.json({
      adminPath: ADMIN_PATH,
      storageMode,
      cloudinaryEnabled: isCloudinaryConfigured(),
      supportContact,
    });
  });

  // ==========================================
  // PUBLIC SHIPMENT TRACKING
  // ==========================================
  app.get('/api/track/:trackingNumber', async (req: Request, res: Response) => {
    try {
      const trackingNumber = String(req.params.trackingNumber || '').trim();
      if (!trackingNumber || trackingNumber.length > 64) {
        res.status(400).json({ error: 'Please provide a valid tracking number.' });
        return;
      }
      const shipment = await getShipmentByTracking(trackingNumber);
      if (!shipment) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      res.json({ shipment });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to look up tracking number.') });
    }
  });

  // ==========================================
  // CUSTOMER AUTH (SERVER-BACKED SESSIONS)
  // ==========================================
  app.get('/api/auth/me', async (req: Request, res: Response) => {
    try {
      const session = getCustomerSession(req);
      if (!session) {
        res.json({ customer: null });
        return;
      }
      const customer = await getCustomerById(session.sub);
      if (!customer || customer.status === 'Suspended') {
        clearSessionCookie(req, res, CUSTOMER_COOKIE_NAME);
        res.json({ customer: null });
        return;
      }
      res.json({ customer: sanitizeCustomer(customer) });
    } catch {
      res.json({ customer: null });
    }
  });

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    try {
      const { fullName, email, password, phone, company, address } = req.body || {};
      if (!fullName || !String(fullName).trim()) {
        res.status(400).json({ error: 'Full name is required.' });
        return;
      }
      const profile = await createCustomer({
        fullName: String(fullName),
        email: String(email || ''),
        password: String(password || ''),
        phone: phone ? String(phone) : '',
        company: company ? String(company) : '',
        address: address ? String(address) : '',
      });
      const token = signSessionToken({
        type: 'customer',
        sub: profile.uid,
        email: profile.email,
        name: profile.fullName,
      });
      setSessionCookie(req, res, CUSTOMER_COOKIE_NAME, token);
      res.status(201).json({ customer: profile });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Unable to create customer account.') });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body || {};
      const cleanEmail = String(email || '').trim().toLowerCase();
      const rawPassword = String(password || '');
      if (!cleanEmail || !rawPassword) {
        res.status(400).json({ error: 'Please enter both email and password.' });
        return;
      }
      const customer = await getCustomerByEmail(cleanEmail);
      if (!customer || !verifyPassword(rawPassword, customer.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      if (customer.status === 'Suspended') {
        res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
        return;
      }
      const profile = sanitizeCustomer(customer);
      const token = signSessionToken({
        type: 'customer',
        sub: profile.uid,
        email: profile.email,
        name: profile.fullName,
      });
      setSessionCookie(req, res, CUSTOMER_COOKIE_NAME, token);
      res.json({ customer: profile });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Sign in failed.') });
    }
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearSessionCookie(req, res, CUSTOMER_COOKIE_NAME);
    res.json({ ok: true });
  });

  // ==========================================
  // PUBLIC CUSTOMER FORMS (PICKUP & DELIVERY)
  // ==========================================
  app.post('/api/pickups', async (req: Request, res: Response) => {
    try {
      const { contactName, company, email, phone, streetAddress, city, postalCode, country, pickupDate, timeWindow, packagesCount, totalWeightKg, instructions } = req.body || {};
      if (!contactName || !email || !streetAddress || !city || !country || !pickupDate) {
        res.status(400).json({ error: 'Please fill in all required pickup details.' });
        return;
      }
      const pickup = await createPickupRequest({
        contactName: String(contactName).trim(),
        company: company ? String(company).trim() : '',
        email: String(email).trim(),
        phone: phone ? String(phone).trim() : '',
        streetAddress: String(streetAddress).trim(),
        city: String(city).trim(),
        postalCode: postalCode ? String(postalCode).trim() : '',
        country: String(country).trim(),
        pickupDate: String(pickupDate).trim(),
        timeWindow: String(timeWindow || '13:00 - 17:00').trim(),
        packagesCount: Math.max(1, Number(packagesCount) || 1),
        totalWeightKg: Math.max(0.1, Number(totalWeightKg) || 1),
        instructions: instructions ? String(instructions).trim() : '',
      });
      res.status(201).json({ pickup });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to schedule pickup.') });
    }
  });

  app.post('/api/delivery-preferences', async (req: Request, res: Response) => {
    try {
      const { trackingNumber, actionType, note, deliveryTimeWindow } = req.body || {};
      if (!trackingNumber || !String(trackingNumber).trim() || !actionType) {
        res.status(400).json({ error: 'Tracking number and delivery instruction type are required.' });
        return;
      }
      const preference = await createDeliveryPreference({
        trackingNumber: String(trackingNumber).trim(),
        actionType: String(actionType).trim(),
        note: note ? String(note).trim() : '',
        deliveryTimeWindow: deliveryTimeWindow ? String(deliveryTimeWindow).trim() : undefined,
      });
      res.status(201).json({ preference });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to save delivery preferences.') });
    }
  });

  // ==========================================
  // CUSTOMER LIVE CHAT (SESSION-BOUND)
  // ==========================================
  async function resolveCustomerChatOwner(req: Request): Promise<{ ownerId: string; isCustomer: boolean } | null> {
    const cust = getCustomerSession(req);
    if (cust) return { ownerId: cust.sub, isCustomer: true };
    const guest = getGuestChatSession(req);
    if (guest) return { ownerId: guest.sub, isCustomer: false };
    return null;
  }

  app.post('/api/chat/session', async (req: Request, res: Response) => {
    try {
      const { name, email } = req.body || {};
      const custSession = getCustomerSession(req);

      let userId: string;
      let userName: string;
      let userEmail: string;
      let chatId: string;

      if (custSession) {
        const cust = await getCustomerById(custSession.sub);
        if (!cust) {
          res.status(401).json({ error: 'Customer session expired.' });
          return;
        }
        userId = cust.uid;
        userName = cust.fullName;
        userEmail = cust.email;
        chatId = `chat-${cust.uid}`;
      } else {
        const existingGuest = getGuestChatSession(req);
        userId = existingGuest?.sub || `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        userName = String(name || existingGuest?.name || '').trim() || 'Guest Customer';
        userEmail = String(email || existingGuest?.email || '').trim() || 'guest@customer';
        chatId = `chat-${userId}`;
        const guestToken = signSessionToken({
          type: 'guest_chat',
          sub: userId,
          name: userName,
          email: userEmail,
        });
        setSessionCookie(req, res, GUEST_CHAT_COOKIE_NAME, guestToken);
      }

      const session = await getOrCreateChatSession({ chatId, userId, userName, userEmail });
      const messages = await getChatMessages(session.chatId);
      res.json({ session, messages });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Could not start live chat session.') });
    }
  });

  app.get('/api/chat/:chatId/messages', async (req: Request, res: Response) => {
    try {
      const chatId = String(req.params.chatId || '');
      const owner = await resolveCustomerChatOwner(req);
      if (!owner) {
        res.status(401).json({ error: 'Chat session not initialized.' });
        return;
      }
      const chat = await getChat(chatId);
      if (!chat) {
        res.status(404).json({ error: 'Chat session not found.' });
        return;
      }
      if (chat.userId !== owner.ownerId) {
        res.status(403).json({ error: 'Access denied to this conversation.' });
        return;
      }
      const messages = await getChatMessages(chatId);
      res.json({ session: chat, messages });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to fetch chat messages.') });
    }
  });

  app.post('/api/chat/:chatId/messages', async (req: Request, res: Response) => {
    try {
      const chatId = String(req.params.chatId || '');
      const text = String(req.body?.text || '').trim();
      if (!text || text.length > 2000) {
        res.status(400).json({ error: 'Message must be between 1 and 2000 characters.' });
        return;
      }
      const owner = await resolveCustomerChatOwner(req);
      if (!owner) {
        res.status(401).json({ error: 'Chat session not initialized.' });
        return;
      }
      const chat = await getChat(chatId);
      if (!chat) {
        res.status(404).json({ error: 'Chat session not found.' });
        return;
      }
      if (chat.userId !== owner.ownerId) {
        res.status(403).json({ error: 'Access denied to this conversation.' });
        return;
      }
      const message = await appendChatMessage(chatId, {
        sender: 'customer',
        senderName: chat.userName,
        text,
      });
      res.status(201).json({ message });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to send message.') });
    }
  });

  app.post('/api/chat/:chatId/read', async (req: Request, res: Response) => {
    try {
      const chatId = String(req.params.chatId || '');
      const owner = await resolveCustomerChatOwner(req);
      if (!owner) {
        res.status(401).json({ error: 'Chat session not initialized.' });
        return;
      }
      const chat = await getChat(chatId);
      if (!chat || chat.userId !== owner.ownerId) {
        res.status(403).json({ error: 'Access denied.' });
        return;
      }
      await markChatRead(chatId, 'customer');
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to update read status.') });
    }
  });

  // ==========================================
  // GENERATED ADMIN PANELS (PUBLIC RESOLVE + PASSCODE LOGIN)
  // ==========================================
  app.get('/api/panel/resolve', async (req: Request, res: Response) => {
    try {
      const raw = String(req.query.slug || req.query.path || '').trim();
      if (!raw) {
        res.json({ exists: false });
        return;
      }
      // Only inspect first segment so sub-routes like /my-panel/shipments resolve cleanly
      const firstSeg = raw.replace(/^\/+/, '').split('/')[0] || '';
      const slug = normalizeAdminSlug(firstSeg);
      if (!slug || slug.length < 2) {
        res.json({ exists: false });
        return;
      }
      const found = await getAdminBySlug(slug);
      if (!found || !found.slug) {
        res.json({ exists: false });
        return;
      }
      // Never expose passcodes, hashes, emails, or other panel info
      res.json({
        exists: true,
        type: 'admin',
        name: found.name,
        slug: found.slug,
        suspended: found.status === 'Suspended',
      });
    } catch {
      res.json({ exists: false });
    }
  });

  app.post('/api/panel/login', async (req: Request, res: Response) => {
    try {
      const rawSlug = String(req.body?.slug || '').trim();
      const rawPasscode = String(req.body?.passcode || '').trim();
      const slug = normalizeAdminSlug(rawSlug);
      if (!slug || !rawPasscode) {
        res.status(400).json({ error: 'Please enter the panel passcode.' });
        return;
      }
      const found = await getAdminBySlug(slug);
      if (!found || !found.slug || !found.passcodeHash) {
        res.status(401).json({ error: 'Invalid panel link or passcode.' });
        return;
      }
      if (!verifyPassword(rawPasscode, found.passcodeHash)) {
        res.status(401).json({ error: 'Incorrect passcode for this admin panel.' });
        return;
      }
      if (found.status === 'Suspended') {
        res.status(403).json({ error: 'This admin panel has been suspended. Please contact the Super Admin.' });
        return;
      }
      const updatedRes = await updateAdmin(found.id, { lastLoginAt: new Date().toISOString() });
      const admin = updatedRes?.admin || sanitizeAdmin(found);
      const token = signSessionToken({
        type: 'admin',
        sub: admin.id,
        role: admin.role,
        slug: admin.slug,
        accessScope: admin.accessScope || 'all',
        email: admin.email,
        name: admin.name,
      });
      setSessionCookie(req, res, ADMIN_COOKIE_NAME, token);
      res.json({ admin });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Unable to unlock admin panel.') });
    }
  });

  // ==========================================
  // STAFF / ADMIN AUTH (SUPER ADMIN + ADMIN)
  // ==========================================
  app.get('/api/admin/auth/status', async (req: Request, res: Response) => {
    try {
      const envAuthEnabled = isEnvAuthConfigured();
      const superExists = await hasSuperAdmin();
      const passcodeOnlyEnabled = Boolean(process.env.ADMIN_PASSCODE?.trim());
      const session = getAdminSession(req);

      let admin = null;
      if (session) {
        if (session.sub === 'env-super-admin') {
          admin = {
            id: 'env-super-admin',
            name: 'Super Admin',
            email: process.env.SUPER_ADMIN_EMAIL?.trim() || 'superadmin@local',
            role: 'super_admin' as AdminRole,
            status: 'Active' as const,
            createdAt: new Date(session.iat).toISOString(),
          };
        } else {
          const found = await getAdminById(session.sub);
          if (found && found.status === 'Active') {
            admin = sanitizeAdmin(found);
          } else {
            clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
          }
        }
      }

      res.json({
        needsSetup: !superExists && !envAuthEnabled,
        envAuthEnabled,
        passcodeModeEnabled: passcodeOnlyEnabled,
        authenticated: Boolean(admin),
        admin,
      });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Unable to check auth status.') });
    }
  });

  app.post('/api/admin/auth/setup', async (req: Request, res: Response) => {
    try {
      const superExists = await hasSuperAdmin();
      if (superExists || isEnvAuthConfigured()) {
        res.status(403).json({ error: 'Initial Super Admin setup is already locked.' });
        return;
      }
      const { name, email, password } = req.body || {};
      if (!name || !String(name).trim()) {
        res.status(400).json({ error: 'Display name is required.' });
        return;
      }
      const { admin: created } = await createAdmin({
        name: String(name),
        email: String(email || ''),
        password: String(password || ''),
        role: 'super_admin',
        createdBy: 'first-run-setup',
      });
      await updateAdmin(created.id, { lastLoginAt: new Date().toISOString() });
      const token = signSessionToken({
        type: 'admin',
        sub: created.id,
        role: created.role,
        accessScope: 'all',
        email: created.email,
        name: created.name,
      });
      setSessionCookie(req, res, ADMIN_COOKIE_NAME, token);
      res.status(201).json({ admin: created });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Could not complete setup.') });
    }
  });

  app.post('/api/admin/auth/login', async (req: Request, res: Response) => {
    try {
      const { email, password, passcode } = req.body || {};
      const cleanEmail = String(email || '').trim().toLowerCase();
      const rawPassword = String(password || '');
      const rawPasscode = String(passcode || '').trim();

      // Mode 1: Email + Password (for Super Admin and Admin accounts)
      if (cleanEmail && rawPassword) {
        // Check env-configured Super Admin first
        const envEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
        const envPass = process.env.SUPER_ADMIN_PASSWORD?.trim();
        if (envEmail && envPass && safeCompareString(cleanEmail, envEmail) && safeCompareString(rawPassword, envPass)) {
          let stored = await getAdminByEmail(envEmail);
          if (!stored) {
            const { admin: created } = await createAdmin({
              name: process.env.SUPER_ADMIN_NAME?.trim() || 'Super Admin',
              email: envEmail,
              password: envPass,
              role: 'super_admin',
              createdBy: 'environment',
            });
            stored = await getAdminById(created.id);
          } else {
            await updateAdmin(stored.id, {
              role: 'super_admin',
              status: 'Active',
              lastLoginAt: new Date().toISOString(),
            });
            stored = await getAdminById(stored.id);
          }
          const admin = stored
            ? sanitizeAdmin(stored)
            : {
                id: 'env-super-admin',
                name: process.env.SUPER_ADMIN_NAME?.trim() || 'Super Admin',
                email: envEmail,
                role: 'super_admin' as AdminRole,
                accessScope: 'all' as AdminAccessScope,
                status: 'Active' as const,
                createdAt: new Date().toISOString(),
              };

          const token = signSessionToken({
            type: 'admin',
            sub: admin.id,
            role: 'super_admin',
            accessScope: 'all',
            email: admin.email,
            name: admin.name,
          });
          setSessionCookie(req, res, ADMIN_COOKIE_NAME, token);
          res.json({ admin });
          return;
        }

        // Check stored admin / super_admin accounts in Upstash / memory store
        const storedAdmin = await getAdminByEmail(cleanEmail);
        if (!storedAdmin || !verifyPassword(rawPassword, storedAdmin.passwordHash)) {
          res.status(401).json({ error: 'Invalid email or password.' });
          return;
        }
        if (storedAdmin.status === 'Suspended') {
          res.status(403).json({ error: 'This admin account is suspended. Contact a Super Admin.' });
          return;
        }
        const updatedRes = await updateAdmin(storedAdmin.id, { lastLoginAt: new Date().toISOString() });
        const admin = updatedRes?.admin || sanitizeAdmin(storedAdmin);
        const token = signSessionToken({
          type: 'admin',
          sub: admin.id,
          role: admin.role,
          slug: admin.slug,
          accessScope: admin.accessScope || 'all',
          email: admin.email,
          name: admin.name,
        });
        setSessionCookie(req, res, ADMIN_COOKIE_NAME, token);
        res.json({ admin });
        return;
      }

      // Mode 2: Environment ADMIN_PASSCODE login for Super Admin (never hardcoded)
      if (rawPasscode) {
        const envPasscode = process.env.ADMIN_PASSCODE?.trim();
        if (!envPasscode) {
          res.status(401).json({ error: 'Passcode login is not enabled. Set ADMIN_PASSCODE in your environment variables or use email and password.' });
          return;
        }
        if (!safeCompareString(rawPasscode, envPasscode)) {
          res.status(401).json({ error: 'Invalid Super Admin passcode.' });
          return;
        }
        const admin = {
          id: 'env-super-admin',
          name: process.env.SUPER_ADMIN_NAME?.trim() || 'Super Admin',
          email: process.env.SUPER_ADMIN_EMAIL?.trim() || 'superadmin@local',
          role: 'super_admin' as AdminRole,
          accessScope: 'all' as AdminAccessScope,
          status: 'Active' as const,
          createdAt: new Date().toISOString(),
        };
        const token = signSessionToken({
          type: 'admin',
          sub: admin.id,
          role: 'super_admin',
          accessScope: 'all',
          email: admin.email,
          name: admin.name,
        });
        setSessionCookie(req, res, ADMIN_COOKIE_NAME, token);
        res.json({ admin });
        return;
      }

      res.status(400).json({ error: 'Please provide your sign-in credentials.' });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Authentication failed.') });
    }
  });

  app.post('/api/admin/auth/logout', (req: Request, res: Response) => {
    clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
    res.json({ ok: true });
  });

  app.get('/api/admin/me', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const session = req.adminSession!;
    if (session.sub === 'env-super-admin') {
      res.json({
        admin: {
          id: 'env-super-admin',
          name: session.name || 'Super Admin',
          email: session.email || 'superadmin@local',
          role: 'super_admin',
          status: 'Active',
          createdAt: new Date(session.iat).toISOString(),
        },
      });
      return;
    }
    const found = await getAdminById(session.sub);
    if (!found || found.status === 'Suspended') {
      clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
      res.status(401).json({ error: 'Session is no longer active.' });
      return;
    }
    res.json({ admin: sanitizeAdmin(found) });
  });

  // ==========================================
  // SUPER ADMIN ONLY ROUTES (RBAC ENFORCED)
  // ==========================================
  app.get('/api/admins', requireSuperAdmin, async (_req: AuthedRequest, res: Response) => {
    try {
      const admins = await listAdmins();
      res.json({ admins });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load admin accounts.') });
    }
  });

  app.post('/api/admins', requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const { name, email, password, passcode, slug, accessScope, role } = req.body || {};
      const parsedRole: AdminRole = role === 'super_admin' ? 'super_admin' : 'admin';
      const parsedScope: AdminAccessScope = accessScope === 'own' ? 'own' : 'all';
      const { admin, generatedPasscode } = await createAdmin({
        name: String(name || ''),
        email: email !== undefined ? String(email) : undefined,
        password: password !== undefined ? String(password) : undefined,
        passcode: passcode !== undefined ? String(passcode) : undefined,
        slug: slug !== undefined ? String(slug) : undefined,
        accessScope: parsedScope,
        role: parsedRole,
        createdBy: req.adminSession?.email || 'super_admin',
      });
      res.status(201).json({ admin, generatedPasscode });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to create admin panel.') });
    }
  });

  app.patch('/api/admins/:id', requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const id = String(req.params.id || '');
      const { name, role, slug, accessScope, status, password, passcode, regeneratePasscode } = req.body || {};
      if (id === req.adminSession?.sub && status === 'Suspended') {
        res.status(400).json({ error: 'You cannot suspend your own active session account.' });
        return;
      }
      const updated = await updateAdmin(id, {
        name: name !== undefined ? String(name) : undefined,
        role: role === 'super_admin' || role === 'admin' ? role : undefined,
        slug: slug !== undefined ? String(slug) : undefined,
        accessScope: accessScope === 'own' || accessScope === 'all' ? accessScope : undefined,
        status: status === 'Active' || status === 'Suspended' ? status : undefined,
        password: password ? String(password) : undefined,
        passcode: passcode ? String(passcode) : undefined,
        regeneratePasscode: Boolean(regeneratePasscode),
      });
      if (!updated) {
        res.status(404).json({ error: 'Admin account not found.' });
        return;
      }
      res.json({ admin: updated.admin, generatedPasscode: updated.generatedPasscode });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to update admin account.') });
    }
  });

  app.delete('/api/admins/:id', requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const id = String(req.params.id || '');
      if (id === req.adminSession?.sub) {
        res.status(400).json({ error: 'You cannot delete your own currently logged-in account.' });
        return;
      }
      const deleted = await deleteAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Admin account not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to delete admin account.') });
    }
  });

  app.get('/api/admin/settings/status', requireSuperAdmin, async (_req: AuthedRequest, res: Response) => {
    const upstashOk = isUpstashConfigured() ? await pingStorage() : true;
    res.json({
      storageMode: await getStorageMode(),
      upstashConfigured: isUpstashConfigured(),
      upstashConnected: isUpstashConfigured() && upstashOk,
      cloudinaryConfigured: isCloudinaryConfigured(),
      cloudinaryFolder: process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || 'fedex-logistics',
      adminPath: ADMIN_PATH,
      envAuthConfigured: isEnvAuthConfigured(),
      sessionSecretConfigured: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16),
    });
  });

  app.get('/api/admin/settings/contact', requireSuperAdmin, async (_req: AuthedRequest, res: Response) => {
    try {
      const supportContact = await getSupportContact();
      res.json({ supportContact });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load support contact settings.') });
    }
  });

  app.patch('/api/admin/settings/contact', requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const { phone, email } = req.body || {};
      if (typeof phone !== 'string' || typeof email !== 'string') {
        res.status(400).json({ error: 'Support phone number and email address are required.' });
        return;
      }
      const supportContact = await updateSupportContact({ phone, email });
      res.json({ supportContact });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to update support contact settings.') });
    }
  });

  app.post('/api/admin/seed', requireSuperAdmin, async (_req: AuthedRequest, res: Response) => {
    try {
      const result = await seedSampleShipments(true);
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to seed sample shipments.') });
    }
  });

  // ==========================================
  // ADMIN + SUPER ADMIN ROUTES
  // ==========================================
  app.post('/api/upload', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const { imageDataUrl, folder } = req.body || {};
      if (!imageDataUrl || typeof imageDataUrl !== 'string') {
        res.status(400).json({ error: 'Image data is required.' });
        return;
      }
      const result = await uploadImageDataUrl(imageDataUrl, typeof folder === 'string' ? folder : 'shipments');
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Image upload failed.') });
    }
  });

  app.get('/api/shipments', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const access = await resolveAdminAccessScope(req);
      if (!access.active) {
        clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
        res.status(401).json({ error: 'Session is no longer active.' });
        return;
      }
      const shipments = await listShipments(access.scope === 'own' ? access.adminId : undefined);
      res.json({ shipments });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load shipments.') });
    }
  });

  app.get('/api/shipments/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const access = await resolveAdminAccessScope(req);
      if (!access.active) {
        clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
        res.status(401).json({ error: 'Session is no longer active.' });
        return;
      }
      const shipment = await getShipmentById(String(req.params.id || ''));
      if (!shipment) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      if (!canAdminAccessShipment(access, shipment)) {
        res.status(403).json({ error: 'You do not have access to this shipment.' });
        return;
      }
      res.json({ shipment });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load shipment.') });
    }
  });

  app.post('/api/admin/tracking/generate', requireAdmin, async (_req: AuthedRequest, res: Response) => {
    try {
      const trackingNumber = await generateUniqueTrackingNumber('FDX');
      res.json({ trackingNumber });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to generate unique tracking number.') });
    }
  });

  app.post('/api/shipments', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const access = await resolveAdminAccessScope(req);
      if (!access.active) {
        clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
        res.status(401).json({ error: 'Session is no longer active.' });
        return;
      }
      const body = req.body || {};
      if (!body.trackingNumber || !body.senderName || !body.recipientName || !body.originCity || !body.destinationCity) {
        res.status(400).json({ error: 'Tracking number, sender, recipient, origin city, and destination city are required.' });
        return;
      }
      if (body.shipmentImage && !isSafeImageUrl(String(body.shipmentImage))) {
        res.status(400).json({ error: 'Invalid shipment image URL.' });
        return;
      }
      const status = VALID_STATUSES.has(body.currentStatus) ? body.currentStatus : 'Shipment Created';
      const shipment = await createShipment({
        trackingNumber: String(body.trackingNumber),
        senderName: String(body.senderName),
        senderPhone: body.senderPhone ? String(body.senderPhone) : '',
        senderAddress: body.senderAddress ? String(body.senderAddress) : '',
        recipientName: String(body.recipientName),
        recipientPhone: body.recipientPhone ? String(body.recipientPhone) : '',
        recipientAddress: body.recipientAddress ? String(body.recipientAddress) : '',
        originCountry: String(body.originCountry || ''),
        originCity: String(body.originCity || ''),
        originFacility: String(body.originFacility || ''),
        destinationCountry: String(body.destinationCountry || ''),
        destinationCity: String(body.destinationCity || ''),
        destinationFacility: String(body.destinationFacility || ''),
        shipmentType: String(body.shipmentType || 'FedEx International Priority'),
        packageDescription: String(body.packageDescription || ''),
        weight: body.weight ? String(body.weight) : '',
        dimensions: body.dimensions ? String(body.dimensions) : '',
        estimatedDelivery: body.estimatedDelivery ? String(body.estimatedDelivery) : '',
        currentLocation: String(body.currentLocation || `${body.originCity}, ${body.originCountry}`),
        currentStatus: status,
        shipmentImage: body.shipmentImage ? String(body.shipmentImage) : '',
        notes: body.notes ? String(body.notes) : '',
        createdBy: req.adminSession?.email,
        createdByAdminId: access.adminId,
      });
      res.status(201).json({ shipment });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to create shipment.') });
    }
  });

  app.patch('/api/shipments/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const access = await resolveAdminAccessScope(req);
      if (!access.active) {
        clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
        res.status(401).json({ error: 'Session is no longer active.' });
        return;
      }
      const id = String(req.params.id || '');
      const existing = await getShipmentById(id);
      if (!existing) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      if (!canAdminAccessShipment(access, existing)) {
        res.status(403).json({ error: 'You do not have permission to edit this shipment.' });
        return;
      }
      const body = req.body || {};
      if (body.shipmentImage !== undefined && body.shipmentImage !== '' && !isSafeImageUrl(String(body.shipmentImage))) {
        res.status(400).json({ error: 'Invalid shipment image URL.' });
        return;
      }
      if (body.currentStatus !== undefined && !VALID_STATUSES.has(body.currentStatus)) {
        res.status(400).json({ error: 'Invalid shipment status.' });
        return;
      }
      const allowedFields = [
        'trackingNumber',
        'senderName',
        'senderPhone',
        'senderAddress',
        'recipientName',
        'recipientPhone',
        'recipientAddress',
        'originCountry',
        'originCity',
        'originFacility',
        'destinationCountry',
        'destinationCity',
        'destinationFacility',
        'shipmentType',
        'packageDescription',
        'weight',
        'dimensions',
        'estimatedDelivery',
        'currentLocation',
        'currentStatus',
        'shipmentImage',
        'notes',
      ] as const;

      const patch: Record<string, unknown> = {};
      for (const field of allowedFields) {
        if (body[field] !== undefined) {
          patch[field] = body[field];
        }
      }

      const shipment = await updateShipment(id, patch);
      if (!shipment) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      res.json({ shipment });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to update shipment.') });
    }
  });

  app.delete('/api/shipments/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const access = await resolveAdminAccessScope(req);
      if (!access.active) {
        clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
        res.status(401).json({ error: 'Session is no longer active.' });
        return;
      }
      const id = String(req.params.id || '');
      const existing = await getShipmentById(id);
      if (!existing) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      if (!canAdminAccessShipment(access, existing)) {
        res.status(403).json({ error: 'You do not have permission to delete this shipment.' });
        return;
      }
      const deleted = await deleteShipment(id);
      if (!deleted) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to delete shipment.') });
    }
  });

  app.post('/api/shipments/:id/events', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const access = await resolveAdminAccessScope(req);
      if (!access.active) {
        clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
        res.status(401).json({ error: 'Session is no longer active.' });
        return;
      }
      const id = String(req.params.id || '');
      const existing = await getShipmentById(id);
      if (!existing) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      if (!canAdminAccessShipment(access, existing)) {
        res.status(403).json({ error: 'You do not have permission to update this shipment.' });
        return;
      }
      const { status, location, description, timestamp, note, image } = req.body || {};
      if (!status || !VALID_STATUSES.has(status)) {
        res.status(400).json({ error: 'Please select a valid checkpoint status.' });
        return;
      }
      if (!location || !description) {
        res.status(400).json({ error: 'Location and description are required.' });
        return;
      }
      if (image && !isSafeImageUrl(String(image))) {
        res.status(400).json({ error: 'Invalid checkpoint image URL.' });
        return;
      }
      const result = await addTrackingEvent(id, {
        status,
        location: String(location),
        description: String(description),
        timestamp: timestamp ? String(timestamp) : undefined,
        note: note ? String(note) : undefined,
        image: image ? String(image) : undefined,
      });
      if (!result) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to add tracking checkpoint.') });
    }
  });

  // Customers (managed by Admin & Super Admin)
  app.get('/api/customers', requireAdmin, async (_req: AuthedRequest, res: Response) => {
    try {
      const customers = await listCustomers();
      res.json({ customers });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load customers.') });
    }
  });

  app.post('/api/customers', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const { fullName, email, phone, company, address, status, notes, password } = req.body || {};
      if (!fullName || !String(fullName).trim() || !email || !String(email).trim()) {
        res.status(400).json({ error: 'Full name and email are required.' });
        return;
      }
      const validStatuses = new Set(['Active', 'VIP', 'Suspended']);
      const safeStatus = validStatuses.has(status) ? status : 'Active';
      const rawPass = password && String(password).length >= 6
        ? String(password)
        : `fx-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
      const customer = await createCustomer({
        fullName: String(fullName),
        email: String(email),
        password: rawPass,
        phone: phone ? String(phone) : '',
        company: company ? String(company) : '',
        address: address ? String(address) : '',
        status: safeStatus,
        notes: notes ? String(notes) : '',
      });
      res.status(201).json({ customer });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to create customer.') });
    }
  });

  app.patch('/api/customers/:uid', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const uid = String(req.params.uid || '');
      const { status, notes, fullName, phone, company, address } = req.body || {};
      const validStatuses = new Set(['Active', 'VIP', 'Suspended']);
      if (status !== undefined && !validStatuses.has(status)) {
        res.status(400).json({ error: 'Invalid customer status.' });
        return;
      }
      const customer = await updateCustomer(uid, {
        status,
        notes,
        fullName,
        phone,
        company,
        address,
      });
      if (!customer) {
        res.status(404).json({ error: 'Customer not found.' });
        return;
      }
      res.json({ customer });
    } catch (err) {
      res.status(400).json({ error: getSafeErrorMessage(err, 'Failed to update customer.') });
    }
  });

  // Admin Live Support Chats
  app.get('/api/chats', requireAdmin, async (_req: AuthedRequest, res: Response) => {
    try {
      const chats = await listChats();
      res.json({ chats });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load support chats.') });
    }
  });

  app.get('/api/chats/:chatId/messages', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const chatId = String(req.params.chatId || '');
      const chat = await getChat(chatId);
      if (!chat) {
        res.status(404).json({ error: 'Chat not found.' });
        return;
      }
      const messages = await getChatMessages(chatId);
      res.json({ session: chat, messages });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load messages.') });
    }
  });

  app.post('/api/chats/:chatId/messages', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const chatId = String(req.params.chatId || '');
      const text = String(req.body?.text || '').trim();
      if (!text || text.length > 2000) {
        res.status(400).json({ error: 'Message must be between 1 and 2000 characters.' });
        return;
      }
      const message = await appendChatMessage(chatId, {
        sender: 'admin',
        senderName: req.adminSession?.name || 'FedEx Support Agent',
        text,
      });
      if (!message) {
        res.status(404).json({ error: 'Chat session not found.' });
        return;
      }
      res.status(201).json({ message });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to send reply.') });
    }
  });

  app.post('/api/chats/:chatId/read', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      await markChatRead(String(req.params.chatId || ''), 'admin');
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to mark chat read.') });
    }
  });

  app.patch('/api/chats/:chatId', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const status = req.body?.status;
      if (status !== 'open' && status !== 'resolved' && status !== 'pending') {
        res.status(400).json({ error: 'Invalid chat status.' });
        return;
      }
      const session = await updateChatStatus(String(req.params.chatId || ''), status);
      if (!session) {
        res.status(404).json({ error: 'Chat not found.' });
        return;
      }
      res.json({ session });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to update chat status.') });
    }
  });

  // Admin Pickups & Delivery Preferences
  app.get('/api/pickups', requireAdmin, async (_req: AuthedRequest, res: Response) => {
    try {
      const pickups = await listPickups();
      res.json({ pickups });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load pickup requests.') });
    }
  });

  app.patch('/api/pickups/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const status = req.body?.status as PickupRequest['status'];
      const valid = new Set<PickupRequest['status']>(['Pending', 'Confirmed', 'Completed', 'Cancelled']);
      if (!valid.has(status)) {
        res.status(400).json({ error: 'Invalid pickup status.' });
        return;
      }
      const pickup = await updatePickupStatus(String(req.params.id || ''), status);
      if (!pickup) {
        res.status(404).json({ error: 'Pickup request not found.' });
        return;
      }
      res.json({ pickup });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to update pickup request.') });
    }
  });

  app.get('/api/delivery-preferences', requireAdmin, async (_req: AuthedRequest, res: Response) => {
    try {
      const preferences = await listDeliveryPreferences();
      res.json({ preferences });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to load delivery preferences.') });
    }
  });

  app.patch('/api/delivery-preferences/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    try {
      const status = req.body?.status as DeliveryPreference['status'];
      const valid = new Set<DeliveryPreference['status']>(['Pending', 'Applied', 'Completed', 'Cancelled']);
      if (!valid.has(status)) {
        res.status(400).json({ error: 'Invalid preference status.' });
        return;
      }
      const preference = await updateDeliveryPreferenceStatus(String(req.params.id || ''), status);
      if (!preference) {
        res.status(404).json({ error: 'Delivery preference not found.' });
        return;
      }
      res.json({ preference });
    } catch (err) {
      res.status(500).json({ error: getSafeErrorMessage(err, 'Failed to update delivery preference.') });
    }
  });

  // Unknown API routes return clean JSON 404 (never fall back to index.html)
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ==========================================
  // FRONTEND SERVING (DEV & PROD SPA FALLBACK)
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.get('*', async (req: Request, res: Response, next) => {
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FedEx Logistics server listening on port ${PORT} (Admin route: ${ADMIN_PATH})`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
