import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/defaults';

export const AdminLoginPage: React.FC = () => {
  const { adminAuth, updateAdminAuth, setAdminAuthenticated, cms, navigate } = useApp();

  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [resetOpen, setResetOpen] = useState(false);
  const [verifyChannel, setVerifyChannel] = useState<'mobile' | 'email'>('mobile');
  const [contactInput, setContactInput] = useState(adminAuth.mobile);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [newAdminId, setNewAdminId] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [otpStatus, setOtpStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (loginId.trim() !== adminAuth.userId || loginPass !== adminAuth.password) {
      setLoginError(
        'Invalid Admin User ID or Password. You can reset it anytime using Mobile Number or Email ID below.'
      );
      return;
    }
    setAdminAuthenticated(true);
    navigate('/admin');
  };

  const handleChannelSwitch = (ch: 'mobile' | 'email') => {
    setVerifyChannel(ch);
    setContactInput(ch === 'mobile' ? adminAuth.mobile : adminAuth.email);
    setOtpStatus(null);
  };

  const handleSendOtp = () => {
    const norm = (s: string) => s.replace(/\s+/g, '').toLowerCase();
    const expected = verifyChannel === 'mobile' ? adminAuth.mobile : adminAuth.email;
    if (norm(contactInput) !== norm(expected)) {
      setOtpStatus({
        type: 'err',
        text: `Entered ${verifyChannel} does not match registered admin ${verifyChannel} (${expected}).`,
      });
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpStatus({
      type: 'ok',
      text: `OTP sent to ${contactInput.trim()} (Verification OTP: ${code})`,
    });
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!generatedOtp || otpInput.trim() !== generatedOtp) {
      setOtpStatus({
        type: 'err',
        text: 'Invalid OTP. Click "Send OTP" first and enter the 6-digit code.',
      });
      return;
    }
    const updated = {
      ...adminAuth,
      userId: newAdminId.trim(),
      password: newAdminPass,
    };
    updateAdminAuth(updated);
    setLoginId(updated.userId);
    setLoginPass(updated.password);
    setOtpStatus({
      type: 'ok',
      text: `Admin User ID & Password updated! You can now sign in with "${updated.userId}".`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      {/* Main Admin Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-gutter-lg">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 sm:gap-gutter-sm shrink-0 text-left"
          >
            <SafeImage
              src={IMAGES.logo}
              alt="RM-Vidya Emblem Logo"
              className="w-14 h-14 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-accent-gold shadow-md shrink-0"
              fallbackIcon="school"
            />
            <div className="flex flex-col">
              <span className="font-headline text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-none border-b-2 border-accent-gold pb-0.5 inline-block">
                <span className="text-light-primary">RM</span>
                <span className="text-light-secondary">-Vidya</span>
              </span>
              <span className="font-devanagari text-label-sm text-light-tertiary mt-0.5">
                ज्ञान से नई उड़ान
              </span>
              <span className="hidden sm:inline font-label text-label-sm text-light-on-surface-variant">
                Admin &amp; Test Content Management
              </span>
            </div>
          </button>

          <div className="flex items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-label text-label-sm text-light-primary hover:underline inline-flex items-center gap-1 sm:gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                arrow_back
              </span>
              <span className="hidden sm:inline">Back to Candidate Login</span>
              <span className="sm:hidden">Login</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Admin Login Card */}
      <main className="flex-1 bg-light-surface surface-3d-texture py-8 sm:py-section">
        <div className="max-w-md mx-auto px-4 sm:px-page-margin">
          <div className="card-3d-metric border-2 border-accent-gold rounded-lg p-5 sm:p-8 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
              <div className="flex items-center gap-gutter-xs text-light-primary">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span className="font-label text-label-sm">Authorized Faculty Access</span>
              </div>
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Admin Login
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Sign in to upload &amp; manage Computer MCQ, Typing, and Stenography test data.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  Admin User ID
                </span>
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="RMADMIN2026"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Admin Password
                  </span>
                  <button
                    type="button"
                    onClick={() => setResetOpen((prev) => !prev)}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Change ID / Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Enter admin password"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>

              <div className="rounded-sm bg-light-surface-container-low border border-light-outline-variant px-3 py-2 flex flex-wrap items-center justify-between gap-1 text-body-sm font-mono text-light-on-surface-variant">
                <span>
                  Default ID: <strong className="text-light-on-surface">RMADMIN2026</strong>
                </span>
                <span>
                  Pass: <strong className="text-light-on-surface">RmVidya@999</strong>
                </span>
              </div>

              {loginError && (
                <div
                  className="rounded-md bg-light-error-container text-light-on-error-container px-3.5 py-2.5 font-body text-body-sm"
                  role="alert"
                >
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="btn-3d-gold w-full py-3 rounded-md text-white font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  upload_file
                </span>
                <span>Sign In &amp; Open Admin Portal</span>
              </button>
            </form>

            {/* Change Admin ID & Password via Mobile Number or Email ID */}
            {resetOpen && (
              <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-title-md text-light-on-surface flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      verified_user
                    </span>
                    <span>Change Admin ID &amp; Password</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setResetOpen(false)}
                    className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
                  >
                    Close
                  </button>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Verify with your registered Mobile Number or Email ID to set a new Admin User ID and Password anytime.
                </p>

                <div className="grid grid-cols-2 gap-gutter-xs" role="group" aria-label="Verification Channel">
                  <button
                    type="button"
                    onClick={() => handleChannelSwitch('mobile')}
                    className={`px-3 py-2 rounded-sm font-label text-label-sm ${
                      verifyChannel === 'mobile'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    Mobile Number
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChannelSwitch('email')}
                    className={`px-3 py-2 rounded-sm font-label text-label-sm ${
                      verifyChannel === 'email'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    Email ID
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-gutter-xs">
                  <input
                    type="text"
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    placeholder={
                      verifyChannel === 'mobile'
                        ? 'Enter registered mobile number'
                        : 'Enter registered email ID'
                    }
                    className="input-3d-recessed flex-1 rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="btn-3d-navy px-3.5 py-2 rounded-sm text-light-on-primary font-label text-label-sm shrink-0"
                  >
                    Send OTP
                  </button>
                </div>

                {otpStatus && (
                  <div
                    role="status"
                    className={`rounded-sm px-3 py-2 font-body text-body-sm ${
                      otpStatus.type === 'ok'
                        ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {otpStatus.text}
                  </div>
                )}

                <form onSubmit={handleResetSubmit} className="flex flex-col gap-gutter-sm">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                  />
                  <input
                    type="text"
                    required
                    value={newAdminId}
                    onChange={(e) => setNewAdminId(e.target.value)}
                    placeholder="New Admin User ID"
                    className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                  />
                  <input
                    type="password"
                    required
                    value={newAdminPass}
                    onChange={(e) => setNewAdminPass(e.target.value)}
                    placeholder="New Admin Password"
                    className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                  />
                  <button
                    type="submit"
                    className="btn-3d-gold w-full py-2.5 rounded-sm text-white font-label text-label-sm"
                  >
                    Verify &amp; Update Admin ID &amp; Password
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-footer-parchment text-on-footer-parchment border-t-4 border-accent-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-on-footer-parchment">
            {cms.siteName} • {cms.address} • {cms.phone}
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="font-label text-label-sm underline hover:text-accent-gold"
          >
            Go to Upload Portal
          </button>
        </div>
      </footer>
    </div>
  );
};
