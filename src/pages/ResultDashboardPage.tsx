import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/defaults';
import type { RoutePath } from '../types';

type ReviewFilter = 'all' | 'correct' | 'incorrect';

export const ResultDashboardPage: React.FC = () => {
  const { latestResult, activeCandidate, candidatePhoto, navigate } = useApp();
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const displayName = activeCandidate?.name || 'Ananya Sharma';
  const displayId = activeCandidate?.id || 'RMV-2026-1042';
  const badgeSubtitle = activeCandidate ? 'Active Subscriber' : 'Verified Candidate';

  const courseNameMap: Record<typeof latestResult.testType, { label: string; route: RoutePath }> = {
    'computer-mcq': { label: 'Computer MCQ Test', route: '/mcq-dashboard' },
    typing: { label: 'Typing Test', route: '/typing-test' },
    stenography: { label: 'Stenography Test', route: '/steno-test' },
  };
  const retakeRouteMap: Record<typeof latestResult.testType, RoutePath> = {
    'computer-mcq': '/mcq-test',
    typing: '/typing-test',
    stenography: '/steno-test',
  };

  const courseMeta = courseNameMap[latestResult.testType] || courseNameMap['computer-mcq'];
  const retakeRoute = retakeRouteMap[latestResult.testType] || '/mcq-test';

  const allCount = latestResult.reviews.length;
  const correctCount = latestResult.reviews.filter((r) => r.status === 'correct').length;
  const incorrectCount = latestResult.reviews.filter((r) => r.status === 'incorrect').length;

  const filteredReviews = latestResult.reviews.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  return (
    <main className="flex-1 bg-light-surface surface-3d-texture">
      {/* Result Dashboard Header Banner */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant py-gutter-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-gutter-xs text-label-sm font-label text-light-on-surface-variant"
            >
              <button
                type="button"
                onClick={() => navigate('/')}
                className="hover:text-light-primary"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span>Courses</span>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => navigate(courseMeta.route)}
                className="hover:text-light-primary"
              >
                {courseMeta.label}
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-light-primary font-bold">Test Result Dashboard</span>
            </nav>

            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {latestResult.title}{' '}
              <span className={latestResult.qualified ? 'text-light-tertiary' : 'text-light-secondary'}>
                — {latestResult.qualified ? 'Qualified' : 'Practice Complete'}
              </span>
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {latestResult.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {/* Candidate Photo & Identity Badge */}
            <div className="card-3d-metric border border-accent-gold rounded-md px-3.5 py-2 flex items-center gap-gutter-sm">
              <SafeImage
                src={candidatePhoto || IMAGES.candidatePhoto}
                alt={`Candidate Photo — ${displayName}`}
                className="w-12 h-12 rounded-md object-cover border-2 border-accent-gold shadow-sm shrink-0"
                fallbackIcon="person"
              />
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface font-bold leading-tight">
                  {displayName}
                </span>
                <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums leading-tight">
                  ID: {displayId}
                </span>
                <span className="font-label text-label-sm text-light-tertiary leading-tight">
                  {badgeSubtitle}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(retakeRoute)}
              className="btn-3d-navy inline-flex items-center gap-gutter-xs px-5 py-3 rounded-md text-light-on-primary font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                replay
              </span>
              <span>Retake Test</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/', { sectionId: 'courses' })}
              className="btn-3d-gold inline-flex items-center gap-gutter-xs px-5 py-3 rounded-md text-white font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                grid_view
              </span>
              <span>All Courses</span>
            </button>
          </div>
        </div>
      </section>

      {/* Congratulations / Feedback Banner */}
      <section aria-label="Qualification Status" className="pt-gutter-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin">
          <div className="card-3d-metric border-2 border-accent-gold rounded-md p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <div className="flex items-start sm:items-center gap-gutter-md">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-md ${
                  latestResult.qualified
                    ? 'bg-light-tertiary text-light-on-tertiary'
                    : 'bg-light-secondary text-light-on-secondary'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  {latestResult.qualified ? 'emoji_events' : 'trending_up'}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h2
                  className={`font-headline text-title-lg ${
                    latestResult.qualified ? 'text-light-tertiary' : 'text-light-secondary'
                  }`}
                >
                  {latestResult.bannerTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {latestResult.bannerDesc}
                </p>
              </div>
            </div>
            <span
              className={`self-start sm:self-center shrink-0 px-4 py-1.5 rounded-full font-label text-label-sm ${
                latestResult.qualified
                  ? 'bg-light-tertiary text-light-on-tertiary'
                  : 'bg-light-secondary text-light-on-secondary'
              }`}
            >
              {latestResult.qualified ? 'Qualified • Merit List' : 'Needs Practice • Keep Going'}
            </span>
          </div>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <section aria-label="Result Summary" className="py-gutter-xl border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          <article className="card-3d-metric h-full border border-accent-gold rounded-md p-5 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {latestResult.testType === 'typing' ? 'Net Typing Speed' : 'Total Score'}
              </span>
              <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                score
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-light-primary tabular-nums">
              {latestResult.scoreLabel}
            </h2>
            <p className="font-body text-body-sm text-light-tertiary font-bold">
              {latestResult.scoreSubLabel}
            </p>
          </article>

          <article className="card-3d-metric h-full border border-accent-gold rounded-md p-5 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Accuracy
              </span>
              <span className="material-symbols-outlined text-headline-md text-light-tertiary" aria-hidden="true">
                verified
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-light-tertiary tabular-nums">
              {latestResult.accuracyLabel}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {latestResult.accuracySubLabel}
            </p>
          </article>

          <article className="card-3d-metric h-full border border-accent-gold rounded-md p-5 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Time Taken
              </span>
              <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                timer
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {latestResult.timeTakenLabel}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {latestResult.timeSubLabel}
            </p>
          </article>

          <article className="card-3d-metric h-full border border-accent-gold rounded-md p-5 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                All-India Rank
              </span>
              <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                leaderboard
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-light-primary tabular-nums">
              {latestResult.rankLabel}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {latestResult.rankSubLabel}
            </p>
          </article>
        </div>
      </section>

      {/* Topic Breakdown & Question-by-Question Review */}
      <section className="py-gutter-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Column: Topic-Wise Performance Breakdown */}
          <div className="lg:col-span-5 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Topic-Wise Performance
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {latestResult.topicBreakdown.length} Sections
              </span>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {latestResult.topicBreakdown.map((sec) => {
                const pct = sec.total > 0 ? Math.round((sec.correct / sec.total) * 100) : 0;
                const displayPct =
                  sec.total > 0 ? ((sec.correct / sec.total) * 100).toFixed(pct === 100 ? 0 : 1) : '0';
                const barColor =
                  pct >= 90 ? 'bg-light-tertiary' : pct >= 70 ? 'bg-light-primary' : 'bg-accent-gold';
                const textColor =
                  pct >= 90
                    ? 'text-light-tertiary'
                    : pct >= 70
                    ? 'text-light-primary'
                    : 'text-light-on-surface';

                return (
                  <div key={sec.topic} className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between text-label-sm font-label gap-2">
                      <span className="text-light-on-surface">{sec.topic}</span>
                      <span className={`tabular-nums font-bold shrink-0 ${textColor}`}>
                        {sec.correct} / {sec.total} ({displayPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Question-by-Question Answer Review */}
          <div className="lg:col-span-7 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Answer Key &amp; Review
              </h2>
              <div
                className="flex flex-wrap items-center gap-gutter-xs"
                role="tablist"
                aria-label="Filter Review Questions"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'all'}
                  onClick={() => setFilter('all')}
                  className={`px-3 py-1 rounded-sm font-label text-label-sm ${
                    filter === 'all'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'
                  }`}
                >
                  All ({allCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'correct'}
                  onClick={() => setFilter('correct')}
                  className={`px-3 py-1 rounded-sm font-label text-label-sm ${
                    filter === 'correct'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'
                  }`}
                >
                  Correct ({correctCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'incorrect'}
                  onClick={() => setFilter('incorrect')}
                  className={`px-3 py-1 rounded-sm font-label text-label-sm ${
                    filter === 'incorrect'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'
                  }`}
                >
                  Incorrect ({incorrectCount})
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {filteredReviews.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant py-4 text-center">
                  No entries match this filter for the current test attempt.
                </p>
              ) : (
                filteredReviews.map((item) => {
                  const isCorrect = item.status === 'correct';
                  const isSkipped = item.status === 'skipped';
                  return (
                    <article
                      key={`${item.qNumber}-${item.topic}`}
                      className={`bg-light-surface-container-lowest rounded-md p-4 flex flex-col gap-gutter-xs border ${
                        isCorrect
                          ? 'border-light-outline-variant'
                          : isSkipped
                          ? 'border-accent-gold'
                          : 'border-light-error/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-label text-label-sm text-light-primary">
                          Q{item.qNumber} • {item.topic}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            isCorrect
                              ? 'bg-light-tertiary text-light-on-tertiary'
                              : isSkipped
                              ? 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'
                              : 'bg-light-error text-light-on-error'
                          }`}
                        >
                          {isCorrect ? 'Correct (+1)' : isSkipped ? 'Skipped (0)' : 'Incorrect (0)'}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface font-bold">
                        {item.question}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Your Answer:{' '}
                        <strong
                          className={
                            isCorrect
                              ? 'text-light-tertiary'
                              : isSkipped
                              ? 'text-light-on-surface-variant'
                              : 'text-light-error'
                          }
                        >
                          {item.userAnswer || 'Not Attempted'}
                        </strong>{' '}
                        • Correct Answer:{' '}
                        <strong className="text-light-tertiary">{item.correctAnswer}</strong>
                      </p>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
