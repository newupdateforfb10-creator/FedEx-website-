import React, { useState } from 'react';
import { ShieldCheck, Lock, ArrowLeft, KeyRound, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminLoginProps {
  onSuccessLogin: () => void;
  onBackToCustomer: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccessLogin, onBackToCustomer }) => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { loginWithPasscode } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('Please enter the administrator access credential.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const result = await loginWithPasscode(passcode);

    if (result.success) {
      onSuccessLogin();
    } else {
      setError(result.error || 'Authentication failed. Please check your passcode.');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-200 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        {/* Back button */}
        <button
          onClick={onBackToCustomer}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Customer Tracking Panel</span>
        </button>

        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#4D148C] to-[#2e0b54] border border-purple-500/30 flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-[#4D148C]/30">
            <ShieldCheck className="w-8 h-8 text-[#FF6600]" />
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-black text-white tracking-tight">
              <span className="text-[#a855f7]">Fed</span><span className="text-[#FF6600]">Ex</span> Logistics Admin
            </h1>
            <p className="text-xs text-neutral-400 mt-1 font-medium">
              Authorized Dispatch Officer Authentication
            </p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-4 rounded-xl mb-6 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-2">
                Administrator Passcode
              </label>
              <div className="relative">
                <KeyRound className="w-5 h-5 text-neutral-500 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode (e.g. 292009)..."
                  className="w-full bg-[#050505] text-white placeholder-neutral-600 rounded-xl pl-11 pr-4 py-3 text-sm border border-purple-500/30 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none transition-all font-mono"
                  required
                />
              </div>
              <p className="text-[11px] text-neutral-400 mt-2 leading-relaxed">
                Enter your administrative security passcode (<span className="text-[#FF6600] font-mono font-bold">292009</span>) to access live shipment dispatch operations.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-[#FF6600] hover:bg-[#e05500] text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-[#FF6600]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Passcode...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Authenticate & Open Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 text-center text-[11px] text-neutral-500">
            <span>LogiTrack Enterprise Security • Firebase Auth & Firestore Protected</span>
          </div>
        </div>
      </div>
    </div>
  );
};
