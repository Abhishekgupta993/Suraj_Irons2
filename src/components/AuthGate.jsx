import React, { useState } from 'react';
import {
  Flame,
  Wrench,
  Eye,
  EyeOff,
  ShieldCheck,
  UserPlus,
  LogIn,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Lock,
  Languages,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isValidEmail, isValidIndianPhone, normalizePhone } from '../utils/validation';
import { assetUrl } from '../utils/format';

export default function AuthGate() {
  const { loginCustomer, registerCustomer, loginAdmin, settings, language, toggleLanguage, t } = useApp();

  // Tabs: 'login' | 'signup' | 'admin'
  const [mode, setMode] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  // Customer Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Customer Signup state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  // Admin Login state
  const [adminUser, setAdminUser] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setShowPass(false);
  };

  const handleCustomerLogin = (e) => {
    e.preventDefault();
    setError('');
    const trimmed = loginEmail.trim();
    if (!isValidEmail(trimmed) && !isValidIndianPhone(trimmed)) {
      setError('Please enter a valid email address or 10-digit Indian mobile number.');
      return;
    }
    if (!loginPassword) {
      setError('Please enter your password.');
      return;
    }
    const res = loginCustomer({
      identifier: trimmed,
      password: loginPassword,
      rememberMe,
    });
    if (!res.ok) setError(res.error);
  };

  const handleCustomerSignup = (e) => {
    e.preventDefault();
    setError('');
    if (signupName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(signupEmail)) {
      setError('Please enter a valid email address (e.g., name@example.com).');
      return;
    }
    if (!isValidIndianPhone(signupPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (signupPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    const res = registerCustomer({
      name: signupName,
      email: signupEmail,
      phone: normalizePhone(signupPhone),
      password: signupPassword,
      rememberMe,
    });
    if (!res.ok) setError(res.error);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    setError('');
    if (!adminUser.trim() || !adminPassword) {
      setError('Please enter both Admin Username and Password.');
      return;
    }
    const res = loginAdmin({
      username: adminUser,
      password: adminPassword,
      rememberMe,
    });
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="bg-brushed-steel relative flex min-h-dvh w-full items-center justify-center overflow-x-clip px-4 py-8 sm:px-6 lg:px-8">
      {/* Decorative industrial grid & ambient embers */}
      <div className="bg-industrial-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-orange-600/15 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-amber-500/10 blur-[110px]" />

      {/* Main auth container */}
      <div className="animate-modal-pop relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-900/90 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl lg:grid-cols-12">
        {/* Left Industrial Brand Showcase */}
        <div className="relative flex flex-col justify-between overflow-hidden border-b border-slate-800 bg-slate-950 p-7 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
          <img
            src={assetUrl('/images/hero-welding.png')}
            alt="Suraj Welding Workshop in action"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/55" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5 rounded-2xl border border-orange-500/35 bg-slate-900/80 px-3.5 py-2 backdrop-blur-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30">
                <Flame className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="font-display block text-base font-extrabold text-white">
                  {settings.shortName}
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-widest text-orange-300">
                  Est. Bhatni Bazar
                </span>
              </div>
            </div>

            <h1 className="mt-7 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              {t('heroBrandLine1')} <span className="text-orange-400">{t('heroBrandLine2')}</span> {t('heroBrandLine3')}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {t('authBrandDesc')}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
              {[
                t('authPoint1'),
                t('authPoint2'),
                t('authPoint3'),
                t('authPoint4'),
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 mt-8 space-y-2 border-t border-slate-800/90 pt-5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-orange-400" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-orange-400" />
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="font-mono font-semibold text-white hover:text-orange-300"
              >
                {settings.phone}
              </a>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-orange-300">
                <Lock className="h-3 w-3" />
                {t('authBadge')}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                {mode === 'login' && t('authTitleLogin')}
                {mode === 'signup' && t('authTitleSignup')}
                {mode === 'admin' && t('authTitleAdmin')}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/15 px-3 py-2 text-xs font-bold text-orange-200 transition hover:bg-orange-500 hover:text-white"
                aria-label="Switch language between English and Hindi"
              >
                <Languages className="h-4 w-4" />
                {language === 'en' ? 'हिंदी' : 'EN'}
              </button>
              <div className="hidden h-11 w-11 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800/70 text-orange-400 sm:flex">
                {mode === 'admin' ? <ShieldCheck className="h-6 w-6" /> : <Wrench className="h-6 w-6" />}
              </div>
            </div>
          </div>

          {/* Role / Mode Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mb-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-700/80 bg-slate-950/70 p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LogIn className="h-4 w-4" />
              <span>{t('tabLogin')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => switchMode('signup')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
                mode === 'signup'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              <span>{t('tabSignup')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'admin'}
              onClick={() => switchMode('admin')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
                mode === 'admin'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/25'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t('tabAdmin')}</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Customer Login Form */}
          {mode === 'login' && (
            <form onSubmit={handleCustomerLogin} className="space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-slate-200">
                  {t('loginIdLabel')} <span className="text-orange-400">*</span>
                </label>
                <input
                  id="login-email"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck="false"
                  required
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    setError('');
                  }}
                  placeholder={t('loginIdPlaceholder')}
                  className="field-input w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-white placeholder-slate-500 transition focus:border-orange-500"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-slate-200">
                  {t('passwordLabel')} <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setError('');
                    }}
                    placeholder={t('passwordPlaceholder')}
                    className="field-input w-full rounded-xl border border-slate-700 bg-slate-950/70 py-3 pl-4 pr-12 text-white placeholder-slate-500 transition focus:border-orange-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-pressed={showPass}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-orange-400"
                  >
                    {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-orange-500"
                  />
                  <span>{t('rememberMe')}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail('9876543210');
                    setLoginPassword('password123');
                    setError('');
                  }}
                  className="text-xs font-semibold text-orange-400 hover:text-orange-300"
                >
                  {t('fillDemo')}
                </button>
              </div>

              <button
                type="submit"
                className="btn-spark flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-display text-base font-bold text-white"
              >
                <LogIn className="h-5 w-5" />
                {t('signInBtn')}
              </button>

              <p className="text-center text-sm text-slate-400">
                {t('newCustomerQ')}{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-semibold text-orange-400 hover:text-orange-300"
                >
                  {t('createFreeAcc')}
                </button>
              </p>
            </form>
          )}

          {/* Customer Signup Form */}
          {mode === 'signup' && (
            <form onSubmit={handleCustomerSignup} className="space-y-3.5" noValidate>
              <div>
                <label htmlFor="signup-name" className="mb-1.5 block text-sm font-medium text-slate-200">
                  {t('fullNameLabel')} <span className="text-orange-400">*</span>
                </label>
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={signupName}
                  onChange={(e) => {
                    setSignupName(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g., Ajay Kumar Verma"
                  className="field-input w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-white placeholder-slate-500 transition focus:border-orange-500"
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="signup-email" className="mb-1.5 block text-sm font-medium text-slate-200">
                    {t('emailLabel')} <span className="text-orange-400">*</span>
                  </label>
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck="false"
                    required
                    value={signupEmail}
                    onChange={(e) => {
                      setSignupEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="you@example.com"
                    className="field-input w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-white placeholder-slate-500 transition focus:border-orange-500"
                  />
                </div>
                <div>
                  <label htmlFor="signup-phone" className="mb-1.5 block text-sm font-medium text-slate-200">
                    {t('mobileLabel')} <span className="text-orange-400">*</span>
                  </label>
                  <input
                    id="signup-phone"
                    name="tel"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={signupPhone}
                    onChange={(e) => {
                      setSignupPhone(e.target.value);
                      setError('');
                    }}
                    placeholder="9876543210"
                    className="field-input w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-white placeholder-slate-500 transition focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-password" className="mb-1.5 block text-sm font-medium text-slate-200">
                  {t('createPassLabel')} <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    name="new-password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={signupPassword}
                    onChange={(e) => {
                      setSignupPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Minimum 6 characters"
                    className="field-input w-full rounded-xl border border-slate-700 bg-slate-950/70 py-2.5 pl-4 pr-12 text-white placeholder-slate-500 transition focus:border-orange-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-pressed={showPass}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-orange-400"
                  >
                    {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-orange-500"
                />
                <span>{t('keepSignedIn')}</span>
              </label>

              <button
                type="submit"
                className="btn-spark flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-display text-base font-bold text-white"
              >
                <UserPlus className="h-5 w-5" />
                {t('createAccBtn')}
              </button>

              <p className="text-center text-sm text-slate-400">
                {t('alreadyHaveAcc')}{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-orange-400 hover:text-orange-300"
                >
                  {t('signInHere')}
                </button>
              </p>
            </form>
          )}

          {/* Admin Login Form */}
          {mode === 'admin' && (
            <form onSubmit={handleAdminLogin} className="space-y-4" noValidate>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                {t('adminNotice')}
              </div>

              <div>
                <label htmlFor="admin-username" className="mb-1.5 block text-sm font-medium text-slate-200">
                  {t('adminUserLabel')} <span className="text-orange-400">*</span>
                </label>
                <input
                  id="admin-username"
                  name="admin-username"
                  type="text"
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck="false"
                  required
                  value={adminUser}
                  onChange={(e) => {
                    setAdminUser(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter admin username"
                  className="field-input w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 font-mono text-white placeholder-slate-500 transition focus:border-amber-500"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-200">
                  Admin Password <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="admin-password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={adminPassword}
                    onChange={(e) => {
                      setAdminPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter admin password"
                    className="field-input w-full rounded-xl border border-slate-700 bg-slate-950/70 py-3 pl-4 pr-12 font-mono text-white placeholder-slate-500 transition focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-pressed={showPass}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-amber-400"
                  >
                    {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-amber-500"
                />
                <span>Remember admin session</span>
              </label>

              <button
                type="submit"
                className="btn-spark flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-display text-base font-bold text-white"
              >
                <ShieldCheck className="h-5 w-5" />
                {t('openAdminBtn')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
