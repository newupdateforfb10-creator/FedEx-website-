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
  LogIn as LogInIcon,
} from 'lucide-react';

interface CustomerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export const CustomerAuthModal: React.FC<CustomerAuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin',
}) => {
  const { signUpCustomer, loginCustomer } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);

  React.useEffect(() => {
    setMode(initialMode);
    setErrorMessage(null);
    setSuccessMessage(null);
  }, [initialMode, isOpen]);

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
          fullName.trim(),
          email.trim(),
          password,
          phone.trim(),
          company.trim(),
          address.trim()
        );

        if (res.success) {
          setSuccessMessage('Account created successfully! Welcome to FedEx Logistics.');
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

  const inputClass =
    'w-full h-12 bg-white text-[#1F2937] placeholder-[#6B7280] rounded-none pl-9 pr-3 text-sm border border-[#767676] focus:border-[#4D148C] focus:ring-1 focus:ring-[#4D148C] focus:outline-none';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto bg-white border border-[#E5E7EB] rounded-none shadow-2xl text-[#333333]">
        {/* Authentic FedEx Purple Header Strip */}
        <div className="bg-[#4D148C] text-white px-5 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <ShieldIcon className="w-5 h-5 text-[#FF8C42] shrink-0" />
            <div>
              <h2 className="text-base font-bold leading-tight">
                {mode === 'signin' ? 'Customer Sign In' : 'Create FedEx Account'}
              </h2>
              <p className="text-[11px] text-purple-200">
                {mode === 'signin'
                  ? 'Access saved shipments & dispatch support'
                  : 'Register for tracking alerts & global dispatch'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-white hover:text-[#FF8C42] transition-colors cursor-pointer"
            aria-label="Close Modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 border border-[#E5E7EB] rounded-[2px] overflow-hidden mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMessage(null);
              }}
              className={`py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'signin'
                  ? 'bg-[#FF6200] text-white'
                  : 'bg-[#F3F4F6] text-[#333333] hover:bg-[#E5E7EB]'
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
              className={`py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#4D148C] text-white'
                  : 'bg-[#F3F4F6] text-[#333333] hover:bg-[#E5E7EB]'
              }`}
            >
              <SignUpIcon className="w-3.5 h-3.5" />
              Register
            </button>
          </div>

          {successMessage && (
            <div className="mb-4 p-3 rounded bg-emerald-50 border border-emerald-200 border-l-4 border-l-emerald-600 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckIcon className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="mb-4 p-3 rounded bg-rose-50 border border-rose-200 border-l-4 border-l-rose-600 text-rose-700 text-xs font-semibold">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-bold text-[#333333] mb-1">
                  Full Name <span className="text-[#FF6200]">*</span>
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jonathan Vance"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-[#333333] mb-1">
                Email Address <span className="text-[#FF6200]">*</span>
              </label>
              <div className="relative">
                <MailIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#333333] mb-1">
                Password <span className="text-[#FF6200]">*</span>
              </label>
              <div className="relative">
                <LockIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            {mode === 'signup' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#333333] mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <PhoneIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 019-2834"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#333333] mb-1">
                      Company
                    </label>
                    <div className="relative">
                      <BuildingIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Organization Name"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#333333] mb-1">
                    Default Delivery Address
                  </label>
                  <div className="relative">
                    <MapPinIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street, City, Country"
                      className={inputClass}
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 min-h-[44px] bg-[#FF6200] hover:bg-[#E05600] text-white text-xs font-extrabold uppercase tracking-[0.12em] rounded-[2px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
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
        </div>
      </div>
    </div>
  );
};
