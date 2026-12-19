import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  LogOut,
  Package,
  ShieldCheck,
  Truck,
  UserCheck,
  Clock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface CustomerAuthPageProps {
  mode: 'signin' | 'signup';
  onSwitchMode: (mode: 'signin' | 'signup') => void;
  onNavigate: (path: string) => void;
}

export const CustomerAuthPage: React.FC<CustomerAuthPageProps> = ({
  mode,
  onSwitchMode,
  onNavigate,
}) => {
  const { customerProfile, signUpCustomer, loginCustomer, logoutUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [address, setAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    setSuccessMessage(null);
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!fullName.trim() || !email.trim() || !password) {
          setErrorMessage('Please fill in all mandatory fields marked with an asterisk.');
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
          setSuccessMessage('Your FedEx Logistics account has been created successfully.');
          setTimeout(() => onNavigate('/'), 900);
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
          setSuccessMessage('Signed in successfully. Redirecting to your portal...');
          setTimeout(() => onNavigate('/'), 700);
        } else {
          setErrorMessage(res.error || 'Invalid email or password.');
        }
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full h-12 bg-white border border-[#767676] rounded-none px-4 text-sm sm:text-base text-[#1F2937] placeholder-[#6B7280] focus:outline-none focus:border-[#4D148C] focus:ring-2 focus:ring-[#4D148C]/15';

  // Logged-in Account Overview page
  if (customerProfile) {
    return (
      <div className="bg-white text-[#333333] font-sans min-h-[calc(100dvh-160px)]">
        <div className="bg-white border-b border-[#E5E7EB]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-2 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-bold text-[#007AB7] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span className="font-semibold text-[#333333]">My Account</span>
          </div>
        </div>

        <section className="bg-[#4D148C] text-white py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#FF8C42] mb-2">
              FedEx Customer Account
            </p>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight">
              Welcome back, {customerProfile.fullName}
            </h1>
            <p className="text-sm text-white/85 mt-2">{customerProfile.email}</p>
          </div>
        </section>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-left p-6 bg-white border border-[#E5E7EB] hover:border-[#4D148C] transition-colors cursor-pointer"
            >
              <Package className="w-7 h-7 text-[#4D148C] mb-3 stroke-[1.5]" />
              <h2 className="text-base font-bold text-[#333333]">Track a Package</h2>
              <p className="text-xs text-[#595959] mt-1">
                Look up real-time status and delivery checkpoints.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/delivery')}
              className="text-left p-6 bg-white border border-[#E5E7EB] hover:border-[#4D148C] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-7 h-7 text-[#FF6200] mb-3 stroke-[1.5]" />
              <h2 className="text-base font-bold text-[#333333]">Manage Delivery</h2>
              <p className="text-xs text-[#595959] mt-1">
                Hold at location, gate notes, or signature requests.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/pickup')}
              className="text-left p-6 bg-white border border-[#E5E7EB] hover:border-[#4D148C] transition-colors cursor-pointer"
            >
              <Truck className="w-7 h-7 text-[#4D148C] mb-3 stroke-[1.5]" />
              <h2 className="text-base font-bold text-[#333333]">Schedule a Pickup</h2>
              <p className="text-xs text-[#595959] mt-1">
                Request courier collection from your address.
              </p>
            </button>
          </div>

          <div className="bg-[#F7F7F7] border border-[#E5E7EB] p-6 space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#4D148C]">
              Account Profile Summary
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs font-semibold text-[#595959] block">Full Name</span>
                <span className="font-bold text-[#1F2937]">{customerProfile.fullName}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-[#595959] block">Email Address</span>
                <span className="font-bold text-[#1F2937]">{customerProfile.email}</span>
              </div>
              {customerProfile.phone && (
                <div>
                  <span className="text-xs font-semibold text-[#595959] block">Phone Number</span>
                  <span className="font-medium text-[#1F2937]">{customerProfile.phone}</span>
                </div>
              )}
              {customerProfile.company && (
                <div>
                  <span className="text-xs font-semibold text-[#595959] block">Company</span>
                  <span className="font-medium text-[#1F2937]">{customerProfile.company}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={async () => {
                  await logoutUser();
                  onNavigate('/');
                }}
                className="px-6 py-3 min-h-[44px] bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-extrabold uppercase tracking-wider rounded-none inline-flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-white text-[#333333] font-sans min-h-[calc(100dvh-160px)]">
      {/* Crisp Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-2 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-bold text-[#007AB7] hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span className="font-semibold text-[#333333]">
            {mode === 'signin' ? 'Log In' : 'Open an Account'}
          </span>
        </div>
      </div>

      {/* Authentic FedEx Purple Banner */}
      <section className="bg-[#4D148C] text-white py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#FF8C42] mb-2">
            FedEx Customer Portal
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-tight">
            {mode === 'signin'
              ? 'Log in to your FedEx account'
              : 'Create a free FedEx account'}
          </h1>
          <p className="text-sm sm:text-base text-white/90 mt-2 max-w-2xl">
            {mode === 'signin'
              ? 'Manage shipments, delivery preferences, and direct dispatch support.'
              : 'Please fill the mandatory field(s) marked with an asterisk to get started.'}
          </p>
        </div>
      </section>

      {/* Main Dedicated Two-Column Form Layout */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Form Column (Matches Screenshot 3 crisp sharp white standard) */}
          <div className="lg:col-span-7">
            {/* Switch Tabs */}
            <div className="grid grid-cols-2 border-b border-[#E5E7EB] mb-8">
              <button
                type="button"
                onClick={() => onSwitchMode('signin')}
                className={`pb-3.5 text-sm font-bold uppercase tracking-wider border-b-[3px] transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'border-[#FF6200] text-[#4D148C]'
                    : 'border-transparent text-[#595959] hover:text-[#333333]'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('signup')}
                className={`pb-3.5 text-sm font-bold uppercase tracking-wider border-b-[3px] transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'border-[#FF6200] text-[#4D148C]'
                    : 'border-transparent text-[#595959] hover:text-[#333333]'
                }`}
              >
                Create Account
              </button>
            </div>

            {successMessage && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 border-l-4 border-l-emerald-600 text-emerald-800 text-sm font-semibold flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-200 border-l-4 border-l-rose-600 text-rose-700 text-sm font-semibold">
                {errorMessage}
              </div>
            )}

            <p className="text-sm text-[#595959] mb-6">
              Please fill the mandatory field(s) marked with an asterisk (*).
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === 'signup' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-full-name"
                      className="block text-sm font-semibold text-[#333333] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="auth-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-company"
                      className="block text-sm font-semibold text-[#333333] mb-1.5"
                    >
                      Company Name
                    </label>
                    <input
                      id="auth-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-semibold text-[#333333] mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-semibold text-[#333333] mb-1.5"
                >
                  Password *
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </div>

              {mode === 'signup' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="block text-sm font-semibold text-[#333333] mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-address"
                      className="block text-sm font-semibold text-[#333333] mb-1.5"
                    >
                      Default Delivery Address
                    </label>
                    <input
                      id="auth-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto min-w-[220px] h-13 py-3.5 px-8 bg-[#FF6200] hover:bg-[#E05600] disabled:opacity-50 text-white text-sm font-bold uppercase tracking-[0.12em] rounded-none transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{mode === 'signin' ? 'Log In' : 'Create Account'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-8 pt-6 border-t border-[#E5E7EB] text-sm text-[#595959]">
              {mode === 'signin' ? (
                <>
                  Don&apos;t have a FedEx account yet?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode('signup')}
                    className="font-bold text-[#007AB7] hover:underline cursor-pointer"
                  >
                    Create a free account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode('signin')}
                    className="font-bold text-[#007AB7] hover:underline cursor-pointer"
                  >
                    Log in here
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Benefits Column */}
          <aside className="lg:col-span-5 bg-[#F7F7F7] border border-[#E5E7EB] border-t-4 border-t-[#4D148C] p-6 sm:p-8 space-y-6">
            <h2 className="text-lg font-bold text-[#333333]">
              Why open a FedEx Logistics account?
            </h2>

            <ul className="space-y-5 text-sm">
              <li className="flex items-start gap-3">
                <Package className="w-5 h-5 text-[#4D148C] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1F2937] block">Personalized Shipping Rates</strong>
                  <span className="text-xs text-[#595959]">
                    Access instant quotes across air express, ground, and freight tiers.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#FF6200] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1F2937] block">Faster Pickup Booking</strong>
                  <span className="text-xs text-[#595959]">
                    Save your address and book courier collections in seconds.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <UserCheck className="w-5 h-5 text-[#4D148C] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1F2937] block">Delivery Preferences</strong>
                  <span className="text-xs text-[#595959]">
                    Request holds, signature checks, or updated delivery windows.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#FF6200] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#1F2937] block">24/7 Priority Dispatch Support</strong>
                  <span className="text-xs text-[#595959]">
                    Message operations staff directly via live chat whenever you need help.
                  </span>
                </div>
              </li>
            </ul>
          </aside>
        </div>
      </main>
    </div>
  );
};
