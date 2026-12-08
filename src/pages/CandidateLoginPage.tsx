import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { CandidateAccount, CourseKey, RoutePath } from '../types';

const ALL_COURSES: {
  key: CourseKey;
  title: string;
  desc: string;
  path: RoutePath;
  icon: string;
}[] = [
  {
    key: 'computer-mcq',
    title: 'Computer MCQ Test Series',
    desc: '30 MCQs per test • 15 Minutes • MS Office, Internet, Windows & Networking',
    path: '/mcq-dashboard',
    icon: 'computer',
  },
  {
    key: 'typing',
    title: 'English & Hindi Typing Test',
    desc: 'Exam-mode passage, live WPM & MS Word redirect on timer completion',
    path: '/typing-test',
    icon: 'keyboard',
  },
  {
    key: 'stenography',
    title: 'Stenography Dictation Test',
    desc: 'Audio dictation tracks with shorthand transcription & speed grading',
    path: '/steno-test',
    icon: 'mic',
  },
];

export const CandidateLoginPage: React.FC = () => {
  const {
    navigate,
    registeredCandidates,
    activeCandidate,
    setActiveCandidate,
    cms,
  } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotNotice, setForgotNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setForgotNotice(false);

    const ident = identifier.trim().toLowerCase();
    const normalizedPhone = ident.replace(/\s+/g, '');

    let match: CandidateAccount | undefined = registeredCandidates.find(
      (c) =>
        (c.email && c.email.toLowerCase() === ident) ||
        (c.mobile && c.mobile.replace(/\s+/g, '').toLowerCase() === normalizedPhone)
    );

    if (!match) {
      if (registeredCandidates.length > 0) {
        setErrorMsg(
          `No paid registration found for "${identifier.trim()}". Please register and pay course fees first.`
        );
        return;
      }

      // Default demo candidate matching Design 3 (Computer MCQ + Typing paid, Stenography locked)
      match = {
        id: 'RMV-2026-1042',
        name: identifier.trim() || 'Ananya Sharma',
        mobile: '+91 9876543210',
        email: ident || 'ananya.sharma@gmail.com',
        paidTrack: 'mcq-typing',
        trackLabel: 'Computer & Typing Test (Combined)',
        paidCourses: ['computer-mcq', 'typing'],
        validity: '6 Months',
        paymentStatus: 'paid',
      };
    } else if (match.password && password && match.password !== password) {
      setErrorMsg('Incorrect password for this registered candidate.');
      return;
    }

    setActiveCandidate(match);
  };

  return (
    <main className="flex-1 bg-light-surface surface-3d-texture py-8 sm:py-section">
      <div className="max-w-lg mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-md">
        {/* Serial Flow Stepper */}
        <nav aria-label="Login Flow" className="flex flex-wrap items-center justify-center gap-2 text-label-sm font-label">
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
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary"
          >
            2. Register &amp; Pay Fee
          </button>
          <span aria-hidden="true" className="text-light-on-surface-variant">
            →
          </span>
          <span className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-bold">
            3. Candidate Login
          </span>
          <span aria-hidden="true" className="text-light-on-surface-variant">
            →
          </span>
          <span
            className={
              activeCandidate
                ? 'px-3 py-1 rounded-full bg-light-tertiary text-light-on-tertiary font-bold'
                : 'px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
            }
          >
            4. Paid Course Access
          </span>
        </nav>

        <div className="card-3d-metric border border-accent-gold rounded-lg p-5 sm:p-8 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
            <div className="flex items-center gap-gutter-xs text-light-tertiary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                school
              </span>
              <span className="font-label text-label-sm">
                Step 3 • Fee-Verified Student Portal
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Candidate Login
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Sign in to access only the course(s) you registered and paid fees for.
            </p>
          </div>

          {!activeCandidate ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface">
                  Gmail or WhatsApp Number
                </span>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="candidate@gmail.com or +91..."
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Password
                  </span>
                  <button
                    type="button"
                    onClick={() => setForgotNotice(true)}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>

              {forgotNotice && (
                <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-body text-body-sm text-light-on-surface">
                  For password recovery, contact RM-Vidya Helpdesk on WhatsApp ({cms.phone}) with your registered mobile number.
                </div>
              )}

              <label className="inline-flex items-center gap-gutter-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Keep me signed in on this device
                </span>
              </label>

              {errorMsg && (
                <div
                  className="rounded-md bg-light-error-container text-light-on-error-container px-3.5 py-2.5 font-body text-body-sm"
                  role="alert"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="btn-3d-navy w-full py-3 rounded-md text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  login
                </span>
                <span>Sign In &amp; View Paid Courses</span>
              </button>
            </form>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              <div className="rounded-md bg-light-tertiary-container text-light-on-tertiary-container px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-headline text-title-md font-bold">
                    {activeCandidate.name || 'Registered Candidate'}
                  </span>
                  <span className="font-label text-label-sm opacity-90">
                    {activeCandidate.trackLabel || 'Paid Track'} • {activeCandidate.validity || '6 Months'} • Fee Paid
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCandidate(null)}
                  className="px-3 py-1 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:border-light-primary"
                >
                  Switch Account
                </button>
              </div>

              <p className="font-label text-label-sm text-light-on-surface-variant">
                Only courses with verified fee payment are unlocked below:
              </p>

              <div className="flex flex-col gap-gutter-sm">
                {ALL_COURSES.map((course) => {
                  const unlocked = activeCandidate.paidCourses?.includes(course.key);
                  return (
                    <div
                      key={course.key}
                      className={
                        unlocked
                          ? 'rounded-md border-2 border-light-tertiary bg-light-surface-container-lowest p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3'
                          : 'rounded-md border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 opacity-80'
                      }
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`material-symbols-outlined text-title-lg ${
                            unlocked ? 'text-light-tertiary' : 'text-light-outline'
                          }`}
                          aria-hidden="true"
                        >
                          {unlocked ? course.icon : 'lock'}
                        </span>
                        <div className="flex flex-col">
                          <span className="font-headline text-title-md text-light-on-surface">
                            {course.title}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            {course.desc}
                          </span>
                        </div>
                      </div>
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => navigate(course.path)}
                          className="btn-3d-gold px-4 py-2 rounded-sm text-white font-label text-label-sm inline-flex items-center justify-center gap-1.5 shrink-0"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            play_arrow
                          </span>
                          <span>Enter Course</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate('/register')}
                          className="px-3.5 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-sm inline-flex items-center justify-center gap-1.5 shrink-0 hover:border-light-primary"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            lock
                          </span>
                          <span>Fee Not Paid</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant text-center">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="font-label text-label-sm text-light-primary hover:underline"
            >
              New candidate or unlock another course? Register &amp; Pay Fees
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin-login')}
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary hover:underline"
            >
              Sign in as Administrator
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
