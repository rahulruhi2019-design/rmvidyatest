import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TRACK_LABELS, TRACK_TO_COURSES, VALIDITY_LABELS } from '../data/defaults';
import type { CandidateAccount, TrackKey, ValidityPeriod } from '../types';
import { compressImageToLimit } from '../utils/imageCompress';

type PaymentTab = 'pay-qr' | 'pay-credit' | 'pay-debit' | 'pay-netbanking';

export const CandidateRegisterPage: React.FC = () => {
  const {
    route,
    navigate,
    cms,
    updateCms,
    registerCandidate,
    setActiveCandidate,
    setCandidatePhoto,
    recordTask,
  } = useApp();

  const initialTrack = (route.query.track as TrackKey) || 'mcq-typing';
  const validInitialTrack: TrackKey = TRACK_TO_COURSES[initialTrack] ? initialTrack : 'mcq-typing';

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [track, setTrack] = useState<TrackKey>(validInitialTrack);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [photoUrl, setPhotoUrl] = useState('');
  const [photoStatusText, setPhotoStatusText] = useState('JPG, PNG or WebP • Auto-compressed to ≤ 50 KB');
  const [photoBadgeText, setPhotoBadgeText] = useState('Optional');
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [photoAuthorized, setPhotoAuthorized] = useState(false);

  const [activePeriod, setActivePeriod] = useState<ValidityPeriod>('6m');
  const [payTab, setPayTab] = useState<PaymentTab>('pay-qr');
  const [utrRef, setUtrRef] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const [formError, setFormError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);

  useEffect(() => {
    const qTrack = route.query.track as TrackKey | undefined;
    if (qTrack && TRACK_TO_COURSES[qTrack]) {
      setTrack(qTrack);
    }
  }, [route.query.track]);

  const trackPrices = cms.pricing[track] || cms.pricing['mcq-typing'];
  const activeValidity = VALIDITY_LABELS[activePeriod];
  const baseFee = trackPrices?.[activePeriod] ?? 599;

  let discount = 0;
  if (cms.toggles.coupons && appliedCoupon && cms.coupons[appliedCoupon]) {
    const c = cms.coupons[appliedCoupon];
    discount = c.type === 'percent' ? Math.round(baseFee * (c.value / 100)) : c.value;
    discount = Math.min(discount, baseFee);
  }
  const finalFee = Math.max(0, baseFee - discount);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, sizeKb } = await compressImageToLimit(file, 50, 400);
      setPhotoUrl(dataUrl);
      setPhotoUploaded(true);
      setPhotoStatusText(`${file.name} (${sizeKb} KB compressed)`);
      setPhotoBadgeText(`Compressed • ${sizeKb} KB`);
      setCandidatePhoto(dataUrl);
    } catch {
      setPhotoStatusText('Could not process image. Please choose another JPG/PNG.');
    }
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponFeedback({ text: 'Please enter a coupon code.', isError: true });
      return;
    }
    const coupon = cms.coupons[code];
    if (!coupon) {
      setCouponFeedback({
        text: 'Invalid coupon code. Try RMVIDYA10, RMVIDYA20, FLAT50, or STUDENT100.',
        isError: true,
      });
      return;
    }
    setAppliedCoupon(code);
    setCouponInput(code);
    const savedAmount = Math.min(
      coupon.type === 'percent' ? Math.round(baseFee * (coupon.value / 100)) : coupon.value,
      baseFee
    );
    setCouponFeedback({
      text: `${code} applied — ₹${savedAmount} saved (${coupon.label}).`,
      isError: false,
    });
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!cms.toggles.regOpen) {
      setFormError('New candidate registration is temporarily paused by the administrator.');
      return;
    }
    if (password && confirmPassword && password !== confirmPassword) {
      setFormError('Create Password and Confirm Password do not match.');
      return;
    }
    if (photoUploaded && !photoAuthorized) {
      setFormError('Please tick the photo authorisation checkbox to use your uploaded photograph.');
      return;
    }

    const trimmedName = name.trim() || 'Registered Candidate';
    const trimmedMobile = mobile.trim();
    const trimmedEmail = email.trim();
    const candidateId = `RMV-2026-${Math.floor(1050 + Math.random() * 8900)}`;

    const record: CandidateAccount = {
      id: candidateId,
      name: trimmedName,
      mobile: trimmedMobile,
      email: trimmedEmail,
      password,
      paidTrack: track,
      trackLabel: TRACK_LABELS[track],
      paidCourses: TRACK_TO_COURSES[track],
      validity: activeValidity,
      feePaid: finalFee,
      paymentMethod: payTab,
      paymentStatus: 'paid',
      photo: photoUrl || undefined,
    };

    registerCandidate(record);
    setActiveCandidate(record);
    if (photoUrl) {
      setCandidatePhoto(photoUrl);
    }

    // Also mirror into CMS candidates table so Admin immediately sees the candidate
    const monthsMap: Record<ValidityPeriod, number> = { '1m': 1, '3m': 3, '6m': 6, '12m': 12 };
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + monthsMap[activePeriod]);
    const expiryIso = expiryDate.toISOString().split('T')[0];

    const filteredAdminList = cms.candidates.filter(
      (c) => c.email.toLowerCase() !== trimmedEmail.toLowerCase()
    );
    updateCms({
      ...cms,
      candidates: [
        {
          id: candidateId,
          name: trimmedName,
          phone: trimmedMobile,
          email: trimmedEmail,
          track: TRACK_LABELS[track],
          validity: activeValidity,
          expiry: expiryIso,
          status: 'Active',
          photo: photoUrl,
        },
        ...filteredAdminList,
      ],
    });

    recordTask('register');
    recordTask('subscribe');
    setRegisterSuccess(true);

    setTimeout(() => {
      navigate('/login');
    }, 1000);
  };

  return (
    <main className="flex-1 bg-light-surface surface-3d-texture py-8 sm:py-section">
      <div className="max-w-2xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-md">
        {/* Serial Flow Stepper */}
        <nav aria-label="Registration Flow" className="flex flex-wrap items-center justify-center gap-2 text-label-sm font-label">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
          >
            1. Front Page
          </button>
          <span aria-hidden="true" className="text-light-on-surface-variant">
            →
          </span>
          <span className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-bold">
            2. Register &amp; Pay Fee
          </span>
          <span aria-hidden="true" className="text-light-on-surface-variant">
            →
          </span>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
          >
            3. Candidate Login
          </button>
          <span aria-hidden="true" className="text-light-on-surface-variant">
            →
          </span>
          <span className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant">
            4. Paid Course Access
          </span>
        </nav>

        <div className="card-3d-metric border border-accent-gold rounded-lg p-5 sm:p-8 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
            <div className="flex items-center gap-gutter-xs text-light-tertiary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                person_add
              </span>
              <span className="font-label text-label-sm">
                Step 2 • New Candidate Enrollment &amp; Course Fee
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Candidate Registration
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Select your course, pay the course fee, and unlock login access for that course.
            </p>
          </div>

          {!cms.toggles.regOpen && (
            <div
              className="rounded-md bg-light-error-container text-light-on-error-container px-4 py-3 flex items-center gap-2 font-label text-label-sm"
              role="alert"
            >
              <span className="material-symbols-outlined text-title-md">info</span>
              <span>
                Candidate registration is currently paused by Admin. Please contact {cms.phone} on WhatsApp for assistance.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  Candidate Full Name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  WhatsApp Number
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  Gmail Address
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="candidate@gmail.com"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  Select Course (Fee-Locked Access)
                </span>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value as TrackKey)}
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  <option value="mcq-only">Computer MCQ Test Only</option>
                  <option value="typing-only">Typing Test Only (English &amp; Hindi)</option>
                  <option value="steno-only">Stenography Test Only (Dictation)</option>
                  <option value="mcq-typing">Computer &amp; Typing Test (Combined)</option>
                  <option value="steno-typing">Stenography &amp; Typing Test (Combined)</option>
                  <option value="all">All Courses Combo (Computer, Typing &amp; Steno)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  Create Password
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  Confirm Password
                </span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>
            </div>

            {/* Authorised Candidate Photo (Self Upload) */}
            <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-gutter-xs border-b border-light-outline-variant pb-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                    badge
                  </span>
                  <h2 className="font-headline text-title-md text-light-on-surface">
                    Authorised Candidate Photo
                  </h2>
                </div>
                <span
                  className={
                    photoUploaded
                      ? 'px-2.5 py-0.5 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm'
                      : 'px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant'
                  }
                >
                  {photoBadgeText}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-gutter-md">
                <div className="w-24 h-24 rounded-md border-2 border-dashed border-accent-gold bg-light-surface-container-lowest flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt="Uploaded Candidate Photo Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-headline-lg text-light-outline" aria-hidden="true">
                      person
                    </span>
                  )}
                </div>

                <div className="flex-1 flex flex-col gap-gutter-xs">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Upload a clear, recent passport-style photograph (optional). If provided, this photo will be displayed on your Candidate Dashboard, Computer MCQ Test, Typing Test, and Stenography Test.
                  </p>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <label
                      htmlFor="candidate-photo-input"
                      className="btn-3d-navy inline-flex items-center gap-gutter-xs px-4 py-2 rounded-sm text-light-on-primary font-label text-label-sm cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        upload
                      </span>
                      <span>Upload Candidate Photo</span>
                    </label>
                    <input
                      id="candidate-photo-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                    <span className="font-mono text-body-sm text-light-on-surface-variant">
                      {photoStatusText}
                    </span>
                  </div>
                </div>
              </div>

              <label className="inline-flex items-start gap-gutter-xs cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={photoAuthorized}
                  onChange={(e) => setPhotoAuthorized(e.target.checked)}
                  className="mt-0.5 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-sm text-light-on-surface">
                  I authorise RM-Vidya to use this self-uploaded photograph as my official candidate identity across all tests and result dashboards (when uploaded).
                </span>
              </label>
            </div>

            {/* Online Payment Option Section */}
            <div className="rounded-md bg-light-surface-container-low border border-accent-gold p-5 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                    payments
                  </span>
                  <h2 className="font-headline text-title-md text-light-on-surface">
                    Online Payment Option
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm tabular-nums">
                  {discount > 0
                    ? `Fee: ₹${finalFee} (Saved ₹${discount}) • ${activeValidity}`
                    : `Fee: ₹${finalFee} • ${activeValidity}`}
                </span>
              </div>

              {/* Validity Period Selector */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  Validity Period
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs" role="group" aria-label="Payment Validity Period">
                  {(['1m', '3m', '6m', '12m'] as ValidityPeriod[]).map((period) => {
                    const isSelected = activePeriod === period;
                    const price = trackPrices?.[period] ?? 0;
                    return (
                      <button
                        key={period}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setActivePeriod(period)}
                        className={
                          isSelected
                            ? 'px-3 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums flex flex-col items-center'
                            : 'px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:border-light-primary tabular-nums flex flex-col items-center'
                        }
                      >
                        <span>{VALIDITY_LABELS[period]}</span>
                        <span className={isSelected ? 'text-label-sm opacity-90' : 'text-label-sm opacity-80'}>
                          ₹{price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs" role="tablist" aria-label="Payment Method">
                {(
                  [
                    { id: 'pay-qr', icon: 'qr_code_2', label: 'QR / UPI' },
                    { id: 'pay-credit', icon: 'credit_card', label: 'Credit Card' },
                    { id: 'pay-debit', icon: 'payments', label: 'Debit Card' },
                    { id: 'pay-netbanking', icon: 'account_balance', label: 'Net Banking' },
                  ] as const
                ).map((tab) => {
                  const selected = payTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setPayTab(tab.id)}
                      className={
                        selected
                          ? 'px-3 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs'
                          : 'px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:border-light-primary inline-flex items-center justify-center gap-gutter-xs'
                      }
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        {tab.icon}
                      </span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Payment Panels */}
              {payTab === 'pay-qr' && (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col sm:flex-row items-center gap-gutter-md">
                  <div className="w-28 h-28 rounded-md bg-white border border-light-outline-variant p-2 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full fill-light-primary" aria-label="UPI QR Scanner Code">
                      <rect x="6" y="6" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                      <rect x="14" y="14" width="12" height="12" />
                      <rect x="66" y="6" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                      <rect x="74" y="14" width="12" height="12" />
                      <rect x="6" y="66" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                      <rect x="14" y="74" width="12" height="12" />
                      <rect x="42" y="10" width="8" height="8" />
                      <rect x="52" y="20" width="8" height="8" />
                      <rect x="42" y="34" width="16" height="8" />
                      <rect x="10" y="44" width="12" height="8" />
                      <rect x="30" y="44" width="10" height="14" />
                      <rect x="48" y="48" width="12" height="12" />
                      <rect x="68" y="44" width="10" height="8" />
                      <rect x="84" y="48" width="10" height="14" />
                      <rect x="44" y="68" width="12" height="8" />
                      <rect x="64" y="66" width="14" height="10" />
                      <rect x="82" y="70" width="12" height="12" />
                      <rect x="44" y="82" width="16" height="12" />
                      <rect x="68" y="82" width="10" height="12" />
                    </svg>
                  </div>
                  <div className="flex-1 flex flex-col gap-gutter-xs w-full">
                    <p className="font-label text-label-sm text-light-on-surface">
                      Scan QR with GPay, PhonePe, Paytm or BHIM UPI
                    </p>
                    <p className="font-mono text-body-sm text-light-tertiary">
                      UPI ID: {cms.upi} • Amount: ₹{finalFee} ({activeValidity})
                    </p>
                    <input
                      type="text"
                      value={utrRef}
                      onChange={(e) => setUtrRef(e.target.value)}
                      placeholder="Enter 12-digit UPI / UTR Reference No."
                      className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface placeholder:text-light-outline"
                    />
                  </div>
                </div>
              )}

              {payTab === 'pay-credit' && (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-gutter-sm">
                  <input
                    type="text"
                    placeholder="Credit Card Number (Visa / Mastercard / RuPay)"
                    className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                    <input
                      type="text"
                      placeholder="MM / YY"
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm"
                    />
                    <input
                      type="password"
                      maxLength={4}
                      placeholder="CVV"
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm"
                    />
                    <input
                      type="text"
                      placeholder="Cardholder Name"
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>
                </div>
              )}

              {payTab === 'pay-debit' && (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-gutter-sm">
                  <input
                    type="text"
                    placeholder="Debit Card Number (RuPay / Visa / Maestro)"
                    className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                    <input
                      type="text"
                      placeholder="MM / YY"
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm"
                    />
                    <input
                      type="password"
                      maxLength={4}
                      placeholder="CVV"
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm"
                    />
                    <input
                      type="text"
                      placeholder="Cardholder Name"
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>
                </div>
              )}

              {payTab === 'pay-netbanking' && (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-gutter-sm">
                  <select className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm">
                    <option>State Bank of India (SBI)</option>
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>Punjab National Bank (PNB)</option>
                    <option>Axis Bank</option>
                    <option>Canara Bank</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Account Holder Name (Optional)"
                    className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                  />
                </div>
              )}

              {/* Discount Coupon Redeem */}
              {cms.toggles.coupons && (
                <div className="pt-gutter-xs border-t border-light-outline-variant flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="coupon-input"
                    className="font-label text-label-sm text-light-on-surface flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">
                      confirmation_number
                    </span>
                    <span>Discount Coupon</span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-gutter-xs">
                    <input
                      id="coupon-input"
                      type="text"
                      value={couponInput}
                      disabled={Boolean(appliedCoupon)}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter coupon code (e.g. RMVIDYA10, FLAT50)"
                      className="input-3d-recessed flex-1 rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm uppercase text-light-on-surface placeholder:text-light-outline placeholder:normal-case focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                    {!appliedCoupon ? (
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-95 shrink-0 inline-flex items-center justify-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          redeem
                        </span>
                        <span>Apply Coupon</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:border-light-primary shrink-0"
                      >
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  {couponFeedback && (
                    <p
                      role="status"
                      className={
                        couponFeedback.isError
                          ? 'font-body text-body-sm text-light-error'
                          : 'font-body text-body-sm text-light-tertiary'
                      }
                    >
                      {couponFeedback.text}
                    </p>
                  )}
                </div>
              )}
            </div>

            {formError && (
              <div
                className="rounded-md bg-light-error-container text-light-on-error-container px-4 py-3 font-label text-label-sm"
                role="alert"
              >
                {formError}
              </div>
            )}

            {registerSuccess && (
              <div
                className="rounded-md bg-light-tertiary-container text-light-on-tertiary-container px-4 py-3 flex items-center gap-gutter-xs"
                role="status"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-label text-label-sm">
                  Payment &amp; Registration successful! Redirecting to Candidate Login...
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={!cms.toggles.regOpen || registerSuccess}
              className="btn-3d-gold w-full py-3 rounded-md text-white font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                verified_user
              </span>
              <span>
                Pay ₹{finalFee} ({activeValidity}) &amp; Create Candidate Account
              </span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-label text-label-sm text-light-primary hover:underline"
            >
              Already registered? Candidate Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin-login')}
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary hover:underline"
            >
              Admin Portal Login
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
