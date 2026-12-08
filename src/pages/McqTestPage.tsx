import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BASE_MCQ_BANK } from '../data/defaults';
import { CourseFeeGuard } from '../components/CourseFeeGuard';
import { SafeImage } from '../components/SafeImage';
import type { McqQuestion, ReviewItem, TopicScoreBreakdown } from '../types';

export const McqTestPage: React.FC = () => {
  const {
    route,
    navigate,
    cms,
    activeCandidate,
    candidatePhoto,
    recordMcqAttempt,
    setLatestResult,
    recordTask,
  } = useApp();

  const setId = route.query.set || 'test-1';
  const testConfig = useMemo(
    () => cms.mcqTests.find((t) => t.id === setId) || cms.mcqTests[0],
    [cms.mcqTests, setId]
  );

  const totalQuestions = Math.max(5, testConfig?.questions || 30);
  const durationMinutes = Math.max(1, testConfig?.duration || 15);

  const questionSet = useMemo<McqQuestion[]>(() => {
    const custom = testConfig?.customQuestions || [];
    const setNumMatch = setId.match(/(\d+)/);
    const offset = setNumMatch ? (Number(setNumMatch[1]) - 1) * 3 : 0;

    const list: McqQuestion[] = [];
    for (let i = 0; i < totalQuestions; i++) {
      if (i < custom.length) {
        list.push(custom[i]);
      } else if (i === 0 && testConfig?.sampleQuestion) {
        list.push({
          id: `${setId}-q1`,
          topic: testConfig.sampleTopic || 'MS Office',
          question: testConfig.sampleQuestion,
          hindi:
            BASE_MCQ_BANK[0]?.hindi ||
            'प्रश्न का सही विकल्प चुनें।',
          options: testConfig.options || ['Shift + F11', 'Ctrl + N', 'Alt + Shift + F1', 'Ctrl + Shift + W'],
          answer: testConfig.answer ?? 0,
        });
      } else {
        const bankItem = BASE_MCQ_BANK[(i + offset) % BASE_MCQ_BANK.length];
        list.push({
          ...bankItem,
          id: `${setId}-q${i + 1}`,
        });
      }
    }
    return list;
  }, [setId, testConfig, totalQuestions]);

  const [examStarted, setExamStarted] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(durationMinutes * 60);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selections, setSelections] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Set<number>>(() => new Set());

  const selectionsRef = useRef(selections);
  selectionsRef.current = selections;
  const remainingRef = useRef(remainingSeconds);
  remainingRef.current = remainingSeconds;

  const [summaryStats, setSummaryStats] = useState<{
    correct: number;
    attempted: number;
    accuracy: number;
  } | null>(null);

  useEffect(() => {
    setExamStarted(false);
    setExamFinished(false);
    setRemainingSeconds(durationMinutes * 60);
    setCurrentIndex(0);
    setSelections({});
    setMarked(new Set());
    setSummaryStats(null);
  }, [setId, durationMinutes]);

  const finishExam = () => {
    if (examFinished) return;
    setExamFinished(true);

    const currentSelections = selectionsRef.current;
    let correct = 0;
    let attempted = 0;
    const topicMap = new Map<string, { correct: number; total: number }>();
    const letters = ['A', 'B', 'C', 'D'];

    const reviews: ReviewItem[] = questionSet.map((q, idx) => {
      const topicEntry = topicMap.get(q.topic) || { correct: 0, total: 0 };
      topicEntry.total += 1;

      const picked = currentSelections[idx];
      let status: ReviewItem['status'] = 'skipped';
      if (picked !== undefined) {
        attempted += 1;
        if (picked === q.answer) {
          correct += 1;
          topicEntry.correct += 1;
          status = 'correct';
        } else {
          status = 'incorrect';
        }
      }
      topicMap.set(q.topic, topicEntry);

      return {
        qNumber: idx + 1,
        topic: q.topic,
        question: q.question,
        userAnswer:
          picked !== undefined ? `${letters[picked]} (${q.options[picked]})` : 'Not Answered',
        correctAnswer: `${letters[q.answer]} (${q.options[q.answer]})`,
        status,
      };
    });

    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const percentage = Math.round((correct / totalQuestions) * 1000) / 10;
    const qualified = percentage >= 40;

    setSummaryStats({ correct, attempted, accuracy });

    const elapsedSec = Math.max(1, durationMinutes * 60 - remainingRef.current);
    const elMins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const elSecs = String(elapsedSec % 60).padStart(2, '0');

    const topicBreakdown: TopicScoreBreakdown[] = Array.from(topicMap.entries()).map(
      ([topic, data]) => ({
        topic,
        correct: data.correct,
        total: data.total,
      })
    );

    recordMcqAttempt({
      testId: setId,
      percentage,
      qualified,
    });

    setLatestResult({
      testType: 'computer-mcq',
      title: `Computer MCQ Test — ${testConfig?.title || 'Mock Test'}`,
      subtitle: 'MS Office • Internet, HTML/DHTML • Windows & Computer Fundamentals • Networking',
      completedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      qualified,
      scoreLabel: `${correct} / ${totalQuestions}`,
      scoreSubLabel: `${percentage}% Overall Score`,
      accuracyLabel: `${accuracy}%`,
      accuracySubLabel: `${attempted} Questions Attempted`,
      timeTakenLabel: `${elMins}:${elSecs}`,
      timeSubLabel: `Out of ${durationMinutes}:00 Mins`,
      rankLabel: qualified ? 'Top 15%' : 'Practice Again',
      rankSubLabel: qualified ? 'Qualifying Cutoff Cleared' : '40% Qualifying Cutoff',
      bannerTitle: qualified
        ? 'Excellent Performance — Qualifying Cutoff Cleared!'
        : 'Test Completed — Review Incorrect Questions Below',
      bannerDesc: qualified
        ? `You scored ${correct} out of ${totalQuestions} (${percentage}%) across equal syllabus topics.`
        : `You scored ${correct} out of ${totalQuestions} (${percentage}%). Practice weak topics and retake.`,
      topicBreakdown,
      reviews,
      percentage,
    });

    recordTask('test');
  };

  useEffect(() => {
    if (!examStarted || examFinished) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [examStarted, examFinished]);

  const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const secs = String(remainingSeconds % 60).padStart(2, '0');

  const activeQ = questionSet[currentIndex] || questionSet[0];
  const candidateName = activeCandidate?.name || 'Ananya Sharma';
  const candidateId = activeCandidate?.id || 'RMV-2026-1042';
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <main id="mcq-workspace" className="flex-1 bg-light-surface surface-3d-texture">
      <CourseFeeGuard courseKey="computer-mcq" courseLabel="Computer MCQ Tests">
        {/* Exam Header Banner */}
        <section className="bg-light-surface-container-low border-b border-light-outline-variant py-gutter-lg">
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs text-label-sm font-label text-light-on-surface-variant">
                <button type="button" onClick={() => navigate('/')} className="hover:text-light-primary">
                  Home
                </button>
                <span aria-hidden="true">/</span>
                <button type="button" onClick={() => navigate('/mcq-dashboard')} className="hover:text-light-primary">
                  MCQ Dashboard
                </button>
                <span aria-hidden="true">/</span>
                <span className="text-light-primary font-bold">Computer MCQ Test</span>
              </nav>
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Computer MCQ Test{' '}
                <span className="text-light-primary">— {testConfig?.title || 'Test 1'}</span>
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                MS Office • Internet, HTML/DHTML • Windows &amp; Computer Fundamentals • Networking ({totalQuestions} MCQs • {durationMinutes} Mins • Equal Topics)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md">
              <div className="card-3d-metric border border-accent-gold rounded-md px-4 py-2.5 flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
                  timer
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Time Remaining
                  </span>
                  <span className="font-mono text-title-lg font-bold text-light-primary tabular-nums">
                    {mins}:{secs}
                  </span>
                </div>
              </div>

              {!examStarted ? (
                <button
                  type="button"
                  onClick={() => setExamStarted(true)}
                  className="btn-3d-navy px-5 py-3 rounded-md text-light-on-primary font-label text-label-lg inline-flex items-center gap-gutter-xs"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    play_arrow
                  </span>
                  <span>Start Test</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishExam}
                  disabled={examFinished}
                  className="btn-3d-gold px-5 py-3 rounded-md text-white font-label text-label-lg disabled:opacity-60"
                >
                  Submit Test
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Pre-Test Start Gate */}
        {!examStarted ? (
          <section className="py-gutter-xl">
            <div className="max-w-2xl mx-auto px-4 sm:px-page-margin">
              <div className="card-3d-metric border-2 border-accent-gold rounded-lg p-6 sm:p-8 flex flex-col gap-gutter-md text-center items-center">
                <span className="material-symbols-outlined text-headline-lg text-light-primary" aria-hidden="true">
                  quiz
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Ready to Begin Computer MCQ Test
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {totalQuestions} Multiple Choice Questions • {durationMinutes} Minutes Duration • Equal questions from MS Office, Internet &amp; HTML/DHTML, Windows &amp; Fundamentals, and Networking.
                </p>
                <div className="grid grid-cols-3 gap-gutter-sm w-full max-w-md py-2">
                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3">
                    <p className="font-mono text-title-md font-bold text-light-primary tabular-nums">
                      {totalQuestions}
                    </p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">Questions</p>
                  </div>
                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3">
                    <p className="font-mono text-title-md font-bold text-light-primary tabular-nums">
                      {durationMinutes}:00
                    </p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">Minutes</p>
                  </div>
                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3">
                    <p className="font-mono text-title-md font-bold text-light-tertiary tabular-nums">4</p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">Equal Topics</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setExamStarted(true)}
                  className="btn-3d-gold px-8 py-3.5 rounded-md text-white font-label text-label-lg inline-flex items-center gap-gutter-xs"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    play_arrow
                  </span>
                  <span>Start Test Now</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          /* Exam Workspace Grid */
          <section className="py-gutter-xl">
            <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              {/* Left Column: Active Question Card */}
              <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
                <article className="card-3d-metric border border-accent-gold rounded-md p-6 flex flex-col gap-gutter-lg">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="px-3 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg tabular-nums">
                        Question {currentIndex + 1} of {totalQuestions}
                      </span>
                      <span className="px-3 py-1 rounded-sm bg-light-surface-container text-light-on-surface-variant font-label text-label-sm border border-light-outline-variant">
                        {activeQ.topic}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm text-label-sm font-label text-light-on-surface-variant">
                      <span className="tabular-nums font-bold text-light-tertiary">+1.0 Mark</span>
                      <span aria-hidden="true">|</span>
                      <span>No Negative Marking</span>
                    </div>
                  </div>

                  {/* Question Prompt */}
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-headline text-title-lg text-light-on-surface leading-snug">
                      {activeQ.question}
                    </h2>
                    <p className="font-devanagari text-body-md text-light-on-surface-variant">
                      {activeQ.hindi}
                    </p>
                  </div>

                  {/* Options List */}
                  <div className="flex flex-col gap-gutter-sm" role="radiogroup" aria-label="Answer Options">
                    {activeQ.options.map((opt, idx) => {
                      const isSelected = selections[currentIndex] === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={examFinished}
                          onClick={() =>
                            setSelections((prev) => ({
                              ...prev,
                              [currentIndex]: idx,
                            }))
                          }
                          className={
                            isSelected
                              ? 'w-full text-left flex items-center gap-gutter-md p-4 rounded-md border bg-light-primary/10 border-light-primary shadow-sm transition-colors'
                              : 'w-full text-left flex items-center gap-gutter-md p-4 rounded-md border bg-light-surface-container-lowest border-light-outline-variant hover:border-light-primary transition-colors'
                          }
                        >
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm font-bold shrink-0 ${
                              isSelected
                                ? 'bg-light-primary text-light-on-primary'
                                : 'bg-light-surface-container text-light-on-surface'
                            }`}
                          >
                            {letters[idx]}
                          </span>
                          <span className="font-body text-body-md text-light-on-surface">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Question Action Footer */}
                  <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <button
                        type="button"
                        disabled={currentIndex === 0}
                        onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                        className="px-4 py-2.5 rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low transition-colors disabled:opacity-50"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={examFinished}
                        onClick={() =>
                          setSelections((prev) => {
                            const next = { ...prev };
                            delete next[currentIndex];
                            return next;
                          })
                        }
                        className="px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm hover:text-light-primary transition-colors"
                      >
                        Clear Response
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <button
                        type="button"
                        disabled={examFinished}
                        onClick={() =>
                          setMarked((prev) => {
                            const next = new Set(prev);
                            if (next.has(currentIndex)) next.delete(currentIndex);
                            else next.add(currentIndex);
                            return next;
                          })
                        }
                        className="px-4 py-2.5 rounded-md border border-accent-gold bg-accent-gold/20 text-light-on-surface font-label text-label-sm hover:bg-accent-gold/30 transition-colors"
                      >
                        {marked.has(currentIndex) ? 'Unmark Review' : 'Mark for Review'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (currentIndex < totalQuestions - 1) {
                            setCurrentIndex((i) => i + 1);
                          } else {
                            finishExam();
                          }
                        }}
                        className="btn-3d-navy px-5 py-2.5 rounded-md text-light-on-primary font-label text-label-lg"
                      >
                        {currentIndex < totalQuestions - 1 ? 'Save & Next' : 'Save & Finish'}
                      </button>
                    </div>
                  </div>
                </article>

                {/* Instant Result Summary Panel */}
                {summaryStats && (
                  <section
                    className="card-3d-metric border-2 border-light-tertiary rounded-md p-6 flex flex-col gap-gutter-md"
                    aria-live="polite"
                  >
                    <div className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="material-symbols-outlined text-headline-lg text-light-tertiary" aria-hidden="true">
                          verified
                        </span>
                        <h2 className="font-headline text-headline-md text-light-on-surface">
                          Test Completed — Score Summary
                        </h2>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                        Recorded
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 text-center">
                        <p className="font-label text-label-sm text-light-on-surface-variant">Your Score</p>
                        <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">
                          {summaryStats.correct} / {totalQuestions}
                        </p>
                      </div>
                      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 text-center">
                        <p className="font-label text-label-sm text-light-on-surface-variant">Accuracy</p>
                        <p className="font-headline text-headline-lg text-light-tertiary tabular-nums mt-1">
                          {summaryStats.accuracy}%
                        </p>
                      </div>
                      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 text-center">
                        <p className="font-label text-label-sm text-light-on-surface-variant">Attempted</p>
                        <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
                          {summaryStats.attempted} / {totalQuestions}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-2">
                      <button
                        type="button"
                        onClick={() => navigate('/mcq-dashboard')}
                        className="px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm hover:border-light-primary"
                      >
                        All MCQ Tests
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/results')}
                        className="btn-3d-gold px-5 py-2.5 rounded-md text-white font-label text-label-sm inline-flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-body-md">analytics</span>
                        <span>View Full Result Dashboard</span>
                      </button>
                    </div>
                  </section>
                )}
              </div>

              {/* Right Column: Candidate Profile & Question Palette */}
              <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
                <div className="card-3d-metric border border-accent-gold rounded-md p-4 flex items-center gap-gutter-md">
                  <SafeImage
                    src={candidatePhoto}
                    alt={`Candidate Photo — ${candidateName}`}
                    className="w-16 h-16 rounded-md object-cover border-2 border-accent-gold shadow-sm shrink-0"
                    fallbackIcon="person"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-label text-label-sm text-light-tertiary">
                      Verified Candidate
                    </span>
                    <h2 className="font-headline text-title-md text-light-on-surface leading-tight">
                      {candidateName}
                    </h2>
                    <p className="font-mono text-body-sm text-light-on-surface-variant tabular-nums">
                      Roll No: {candidateId}
                    </p>
                  </div>
                </div>

                <div className="card-3d-metric border border-light-outline-variant rounded-md p-5 flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      Question Palette
                    </h2>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {totalQuestions} Qs
                    </span>
                  </div>

                  {/* Status Legend */}
                  <div className="grid grid-cols-2 gap-gutter-xs text-label-sm font-label">
                    <div className="flex items-center gap-gutter-xs">
                      <span className="w-3.5 h-3.5 rounded-sm bg-light-tertiary inline-block shrink-0" aria-hidden="true" />
                      <span>Answered</span>
                    </div>
                    <div className="flex items-center gap-gutter-xs">
                      <span className="w-3.5 h-3.5 rounded-sm bg-light-primary inline-block shrink-0" aria-hidden="true" />
                      <span>Current</span>
                    </div>
                    <div className="flex items-center gap-gutter-xs">
                      <span className="w-3.5 h-3.5 rounded-sm bg-accent-gold inline-block shrink-0" aria-hidden="true" />
                      <span>Marked</span>
                    </div>
                    <div className="flex items-center gap-gutter-xs">
                      <span className="w-3.5 h-3.5 rounded-sm bg-light-surface-container-high border border-light-outline inline-block shrink-0" aria-hidden="true" />
                      <span>Not Visited</span>
                    </div>
                  </div>

                  {/* Palette Grid */}
                  <div className="grid grid-cols-5 gap-2">
                    {questionSet.map((_, idx) => {
                      let cls =
                        'h-9 rounded-sm font-label text-label-sm tabular-nums border transition-colors ';
                      if (idx === currentIndex) {
                        cls += 'bg-light-primary text-light-on-primary border-light-primary font-bold';
                      } else if (marked.has(idx)) {
                        cls += 'bg-accent-gold text-light-on-surface border-accent-gold font-bold';
                      } else if (selections[idx] !== undefined) {
                        cls += 'bg-light-tertiary text-light-on-tertiary border-light-tertiary font-bold';
                      } else {
                        cls +=
                          'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={cls}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={finishExam}
                    disabled={examFinished}
                    className="btn-3d-gold w-full py-3 rounded-md text-white font-label text-label-lg mt-gutter-xs disabled:opacity-60"
                  >
                    Finish &amp; View Score
                  </button>
                </div>
              </aside>
            </div>
          </section>
        )}
      </CourseFeeGuard>
    </main>
  );
};
