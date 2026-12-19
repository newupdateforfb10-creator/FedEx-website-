import React, { useEffect, useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Database,
  RefreshCw,
  CheckCircle2,
  Cloud,
  Link2,
  AlertTriangle,
  PhoneCall,
  Mail,
  Save,
  RotateCcw,
} from 'lucide-react';
import { seedSampleShipments } from '../../services/shipmentService';
import { fetchIntegrationStatus, updateSupportContact } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { IntegrationStatus } from '../../types';

interface AdminSettingsProps {
  onRefreshData: () => void;
}

const DEFAULT_SUPPORT_PHONE = '1-800-GO-FEDEX';
const DEFAULT_SUPPORT_EMAIL = 'support@fedex-logistics.com';

export const AdminSettings: React.FC<AdminSettingsProps> = ({ onRefreshData }) => {
  const { appConfig, updateAppSupportContact } = useAuth();
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [contactPhone, setContactPhone] = useState(
    appConfig.supportContact?.phone || DEFAULT_SUPPORT_PHONE
  );
  const [contactEmail, setContactEmail] = useState(
    appConfig.supportContact?.email || DEFAULT_SUPPORT_EMAIL
  );
  const [savingContact, setSavingContact] = useState(false);
  const [contactMsg, setContactMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setContactPhone(appConfig.supportContact?.phone || DEFAULT_SUPPORT_PHONE);
    setContactEmail(appConfig.supportContact?.email || DEFAULT_SUPPORT_EMAIL);
  }, [appConfig.supportContact?.phone, appConfig.supportContact?.email]);

  const loadStatus = async () => {
    setLoadingStatus(true);
    try {
      const data = await fetchIntegrationStatus();
      setStatus(data);
    } catch {
      setStatus(null);
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedMsg(null);
    try {
      const res = await seedSampleShipments();
      setSeedMsg({
        type: 'success',
        text: `Sample sync complete: ${res.added} added, ${res.skipped} already existed.`,
      });
      onRefreshData();
    } catch (err) {
      setSeedMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error seeding sample shipments.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContact(true);
    setContactMsg(null);
    try {
      const updated = await updateSupportContact({
        phone: contactPhone.trim(),
        email: contactEmail.trim(),
      });
      updateAppSupportContact(updated);
      setContactPhone(updated.phone);
      setContactEmail(updated.email);
      setContactMsg({
        type: 'success',
        text: 'Customer panel support phone and email updated live.',
      });
    } catch (err) {
      setContactMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save support contact info.',
      });
    } finally {
      setSavingContact(false);
    }
  };

  const handleResetContact = () => {
    setContactPhone(DEFAULT_SUPPORT_PHONE);
    setContactEmail(DEFAULT_SUPPORT_EMAIL);
    setContactMsg(null);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-[#0a0a0c] p-4 sm:p-6 rounded-2xl border border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-white">System Integrations & Settings</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Super Admin view for Upstash Redis database, Cloudinary image storage, and admin path configuration.
          </p>
        </div>
        <button
          onClick={loadStatus}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[42px] w-full sm:w-auto rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-xs font-semibold text-neutral-300 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingStatus ? 'animate-spin' : ''}`} />
          Check Status
        </button>
      </div>

      {/* Customer Support Contact Management */}
      <form
        onSubmit={handleSaveContact}
        className="bg-[#0a0a0c] p-4 sm:p-6 rounded-2xl border border-white/10 shadow-sm space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-[#FF6600] shrink-0" />
              <span>Customer Support Contact</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
              Manage the support phone number and email address displayed in the Customer Panel footer. Changes take effect immediately.
            </p>
          </div>
          {appConfig.supportContact?.updatedAt && (
            <span className="text-[11px] text-neutral-500 shrink-0 tabular-nums">
              Updated {new Date(appConfig.supportContact.updatedAt).toLocaleString()}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="support-phone"
              className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400"
            >
              Support Phone Number
            </label>
            <div className="relative">
              <PhoneCall className="w-4 h-4 text-[#FF6600] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="support-phone"
                type="text"
                required
                maxLength={40}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="1-800-GO-FEDEX"
                className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-3.5 py-2.5 text-sm border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="support-email"
              className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400"
            >
              Support Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="support-email"
                type="email"
                required
                maxLength={120}
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="support@fedex-logistics.com"
                className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-3.5 py-2.5 text-sm border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {contactMsg && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
              contactMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {contactMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{contactMsg.text}</span>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleResetContact}
            disabled={savingContact}
            className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Default</span>
          </button>
          <button
            type="submit"
            disabled={savingContact}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FF6600] hover:bg-[#e55c00] text-white text-xs font-bold shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {savingContact ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Contact Info</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Integration Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Upstash Redis */}
        <div className="bg-[#0a0a0c] p-4 sm:p-5 rounded-2xl border border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-[#4D148C]/30 border border-purple-500/30 flex items-center justify-center">
                <Database className="w-4 h-4 text-purple-300" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white">Upstash Redis Database</h3>
                <p className="text-[11px] text-neutral-400">Primary persistence store</p>
              </div>
            </div>
            <span
              className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${
                status?.upstashConnected
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-[#FF6600]/15 text-[#FF9955] border-[#FF6600]/30'
              }`}
            >
              {loadingStatus
                ? 'Checking...'
                : status?.upstashConnected
                ? 'Connected'
                : 'Memory Fallback'}
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {status?.upstashConnected
              ? 'All shipments, admin accounts, customers, chats, and pickups are persisted to Upstash Redis.'
              : 'Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN on Render to persist data across restarts.'}
          </p>
        </div>

        {/* Cloudinary */}
        <div className="bg-[#0a0a0c] p-4 sm:p-5 rounded-2xl border border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-[#FF6600]/15 border border-[#FF6600]/30 flex items-center justify-center">
                <Cloud className="w-4 h-4 text-[#FF6600]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white">Cloudinary Photo Storage</h3>
                <p className="text-[11px] text-neutral-400 break-all">Folder: {status?.cloudinaryFolder || 'fedex-logistics'}</p>
              </div>
            </div>
            <span
              className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${
                status?.cloudinaryConfigured
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-[#FF6600]/15 text-[#FF9955] border-[#FF6600]/30'
              }`}
            >
              {loadingStatus
                ? 'Checking...'
                : status?.cloudinaryConfigured
                ? 'Connected'
                : 'Not Set'}
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {status?.cloudinaryConfigured
              ? 'Uploaded shipment and checkpoint photos are optimized and stored directly on Cloudinary.'
              : 'Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Render to host uploaded photos on Cloudinary.'}
          </p>
        </div>

        {/* Admin Route */}
        <div className="bg-[#0a0a0c] p-4 sm:p-5 rounded-2xl border border-white/10 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              <Link2 className="w-4 h-4 text-neutral-200" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white">Super Admin Portal Route</h3>
              <p className="text-[11px] text-neutral-400">Optional ADMIN_PATH env var</p>
            </div>
          </div>
          <div className="bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 font-mono text-xs text-[#FF9955] break-all">
            {status?.adminPath || '/FedEx-Admin'}
          </div>
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            Individual admin panel links and passcodes are generated dynamically inside the <span className="text-white font-semibold">Admin Panels</span> tab — no env vars needed.
          </p>
        </div>

        {/* Session & Auth */}
        <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Session Security</h3>
              <p className="text-[11px] text-neutral-400">HttpOnly signed cookies + RBAC</p>
            </div>
          </div>
          <div className="text-xs text-neutral-400 leading-relaxed flex items-start gap-2">
            {status?.sessionSecretConfigured ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Persistent SESSION_SECRET configured.</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-[#FF9955] shrink-0 mt-0.5" />
                <span>Set SESSION_SECRET in Render so login sessions survive restarts.</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sample Data Seeder */}
      <div className="bg-[#0a0a0c] p-4 sm:p-6 rounded-2xl border border-white/10 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#FF6600] shrink-0" />
              <span>Sample Shipment Populator</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed max-w-xl">
              Add sample shipments with full checkpoint timelines for testing your dashboard and customer tracking flow.
            </p>
          </div>

          <button
            onClick={handleSeedDatabase}
            disabled={seeding}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
          >
            {seeding ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Seeding...</span>
              </>
            ) : (
              <>
                <Database className="w-4 h-4" />
                <span>Seed Sample Data</span>
              </>
            )}
          </button>
        </div>

        {seedMsg && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
              seedMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{seedMsg.text}</span>
          </div>
        )}
      </div>
    </div>
  );
};
