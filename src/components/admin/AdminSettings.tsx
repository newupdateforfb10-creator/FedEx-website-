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
} from 'lucide-react';
import { seedSampleShipments } from '../../services/shipmentService';
import { fetchIntegrationStatus } from '../../services/adminService';
import { IntegrationStatus } from '../../types';

interface AdminSettingsProps {
  onRefreshData: () => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ onRefreshData }) => {
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-[#0a0a0c] p-6 rounded-2xl border border-white/10 shadow-sm flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">System Integrations & Settings</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Super Admin view for Upstash Redis database, Cloudinary image storage, and admin path configuration.
          </p>
        </div>
        <button
          onClick={loadStatus}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-xs font-semibold text-neutral-300 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingStatus ? 'animate-spin' : ''}`} />
          Check Status
        </button>
      </div>

      {/* Integration Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Upstash Redis */}
        <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#4D148C]/30 border border-purple-500/30 flex items-center justify-center">
                <Database className="w-4 h-4 text-purple-300" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Upstash Redis Database</h3>
                <p className="text-[11px] text-neutral-400">Primary persistence store</p>
              </div>
            </div>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${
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
        <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FF6600]/15 border border-[#FF6600]/30 flex items-center justify-center">
                <Cloud className="w-4 h-4 text-[#FF6600]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Cloudinary Photo Storage</h3>
                <p className="text-[11px] text-neutral-400">Folder: {status?.cloudinaryFolder || 'fedex-logistics'}</p>
              </div>
            </div>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${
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
        <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              <Link2 className="w-4 h-4 text-neutral-200" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Super Admin Portal Route</h3>
              <p className="text-[11px] text-neutral-400">Optional ADMIN_PATH env var</p>
            </div>
          </div>
          <div className="bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 font-mono text-xs text-[#FF9955]">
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
      <div className="bg-[#0a0a0c] p-6 rounded-2xl border border-white/10 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#FF6600]" />
              <span>Sample Shipment Populator</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed max-w-xl">
              Add sample shipments with full checkpoint timelines for testing your dashboard and customer tracking flow.
            </p>
          </div>

          <button
            onClick={handleSeedDatabase}
            disabled={seeding}
            className="px-5 py-2.5 rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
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
