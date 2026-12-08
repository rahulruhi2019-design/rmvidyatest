import React, { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { DEFAULT_CMS, IMAGES } from '../data/defaults';
import type {
  AdminCandidateItem,
  CmsConfig,
  McqQuestion,
  McqTestConfig,
  StenoTestItem,
  TypingTestItem,
  ValidityPeriod,
} from '../types';
import { compressImageToLimit } from '../utils/imageCompress';

type AdminTab =
  | 'site'
  | 'pricing'
  | 'courses'
  | 'mcq'
  | 'typing'
  | 'steno'
  | 'candidates';

const PRICING_TRACK_ROWS: Array<{ key: string; label: string }> = [
  { key: 'mcq-typing', label: 'Computer & Typing' },
  { key: 'steno-typing', label: 'Stenography & Typing' },
  { key: 'typing-only', label: 'Typing Test Only' },
  { key: 'mcq-only', label: 'Computer MCQ Only' },
  { key: 'steno-only', label: 'Stenography Only' },
  { key: 'all', label: 'All Courses Combo' },
];

export const AdminCmsPage: React.FC = () => {
  const {
    cms,
    updateCms,
    resetCms,
    adminAuth,
    updateAdminAuth,
    adminAuthenticated,
    setAdminAuthenticated,
    setCandidatePhoto,
    recordTask,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('candidates');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Site & Branding local form state
  const [siteForm, setSiteForm] = useState({
    siteName: cms.siteName,
    tagline: cms.tagline,
    heroTitle: cms.heroTitle,
    heroSub: cms.heroSub,
    notice: cms.notice,
    phone: cms.phone,
    upi: cms.upi,
    address: cms.address,
  });

  // Admin auth editor form
  const [authForm, setAuthForm] = useState(adminAuth);

  // Pricing & Coupons state
  const [pricingDraft, setPricingDraft] = useState(cms.pricing);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'flat'>('percent');
  const [newCouponVal, setNewCouponVal] = useState('');

  // Courses & Media state
  const [coursesDraft, setCoursesDraft] = useState(cms.coursesContent);
  const [mediaDraft, setMediaDraft] = useState(cms.featuredMedia);

  // Computer MCQ state
  const firstMcq = cms.mcqTests[0] || DEFAULT_CMS.mcqTests[0];
  const [selectedMcqId, setSelectedMcqId] = useState<string>(firstMcq.id);
  const [mcqDraft, setMcqDraft] = useState<{
    title: string;
    duration: number;
    sampleTopic: string;
    sampleQuestion: string;
    options: [string, string, string, string];
    answer: number;
    customQuestions?: McqQuestion[];
  }>({
    title: firstMcq.title,
    duration: firstMcq.duration,
    sampleTopic: firstMcq.sampleTopic,
    sampleQuestion: firstMcq.sampleQuestion,
    options: [...firstMcq.options] as [string, string, string, string],
    answer: firstMcq.answer,
    customQuestions: firstMcq.customQuestions,
  });
  const [csvStatus, setCsvStatus] = useState('');

  // Typing Test state
  const [typingEditId, setTypingEditId] = useState<string>('');
  const [typingForm, setTypingForm] = useState<{
    lang: string;
    diff: 'Easy' | 'Moderate' | 'Hard';
    duration: string;
    title: string;
    body: string;
  }>({
    lang: 'English (QWERTY)',
    diff: 'Easy',
    duration: '10 Min',
    title: '',
    body: '',
  });

  // Stenography Test state
  const [stenoEditId, setStenoEditId] = useState<string>('');
  const [stenoForm, setStenoForm] = useState<{
    speed: string;
    lang: string;
    audioName: string;
    title: string;
    transcript: string;
  }>({
    speed: '80 WPM (SSC Grade D)',
    lang: 'English Shorthand',
    audioName: '',
    title: '',
    transcript: '',
  });

  // Candidate Management state
  const firstCandidate = cms.candidates[0] || DEFAULT_CMS.candidates[0];
  const [candForm, setCandForm] = useState<AdminCandidateItem>(firstCandidate);
  const [candPhotoStatus, setCandPhotoStatus] = useState<string>(
    firstCandidate.photo
      ? 'Authorised photo on file (≤ 50 KB)'
      : 'JPG, PNG or WebP • ≤ 50 KB'
  );
  const [candSearch, setCandSearch] = useState('');
  const [autoWhatsApp, setAutoWhatsApp] = useState(true);
  const [waTemplate, setWaTemplate] = useState(
    'Namaste {name} ({id}), your RM-Vidya {track} validity expired on {expiry}. Renew now to continue your Computer MCQ, Typing & Steno tests. Helpdesk: +91 9992502807'
  );

  // Keep draft inputs synced if CMS resets
  useEffect(() => {
    setSiteForm({
      siteName: cms.siteName,
      tagline: cms.tagline,
      heroTitle: cms.heroTitle,
      heroSub: cms.heroSub,
      notice: cms.notice,
      phone: cms.phone,
      upi: cms.upi,
      address: cms.address,
    });
    setPricingDraft(cms.pricing);
    setCoursesDraft(cms.coursesContent);
    setMediaDraft(cms.featuredMedia);
  }, [cms]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const publishCms = (next: CmsConfig, msg: string) => {
    updateCms(next);
    showToast(msg);
  };

  const loadMcqIntoEditor = (t: McqTestConfig) => {
    setSelectedMcqId(t.id);
    setMcqDraft({
      title: t.title,
      duration: t.duration,
      sampleTopic: t.sampleTopic || 'MS Office',
      sampleQuestion: t.sampleQuestion || '',
      options: [
        t.options?.[0] || '',
        t.options?.[1] || '',
        t.options?.[2] || '',
        t.options?.[3] || '',
      ],
      answer: t.answer || 0,
      customQuestions: t.customQuestions,
    });
    setCsvStatus(
      t.customQuestions?.length
        ? `${t.customQuestions.length} CSV questions loaded on ${t.title}`
        : ''
    );
  };

  // Site handlers
  const handleSiteSave = (e: React.FormEvent) => {
    e.preventDefault();
    publishCms(
      {
        ...cms,
        ...siteForm,
      },
      'Website content, branding & contact info published!'
    );
  };

  const handleToggleChange = (key: keyof CmsConfig['toggles'], val: boolean) => {
    publishCms(
      {
        ...cms,
        toggles: {
          ...cms.toggles,
          [key]: val,
        },
      },
      'Portal feature controls updated.'
    );
  };

  const handleResetDefaults = () => {
    resetCms();
    showToast('All website settings reset to defaults.');
  };

  const handleAuthUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminAuth(authForm);
    showToast(`Admin credentials & recovery contacts updated (${authForm.userId}).`);
  };

  // Pricing & Coupon handlers
  const handlePriceInput = (track: string, period: ValidityPeriod, val: string) => {
    const parsed = parseInt(val, 10);
    setPricingDraft((prev) => ({
      ...prev,
      [track]: {
        ...(prev[track] || { '1m': 0, '3m': 0, '6m': 0, '12m': 0 }),
        [period]: Number.isNaN(parsed) ? 0 : parsed,
      },
    }));
  };

  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    publishCms(
      { ...cms, pricing: pricingDraft },
      'Subscription pricing synced to Candidate Registration!'
    );
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCouponCode.trim().toUpperCase();
    const val = parseInt(newCouponVal, 10);
    if (!code || Number.isNaN(val) || val <= 0) return;
    const nextCoupons = {
      ...cms.coupons,
      [code]: {
        type: newCouponType,
        value: val,
        label: newCouponType === 'percent' ? `${val}% off` : `₹${val} off`,
      },
    };
    setNewCouponCode('');
    setNewCouponVal('');
    publishCms({ ...cms, coupons: nextCoupons }, `Coupon ${code} published to checkout!`);
  };

  const handleDeleteCoupon = (code: string) => {
    const nextCoupons = { ...cms.coupons };
    delete nextCoupons[code];
    publishCms({ ...cms, coupons: nextCoupons }, `Coupon ${code} removed and synced.`);
  };

  // Courses & Media handlers
  const handleSaveCourses = (e: React.FormEvent) => {
    e.preventDefault();
    publishCms(
      { ...cms, coursesContent: coursesDraft },
      'Course cards & descriptions updated on the live portal.'
    );
  };

  const handleSaveMedia = (e: React.FormEvent) => {
    e.preventDefault();
    publishCms(
      { ...cms, featuredMedia: mediaDraft },
      'Guidance Video updated and synced to Home Page.'
    );
  };

  // MCQ handlers
  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const parsed: McqQuestion[] = [];
      lines.forEach((line, idx) => {
        if (idx === 0 && line.toLowerCase().includes('question')) return;
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        if (cols.length >= 6) {
          const [topic, question, hindiOrOptA, optAOrB, optBOrC, optCOrD, maybeOptD, maybeAns] =
            cols;
          if (cols.length >= 8) {
            parsed.push({
              id: `csv-${Date.now()}-${idx}`,
              topic: topic || mcqDraft.sampleTopic,
              question,
              hindi: hindiOrOptA || question,
              options: [
                optAOrB || 'Option A',
                optBOrC || 'Option B',
                optCOrD || 'Option C',
                maybeOptD || 'Option D',
              ],
              answer: Math.min(3, Math.max(0, parseInt(maybeAns || '0', 10) || 0)),
            });
          } else {
            parsed.push({
              id: `csv-${Date.now()}-${idx}`,
              topic: topic || mcqDraft.sampleTopic,
              question,
              hindi: question,
              options: [
                hindiOrOptA || 'Option A',
                optAOrB || 'Option B',
                optBOrC || 'Option C',
                optCOrD || 'Option D',
              ],
              answer: 0,
            });
          }
        }
      });
      if (parsed.length > 0) {
        setMcqDraft((prev) => ({
          ...prev,
          customQuestions: parsed,
          sampleTopic: parsed[0].topic,
          sampleQuestion: parsed[0].question,
          options: parsed[0].options,
          answer: parsed[0].answer,
        }));
        setCsvStatus(`Imported ${parsed.length} question(s) from ${file.name}. Click Save to publish.`);
      } else {
        setCsvStatus(`No valid CSV rows found in ${file.name}.`);
      }
    };
    reader.readAsText(file);
  };

  const handleAddNewMcqTest = () => {
    const nextNum = cms.mcqTests.length + 1;
    const newId = `test-${nextNum}`;
    const created: McqTestConfig = {
      id: newId,
      title: `Test ${nextNum}`,
      questions: 30,
      duration: 15,
      live: true,
      sampleTopic: 'MS Office',
      sampleQuestion: 'Which shortcut key saves the active document in Microsoft Office?',
      options: ['Ctrl + S', 'Ctrl + P', 'Ctrl + W', 'Alt + S'],
      answer: 0,
    };
    const nextList = [...cms.mcqTests, created];
    recordTask('new-test');
    publishCms({ ...cms, mcqTests: nextList }, `Created ${created.title} and published to MCQ Dashboard.`);
    loadMcqIntoEditor(created);
  };

  const handleSaveMcq = (e: React.FormEvent) => {
    e.preventDefault();
    const nextList = cms.mcqTests.map((t) =>
      t.id === selectedMcqId
        ? {
            ...t,
            title: mcqDraft.title.trim() || t.title,
            duration: Number(mcqDraft.duration) || 15,
            sampleTopic: mcqDraft.sampleTopic,
            sampleQuestion: mcqDraft.sampleQuestion.trim(),
            options: mcqDraft.options,
            answer: mcqDraft.answer,
            customQuestions: mcqDraft.customQuestions,
          }
        : t
    );
    publishCms(
      { ...cms, mcqTests: nextList },
      `${mcqDraft.title} updated and synced to Computer MCQ Dashboard.`
    );
  };

  const handleToggleMcqLive = (id: string) => {
    let changedTitle = '';
    let newState = false;
    const nextList = cms.mcqTests.map((t) => {
      if (t.id !== id) return t;
      changedTitle = t.title;
      newState = !t.live;
      return { ...t, live: newState };
    });
    publishCms(
      { ...cms, mcqTests: nextList },
      `${changedTitle} marked as ${newState ? 'Live' : 'Draft'}.`
    );
  };

  // Typing handlers
  const handleSaveTyping = (e: React.FormEvent) => {
    e.preventDefault();
    const isNew = !typingEditId;
    const item: TypingTestItem = {
      id: typingEditId || `typ-${Date.now()}`,
      title: typingForm.title.trim(),
      lang: typingForm.lang,
      diff: typingForm.diff,
      duration: typingForm.duration,
      body: typingForm.body.trim(),
      live: true,
    };
    const exists = cms.typingTests.some((t) => t.id === item.id);
    const nextList = exists
      ? cms.typingTests.map((t) => (t.id === item.id ? item : t))
      : [item, ...cms.typingTests];
    if (isNew) recordTask('new-test');
    setTypingEditId('');
    setTypingForm({
      lang: 'English (QWERTY)',
      diff: 'Easy',
      duration: '10 Min',
      title: '',
      body: '',
    });
    publishCms(
      { ...cms, typingTests: nextList },
      `Typing passage "${item.title}" saved and synced.`
    );
  };

  const handleToggleTypingLive = (id: string) => {
    let changed = '';
    let liveVal = true;
    const nextList = cms.typingTests.map((t) => {
      if (t.id !== id) return t;
      changed = t.title;
      liveVal = !t.live;
      return { ...t, live: liveVal };
    });
    publishCms(
      { ...cms, typingTests: nextList },
      `${changed} marked as ${liveVal ? 'Live' : 'Draft'}.`
    );
  };

  const handleDeleteTyping = (id: string) => {
    publishCms(
      { ...cms, typingTests: cms.typingTests.filter((t) => t.id !== id) },
      'Typing passage removed.'
    );
  };

  // Stenography handlers
  const handleSaveSteno = (e: React.FormEvent) => {
    e.preventDefault();
    const isNew = !stenoEditId;
    const item: StenoTestItem = {
      id: stenoEditId || `stn-${Date.now()}`,
      title: stenoForm.title.trim(),
      speed: stenoForm.speed,
      lang: stenoForm.lang,
      audioName: stenoForm.audioName || undefined,
      transcript: stenoForm.transcript.trim(),
      live: true,
    };
    const exists = cms.stenoTests.some((s) => s.id === item.id);
    const nextList = exists
      ? cms.stenoTests.map((s) => (s.id === item.id ? item : s))
      : [item, ...cms.stenoTests];
    if (isNew) recordTask('new-test');
    setStenoEditId('');
    setStenoForm({
      speed: '80 WPM (SSC Grade D)',
      lang: 'English Shorthand',
      audioName: '',
      title: '',
      transcript: '',
    });
    publishCms(
      { ...cms, stenoTests: nextList },
      `Steno dictation "${item.title}" saved and synced.`
    );
  };

  const handleToggleStenoLive = (id: string) => {
    let changed = '';
    let liveVal = true;
    const nextList = cms.stenoTests.map((s) => {
      if (s.id !== id) return s;
      changed = s.title;
      liveVal = !s.live;
      return { ...s, live: liveVal };
    });
    publishCms(
      { ...cms, stenoTests: nextList },
      `${changed} marked as ${liveVal ? 'Live' : 'Draft'}.`
    );
  };

  const handleDeleteSteno = (id: string) => {
    publishCms(
      { ...cms, stenoTests: cms.stenoTests.filter((s) => s.id !== id) },
      'Steno dictation removed.'
    );
  };

  // Candidate handlers
  const handleCandidatePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, sizeKb } = await compressImageToLimit(file, 50, 400);
      setCandForm((prev) => ({ ...prev, photo: dataUrl }));
      setCandPhotoStatus(`${file.name} (${sizeKb} KB compressed)`);
    } catch {
      setCandPhotoStatus('Could not compress image. Please select a valid JPG, PNG, or WebP.');
    }
  };

  const handleExtendValidity = (months: number) => {
    const base = candForm.expiry ? new Date(`${candForm.expiry}T00:00:00`) : new Date();
    base.setMonth(base.getMonth() + months);
    const nextExpiry = base.toISOString().slice(0, 10);
    setCandForm((prev) => ({ ...prev, expiry: nextExpiry, status: 'Active' }));
    showToast(`Validity extended by +${months} month(s). Click Save to apply.`);
  };

  const handleSaveCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = candForm.id.trim();
    const updated: AdminCandidateItem = {
      ...candForm,
      id: trimmedId,
      name: candForm.name.trim(),
      phone: candForm.phone.trim(),
      email: candForm.email.trim(),
    };
    const exists = cms.candidates.some((c) => c.id === trimmedId);
    const nextList = exists
      ? cms.candidates.map((c) => (c.id === trimmedId ? updated : c))
      : [updated, ...cms.candidates];

    if (updated.photo) {
      setCandidatePhoto(updated.photo);
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const isExpired = updated.status === 'Expired' || (updated.expiry && updated.expiry < todayIso);

    publishCms(
      { ...cms, candidates: nextList },
      autoWhatsApp && isExpired
        ? `Updated ${updated.name} • Validity expired — WhatsApp renewal queued for ${updated.phone}.`
        : `Updated ${updated.name} (${updated.id}) • Valid till ${updated.expiry}.`
    );
  };

  const buildWaUrl = (c: AdminCandidateItem) => {
    const msg = waTemplate
      .replace(/\{name\}/g, c.name)
      .replace(/\{id\}/g, c.id)
      .replace(/\{track\}/g, c.track)
      .replace(/\{expiry\}/g, c.expiry);
    const digits = (c.phone || '').replace(/\D/g, '');
    const intl = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
  };

  const filteredCandidates = cms.candidates.filter((c) => {
    const q = candSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  const todayIso = new Date().toISOString().slice(0, 10);
  const expiredCandidates = cms.candidates.filter(
    (c) => c.status === 'Expired' || (c.expiry && c.expiry < todayIso)
  );

  const tabButtonClass = (tab: AdminTab) =>
    `px-4 py-2 rounded-sm font-label text-label-sm inline-flex items-center gap-gutter-xs transition-colors ${
      activeTab === tab
        ? 'bg-light-primary text-light-on-primary'
        : 'text-light-on-surface hover:text-light-primary'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      {/* Admin Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-gutter-lg">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 sm:gap-gutter-sm shrink-0 text-left"
          >
            <SafeImage
              src={IMAGES.logo}
              alt="RM-Vidya Emblem Logo"
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-accent-gold shadow-md shrink-0"
              fallbackIcon="school"
            />
            <div className="flex flex-col">
              <span className="font-headline text-xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-none border-b-2 border-accent-gold pb-0.5 inline-block">
                <span className="text-light-primary">RM</span>
                <span className="text-light-secondary">-Vidya</span>{' '}
                <span className="text-light-primary font-semibold text-base sm:text-title-lg">
                  Admin CMS
                </span>
              </span>
              <span className="hidden sm:inline font-label text-label-sm text-light-on-surface-variant mt-0.5">
                Full Website Control, Pricing &amp; Test Bank Manager
              </span>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2 sm:gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="hidden md:inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary hover:underline"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                open_in_new
              </span>
              <span>Registration Page</span>
            </button>
            <span className="px-2.5 sm:px-3 py-1 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
              {adminAuthenticated ? 'Admin Authenticated' : 'Admin Mode'}
            </span>
            <button
              type="button"
              onClick={() => {
                setAdminAuthenticated(false);
                navigate('/admin-login');
              }}
              className="inline-flex items-center gap-1 sm:gap-gutter-xs font-label text-label-sm text-light-primary hover:underline"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                logout
              </span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-light-surface surface-3d-texture py-6 sm:py-gutter-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-lg">
          {/* Title + 4 Summary Stats */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Website Control &amp; Content Dashboard
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Edit website copy, contact details, course cards, pricing plans, discount coupons, and all test banks from one place.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm shrink-0">
              <div className="card-3d-metric border border-accent-gold rounded-md px-4 py-2.5">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  Active Plans
                </span>
                <span className="font-headline text-title-md text-light-primary tabular-nums">
                  {Object.keys(cms.pricing).length} Tracks
                </span>
              </div>
              <div className="card-3d-metric border border-accent-gold rounded-md px-4 py-2.5">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  Coupons
                </span>
                <span className="font-headline text-title-md text-light-tertiary tabular-nums">
                  {Object.keys(cms.coupons).length} Active
                </span>
              </div>
              <div className="card-3d-metric border border-accent-gold rounded-md px-4 py-2.5">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  MCQ &amp; Typing
                </span>
                <span className="font-headline text-title-md text-light-primary tabular-nums">
                  {cms.mcqTests.length + cms.typingTests.length} Sets
                </span>
              </div>
              <div className="card-3d-metric border border-accent-gold rounded-md px-4 py-2.5">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  Steno Audio
                </span>
                <span className="font-headline text-title-md text-light-primary tabular-nums">
                  {cms.stenoTests.length} Tracks
                </span>
              </div>
            </div>
          </div>

          {/* 7-Module CMS Tab Switcher */}
          <div
            className="inline-flex flex-wrap items-center gap-gutter-xs rounded-md bg-light-surface-container p-1.5 border border-light-outline-variant self-start"
            role="tablist"
            aria-label="Admin Control Modules"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'site'}
              onClick={() => setActiveTab('site')}
              className={tabButtonClass('site')}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                tune
              </span>
              <span>Site &amp; Branding</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pricing'}
              onClick={() => setActiveTab('pricing')}
              className={tabButtonClass('pricing')}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                sell
              </span>
              <span>Pricing &amp; Coupons</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'courses'}
              onClick={() => setActiveTab('courses')}
              className={tabButtonClass('courses')}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                menu_book
              </span>
              <span>Courses &amp; Media</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'mcq'}
              onClick={() => setActiveTab('mcq')}
              className={tabButtonClass('mcq')}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                quiz
              </span>
              <span>Computer MCQ</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'typing'}
              onClick={() => setActiveTab('typing')}
              className={tabButtonClass('typing')}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                keyboard
              </span>
              <span>Typing Test</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'steno'}
              onClick={() => setActiveTab('steno')}
              className={tabButtonClass('steno')}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                graphic_eq
              </span>
              <span>Stenography Test</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'candidates'}
              onClick={() => setActiveTab('candidates')}
              className={tabButtonClass('candidates')}
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                badge
              </span>
              <span>Registered Candidates</span>
            </button>
          </div>

          {/* Toast Feedback Banner */}
          {toastMsg && (
            <div
              role="status"
              className="rounded-md bg-light-tertiary-container text-light-on-tertiary-container px-4 py-3 flex items-center justify-between gap-gutter-xs"
            >
              <div className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-label text-label-sm">{toastMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setToastMsg(null)}
                aria-label="Dismiss notification"
                className="font-label text-label-sm underline hover:opacity-80"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Panel 1: Site & Branding */}
          {activeTab === 'site' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                <h2 className="font-headline text-title-lg text-light-on-surface border-b border-light-outline-variant pb-gutter-xs">
                  Edit Website Content, Hero &amp; Contact Info
                </h2>
                <form onSubmit={handleSiteSave} className="flex flex-col gap-gutter-md">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Portal Name
                      </span>
                      <input
                        type="text"
                        value={siteForm.siteName}
                        onChange={(e) => setSiteForm((p) => ({ ...p, siteName: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Tagline (Hindi / English)
                      </span>
                      <input
                        type="text"
                        value={siteForm.tagline}
                        onChange={(e) => setSiteForm((p) => ({ ...p, tagline: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Home Hero Headline
                    </span>
                    <input
                      type="text"
                      value={siteForm.heroTitle}
                      onChange={(e) => setSiteForm((p) => ({ ...p, heroTitle: e.target.value }))}
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Home Hero Subheadline / About Summary
                    </span>
                    <textarea
                      rows={3}
                      value={siteForm.heroSub}
                      onChange={(e) => setSiteForm((p) => ({ ...p, heroSub: e.target.value }))}
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Notice / Announcement Banner Text
                    </span>
                    <input
                      type="text"
                      value={siteForm.notice}
                      onChange={(e) => setSiteForm((p) => ({ ...p, notice: e.target.value }))}
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        WhatsApp / Helpline
                      </span>
                      <input
                        type="text"
                        value={siteForm.phone}
                        onChange={(e) => setSiteForm((p) => ({ ...p, phone: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Merchant UPI ID
                      </span>
                      <input
                        type="text"
                        value={siteForm.upi}
                        onChange={(e) => setSiteForm((p) => ({ ...p, upi: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Center Address
                      </span>
                      <input
                        type="text"
                        value={siteForm.address}
                        onChange={(e) => setSiteForm((p) => ({ ...p, address: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      className="px-4 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:border-light-primary"
                    >
                      Reset Defaults
                    </button>
                    <button
                      type="submit"
                      className="btn-3d-gold px-5 py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center gap-gutter-xs"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        publish
                      </span>
                      <span>Save &amp; Publish Site Content</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="lg:col-span-5 card-3d-metric border border-accent-gold rounded-md p-6 flex flex-col gap-gutter-md">
                <h2 className="font-headline text-title-lg text-light-on-surface border-b border-light-outline-variant pb-gutter-xs">
                  Live Portal Feature Controls
                </h2>
                <div className="flex flex-col gap-gutter-sm">
                  <label className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-gutter-sm cursor-pointer">
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface">
                        Candidate Registrations Open
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Allow new students to enroll &amp; pay online
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={cms.toggles.regOpen}
                      onChange={(e) => handleToggleChange('regOpen', e.target.checked)}
                      className="w-5 h-5 accent-light-primary rounded"
                    />
                  </label>

                  <label className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-gutter-sm cursor-pointer">
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface">
                        Show Announcement Ticker
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Display top notice bar across portal pages
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={cms.toggles.noticeBar}
                      onChange={(e) => handleToggleChange('noticeBar', e.target.checked)}
                      className="w-5 h-5 accent-light-primary rounded"
                    />
                  </label>

                  <label className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-gutter-sm cursor-pointer">
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface">
                        Discount Coupon Redeem
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Enable promo codes on registration checkout
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={cms.toggles.coupons}
                      onChange={(e) => handleToggleChange('coupons', e.target.checked)}
                      className="w-5 h-5 accent-light-primary rounded"
                    />
                  </label>

                  <label className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-gutter-sm cursor-pointer">
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface">
                        Google Translate Bar
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Show multi-language switcher in top bar
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={cms.toggles.translate}
                      onChange={(e) => handleToggleChange('translate', e.target.checked)}
                      className="w-5 h-5 accent-light-primary rounded"
                    />
                  </label>
                </div>

                {/* Admin User ID & Password Manager */}
                <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
                  <h3 className="font-headline text-title-md text-light-on-surface flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      admin_panel_settings
                    </span>
                    <span>Admin Login ID &amp; Password</span>
                  </h3>
                  <form onSubmit={handleAuthUpdate} className="flex flex-col gap-gutter-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface">
                          Admin User ID
                        </span>
                        <input
                          type="text"
                          value={authForm.userId}
                          onChange={(e) => setAuthForm((p) => ({ ...p, userId: e.target.value }))}
                          className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface">
                          Admin Password
                        </span>
                        <input
                          type="password"
                          value={authForm.password}
                          onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))}
                          className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface">
                          Recovery Mobile
                        </span>
                        <input
                          type="tel"
                          value={authForm.mobile}
                          onChange={(e) => setAuthForm((p) => ({ ...p, mobile: e.target.value }))}
                          className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface">
                          Recovery Email ID
                        </span>
                        <input
                          type="email"
                          value={authForm.email}
                          onChange={(e) => setAuthForm((p) => ({ ...p, email: e.target.value }))}
                          className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                        />
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="btn-3d-navy mt-1 w-full py-2 rounded-sm text-light-on-primary font-label text-label-sm"
                    >
                      Update Admin ID, Password &amp; Recovery Contact
                    </button>
                  </form>
                </div>
              </div>
            </section>
          )}

          {/* Panel 2: Pricing Plans & Discount Coupons */}
          {activeTab === 'pricing' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                <h2 className="font-headline text-title-lg text-light-on-surface border-b border-light-outline-variant pb-gutter-xs">
                  Edit Subscription Plans &amp; Validity Fees (₹)
                </h2>
                <form onSubmit={handleSavePricing} className="flex flex-col gap-gutter-md">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                          <th className="py-2 pr-3">Exam Track</th>
                          <th className="py-2 px-2">1 Mo</th>
                          <th className="py-2 px-2">3 Mo</th>
                          <th className="py-2 px-2">6 Mo</th>
                          <th className="py-2 pl-2">12 Mo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant font-mono text-body-sm">
                        {PRICING_TRACK_ROWS.map((row) => (
                          <tr key={row.key}>
                            <td className="py-2.5 pr-3 font-body font-semibold text-light-on-surface">
                              {row.label}
                            </td>
                            {(['1m', '3m', '6m', '12m'] as ValidityPeriod[]).map((period) => (
                              <td key={period} className="py-2.5 px-1">
                                <input
                                  type="number"
                                  min={0}
                                  value={pricingDraft[row.key]?.[period] ?? 0}
                                  onChange={(e) => handlePriceInput(row.key, period, e.target.value)}
                                  className="input-3d-recessed w-20 rounded-sm border border-light-outline bg-light-surface-container-lowest px-2 py-1"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button
                    type="submit"
                    className="btn-3d-gold self-end px-5 py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      save
                    </span>
                    <span>Publish Updated Pricing</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-5 card-3d-metric border border-accent-gold rounded-md p-6 flex flex-col gap-gutter-md">
                <h2 className="font-headline text-title-lg text-light-on-surface border-b border-light-outline-variant pb-gutter-xs">
                  Manage Discount Coupons
                </h2>
                <form onSubmit={handleAddCoupon} className="flex flex-col gap-gutter-sm">
                  <div className="grid grid-cols-3 gap-gutter-xs">
                    <input
                      type="text"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value)}
                      placeholder="CODE (e.g. FEST25)"
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-2.5 py-2 font-mono text-body-sm uppercase"
                    />
                    <select
                      value={newCouponType}
                      onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'flat')}
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-2 py-2 font-body text-body-sm"
                    >
                      <option value="percent">% Off</option>
                      <option value="flat">₹ Flat</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={newCouponVal}
                      onChange={(e) => setNewCouponVal(e.target.value)}
                      placeholder="Value"
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-2.5 py-2 font-mono text-body-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-3d-navy w-full py-2 rounded-sm text-white font-label text-label-sm inline-flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      add_circle
                    </span>
                    <span>Add / Update Coupon</span>
                  </button>
                </form>

                <div className="flex flex-col gap-gutter-xs">
                  {Object.entries(cms.coupons).map(([code, info]) => (
                    <div
                      key={code}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-3 py-2 flex items-center justify-between gap-gutter-xs"
                    >
                      <div>
                        <span className="font-mono text-body-sm font-bold text-light-primary">
                          {code}
                        </span>
                        <span className="ml-2 font-body text-body-sm text-light-on-surface-variant">
                          {info.label}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(code)}
                        className="font-label text-label-sm text-light-error hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Panel 3: Courses & Guidance Media */}
          {activeTab === 'courses' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                <h2 className="font-headline text-title-lg text-light-on-surface border-b border-light-outline-variant pb-gutter-xs">
                  Edit Course Cards &amp; Descriptions
                </h2>
                <form onSubmit={handleSaveCourses} className="flex flex-col gap-gutter-md">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-primary">
                      Course 1 — Computer MCQ Series
                    </span>
                    <input
                      type="text"
                      value={coursesDraft.mcq.title}
                      onChange={(e) =>
                        setCoursesDraft((p) => ({
                          ...p,
                          mcq: { ...p.mcq, title: e.target.value },
                        }))
                      }
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                    <textarea
                      rows={2}
                      value={coursesDraft.mcq.desc}
                      onChange={(e) =>
                        setCoursesDraft((p) => ({
                          ...p,
                          mcq: { ...p.mcq, desc: e.target.value },
                        }))
                      }
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>

                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-primary">
                      Course 2 — Typing Test (English &amp; Hindi)
                    </span>
                    <input
                      type="text"
                      value={coursesDraft.typing.title}
                      onChange={(e) =>
                        setCoursesDraft((p) => ({
                          ...p,
                          typing: { ...p.typing, title: e.target.value },
                        }))
                      }
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                    <textarea
                      rows={2}
                      value={coursesDraft.typing.desc}
                      onChange={(e) =>
                        setCoursesDraft((p) => ({
                          ...p,
                          typing: { ...p.typing, desc: e.target.value },
                        }))
                      }
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>

                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-primary">
                      Course 3 — Stenography Dictations
                    </span>
                    <input
                      type="text"
                      value={coursesDraft.steno.title}
                      onChange={(e) =>
                        setCoursesDraft((p) => ({
                          ...p,
                          steno: { ...p.steno, title: e.target.value },
                        }))
                      }
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                    <textarea
                      rows={2}
                      value={coursesDraft.steno.desc}
                      onChange={(e) =>
                        setCoursesDraft((p) => ({
                          ...p,
                          steno: { ...p.steno, desc: e.target.value },
                        }))
                      }
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-3d-gold self-end px-5 py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      save
                    </span>
                    <span>Save Course Content</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-5 card-3d-metric border border-accent-gold rounded-md p-6 flex flex-col gap-gutter-md">
                <h2 className="font-headline text-title-lg text-light-on-surface border-b border-light-outline-variant pb-gutter-xs">
                  Guidance Videos &amp; Classroom Media
                </h2>
                <form onSubmit={handleSaveMedia} className="flex flex-col gap-gutter-sm">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Featured Video Title
                    </span>
                    <input
                      type="text"
                      value={mediaDraft.title}
                      onChange={(e) => setMediaDraft((p) => ({ ...p, title: e.target.value }))}
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      YouTube / Video Embed URL
                    </span>
                    <input
                      type="url"
                      value={mediaDraft.url}
                      onChange={(e) => setMediaDraft((p) => ({ ...p, url: e.target.value }))}
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm"
                    />
                  </label>
                  <button
                    type="submit"
                    className="btn-3d-navy w-full py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      video_library
                    </span>
                    <span>Publish Guidance Video</span>
                  </button>
                </form>
              </div>
            </section>
          )}

          {/* Panel 4: Computer MCQ Test Editor & Manager */}
          {activeTab === 'mcq' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    Edit Computer MCQ Test &amp; Questions
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddNewMcqTest}
                    className="font-label text-label-sm text-light-primary hover:underline inline-flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      add
                    </span>
                    <span>Add New Test</span>
                  </button>
                </div>

                <form onSubmit={handleSaveMcq} className="flex flex-col gap-gutter-md">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Target Test
                      </span>
                      <select
                        value={selectedMcqId}
                        onChange={(e) => {
                          const found = cms.mcqTests.find((t) => t.id === e.target.value);
                          if (found) loadMcqIntoEditor(found);
                        }}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      >
                        {cms.mcqTests.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Test Title
                      </span>
                      <input
                        type="text"
                        required
                        value={mcqDraft.title}
                        onChange={(e) => setMcqDraft((p) => ({ ...p, title: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Duration (Mins)
                      </span>
                      <input
                        type="number"
                        min={1}
                        required
                        value={mcqDraft.duration}
                        onChange={(e) =>
                          setMcqDraft((p) => ({
                            ...p,
                            duration: parseInt(e.target.value, 10) || 15,
                          }))
                        }
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Syllabus Topic (Equal Weightage)
                      </span>
                      <select
                        value={mcqDraft.sampleTopic}
                        onChange={(e) => setMcqDraft((p) => ({ ...p, sampleTopic: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      >
                        <option value="MS Office">1. MS Office</option>
                        <option value="Internet, HTML/DHTML">2. Internet, HTML/DHTML</option>
                        <option value="Windows & Computer Fundamentals">
                          3. Windows &amp; Computer Fundamentals
                        </option>
                        <option value="Networking">4. Networking</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Bulk Upload (CSV)
                      </span>
                      <input
                        type="file"
                        accept=".csv,.txt"
                        onChange={handleCsvUpload}
                        className="rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-light-on-surface"
                      />
                    </label>
                  </div>

                  {csvStatus && (
                    <p className="font-mono text-body-sm text-light-tertiary bg-light-surface-container-low border border-light-outline-variant rounded-sm px-3 py-1.5">
                      {csvStatus}
                    </p>
                  )}

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Question Text (English / Hindi)
                    </span>
                    <textarea
                      rows={2}
                      value={mcqDraft.sampleQuestion}
                      onChange={(e) =>
                        setMcqDraft((p) => ({ ...p, sampleQuestion: e.target.value }))
                      }
                      placeholder="Enter or edit Computer MCQ question..."
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    {(['Option A', 'Option B', 'Option C', 'Option D'] as const).map(
                      (placeholder, idx) => (
                        <input
                          key={placeholder}
                          type="text"
                          placeholder={placeholder}
                          value={mcqDraft.options[idx]}
                          onChange={(e) => {
                            const next = [...mcqDraft.options] as [
                              string,
                              string,
                              string,
                              string
                            ];
                            next[idx] = e.target.value;
                            setMcqDraft((p) => ({ ...p, options: next }));
                          }}
                          className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                        />
                      )
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <select
                      value={mcqDraft.answer}
                      onChange={(e) =>
                        setMcqDraft((p) => ({ ...p, answer: parseInt(e.target.value, 10) || 0 }))
                      }
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                    >
                      <option value={0}>Correct Answer: Option A</option>
                      <option value={1}>Correct Answer: Option B</option>
                      <option value={2}>Correct Answer: Option C</option>
                      <option value={3}>Correct Answer: Option D</option>
                    </select>
                    <button
                      type="submit"
                      className="btn-3d-gold px-5 py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center gap-gutter-xs"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        save
                      </span>
                      <span>Save MCQ Test Changes</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="lg:col-span-5 card-3d-metric border border-accent-gold rounded-md p-6 flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    All MCQ Tests (Test 1 – {cms.mcqTests.length})
                  </h2>
                  <span className="font-mono text-label-sm text-light-primary">
                    30 MCQs • 15m
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs max-h-[480px] overflow-y-auto pr-1">
                  {cms.mcqTests.map((t) => (
                    <div
                      key={t.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-gutter-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-sm text-light-on-surface truncate">
                          {t.title} • {t.questions} MCQs
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {t.duration} Min • {t.sampleTopic || '4 Topics Equal'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleMcqLive(t.id)}
                          className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                            t.live
                              ? 'bg-light-tertiary text-light-on-tertiary'
                              : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
                          }`}
                        >
                          {t.live ? 'Live' : 'Draft'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            loadMcqIntoEditor(t);
                            showToast(`Loaded ${t.title} into editor.`);
                          }}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Panel 5: Typing Test Editor & Manager */}
          {activeTab === 'typing' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    {typingEditId ? 'Edit Typing Test Passage' : 'Create / Edit Typing Test Passage'}
                  </h2>
                  {typingEditId && (
                    <button
                      type="button"
                      onClick={() => {
                        setTypingEditId('');
                        setTypingForm({
                          lang: 'English (QWERTY)',
                          diff: 'Easy',
                          duration: '10 Min',
                          title: '',
                          body: '',
                        });
                      }}
                      className="font-label text-label-sm text-light-primary hover:underline"
                    >
                      New Passage
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveTyping} className="flex flex-col gap-gutter-md">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm">Language</span>
                      <select
                        value={typingForm.lang}
                        onChange={(e) => setTypingForm((p) => ({ ...p, lang: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                      >
                        <option value="English (QWERTY)">English (QWERTY)</option>
                        <option value="Hindi (Mangal / Kruti Dev)">
                          Hindi (Mangal / Kruti Dev)
                        </option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm">Difficulty Level</span>
                      <select
                        value={typingForm.diff}
                        onChange={(e) =>
                          setTypingForm((p) => ({
                            ...p,
                            diff: e.target.value as 'Easy' | 'Moderate' | 'Hard',
                          }))
                        }
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm">Duration</span>
                      <select
                        value={typingForm.duration}
                        onChange={(e) => setTypingForm((p) => ({ ...p, duration: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                      >
                        <option value="2 Min">2 Min</option>
                        <option value="5 Min">5 Min</option>
                        <option value="10 Min">10 Min</option>
                        <option value="15 Min">15 Min</option>
                      </select>
                    </label>
                  </div>

                  <input
                    type="text"
                    required
                    value={typingForm.title}
                    onChange={(e) => setTypingForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Passage Title (e.g. Digital Governance & Public Admin)"
                    className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                  />
                  <textarea
                    rows={5}
                    required
                    value={typingForm.body}
                    onChange={(e) => setTypingForm((p) => ({ ...p, body: e.target.value }))}
                    placeholder="Paste or type the full typing test passage here..."
                    className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                  />
                  <button
                    type="submit"
                    className="btn-3d-gold self-end px-5 py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      save
                    </span>
                    <span>Save &amp; Publish Passage</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-5 card-3d-metric border border-accent-gold rounded-md p-6 flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-title-lg text-light-on-surface border-b border-light-outline-variant pb-gutter-xs">
                  All Typing Passages
                </h2>
                <div className="flex flex-col gap-gutter-xs">
                  {cms.typingTests.map((t) => (
                    <div
                      key={t.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-gutter-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-sm text-light-on-surface truncate">
                          {t.title}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {t.lang} • {t.diff} • {t.duration}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleTypingLive(t.id)}
                          className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                            t.live
                              ? 'bg-light-tertiary text-light-on-tertiary'
                              : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
                          }`}
                        >
                          {t.live ? 'Live' : 'Draft'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTypingEditId(t.id);
                            setTypingForm({
                              lang: t.lang,
                              diff: t.diff,
                              duration: t.duration,
                              title: t.title,
                              body: t.body,
                            });
                            showToast(`Editing typing passage: ${t.title}`);
                          }}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTyping(t.id)}
                          className="font-label text-label-sm text-light-error hover:underline"
                        >
                          Del
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Panel 6: Stenography Test Editor & Manager */}
          {activeTab === 'steno' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    {stenoEditId
                      ? 'Edit Stenography Dictation'
                      : 'Create / Edit Stenography Dictation'}
                  </h2>
                  {stenoEditId && (
                    <button
                      type="button"
                      onClick={() => {
                        setStenoEditId('');
                        setStenoForm({
                          speed: '80 WPM (SSC Grade D)',
                          lang: 'English Shorthand',
                          audioName: '',
                          title: '',
                          transcript: '',
                        });
                      }}
                      className="font-label text-label-sm text-light-primary hover:underline"
                    >
                      New Dictation
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveSteno} className="flex flex-col gap-gutter-md">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm">Dictation Speed</span>
                      <select
                        value={stenoForm.speed}
                        onChange={(e) => setStenoForm((p) => ({ ...p, speed: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                      >
                        <option value="80 WPM (SSC Grade D)">80 WPM (SSC Grade D)</option>
                        <option value="100 WPM (SSC Grade C)">100 WPM (SSC Grade C)</option>
                        <option value="120 WPM (Parliament / Court)">
                          120 WPM (Parliament / Court)
                        </option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm">Language</span>
                      <select
                        value={stenoForm.lang}
                        onChange={(e) => setStenoForm((p) => ({ ...p, lang: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                      >
                        <option value="English Shorthand">English Shorthand</option>
                        <option value="Hindi Shorthand">Hindi Shorthand</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm">Audio File (.mp3 / .wav)</span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) =>
                          setStenoForm((p) => ({
                            ...p,
                            audioName: e.target.files?.[0]?.name || '',
                          }))
                        }
                        className="rounded-sm border border-light-outline bg-light-surface-container-lowest px-2 py-1.5 font-body text-body-sm"
                      />
                    </label>
                  </div>

                  <input
                    type="text"
                    required
                    value={stenoForm.title}
                    onChange={(e) => setStenoForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Dictation Title (e.g. Union Budget Address — 800 Words)"
                    className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                  />
                  <textarea
                    rows={5}
                    required
                    value={stenoForm.transcript}
                    onChange={(e) => setStenoForm((p) => ({ ...p, transcript: e.target.value }))}
                    placeholder="Paste the official reference transcript for automated accuracy checking..."
                    className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                  />
                  <button
                    type="submit"
                    className="btn-3d-gold self-end px-5 py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      save
                    </span>
                    <span>Save &amp; Publish Dictation</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-5 card-3d-metric border border-accent-gold rounded-md p-6 flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-title-lg text-light-on-surface border-b border-light-outline-variant pb-gutter-xs">
                  All Steno Dictations
                </h2>
                <div className="flex flex-col gap-gutter-xs">
                  {cms.stenoTests.map((t) => (
                    <div
                      key={t.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-gutter-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-sm text-light-on-surface truncate">
                          {t.title}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {t.speed} • {t.lang}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleStenoLive(t.id)}
                          className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                            t.live
                              ? 'bg-light-tertiary text-light-on-tertiary'
                              : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
                          }`}
                        >
                          {t.live ? 'Live' : 'Draft'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStenoEditId(t.id);
                            setStenoForm({
                              speed: t.speed,
                              lang: t.lang,
                              audioName: t.audioName || '',
                              title: t.title,
                              transcript: t.transcript,
                            });
                            showToast(`Editing steno dictation: ${t.title}`);
                          }}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSteno(t.id)}
                          className="font-label text-label-sm text-light-error hover:underline"
                        >
                          Del
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Panel 7: Registered Candidates */}
          {activeTab === 'candidates' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    Edit Registered Candidate Details &amp; Validity
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      candForm.status === 'Active'
                        ? 'bg-light-tertiary text-light-on-tertiary'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {candForm.status}
                  </span>
                </div>

                <form onSubmit={handleSaveCandidate} className="flex flex-col gap-gutter-md">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Candidate Roll No. / ID
                      </span>
                      <input
                        type="text"
                        required
                        value={candForm.id}
                        onChange={(e) => setCandForm((p) => ({ ...p, id: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Candidate Full Name
                      </span>
                      <input
                        type="text"
                        required
                        value={candForm.name}
                        onChange={(e) => setCandForm((p) => ({ ...p, name: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        WhatsApp / Mobile Number
                      </span>
                      <input
                        type="tel"
                        required
                        value={candForm.phone}
                        onChange={(e) => setCandForm((p) => ({ ...p, phone: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Gmail / Email Address
                      </span>
                      <input
                        type="email"
                        required
                        value={candForm.email}
                        onChange={(e) => setCandForm((p) => ({ ...p, email: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Enrolled Track
                      </span>
                      <select
                        value={candForm.track}
                        onChange={(e) => setCandForm((p) => ({ ...p, track: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      >
                        <option value="All Courses Combo">All Courses Combo</option>
                        <option value="Computer & Typing">Computer &amp; Typing</option>
                        <option value="Stenography & Typing">Stenography &amp; Typing</option>
                        <option value="Typing Test Only">Typing Test Only</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Validity Period
                      </span>
                      <select
                        value={candForm.validity}
                        onChange={(e) => setCandForm((p) => ({ ...p, validity: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      >
                        <option value="1 Month">1 Month</option>
                        <option value="3 Months">3 Months</option>
                        <option value="6 Months">6 Months</option>
                        <option value="12 Months">12 Months</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Valid Until Date
                      </span>
                      <input
                        type="date"
                        required
                        value={candForm.expiry}
                        onChange={(e) => setCandForm((p) => ({ ...p, expiry: e.target.value }))}
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-mono text-body-sm text-light-on-surface"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm items-end">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Account Status
                      </span>
                      <select
                        value={candForm.status}
                        onChange={(e) =>
                          setCandForm((p) => ({
                            ...p,
                            status: e.target.value as AdminCandidateItem['status'],
                          }))
                        }
                        className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                      >
                        <option value="Active">Active (Tests Unlocked)</option>
                        <option value="Expired">Expired (Renewal Required)</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </label>
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => handleExtendValidity(1)}
                        className="px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary hover:border-light-primary"
                      >
                        +1 Month
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExtendValidity(3)}
                        className="px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary hover:border-light-primary"
                      >
                        +3 Months
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExtendValidity(6)}
                        className="px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary hover:border-light-primary"
                      >
                        +6 Months
                      </button>
                    </div>
                  </div>

                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col sm:flex-row items-start sm:items-center gap-gutter-md">
                    <div className="w-24 h-24 rounded-md border-2 border-accent-gold bg-light-surface-container-lowest overflow-hidden shrink-0 shadow-sm">
                      <SafeImage
                        src={candForm.photo || IMAGES.candidatePhoto}
                        alt="Candidate Photo Preview"
                        className="w-full h-full object-cover"
                        fallbackIcon="person"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-gutter-xs">
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Upload or replace the candidate&apos;s authorised photo. Automatically compressed to ≤ 50 KB and synced to their dashboard and tests.
                      </p>
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <label
                          htmlFor="admin-cand-photo-input"
                          className="btn-3d-navy inline-flex items-center gap-gutter-xs px-4 py-2 rounded-sm text-light-on-primary font-label text-label-sm cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            upload
                          </span>
                          <span>Choose Photo</span>
                        </label>
                        <input
                          id="admin-cand-photo-input"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleCandidatePhotoUpload}
                          className="sr-only"
                        />
                        <span className="font-mono text-body-sm text-light-on-surface-variant">
                          {candPhotoStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn-3d-gold self-end px-5 py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      save
                    </span>
                    <span>Save Candidate Details &amp; Validity</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-gutter-md">
                <div className="card-3d-metric border border-accent-gold rounded-md p-6 flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      Registered Candidates
                    </h2>
                    <span className="font-mono text-label-sm text-light-primary">
                      {cms.candidates.length} Enrolled
                    </span>
                  </div>
                  <input
                    type="search"
                    value={candSearch}
                    onChange={(e) => setCandSearch(e.target.value)}
                    placeholder="Search by name, Roll No., or mobile..."
                    className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                  />
                  <div className="flex flex-col gap-gutter-xs max-h-[340px] overflow-y-auto pr-1">
                    {filteredCandidates.map((c) => {
                      const isActive = c.status === 'Active';
                      return (
                        <div
                          key={c.id}
                          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-gutter-sm"
                        >
                          <div className="flex items-center gap-gutter-sm min-w-0">
                            {c.photo ? (
                              <SafeImage
                                src={c.photo}
                                alt={c.name}
                                className="w-10 h-10 rounded-md object-cover border border-accent-gold shrink-0"
                                fallbackIcon="person"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-md bg-light-surface-container border border-light-outline-variant flex items-center justify-center shrink-0">
                                <span
                                  className="material-symbols-outlined text-body-md text-light-outline"
                                  aria-hidden="true"
                                >
                                  person
                                </span>
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-label text-label-sm text-light-on-surface truncate">
                                {c.name}{' '}
                                <span className="font-mono text-light-on-surface-variant">
                                  ({c.id})
                                </span>
                              </p>
                              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                                {c.track} • {c.validity} (Till {c.expiry})
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                                isActive
                                  ? 'bg-light-tertiary text-light-on-tertiary'
                                  : 'bg-light-error-container text-light-on-error-container'
                              }`}
                            >
                              {c.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setCandForm(c);
                                setCandPhotoStatus(
                                  c.photo
                                    ? 'Authorised photo on file (≤ 50 KB)'
                                    : 'No photo uploaded yet • ≤ 50 KB'
                                );
                                showToast(`Loaded ${c.name} for editing.`);
                              }}
                              className="font-label text-label-sm text-light-primary hover:underline"
                            >
                              Edit
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Auto WhatsApp Renewal Alert on Expiry */}
                <div className="card-3d-metric border border-light-outline-variant rounded-md p-5 flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-xs border-b border-light-outline-variant pb-gutter-xs">
                    <div className="flex items-center gap-gutter-xs">
                      <span
                        className="material-symbols-outlined text-title-md text-light-tertiary"
                        aria-hidden="true"
                      >
                        notifications_active
                      </span>
                      <h3 className="font-headline text-title-md text-light-on-surface">
                        Auto WhatsApp Renewal Alert
                      </h3>
                    </div>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoWhatsApp}
                        onChange={(e) => setAutoWhatsApp(e.target.checked)}
                        className="w-4 h-4 accent-light-primary rounded"
                      />
                      <span className="font-label text-label-sm text-light-tertiary font-bold">
                        {autoWhatsApp ? 'Auto-Send On' : 'Manual Mode'}
                      </span>
                    </label>
                  </div>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      WhatsApp Renewal Message Template
                    </span>
                    <textarea
                      rows={3}
                      value={waTemplate}
                      onChange={(e) => setWaTemplate(e.target.value)}
                      className="input-3d-recessed rounded-sm border border-light-outline bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface"
                    />
                  </label>

                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-mono text-label-sm text-light-error">
                      {expiredCandidates.length} Expired •{' '}
                      {autoWhatsApp ? 'Auto-Sent' : 'Manual Mode'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          `WhatsApp validity renewal messages queued for ${expiredCandidates.length} expired candidate(s).`
                        )
                      }
                      className="btn-3d-navy px-3.5 py-1.5 rounded-sm text-white font-label text-label-sm inline-flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        send
                      </span>
                      <span>Send Renewal Alerts</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    {expiredCandidates.length === 0 ? (
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        All registered candidates have active validity.
                      </p>
                    ) : (
                      expiredCandidates.map((c) => (
                        <div
                          key={c.id}
                          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-2.5 flex items-center justify-between gap-gutter-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-label text-label-sm text-light-on-surface truncate">
                              {c.name}{' '}
                              <span className="font-mono text-light-on-surface-variant">
                                ({c.phone})
                              </span>
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                              Expired {c.expiry} •{' '}
                              {autoWhatsApp ? 'WhatsApp Auto-Sent' : 'Pending Send'}
                            </p>
                          </div>
                          <a
                            href={buildWaUrl(c)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm shrink-0 hover:opacity-90"
                          >
                            WhatsApp
                          </a>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-footer-parchment text-on-footer-parchment border-t-4 border-accent-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-on-footer-parchment">
            {cms.siteName} Admin Portal • {cms.address} • {cms.phone}
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-label text-label-sm underline hover:text-accent-gold"
          >
            View Live Portal
          </button>
        </div>
      </footer>
    </div>
  );
};
