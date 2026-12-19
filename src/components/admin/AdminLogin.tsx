import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  ArrowLeft,
  KeyRound,
  AlertCircle,
  RefreshCw,
  Mail,
  User,
  Crown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminLoginProps {
  onSuccessLogin: () => void;
  onBackToCustomer: () => void;
  panelSlug?: string;
  panelName?: string;
  panelSuspended?: boolean;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onSuccessLogin,
  onBackToCustomer,
  panelSlug,
  panelName,
  panelSuspended,
}) => {
  const {
    needsAdminSetup,
    passcodeModeEnabled,
    loginAdminWithCredentials,
    loginAdminWithPasscode,
    loginAdminPanel,
    setupSuperAdmin,
  } = useAuth();

  const isPanelMode = Boolean(panelSlug);
  const [mode, setMode] = useState<'credentials' | 'passcode'>(() =>
    passcodeModeEnabled ? 'passcode' : 'credentials'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPanelMode && passcodeModeEnabled) {
      setMode('passcode');
    }
  }, [isPanelMode, passcodeModeEnabled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isPanelMode && panelSlug) {
      if (panelSuspended) {
        setError('This admin panel has been suspended. Please contact your administrator.');
        return;
      }
      if (!passcode.trim()) {
        setError('Please enter your panel passcode.');
        return;
      }
      setSubmitting(true);
      const res = await loginAdminPanel(panelSlug, passcode.trim());
      setSubmitting(false);
      if (res.success) {
        onSuccessLogin();
      } else {
        setError(res.error || 'Incorrect passcode for this admin panel.');
      }
      return;
    }

    if (needsAdminSetup) {
      if (!name.trim() || !email.trim()) {
        setError('Please enter your name and email address.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      const res = await setupSuperAdmin(name.trim(), email.trim(), password);
      setSubmitting(false);
      if (res.success) {
        onSuccessLogin();
      } else {
        setError(res.error || 'Could not complete setup.');
      }
      return;
    }

    if (mode === 'passcode') {
      if (!passcode.trim()) {
        setError('Please enter your access credential.');
        return;
      }
      setSubmitting(true);
      const res = await loginAdminWithPasscode(passcode);
      setSubmitting(false);
      if (res.success) {
        onSuccessLogin();
      } else {
        setError(res.error || 'Authentication failed. Please check your credentials.');
      }
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    const res = await loginAdminWithCredentials(email.trim(), password);
    setSubmitting(false);
    if (res.success) {
      onSuccessLogin();
    } else {
      setError(res.error || 'Invalid email or password.');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#050505] text-neutral-200 flex items-center justify-center px-4 py-8 sm:py-12 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] relative overflow-hidden">
      {/* Subtle FedEx purple radial glow */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#4D148C_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        <button
          onClick={onBackToCustomer}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white mb-5 transition-colors cursor-pointer min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tracking Portal</span>
        </button>

        <div className="bg-[#0a0a0c] border border-white/10 rounded-3xl p-5 sm:p-8 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#4D148C] to-[#2e0b54] border border-purple-500/30 flex items-center justify-center text-white mx-auto mb-5 shadow-xl shadow-[#4D148C]/30">
            {!isPanelMode && needsAdminSetup ? (
              <Crown className="w-7 h-7 text-[#FF6600]" />
            ) : (
              <ShieldCheck className="w-8 h-8 text-[#FF6600]" />
            )}
          </div>

          <div className="text-center mb-7">
            <img
              src="/fedex-logo-white.svg"
              alt="FedEx Logistics"
              className="h-10 w-auto object-contain mx-auto mb-2"
            />
            {isPanelMode ? (
              <>
                <h1 className="text-base font-bold text-white mt-2">
                  {panelName || 'Admin Panel'}
                </h1>
                <p className="text-xs text-neutral-400 mt-1 font-medium">
                  Enter your passcode to unlock this panel
                </p>
              </>
            ) : (
              <p className="text-xs text-neutral-400 mt-1 font-medium">
                {needsAdminSetup
                  ? 'First-Time Super Admin Account Setup'
                  : 'Authorized Staff Sign In'}
              </p>
            )}
          </div>

          {isPanelMode && panelSuspended && (
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs p-3.5 rounded-xl mb-5 leading-relaxed">
              This admin panel is currently suspended. Please contact your administrator to restore access.
            </div>
          )}

          {!isPanelMode && needsAdminSetup && (
            <div className="bg-[#4D148C]/20 border border-purple-500/30 text-purple-200 text-xs p-3.5 rounded-xl mb-5 leading-relaxed">
              No administrator account exists yet. Create your primary Super Admin account now — this setup locks permanently once completed.
            </div>
          )}

          {!isPanelMode && !needsAdminSetup && passcodeModeEnabled && (
            <div className="grid grid-cols-2 gap-1.5 bg-[#050505] p-1 rounded-xl border border-white/10 mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('passcode');
                  setError(null);
                }}
                className={`py-2 min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  mode === 'passcode'
                    ? 'bg-[#4D148C] text-white'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Passcode
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('credentials');
                  setError(null);
                }}
                className={`py-2 min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  mode === 'credentials'
                    ? 'bg-[#4D148C] text-white'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Staff Account
              </button>
            </div>
          )}

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3.5 rounded-xl mb-5 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isPanelMode ? (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Panel Passcode
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    autoComplete="off"
                    disabled={Boolean(panelSuspended)}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter panel passcode"
                    className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none font-mono disabled:opacity-50"
                    required
                  />
                </div>
              </div>
            ) : needsAdminSetup ? (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Super Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Password (min. 8 characters)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      minLength={8}
                      className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      minLength={8}
                      className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </>
            ) : mode === 'passcode' ? (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Super Admin Passcode
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    autoComplete="off"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter Super Admin passcode"
                    className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Staff Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      autoComplete="username"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter staff email"
                      className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting || Boolean(isPanelMode && panelSuspended)}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-[#FF6600]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>
                    {isPanelMode
                      ? 'Unlocking Panel...'
                      : needsAdminSetup
                      ? 'Creating Super Admin...'
                      : 'Verifying...'}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    {isPanelMode
                      ? 'Unlock Admin Panel'
                      : needsAdminSetup
                      ? 'Create Super Admin & Enter'
                      : 'Sign In to Console'}
                  </span>
                </>
              )}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-white/10 text-center text-[11px] text-neutral-500">
            FedEx Logistics • Secure Operations Access
          </div>
        </div>
      </div>
    </div>
  );
};
