import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  X as CloseIcon,
  User as UserIcon,
  Mail as MailIcon,
  Lock as LockIcon,
  Phone as PhoneIcon,
  Building as BuildingIcon,
  MapPin as MapPinIcon,
  CheckCircle2 as CheckIcon,
  ArrowRight as ArrowIcon,
  ShieldCheck as ShieldIcon,
  UserPlus as SignUpIcon,
  LogIn as LogInIcon
} from 'lucide-react';

interface CustomerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export const CustomerAuthModal: React.FC<CustomerAuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin'
}) => {
  const { signUpCustomer, loginCustomer } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [address, setAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!fullName.trim() || !email.trim() || !password) {
          setErrorMessage('Please fill in all required fields.');
          setLoading(false);
          return;
        }

        const res = await signUpCustomer(
          email.trim(),
          password,
          fullName.trim(),
          phone.trim(),
          company.trim(),
          address.trim()
        );

        if (res.success) {
          setSuccessMessage('Account created successfully! Welcome to FedEx Global Logistics.');
          setTimeout(() => {
            onClose();
          }, 1200);
        } else {
          setErrorMessage(res.error || 'Registration failed.');
        }
      } else {
        if (!email.trim() || !password) {
          setErrorMessage('Please enter your email address and password.');
          setLoading(false);
          return;
        }

        const res = await loginCustomer(email.trim(), password);
        if (res.success) {
          setSuccessMessage('Welcome back! Signed in successfully.');
          setTimeout(() => {
            onClose();
          }, 1000);
        } else {
          setErrorMessage(res.error || 'Invalid credentials.');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoCustomer = () => {
    setEmail('customer.demo@fedexlogistics.com');
    setPassword('DemoUser2026!');
    setFullName('Jonathan Vance');
    setPhone('+1 (555) 019-2834');
    setCompany('Vance Global Imports');
    setAddress('100 FedEx Parkway, Memphis, TN 38120');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden text-neutral-200">
        {/* Top Header Glow Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-purple-600 via-[#FF6600] to-emerald-500" />

        <div className="p-6">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>

          {/* Icon & Title */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#4D148C]/30 border border-[#4D148C]/50 flex items-center justify-center text-[#FF6600]">
              <ShieldIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                {mode === 'signin' ? 'Customer Sign In' : 'Create Customer Account'}
              </h2>
              <p className="text-xs text-neutral-400">
                {mode === 'signin'
                  ? 'Access your saved shipments & priority dispatch support'
                  : 'Register for live tracking notifications & global dispatch'}
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-white/5 rounded-xl border border-white/10 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'signin'
                  ? 'bg-[#FF6600] text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LogInIcon className="w-3.5 h-3.5" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#4D148C] text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <SignUpIcon className="w-3.5 h-3.5" />
              Register
            </button>
          </div>

          {/* Success Banner */}
          {successMessage && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
              <CheckIcon className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center justify-between gap-2">
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                  Full Name <span className="text-[#FF6600]">*</span>
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3 top-2.5 text-neutral-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jonathan Vance"
                    className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl pl-9 pr-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                Email Address <span className="text-[#FF6600]">*</span>
              </label>
              <div className="relative">
                <MailIcon className="w-4 h-4 absolute left-3 top-2.5 text-neutral-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl pl-9 pr-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                Password <span className="text-[#FF6600]">*</span>
              </label>
              <div className="relative">
                <LockIcon className="w-4 h-4 absolute left-3 top-2.5 text-neutral-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl pl-9 pr-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none font-mono"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <PhoneIcon className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-neutral-500" />
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 019-2834"
                        className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl pl-8 pr-2 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                      Company
                    </label>
                    <div className="relative">
                      <BuildingIcon className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-neutral-500" />
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Organization Name"
                        className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl pl-8 pr-2 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                    Default Delivery Address
                  </label>
                  <div className="relative">
                    <MapPinIcon className="w-4 h-4 absolute left-3 top-2.5 text-neutral-500" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street, City, Country"
                      className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl pl-9 pr-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 bg-gradient-to-r from-[#FF6600] to-[#E05500] hover:from-[#E05500] hover:to-[#C04400] text-white text-xs font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{mode === 'signin' ? 'Sign In to Portal' : 'Create Customer Account'}</span>
                  <ArrowIcon className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill Helper */}
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
            <span className="text-neutral-500">Testing?</span>
            <button
              type="button"
              onClick={handleDemoCustomer}
              className="text-[#FF6600] hover:text-white transition-colors underline font-medium cursor-pointer"
            >
              Fill Demo Customer Info
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
