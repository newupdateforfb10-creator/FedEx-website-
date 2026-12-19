import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Plus,
  Search,
  KeyRound,
  Trash2,
  Ban,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Crown,
  UserCog,
  Copy,
  Check,
  Link2,
  Pencil,
  ExternalLink,
  Layers,
  Lock,
} from 'lucide-react';
import { AdminAccessScope, AdminAccount, AdminRole } from '../../types';
import {
  listAdminAccounts,
  createAdminAccount,
  updateAdminAccount,
  deleteAdminAccount,
} from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';

interface RevealedCredentials {
  panelName: string;
  linkUrl: string;
  passcode: string;
  isNew: boolean;
}

export const AdminAccounts: React.FC = () => {
  const { adminUser } = useAuth();
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRole, setNewRole] = useState<AdminRole>('admin');
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [newScope, setNewScope] = useState<AdminAccessScope>('own');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // One-time revealed credentials modal
  const [revealed, setRevealed] = useState<RevealedCredentials | null>(null);

  // Edit panel modal (name, slug, scope)
  const [editTarget, setEditTarget] = useState<AdminAccount | null>(null);
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editScope, setEditScope] = useState<AdminAccessScope>('all');

  // Reset passcode / password modal
  const [resetTarget, setResetTarget] = useState<AdminAccount | null>(null);
  const [resetSecret, setResetSecret] = useState('');

  // Confirm delete modal
  const [deleteTarget, setDeleteTarget] = useState<AdminAccount | null>(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const getFullPanelUrl = (slug?: string) => {
    if (!slug) return '';
    return `${origin}/${slug}`;
  };

  const copyText = async (text: string, key: string, notice?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (notice) showNotice('success', notice);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      showNotice('error', 'Clipboard copy failed. Please copy the text manually.');
    }
  };

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listAdminAccounts();
      setAdmins(list);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load admin panels.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setBanner({ type, text });
    window.setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const resetCreateForm = () => {
    setNewRole('admin');
    setNewName('');
    setNewSlug('');
    setNewPasscode('');
    setNewScope('own');
    setNewEmail('');
    setNewPassword('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const customPass = newRole === 'admin' ? newPasscode.trim() : '';
      const result = await createAdminAccount({
        name: newName.trim(),
        role: newRole,
        ...(newRole === 'admin'
          ? {
              slug: newSlug.trim() || undefined,
              passcode: customPass || undefined,
              email: newEmail.trim() || undefined,
              accessScope: newScope,
            }
          : {
              email: newEmail.trim(),
              password: newPassword,
              accessScope: 'all',
            }),
      });

      setAdmins((prev) => [result.admin, ...prev]);
      setShowCreateModal(false);
      resetCreateForm();

      const passcodeToShare = result.generatedPasscode || customPass;
      if (result.admin.role === 'admin' && result.admin.slug && passcodeToShare) {
        setRevealed({
          panelName: result.admin.name,
          linkUrl: getFullPanelUrl(result.admin.slug),
          passcode: passcodeToShare,
          isNew: true,
        });
      } else {
        showNotice('success', `Account created for ${result.admin.name}.`);
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to create admin panel.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (account: AdminAccount) => {
    setEditTarget(account);
    setEditName(account.name);
    setEditSlug(account.slug || '');
    setEditScope(account.accessScope || 'all');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSubmitting(true);
    try {
      const { admin: updated } = await updateAdminAccount(editTarget.id, {
        name: editName.trim(),
        ...(editTarget.role === 'admin'
          ? {
              slug: editSlug.trim(),
              accessScope: editScope,
            }
          : {}),
      });
      setAdmins((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setEditTarget(null);
      showNotice('success', `Updated settings for ${updated.name}.`);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to update panel.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (account: AdminAccount) => {
    const nextStatus = account.status === 'Active' ? 'Suspended' : 'Active';
    try {
      const { admin: updated } = await updateAdminAccount(account.id, { status: nextStatus });
      setAdmins((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      showNotice('success', `${updated.name} is now ${updated.status}.`);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleRegeneratePasscode = async (account: AdminAccount) => {
    if (!account.slug) {
      setResetTarget(account);
      setResetSecret('');
      return;
    }
    setSubmitting(true);
    try {
      const result = await updateAdminAccount(account.id, { regeneratePasscode: true });
      setAdmins((prev) => prev.map((a) => (a.id === result.admin.id ? result.admin : a)));
      setResetTarget(null);
      setResetSecret('');
      if (result.generatedPasscode && result.admin.slug) {
        setRevealed({
          panelName: result.admin.name,
          linkUrl: getFullPanelUrl(result.admin.slug),
          passcode: result.generatedPasscode,
          isNew: false,
        });
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Could not regenerate passcode.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSecret = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setSubmitting(true);
    try {
      if (resetTarget.role === 'super_admin') {
        await updateAdminAccount(resetTarget.id, { password: resetSecret });
        showNotice('success', `Password updated for ${resetTarget.email}.`);
        setResetTarget(null);
        setResetSecret('');
      } else {
        const result = await updateAdminAccount(resetTarget.id, { passcode: resetSecret.trim() });
        setAdmins((prev) => prev.map((a) => (a.id === result.admin.id ? result.admin : a)));
        const entered = resetSecret.trim();
        setResetTarget(null);
        setResetSecret('');
        if (result.admin.slug) {
          setRevealed({
            panelName: result.admin.name,
            linkUrl: getFullPanelUrl(result.admin.slug),
            passcode: entered,
            isNew: false,
          });
        } else {
          showNotice('success', `Passcode updated for ${result.admin.name}.`);
        }
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteAdminAccount(deleteTarget.id);
      setAdmins((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      showNotice('success', `Removed ${deleteTarget.name}.`);
      setDeleteTarget(null);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Could not delete account.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = admins.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      (a.slug || '').toLowerCase().includes(search.toLowerCase()) ||
      a.role.toLowerCase().includes(search.toLowerCase())
  );

  const superCount = admins.filter((a) => a.role === 'super_admin').length;
  const panelCount = admins.filter((a) => a.role === 'admin').length;
  const activeCount = admins.filter((a) => a.status === 'Active').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#FF6600]" />
            Admin Panels & Accounts
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Generate unlimited private admin panel links, each with its own unique passcode and shipment visibility.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <button
            onClick={loadAdmins}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-sm font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => {
              resetCreateForm();
              setShowCreateModal(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#FF6600] hover:bg-[#e55c00] text-white text-sm font-semibold transition-colors shadow-lg shadow-[#FF6600]/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Generate Admin Panel
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
            banner.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button onClick={() => setBanner(null)} className="opacity-70 hover:opacity-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-400">Generated Panels</span>
            <Link2 className="w-4 h-4 text-[#FF6600] shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-white mt-2 tabular-nums">{panelCount}</p>
        </div>
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-400">Super Admins</span>
            <Crown className="w-4 h-4 text-[#9e77ed] shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-white mt-2 tabular-nums">{superCount}</p>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-400">Active Access</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-white mt-2 tabular-nums">{activeCount}</p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-[#4D148C]/15 border border-purple-500/30 rounded-2xl px-4 py-3 text-xs text-purple-200 flex items-start gap-2.5">
        <Lock className="w-4 h-4 text-[#FF6600] shrink-0 mt-0.5" />
        <span>
          Every generated admin panel gets its own shareable URL and hashed passcode stored in your database — no environment variables required. Passcodes are displayed once when created or regenerated.
        </span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by panel name, link slug, or email..."
          className="w-full pl-11 pr-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6600]"
        />
      </div>

      {/* Mobile Card List & Desktop Table */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden">
        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-zinc-800/80">
          {loading && (
            <div className="py-10 px-4 text-center text-sm text-zinc-500">
              Loading admin panels...
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div className="py-10 px-4 text-center text-sm text-zinc-500">
              No matching panels found. Tap &ldquo;Generate Admin Panel&rdquo; to create one.
            </div>
          )}
          {!loading &&
            filtered.map((acc) => {
              const isSelf = acc.id === adminUser?.id;
              const panelUrl = getFullPanelUrl(acc.slug);
              return (
                <div key={acc.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                          acc.role === 'super_admin'
                            ? 'bg-[#FF6600]/20 text-[#FF6600] border border-[#FF6600]/30'
                            : 'bg-[#4D148C]/40 text-purple-200 border border-purple-500/30'
                        }`}
                      >
                        {acc.role === 'super_admin' ? (
                          <Crown className="w-4 h-4" />
                        ) : (
                          <UserCog className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-white text-sm flex items-center gap-1.5 flex-wrap">
                          <span className="truncate">{acc.name}</span>
                          {isSelf && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-zinc-400 break-all">
                          {acc.role === 'super_admin'
                            ? acc.email
                            : acc.email.endsWith('@panel.local')
                            ? 'Passcode Panel'
                            : acc.email}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                        acc.status === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          acc.status === 'Active' ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                      {acc.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {acc.role === 'super_admin' ? (
                      <span className="inline-flex items-center gap-1 font-semibold px-2.5 py-1 rounded-md border bg-[#FF6600]/15 text-[#FF9955] border-[#FF6600]/30">
                        <Crown className="w-3 h-3" /> Super Admin
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold px-2.5 py-1 rounded-md border ${
                          acc.accessScope === 'own'
                            ? 'bg-purple-500/15 text-purple-200 border-purple-500/30'
                            : 'bg-sky-500/15 text-sky-200 border-sky-500/30'
                        }`}
                      >
                        <Layers className="w-3 h-3" />
                        {acc.accessScope === 'own' ? 'Own Shipments' : 'All Shipments'}
                      </span>
                    )}
                    <span className="text-[11px] text-zinc-500">
                      {acc.lastLoginAt
                        ? `Last: ${new Date(acc.lastLoginAt).toLocaleDateString()}`
                        : 'Never signed in'}
                    </span>
                  </div>

                  {acc.slug ? (
                    <div className="flex items-center gap-1.5 bg-[#050505] border border-zinc-800 rounded-xl p-2">
                      <span className="flex-1 min-w-0 font-mono text-xs text-[#FF9955] truncate px-1">
                        /{acc.slug}
                      </span>
                      <button
                        onClick={() => copyText(panelUrl, `m-url-${acc.id}`, `Copied link for ${acc.name}`)}
                        className="px-2.5 min-h-[36px] rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {copiedKey === `m-url-${acc.id}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        Copy
                      </button>
                      <a
                        href={panelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 inline-flex items-center justify-center shrink-0"
                        aria-label="Open panel link"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ) : (
                    <div className="text-xs text-zinc-500 bg-[#050505] border border-zinc-800/80 rounded-xl px-3 py-2">
                      Main Super Admin URL
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(acc)}
                      className="flex-1 min-h-[40px] px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => {
                        setResetTarget(acc);
                        setResetSecret('');
                      }}
                      className="flex-1 min-h-[40px] px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" /> Key
                    </button>
                    {!isSelf && (
                      <>
                        <button
                          onClick={() => handleToggleStatus(acc)}
                          aria-label={acc.status === 'Active' ? 'Suspend Access' : 'Restore Access'}
                          className={`w-10 h-10 rounded-lg inline-flex items-center justify-center cursor-pointer shrink-0 ${
                            acc.status === 'Active'
                              ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300'
                          }`}
                        >
                          {acc.status === 'Active' ? (
                            <Ban className="w-4 h-4" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(acc)}
                          aria-label="Delete Panel"
                          className="w-10 h-10 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 inline-flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <th className="py-3.5 px-5">Panel / Account</th>
                <th className="py-3.5 px-5">Unique Link</th>
                <th className="py-3.5 px-5">Access Scope</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Last Sign-In</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70 text-sm">
              {loading && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-zinc-500">
                    Loading admin panels...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-zinc-500">
                    No matching panels found. Click &ldquo;Generate Admin Panel&rdquo; to create one.
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((acc) => {
                  const isSelf = acc.id === adminUser?.id;
                  const panelUrl = getFullPanelUrl(acc.slug);
                  return (
                    <tr key={acc.id} className="hover:bg-zinc-800/40 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                              acc.role === 'super_admin'
                                ? 'bg-[#FF6600]/20 text-[#FF6600] border border-[#FF6600]/30'
                                : 'bg-[#4D148C]/40 text-purple-200 border border-purple-500/30'
                            }`}
                          >
                            {acc.role === 'super_admin' ? (
                              <Crown className="w-4 h-4" />
                            ) : (
                              <UserCog className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-white flex items-center gap-2">
                              <span className="truncate">{acc.name}</span>
                              {isSelf && (
                                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-400 truncate">
                              {acc.role === 'super_admin'
                                ? acc.email
                                : acc.email.endsWith('@panel.local')
                                ? 'Passcode Panel'
                                : acc.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-5">
                        {acc.slug ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs text-[#FF9955] bg-[#050505] border border-zinc-800 px-2.5 py-1 rounded-lg max-w-[190px] truncate">
                              /{acc.slug}
                            </span>
                            <button
                              onClick={() => copyText(panelUrl, `url-${acc.id}`, `Copied link for ${acc.name}`)}
                              title="Copy full panel link"
                              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
                            >
                              {copiedKey === `url-${acc.id}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <a
                              href={panelUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open panel link in new tab"
                              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-500">Main Super Admin URL</span>
                        )}
                      </td>

                      <td className="py-4 px-5">
                        {acc.role === 'super_admin' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md border bg-[#FF6600]/15 text-[#FF9955] border-[#FF6600]/30">
                            <Crown className="w-3 h-3" /> Super Admin
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md border ${
                              acc.accessScope === 'own'
                                ? 'bg-purple-500/15 text-purple-200 border-purple-500/30'
                                : 'bg-sky-500/15 text-sky-200 border-sky-500/30'
                            }`}
                          >
                            <Layers className="w-3 h-3" />
                            {acc.accessScope === 'own' ? 'Own Shipments' : 'All Shipments'}
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md border ${
                            acc.status === 'Active'
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              acc.status === 'Active' ? 'bg-emerald-400' : 'bg-rose-400'
                            }`}
                          />
                          {acc.status}
                        </span>
                      </td>

                      <td className="py-4 px-5 text-xs text-zinc-400">
                        {acc.lastLoginAt
                          ? new Date(acc.lastLoginAt).toLocaleString()
                          : 'Never signed in'}
                      </td>

                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(acc)}
                            title={acc.role === 'admin' ? 'Edit Panel Name, Link & Scope' : 'Edit Name'}
                            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setResetTarget(acc);
                              setResetSecret('');
                            }}
                            title={acc.role === 'super_admin' ? 'Reset Password' : 'Reset or Regenerate Passcode'}
                            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                          {!isSelf && (
                            <>
                              <button
                                onClick={() => handleToggleStatus(acc)}
                                title={acc.status === 'Active' ? 'Suspend Access' : 'Restore Access'}
                                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                  acc.status === 'Active'
                                    ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300'
                                    : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300'
                                }`}
                              >
                                {acc.status === 'Active' ? (
                                  <Ban className="w-4 h-4" />
                                ) : (
                                  <CheckCircle2 className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() => setDeleteTarget(acc)}
                                title="Delete Panel"
                                className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Panel / Account Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 mb-5">
              <h2 className="text-base sm:text-lg font-bold text-white">
                {newRole === 'admin' ? 'Generate New Admin Panel' : 'Create Super Admin Account'}
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                aria-label="Close modal"
                className="w-9 h-9 flex items-center justify-center shrink-0 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800 mb-5">
              <button
                type="button"
                onClick={() => setNewRole('admin')}
                className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  newRole === 'admin'
                    ? 'bg-[#FF6600] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Admin Panel Link
              </button>
              <button
                type="button"
                onClick={() => setNewRole('super_admin')}
                className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  newRole === 'super_admin'
                    ? 'bg-[#4D148C] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Super Admin
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  {newRole === 'admin' ? 'Panel Name / Label' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={newRole === 'admin' ? 'e.g. Lagos Operations' : 'Enter full name'}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              {newRole === 'admin' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Custom URL Slug <span className="text-zinc-500 normal-case font-normal">(optional)</span>
                    </label>
                    <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-[#FF6600]">
                      <span className="pl-3.5 pr-1 text-zinc-500 text-sm font-mono">/</span>
                      <input
                        type="text"
                        value={newSlug}
                        onChange={(e) => setNewSlug(e.target.value)}
                        placeholder="auto-generated-if-blank"
                        className="w-full pr-3.5 py-2.5 bg-transparent text-sm text-white font-mono focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Panel Passcode <span className="text-zinc-500 normal-case font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      placeholder="Leave blank to auto-generate strong passcode"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-[#FF6600]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Shipment Visibility
                    </label>
                    <select
                      value={newScope}
                      onChange={(e) => setNewScope(e.target.value as AdminAccessScope)}
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF6600]"
                    >
                      <option value="own">Own Shipments Only — Isolated workspace</option>
                      <option value="all">All Shipments — Full dispatch visibility</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Staff Email <span className="text-zinc-500 normal-case font-normal">(optional)</span>
                    </label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="optional@company.com"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF6600]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="superadmin@company.com"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF6600]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Password (min. 8 characters)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF6600]"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 text-sm font-medium hover:bg-zinc-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#FF6600] hover:bg-[#e55c00] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting
                    ? 'Generating...'
                    : newRole === 'admin'
                    ? 'Generate Link & Passcode'
                    : 'Create Super Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* One-Time Share Credentials Modal */}
      {revealed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-zinc-900 border border-[#FF6600]/40 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF6600]">
                  {revealed.isNew ? 'Panel Created' : 'Passcode Updated'}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5 break-words">{revealed.panelName}</h2>
              </div>
              <button
                onClick={() => setRevealed(null)}
                aria-label="Close modal"
                className="w-9 h-9 flex items-center justify-center shrink-0 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs rounded-xl p-3.5 leading-relaxed">
              Save or copy these details now. For security, passcodes are stored encrypted and will not be shown again once you close this window.
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Admin Panel Link
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0 px-3 sm:px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs sm:text-sm font-mono text-[#FF9955] break-all">
                    {revealed.linkUrl}
                  </div>
                  <button
                    onClick={() => copyText(revealed.linkUrl, 'rev-link')}
                    className="px-3.5 py-2.5 min-h-[42px] rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedKey === 'rev-link' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Access Passcode
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-base font-mono font-bold text-white tracking-wider">
                    {revealed.passcode}
                  </div>
                  <button
                    onClick={() => copyText(revealed.passcode, 'rev-pass')}
                    className="px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedKey === 'rev-pass' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-2">
              <button
                onClick={() =>
                  copyText(
                    `FedEx Logistics — ${revealed.panelName}\nPanel Link: ${revealed.linkUrl}\nPasscode: ${revealed.passcode}`,
                    'rev-both'
                  )
                }
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedKey === 'rev-both' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" /> Copied Both
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Link & Passcode
                  </>
                )}
              </button>
              <button
                onClick={() => setRevealed(null)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FF6600] hover:bg-[#e55c00] text-white text-sm font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Panel Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-lg font-bold text-white">Edit Panel Settings</h2>
              <button
                onClick={() => setEditTarget(null)}
                aria-label="Close modal"
                className="w-9 h-9 flex items-center justify-center shrink-0 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Name / Label
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              {editTarget.role === 'admin' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      URL Slug
                    </label>
                    <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-[#FF6600]">
                      <span className="pl-3.5 pr-1 text-zinc-500 text-sm font-mono">/</span>
                      <input
                        type="text"
                        required
                        value={editSlug}
                        onChange={(e) => setEditSlug(e.target.value)}
                        className="w-full pr-3.5 py-2.5 bg-transparent text-sm text-white font-mono focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Shipment Visibility
                    </label>
                    <select
                      value={editScope}
                      onChange={(e) => setEditScope(e.target.value as AdminAccessScope)}
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF6600]"
                    >
                      <option value="own">Own Shipments Only</option>
                      <option value="all">All Shipments</option>
                    </select>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 text-sm font-medium hover:bg-zinc-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#FF6600] hover:bg-[#e55c00] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Passcode / Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-white">
                {resetTarget.role === 'super_admin' ? 'Reset Password' : 'Update Panel Passcode'}
              </h2>
              <button
                onClick={() => setResetTarget(null)}
                aria-label="Close modal"
                className="w-9 h-9 flex items-center justify-center shrink-0 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-zinc-400">
              {resetTarget.role === 'super_admin' ? (
                <>
                  Set a new password for <span className="text-white font-semibold">{resetTarget.email}</span>.
                </>
              ) : (
                <>
                  Enter a custom passcode for <span className="text-white font-semibold">{resetTarget.name}</span> or auto-generate a new random one.
                </>
              )}
            </p>
            <form onSubmit={handleResetSecret} className="space-y-4">
              <input
                type={resetTarget.role === 'super_admin' ? 'password' : 'text'}
                required
                minLength={resetTarget.role === 'super_admin' ? 8 : 4}
                value={resetSecret}
                onChange={(e) => setResetSecret(e.target.value)}
                placeholder={
                  resetTarget.role === 'super_admin'
                    ? 'New password (min. 8 characters)'
                    : 'New passcode (min. 4 characters)'
                }
                className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-[#FF6600]"
              />
              <div className="flex flex-wrap justify-between gap-2">
                {resetTarget.role === 'admin' ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleRegeneratePasscode(resetTarget)}
                    className="px-4 py-2.5 rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                  >
                    Auto-Generate New
                  </button>
                ) : (
                  <div />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setResetTarget(null)}
                    className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 text-sm font-medium hover:bg-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-[#FF6600] hover:bg-[#e55c00] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                  >
                    {submitting ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-2">Delete Admin Panel?</h2>
            <p className="text-sm text-zinc-400 mb-6 break-words">
              This will permanently deactivate <span className="text-white font-semibold">{deleteTarget.name}</span>
              {deleteTarget.slug ? ` (/${deleteTarget.slug})` : ''} and revoke its passcode.
            </p>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 text-sm font-medium hover:bg-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={submitting}
                className="w-full sm:w-auto min-h-[42px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? 'Deleting...' : 'Delete Panel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
