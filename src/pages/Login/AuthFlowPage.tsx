import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Phone,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';
import { BrandMark } from '../../components/common/BrandMark';
import { useApp } from '../../context/AppContext';
import { validateEmail, validatePassword, validatePhone } from '../../utils/validation';

type AuthStep =
  | 'entry'
  | 'email-existing'
  | 'email-new'
  | 'phone'
  | 'otp'
  | 'forgot-email'
  | 'forgot-reset';

const COUNTRY_CODES = [
  { code: '+1', label: 'US (+1)' },
  { code: '+91', label: 'IN (+91)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'AU (+61)' },
  { code: '+49', label: 'DE (+49)' },
];

export const AuthFlowPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, updateProfile, setIsAuthenticated } = useApp();

  const [step, setStep] = useState<AuthStep>('entry');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);

  const [resetSuccess, setResetSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<'email' | 'password' | 'confirm' | 'phone' | 'otp' | null>(null);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step !== 'otp' || resendTimer <= 0) return;
    const timer = window.setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, resendTimer]);

  const clearErrors = () => {
    setErrorMsg(null);
    setFieldError(null);
  };

  // Entry email submission -> determines Existing vs New Account path
  const handleEntryContinue = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const err = validateEmail(email);
    if (err) {
      setFieldError('email');
      setErrorMsg(err);
      return;
    }
    const normalized = email.trim().toLowerCase();
    const isKnownExisting =
      normalized === profile.email.toLowerCase() ||
      normalized.includes('existing') ||
      normalized === 'maya@forma.so';
    setPassword('');
    setConfirmPassword('');
    setStep(isKnownExisting ? 'email-existing' : 'email-new');
  };

  // Existing account login
  const handleExistingSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    if (!password) {
      setFieldError('password');
      setErrorMsg('Please enter your password.');
      return;
    }
    if (password === 'wrong' || password.length < 6) {
      setFieldError('password');
      setErrorMsg('Incorrect password. Please check and try again.');
      return;
    }
    updateProfile({ email: email.trim() });
    setIsAuthenticated(true);
    navigate('/dashboard/bookings');
  };

  // New account creation
  const handleNewAccountCreate = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const passErr = validatePassword(password);
    if (passErr) {
      setFieldError('password');
      setErrorMsg(passErr);
      return;
    }
    if (password !== confirmPassword) {
      setFieldError('confirm');
      setErrorMsg('Passwords do not match.');
      return;
    }
    updateProfile({ email: email.trim() });
    setIsAuthenticated(true);
    navigate('/onboarding/profile');
  };

  // Google OAuth simulated sign-in
  const handleGoogleContinue = () => {
    clearErrors();
    updateProfile({ email: profile.email || 'maya@forma.so' });
    setIsAuthenticated(true);
    navigate('/onboarding/profile');
  };

  // Phone number entry -> OTP Verification
  const handlePhoneContinue = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const err = validatePhone(phoneNumber);
    if (err) {
      setFieldError('phone');
      setErrorMsg(err);
      return;
    }
    setOtpDigits(['', '', '', '', '', '']);
    setResendTimer(30);
    setStep('otp');
  };

  // OTP Verification
  const handleOtpChange = (index: number, value: string) => {
    clearErrors();
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setFieldError('otp');
      setErrorMsg('Please enter all 6 digits.');
      return;
    }
    if (code === '000000') {
      setFieldError('otp');
      setErrorMsg('Incorrect verification code. Try 123456.');
      return;
    }
    updateProfile({ phone: `${countryCode} ${phoneNumber.trim()}` });
    setIsAuthenticated(true);
    navigate('/onboarding/profile');
  };

  // Forgot password flow
  const handleForgotEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const err = validateEmail(email);
    if (err) {
      setFieldError('email');
      setErrorMsg(err);
      return;
    }
    setPassword('');
    setConfirmPassword('');
    setResetSuccess(false);
    setStep('forgot-reset');
  };

  const handleForgotResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const passErr = validatePassword(password);
    if (passErr) {
      setFieldError('password');
      setErrorMsg(passErr);
      return;
    }
    if (password !== confirmPassword) {
      setFieldError('confirm');
      setErrorMsg('Passwords do not match.');
      return;
    }
    setResetSuccess(true);
    window.setTimeout(() => {
      setResetSuccess(false);
      setStep('email-existing');
      setPassword('');
    }, 1100);
  };

  const isOtpFilled = otpDigits.every((d) => d.length === 1);

  return (
    <div className="min-h-screen bg-[#F5F5F7] relative flex flex-col justify-between">
      {/* Subtle Landing Backdrop mirroring Figma modal-over-landing frame */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden opacity-45 select-none"
        aria-hidden="true"
      >
        <div className="max-w-5xl mx-auto px-6 pt-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-400">
            <span className="w-6 h-6 rounded-md bg-neutral-300" />
            <span>Forma</span>
          </div>
          <div className="h-7 w-16 rounded-md bg-neutral-300" />
        </div>
        <div className="max-w-3xl mx-auto px-6 pt-20 text-center">
          <div className="h-9 w-3/4 mx-auto rounded-lg bg-neutral-300/70 mb-4" />
          <div className="h-4 w-1/2 mx-auto rounded bg-neutral-200 mb-10" />
          <div className="h-72 w-full rounded-2xl bg-neutral-200/80 border border-neutral-300/60" />
        </div>
      </div>

      {/* Top Back to Landing */}
      <div className="relative z-10 px-6 pt-5">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#141518] bg-white/90 border border-neutral-200 rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to home</span>
        </button>
      </div>

      {/* Centered Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[420px] bg-white border border-neutral-200 rounded-2xl shadow-[0_24px_60px_rgba(20,21,24,0.09)] p-7 sm:p-8">
          {/* STEP 1: Entry — Sign in or Sign up */}
          {step === 'entry' && (
            <div>
              <div className="flex flex-col items-center text-center mb-6">
                <BrandMark size="lg" />
                <h1 className="font-display text-xl font-bold text-[#141518] mt-4">
                  Sign in or Sign up
                </h1>
                <p className="text-sm text-neutral-500 mt-1">
                  Enter your email to access or create your creator page
                </p>
              </div>

              <form onSubmit={handleEntryContinue} noValidate className="space-y-4">
                <div>
                  <label htmlFor="auth-email" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldError === 'email') clearErrors();
                    }}
                    placeholder="name@company.com"
                    className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-white transition-colors focus:outline-none ${
                      fieldError === 'email'
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-neutral-200 focus:border-[#141518]'
                    }`}
                  />
                  {fieldError === 'email' && errorMsg && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className={`w-full h-11 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    email.trim().length > 0
                      ? 'bg-[#141518] text-white hover:bg-neutral-800'
                      : 'bg-neutral-200 text-neutral-500 hover:bg-neutral-300'
                  }`}
                >
                  Continue
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-neutral-200" />
                <span className="text-xs text-neutral-400">or</span>
                <div className="h-px flex-1 bg-neutral-200" />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleContinue}
                  className="w-full h-11 px-4 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-sm font-medium text-[#141518] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clearErrors();
                    setStep('phone');
                  }}
                  className="w-full h-11 px-4 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-sm font-medium text-[#141518] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-neutral-600" />
                  <span>Continue with Phone</span>
                </button>
              </div>

              <div className="mt-5 pt-4 border-t border-neutral-100 text-center">
                <button
                  type="button"
                  onClick={() => {
                    clearErrors();
                    setEmail('maya@forma.so');
                  }}
                  className="text-xs text-neutral-500 hover:text-[#141518] underline underline-offset-2 cursor-pointer"
                >
                  Fill existing demo account (maya@forma.so)
                </button>
              </div>
            </div>
          )}

          {/* STEP 2A: Continue with Email (Existing Account) */}
          {step === 'email-existing' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  clearErrors();
                  setStep('entry');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#141518] mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <h1 className="font-display text-xl font-bold text-[#141518]">Welcome back</h1>
              <p className="text-sm text-neutral-500 mt-1">Sign in to continue to your workspace</p>

              <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between gap-2">
                <span className="text-sm text-[#141518] truncate">{email}</span>
                <button
                  type="button"
                  onClick={() => {
                    clearErrors();
                    setStep('entry');
                  }}
                  className="text-xs font-medium text-[#5B3DF5] hover:underline shrink-0 cursor-pointer"
                >
                  Change
                </button>
              </div>

              <form onSubmit={handleExistingSignIn} noValidate className="mt-4 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="existing-password" className="text-xs font-medium text-neutral-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        clearErrors();
                        setStep('forgot-email');
                      }}
                      className="text-xs font-medium text-neutral-600 hover:text-[#141518] cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="existing-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldError === 'password') clearErrors();
                      }}
                      placeholder="Enter your password"
                      className={`w-full h-11 pl-3.5 pr-10 text-sm rounded-xl border bg-white transition-colors focus:outline-none ${
                        fieldError === 'password'
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-neutral-200 focus:border-[#141518]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldError === 'password' && errorMsg && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className={`w-full h-11 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    password.length > 0
                      ? 'bg-[#141518] text-white hover:bg-neutral-800'
                      : 'bg-neutral-200 text-neutral-500 hover:bg-neutral-300'
                  }`}
                >
                  Sign in
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-neutral-500">
                New to Forma?{' '}
                <button
                  type="button"
                  onClick={() => {
                    clearErrors();
                    setPassword('');
                    setStep('email-new');
                  }}
                  className="font-semibold text-[#141518] hover:underline cursor-pointer"
                >
                  Create a new account
                </button>
              </p>
            </div>
          )}

          {/* STEP 2B: Continue with Email (New Account) */}
          {step === 'email-new' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  clearErrors();
                  setStep('entry');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#141518] mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <h1 className="font-display text-xl font-bold text-[#141518]">Create your account</h1>
              <p className="text-sm text-neutral-500 mt-1">
                Set a strong password for <span className="text-[#141518] font-medium">{email}</span>
              </p>

              <form onSubmit={handleNewAccountCreate} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="new-password" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Create password
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldError === 'password') clearErrors();
                      }}
                      placeholder="Minimum 8 characters"
                      className={`w-full h-11 pl-3.5 pr-10 text-sm rounded-xl border bg-white transition-colors focus:outline-none ${
                        fieldError === 'password'
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-neutral-200 focus:border-[#141518]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldError === 'password' && errorMsg && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirm-password" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (fieldError === 'confirm') clearErrors();
                      }}
                      placeholder="Re-enter password"
                      className={`w-full h-11 pl-3.5 pr-10 text-sm rounded-xl border bg-white transition-colors focus:outline-none ${
                        fieldError === 'confirm'
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-neutral-200 focus:border-[#141518]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((s) => !s)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldError === 'confirm' && errorMsg && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>

                {/* Password rule checklist */}
                <div className="text-xs text-neutral-500 space-y-1 pt-0.5">
                  <p className={password.length >= 8 ? 'text-emerald-700 font-medium' : ''}>
                    • At least 8 characters
                  </p>
                  <p className={/[A-Z]/.test(password) && /[0-9]/.test(password) ? 'text-emerald-700 font-medium' : ''}>
                    • At least 1 uppercase letter and 1 number
                  </p>
                </div>

                <button
                  type="submit"
                  className={`w-full h-11 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    password.length > 0 && confirmPassword.length > 0
                      ? 'bg-[#141518] text-white hover:bg-neutral-800'
                      : 'bg-neutral-200 text-neutral-500 hover:bg-neutral-300'
                  }`}
                >
                  Create account
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-neutral-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    clearErrors();
                    setPassword('');
                    setStep('email-existing');
                  }}
                  className="font-semibold text-[#141518] hover:underline cursor-pointer"
                >
                  Sign in instead
                </button>
              </p>
            </div>
          )}

          {/* STEP 3: Sign in or Sign up via Phone */}
          {step === 'phone' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  clearErrors();
                  setStep('entry');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#141518] mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div className="flex flex-col items-center text-center mb-6">
                <BrandMark size="lg" />
                <h1 className="font-display text-xl font-bold text-[#141518] mt-4">
                  Sign in via Phone
                </h1>
                <p className="text-sm text-neutral-500 mt-1">
                  We will send a 6-digit verification code via SMS
                </p>
              </div>

              <form onSubmit={handlePhoneContinue} noValidate className="space-y-4">
                <div>
                  <label htmlFor="phone-input" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Phone number
                  </label>
                  <div className="flex gap-2">
                    <div className="relative">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        aria-label="Country code"
                        className="h-11 pl-3 pr-7 text-sm rounded-xl border border-neutral-200 bg-white appearance-none focus:outline-none focus:border-[#141518] cursor-pointer"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                    </div>
                    <input
                      id="phone-input"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        if (fieldError === 'phone') clearErrors();
                      }}
                      placeholder="(415) 890-2310"
                      className={`flex-1 h-11 px-3.5 text-sm tabular-nums rounded-xl border bg-white focus:outline-none ${
                        fieldError === 'phone'
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-neutral-200 focus:border-[#141518]'
                      }`}
                    />
                  </div>
                  {fieldError === 'phone' && errorMsg && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className={`w-full h-11 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    phoneNumber.trim().length > 0
                      ? 'bg-[#141518] text-white hover:bg-neutral-800'
                      : 'bg-neutral-200 text-neutral-500 hover:bg-neutral-300'
                  }`}
                >
                  Continue
                </button>
              </form>
            </div>
          )}

          {/* STEP 4: OTP Verification */}
          {step === 'otp' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  clearErrors();
                  setStep('phone');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#141518] mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change number</span>
              </button>

              <h1 className="font-display text-xl font-bold text-[#141518]">OTP Verification</h1>
              <p className="text-sm text-neutral-500 mt-1">
                Enter the 6-digit code sent to{' '}
                <span className="font-medium text-[#141518] tabular-nums">
                  {countryCode} {phoneNumber}
                </span>
              </p>

              <form onSubmit={handleVerifyOtp} noValidate className="mt-6 space-y-5">
                <div>
                  <div className="grid grid-cols-6 gap-2">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`OTP digit ${idx + 1}`}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        onPaste={handleOtpPaste}
                        className={`h-12 text-center font-mono text-lg font-semibold tabular-nums rounded-xl border bg-white focus:outline-none transition-colors ${
                          fieldError === 'otp'
                            ? 'border-red-500 text-red-600 focus:border-red-600'
                            : 'border-neutral-200 text-[#141518] focus:border-[#141518]'
                        }`}
                      />
                    ))}
                  </div>
                  {fieldError === 'otp' && errorMsg && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-neutral-500">
                  <span>
                    {resendTimer > 0 ? (
                      <span className="tabular-nums">Resend code in {resendTimer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setResendTimer(30);
                          clearErrors();
                        }}
                        className="font-semibold text-[#141518] hover:underline cursor-pointer"
                      >
                        Resend code
                      </button>
                    )}
                  </span>
                  <span className="text-neutral-400">000000 tests error state</span>
                </div>

                <button
                  type="submit"
                  className={`w-full h-11 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    isOtpFilled
                      ? 'bg-[#141518] text-white hover:bg-neutral-800'
                      : 'bg-neutral-200 text-neutral-500 hover:bg-neutral-300'
                  }`}
                >
                  Verify & Continue
                </button>
              </form>
            </div>
          )}

          {/* STEP 5A: Forgot Password — Email Request */}
          {step === 'forgot-email' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  clearErrors();
                  setStep('email-existing');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#141518] mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to sign in</span>
              </button>

              <h1 className="font-display text-xl font-bold text-[#141518]">Forgot password</h1>
              <p className="text-sm text-neutral-500 mt-1">
                Confirm your email address and we will send a password reset code.
              </p>

              <form onSubmit={handleForgotEmailSubmit} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Email address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldError === 'email') clearErrors();
                    }}
                    placeholder="name@company.com"
                    className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-white focus:outline-none ${
                      fieldError === 'email'
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-neutral-200 focus:border-[#141518]'
                    }`}
                  />
                  {fieldError === 'email' && errorMsg && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl text-sm font-semibold bg-[#141518] text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Send reset link
                </button>
              </form>
            </div>
          )}

          {/* STEP 5B: Forgot Password — Set New Password */}
          {step === 'forgot-reset' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  clearErrors();
                  setStep('forgot-email');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#141518] mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <h1 className="font-display text-xl font-bold text-[#141518]">Set new password</h1>
              <p className="text-sm text-neutral-500 mt-1">
                Resetting password for <span className="font-medium text-[#141518]">{email}</span>
              </p>

              {resetSuccess ? (
                <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <p className="text-sm font-medium">Password updated. Returning to sign in...</p>
                </div>
              ) : (
                <form onSubmit={handleForgotResetSubmit} noValidate className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="reset-pass" className="block text-xs font-medium text-neutral-700 mb-1.5">
                      New password
                    </label>
                    <div className="relative">
                      <input
                        id="reset-pass"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (fieldError === 'password') clearErrors();
                        }}
                        placeholder="Minimum 8 characters"
                        className={`w-full h-11 pl-3.5 pr-10 text-sm rounded-xl border bg-white focus:outline-none ${
                          fieldError === 'password'
                            ? 'border-red-500 focus:border-red-600'
                            : 'border-neutral-200 focus:border-[#141518]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {fieldError === 'password' && errorMsg && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errorMsg}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reset-confirm" className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Confirm new password
                    </label>
                    <input
                      id="reset-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (fieldError === 'confirm') clearErrors();
                      }}
                      placeholder="Re-enter new password"
                      className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-white focus:outline-none ${
                        fieldError === 'confirm'
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-neutral-200 focus:border-[#141518]'
                      }`}
                    />
                    {fieldError === 'confirm' && errorMsg && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errorMsg}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl text-sm font-semibold bg-[#141518] text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    Update password
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-xs text-neutral-400">
        Forma Creator Studio
      </footer>
    </div>
  );
};
