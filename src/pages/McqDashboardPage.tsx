import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CourseFeeGuard } from '../components/CourseFeeGuard';
import { SafeImage } from '../components/SafeImage';

export const McqDashboardPage: React.FC = () => {
  const { cms, activeCandidate, candidatePhoto, mcqAttempts, navigate } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const candidateName = activeCandidate?.name || 'Ananya Sharma';
  const candidateId = activeCandidate?.id || 'RMV-2026-1042';

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cms.mcqTests.filter((t) => {
      if (!t.live) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.sampleTopic.toLowerCase().includes(q) ||
        'ms office internet html dhtml windows computer fundamentals networking'.includes(q)
      );
    });
  }, [cms.mcqTests, searchQuery]);

  return (
    <main id="mcq-dashboard" className="flex-1 bg-light-surface surface-3d-texture">
      <CourseFeeGuard courseKey="computer-mcq" courseLabel="Computer MCQ Tests">
        {/* Dashboard Header Banner with Candidate Photo */}
        <section className="bg-light-surface-container-low border-b border-light-outline-variant py-gutter-lg">
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs text-label-sm font-label text-light-on-surface-variant">
                <button type="button" onClick={() => navigate('/')} className="hover:text-light-primary">
                  Home
                </button>
                <span aria-hidden="true">/</span>
                <span>Courses</span>
                <span aria-hidden="true">/</span>
                <span className="text-light-primary font-bold">Computer MCQ Test Dashboard</span>
              </nav>
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                All Computer MCQ Tests <span className="text-light-primary">— Choose Your Set</span>
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Select any full-length mock exam or topic-wise Computer MCQ test series • Bilingual (English &amp; Hindi)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {/* Candidate Photo & Identity Card */}
              <div className="card-3d-metric border border-accent-gold rounded-md px-3.5 py-2 flex items-center gap-gutter-sm">
                <SafeImage
                  src={candidatePhoto}
                  alt={`Candidate Photo — ${candidateName}`}
                  className="w-12 h-12 rounded-md object-cover border-2 border-accent-gold shadow-sm shrink-0"
                  fallbackIcon="person"
                />
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface font-bold leading-tight">
                    {candidateName}
                  </span>
                  <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums leading-tight">
                    ID: {candidateId}
                  </span>
                  <span className="font-label text-label-sm text-light-tertiary leading-tight">
                    Verified Candidate
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/results')}
                className="btn-3d-navy inline-flex items-center gap-gutter-xs px-4 py-3 rounded-md text-light-on-primary font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  analytics
                </span>
                <span>My Results</span>
              </button>
            </div>
          </div>
        </section>

        {/* Syllabus Topics & Search */}
        <section className="py-gutter-md border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-xs" aria-label="Included Syllabus Topics">
              <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
                Every Test (30 MCQs • 15 Min) Covers Equally:
              </span>
              <span className="px-3 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm">
                1. MS Office
              </span>
              <span className="px-3 py-1 rounded-sm bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-sm">
                2. Internet, HTML/DHTML
              </span>
              <span className="px-3 py-1 rounded-sm bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-sm">
                3. Windows &amp; Computer Fundamentals
              </span>
              <span className="px-3 py-1 rounded-sm bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-sm">
                4. Networking
              </span>
            </div>

            <div className="relative w-full md:w-72">
              <span
                className="material-symbols-outlined text-body-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Test 1, Test 2..."
                className="input-3d-recessed w-full rounded-sm border border-light-outline bg-light-surface-container-lowest pl-9 pr-3 py-2 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
          </div>
        </section>

        {/* All MCQ Test Cards Grid */}
        <section className="py-gutter-xl">
          <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredTests.map((test, index) => {
              const attempt = mcqAttempts[test.id];
              const isAttempted = Boolean(attempt);
              return (
                <article
                  key={test.id}
                  className={
                    isAttempted
                      ? 'card-3d-metric border-2 border-accent-gold rounded-md p-5 flex flex-col justify-between gap-gutter-md'
                      : 'card-3d-metric border border-light-outline-variant rounded-md p-5 flex flex-col justify-between gap-gutter-md'
                  }
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="px-2.5 py-0.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm">
                        Mock {test.title}
                      </span>
                      {attempt ? (
                        <span
                          className={
                            attempt.qualified
                              ? 'px-2.5 py-0.5 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm'
                              : 'px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm'
                          }
                        >
                          {attempt.qualified ? 'Qualified' : 'Attempted'} • {attempt.percentage}%
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant font-label text-label-sm">
                          Not Attempted
                        </span>
                      )}
                    </div>
                    <h2 className="font-headline text-title-lg text-light-on-surface mt-1">
                      {test.title}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Equal MCQs from MS Office, Internet &amp; HTML/DHTML, Windows &amp; Fundamentals, and Networking.
                    </p>
                  </div>

                  <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                    <div className="flex items-center justify-between text-label-sm font-mono text-light-on-surface-variant tabular-nums">
                      <span>{test.questions} Questions</span>
                      <span>{test.duration} Minutes</span>
                      <span>4 Topics Equal</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/mcq-test', { query: { set: test.id } })}
                      className={
                        index === 0 || isAttempted
                          ? 'btn-3d-navy w-full py-2.5 rounded-md text-light-on-primary font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs'
                          : 'btn-3d-gold w-full py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs'
                      }
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        play_arrow
                      </span>
                      <span>{isAttempted ? `Start / Retake ${test.title}` : `Start ${test.title}`}</span>
                    </button>
                  </div>
                </article>
              );
            })}
            {filteredTests.length === 0 && (
              <div className="md:col-span-2 lg:col-span-3 card-3d-metric border border-light-outline-variant rounded-md p-8 text-center">
                <p className="font-headline text-title-md text-light-on-surface">
                  No live MCQ test sets match "{searchQuery}".
                </p>
              </div>
            )}
          </div>
        </section>
      </CourseFeeGuard>
    </main>
  );
};
