import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CourseFeeGuard } from '../components/CourseFeeGuard';
import { SafeImage } from '../components/SafeImage';

export const TypingTestPage: React.FC = () => {
  const {
    route,
    navigate,
    cms,
    activeCandidate,
    candidatePhoto,
    setLatestResult,
    recordTask,
  } = useApp();

  const initialLang = route.query.lang === 'hindi' ? 'hindi' : 'english';
  const [typingLang, setTypingLang] = useState<'english' | 'hindi'>(initialLang);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(600);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [showMsWordView, setShowMsWordView] = useState(false);
  const [autoSubmitNotice, setAutoSubmitNotice] = useState(false);
  const [copiedWord, setCopiedWord] = useState(false);

  const [difficulty, setDifficulty] = useState<'Easy' | 'Moderate' | 'Hard'>('Moderate');
  const livePassages = useMemo(
    () => cms.typingTests.filter((t) => t.live),
    [cms.typingTests]
  );

  const [selectedPassageId, setSelectedPassageId] = useState<string>('typ-2');

  const activePassage = useMemo(() => {
    const byId = livePassages.find((p) => p.id === selectedPassageId);
    if (byId) return byId;
    const byLangDiff = livePassages.find((p) =>
      typingLang === 'hindi' ? p.lang.toLowerCase().includes('hindi') : p.diff === difficulty
    );
    return byLangDiff || livePassages[0] || cms.typingTests[0];
  }, [livePassages, selectedPassageId, typingLang, difficulty, cms.typingTests]);

  const [typedText, setTypedText] = useState('');
  const [backspacesUsed, setBackspacesUsed] = useState(0);

  const [allowBackspace, setAllowBackspace] = useState(true);
  const [lockAfterEnter, setLockAfterEnter] = useState(true);
  const [highlightWord, setHighlightWord] = useState(true);
  const [disablePaste, setDisablePaste] = useState(true);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const typedTextRef = useRef(typedText);
  typedTextRef.current = typedText;
  const remainingRef = useRef(remainingSeconds);
  remainingRef.current = remainingSeconds;
  const backspacesRef = useRef(backspacesUsed);
  backspacesRef.current = backspacesUsed;

  const refWords = useMemo(
    () => (activePassage?.body || '').trim().split(/\s+/).filter(Boolean),
    [activePassage]
  );

  const typedWords = useMemo(() => {
    const trimmed = typedText.trim();
    return trimmed ? trimmed.split(/\s+/) : [];
  }, [typedText]);

  const metricsData = useMemo(() => {
    const totalChars = typedText.length;
    const elapsedSeconds = Math.max(1, selectedMinutes * 60 - remainingSeconds);
    const elapsedMinutes = hasStarted ? Math.max(elapsedSeconds / 60, 0.25) : 1;

    let errorCount = 0;
    let correctWordCount = 0;
    const endsWithSpace = /\s$/.test(typedText);
    const completedCount = endsWithSpace ? typedWords.length : Math.max(0, typedWords.length - 1);

    for (let i = 0; i < completedCount; i++) {
      if (refWords[i] === typedWords[i]) {
        correctWordCount += 1;
      } else {
        errorCount += 1;
      }
    }

    const grossWpm = totalChars > 0 ? Math.round(totalChars / 5 / elapsedMinutes) : 0;
    const netWpm = Math.max(0, Math.round(grossWpm - errorCount / elapsedMinutes));
    const accuracy =
      completedCount > 0
        ? Math.round((correctWordCount / completedCount) * 1000) / 10
        : typedText.length > 0
        ? 100
        : 100;

    return {
      grossWpm,
      netWpm,
      accuracy,
      errorCount,
      totalChars,
      completedCount,
    };
  }, [typedText, typedWords, refWords, selectedMinutes, remainingSeconds, hasStarted]);

  const submitTypingSession = (isAuto = false) => {
    if (isSubmitted) return;
    setIsSubmitted(true);
    setHasStarted(false);

    const textSnap = typedTextRef.current.trim();
    const wordsSnap = textSnap ? textSnap.split(/\s+/) : [];
    const elapsedSec = Math.max(1, selectedMinutes * 60 - remainingRef.current);
    const elapsedMin = Math.max(elapsedSec / 60, 0.25);

    let errors = 0;
    let correct = 0;
    wordsSnap.forEach((w, idx) => {
      if (w === refWords[idx]) correct += 1;
      else errors += 1;
    });

    const grossWpm = textSnap.length > 0 ? Math.round(textSnap.length / 5 / elapsedMin) : 0;
    const netWpm = Math.max(0, Math.round(grossWpm - errors / elapsedMin));
    const accuracy =
      wordsSnap.length > 0 ? Math.round((correct / wordsSnap.length) * 1000) / 10 : 0;
    const qualifyingSpeed = typingLang === 'hindi' ? 30 : 35;
    const qualified = netWpm >= qualifyingSpeed && accuracy >= 85;

    const elM = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const elS = String(elapsedSec % 60).padStart(2, '0');

    setLatestResult({
      testType: 'typing',
      title: `Typing Test — ${activePassage?.title || 'Skill Drill'}`,
      subtitle: `${typingLang === 'hindi' ? 'Hindi (Mangal)' : 'English (QWERTY)'} • ${activePassage?.diff || 'Moderate'} • ${selectedMinutes} Min Standard`,
      completedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      qualified,
      scoreLabel: `${netWpm} WPM`,
      scoreSubLabel: `Gross Speed: ${grossWpm} WPM`,
      accuracyLabel: `${accuracy}%`,
      accuracySubLabel: `${errors} Errors • ${backspacesRef.current} Backspaces`,
      timeTakenLabel: `${elM}:${elS}`,
      timeSubLabel: `Out of ${selectedMinutes}:00 Mins`,
      rankLabel: qualified ? 'Qualifying Met' : 'Needs Speed',
      rankSubLabel: `Target: ${qualifyingSpeed} WPM`,
      bannerTitle: qualified
        ? 'Typing Skill Standard Qualified!'
        : 'Typing Session Recorded — Practice Regularly to Reach Target WPM',
      bannerDesc: `Net speed recorded at ${netWpm} WPM with ${accuracy}% word accuracy (${correct}/${wordsSnap.length} accurate words).`,
      topicBreakdown: [
        { topic: 'Accurate Words Matched', correct, total: Math.max(wordsSnap.length, 1) },
        { topic: 'Passage Coverage', correct: Math.min(wordsSnap.length, refWords.length), total: Math.max(refWords.length, 1) },
      ],
      reviews: [
        {
          qNumber: 1,
          topic: 'Typing Transcript Summary',
          question: activePassage?.title || 'Typing Passage',
          userAnswer: `${wordsSnap.length} words typed (${netWpm} Net WPM, ${accuracy}% accuracy)`,
          correctAnswer: `Target ≥ ${qualifyingSpeed} WPM`,
          status: qualified ? 'correct' : 'incorrect',
        },
      ],
      percentage: accuracy,
    });

    recordTask('test');

    if (isAuto) {
      setAutoSubmitNotice(true);
      setTimeout(() => {
        setShowMsWordView(true);
        setFocusMode(false);
      }, 900);
    } else {
      setShowMsWordView(true);
      setFocusMode(false);
    }
  };

  useEffect(() => {
    if (!hasStarted || isPaused || isSubmitted) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          submitTypingSession(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [hasStarted, isPaused, isSubmitted]);

  const formatClock = (totalSec: number) => {
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStartTest = () => {
    if (isSubmitted) {
      setRemainingSeconds(selectedMinutes * 60);
      setIsSubmitted(false);
    }
    setHasStarted(true);
    setIsPaused(false);
    setFocusMode(true);
    setAutoSubmitNotice(false);
    setShowMsWordView(false);
    setTimeout(() => textareaRef.current?.focus(), 40);
  };

  const handleResetPassage = () => {
    setTypedText('');
    setBackspacesUsed(0);
    setRemainingSeconds(selectedMinutes * 60);
    setHasStarted(false);
    setIsPaused(false);
    setIsSubmitted(false);
    setFocusMode(false);
    setAutoSubmitNotice(false);
    setTimeout(() => textareaRef.current?.focus(), 40);
  };

  const handleDifficultySelect = (diff: 'Easy' | 'Moderate' | 'Hard') => {
    setDifficulty(diff);
    const match = livePassages.find((p) => p.diff === diff);
    if (match) {
      setSelectedPassageId(match.id);
      setTypedText('');
      setBackspacesUsed(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!hasStarted && !isSubmitted && e.key.length === 1) {
      setHasStarted(true);
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      if (!allowBackspace) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Backspace' && lockAfterEnter && textareaRef.current) {
        const el = textareaRef.current;
        if (
          el.selectionStart === el.selectionEnd &&
          el.selectionStart > 0 &&
          el.value.charAt(el.selectionStart - 1) === '\n'
        ) {
          e.preventDefault();
          return;
        }
      }
      setBackspacesUsed((c) => c + 1);
    }
  };

  const candidateName = activeCandidate?.name || 'Ananya Sharma';
  const candidateId = activeCandidate?.id || 'RMV-2026-1042';

  const activeWordIdx = useMemo(() => {
    if (!typedText) return 0;
    const trailingSpace = /\s$/.test(typedText);
    return trailingSpace ? typedWords.length : Math.max(0, typedWords.length - 1);
  }, [typedText, typedWords]);

  return (
    <main id="typing-workspace" className="flex-1 bg-light-surface surface-3d-texture">
      <CourseFeeGuard courseKey="typing" courseLabel="Typing Test">
        {/* Typing Test Header & Configuration Bar */}
        <section className="bg-light-surface-container-low border-b border-light-outline-variant py-gutter-md">
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs text-label-sm font-label text-light-on-surface-variant">
                <button type="button" onClick={() => navigate('/')} className="hover:text-light-primary">
                  Home
                </button>
                <span aria-hidden="true">/</span>
                <span>Courses</span>
                <span aria-hidden="true">/</span>
                <span className="text-light-primary">Typing Test</span>
              </nav>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                English &amp; Hindi Typing Test
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Exam-Mode Speed &amp; Accuracy Drill • SSC, HSSC &amp; Court Skill Test Standard
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {!focusMode && (
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  {/* Language Selector */}
                  <div className="inline-flex items-center rounded-md bg-light-surface-container p-1 border border-light-outline-variant" role="group" aria-label="Typing Language">
                    <button
                      type="button"
                      onClick={() => {
                        setTypingLang('english');
                        const eng = livePassages.find((p) => p.lang.toLowerCase().includes('english'));
                        if (eng) setSelectedPassageId(eng.id);
                      }}
                      className={
                        typingLang === 'english'
                          ? 'px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm'
                          : 'px-2.5 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary'
                      }
                    >
                      English (QWERTY)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTypingLang('hindi');
                        const hin = livePassages.find((p) => p.lang.toLowerCase().includes('hindi'));
                        if (hin) setSelectedPassageId(hin.id);
                      }}
                      className={
                        typingLang === 'hindi'
                          ? 'px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm'
                          : 'px-2.5 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary'
                      }
                    >
                      Hindi (Mangal)
                    </button>
                  </div>

                  {/* Duration Selector */}
                  <div className="inline-flex items-center rounded-md bg-light-surface-container p-1 border border-light-outline-variant" role="group" aria-label="Test Duration">
                    {[2, 5, 10, 15].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          setSelectedMinutes(mins);
                          setRemainingSeconds(mins * 60);
                          setHasStarted(false);
                          setIsPaused(false);
                          setIsSubmitted(false);
                        }}
                        className={
                          selectedMinutes === mins
                            ? 'px-2 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums'
                            : 'px-2 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary tabular-nums'
                        }
                      >
                        {mins} Min
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Countdown Timer */}
              <div className="card-3d-metric border border-accent-gold rounded-md px-3.5 py-1.5 flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  timer
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant leading-none">
                    Time Remaining
                  </span>
                  <span className="font-mono text-title-md text-light-primary tabular-nums leading-tight">
                    {formatClock(remainingSeconds)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Speed & Accuracy Metrics Strip */}
        {!focusMode && !showMsWordView && (
          <section aria-label="Live Typing Metrics" className="py-gutter-md border-b border-light-outline-variant">
            <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
              <article className="card-3d-metric h-full border border-accent-gold rounded-md p-3 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Gross Speed</span>
                  <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                    speed
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-primary tabular-nums">
                  {metricsData.grossWpm} WPM
                </h2>
                <p className="font-body text-body-sm text-light-tertiary">
                  Target: {typingLang === 'hindi' ? '30 WPM' : '35 WPM'} Qualifying
                </p>
              </article>

              <article className="card-3d-metric h-full border border-accent-gold rounded-md p-3 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Net Speed</span>
                  <span className="material-symbols-outlined text-title-md text-light-tertiary" aria-hidden="true">
                    trending_up
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-tertiary tabular-nums">
                  {metricsData.netWpm} WPM
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">After error deduction</p>
              </article>

              <article className="card-3d-metric h-full border border-accent-gold rounded-md p-3 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Accuracy</span>
                  <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                    verified
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-primary tabular-nums">
                  {metricsData.accuracy}%
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {metricsData.totalChars} / {Math.max(metricsData.totalChars, activePassage?.body.length || 293)} Keystrokes
                </p>
              </article>

              <article className="card-3d-metric h-full border border-accent-gold rounded-md p-3 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Mistakes &amp; Backspace
                  </span>
                  <span className="material-symbols-outlined text-title-md text-light-error" aria-hidden="true">
                    backspace
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {metricsData.errorCount} Errors
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {backspacesUsed} Backspaces used
                </p>
              </article>
            </div>
          </section>
        )}

        {/* Main Typing Workspace OR MS Word Document View */}
        {!showMsWordView ? (
          <section className="py-gutter-lg">
            <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
              {/* Left Column */}
              <div className={focusMode ? 'lg:col-span-12 flex flex-col gap-gutter-md' : 'lg:col-span-9 flex flex-col gap-gutter-md'}>
                <div className="card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
                    <div className="flex flex-col">
                      <span className="font-label text-label-sm text-light-tertiary">
                        {activePassage?.lang} • {activePassage?.diff} Level • {refWords.length} Words • {selectedMinutes} Minutes
                      </span>
                      <h2 className="font-headline text-title-lg text-light-on-surface">
                        {activePassage?.title || 'Digital Governance & Public Administration'}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <div className="inline-flex items-center rounded-md bg-light-surface-container p-1 border border-light-outline-variant" role="tablist" aria-label="Difficulty Level">
                        {(['Easy', 'Moderate', 'Hard'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            role="tab"
                            aria-selected={difficulty === lvl}
                            onClick={() => handleDifficultySelect(lvl)}
                            className={
                              difficulty === lvl
                                ? 'px-3 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm'
                                : 'px-3 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary'
                            }
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                      <span
                        className={
                          allowBackspace
                            ? 'px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary'
                            : 'px-3 py-1 rounded-full bg-light-error-container border border-light-error/40 font-label text-label-sm text-light-on-error-container'
                        }
                      >
                        {allowBackspace ? 'Backspace Enabled' : 'Backspace Disabled'}
                      </span>
                    </div>
                  </div>

                  {/* Reference Passage Card with Live Word Highlight */}
                  <div
                    aria-label="Reference Typing Passage"
                    className={`bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 font-body text-title-lg leading-relaxed text-light-on-surface select-none ${
                      typingLang === 'hindi' ? 'font-devanagari' : ''
                    }`}
                  >
                    {refWords.map((word, idx) => {
                      let wordCls = 'text-light-on-surface-variant';
                      if (highlightWord) {
                        if (idx < activeWordIdx) {
                          const typed = typedWords[idx];
                          wordCls =
                            typed === word
                              ? 'text-light-tertiary'
                              : 'text-light-error underline decoration-2';
                        } else if (idx === activeWordIdx) {
                          wordCls =
                            'bg-accent-gold/30 text-light-primary border-b-2 border-light-primary px-1 rounded-sm';
                        }
                      }
                      return (
                        <React.Fragment key={idx}>
                          <span className={wordCls}>{word}</span>{' '}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Candidate Typing Input */}
                  <label className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-lg text-light-on-surface">
                        Type Here (Active Exam Box)
                      </span>
                      <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                        {typedWords.length} / {refWords.length} Words Typed
                      </span>
                    </div>
                    <textarea
                      ref={textareaRef}
                      rows={8}
                      value={typedText}
                      disabled={isSubmitted}
                      onChange={(e) => setTypedText(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onPaste={(e) => {
                        if (disablePaste) e.preventDefault();
                      }}
                      spellCheck={false}
                      autoComplete="off"
                      placeholder="Click Start Typing Test or begin typing the passage above..."
                      className={`input-3d-recessed w-full rounded-md border border-light-outline bg-light-surface-container-lowest p-5 font-mono text-title-lg text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary leading-relaxed ${
                        typingLang === 'hindi' ? 'font-devanagari' : ''
                      }`}
                    />
                  </label>

                  {autoSubmitNotice && (
                    <div
                      className="rounded-md bg-light-tertiary-container text-light-on-tertiary-container px-4 py-2.5 flex items-center gap-gutter-xs"
                      role="status"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        timer_off
                      </span>
                      <span className="font-label text-label-sm">
                        Time is up! Opening your MS Word Transcript View...
                      </span>
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs border-t border-light-outline-variant">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={handleStartTest}
                        className="btn-3d-navy inline-flex items-center gap-gutter-xs px-5 py-2.5 rounded-md text-light-on-primary font-label text-label-lg"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          play_arrow
                        </span>
                        <span>{hasStarted && !isSubmitted ? 'Test Running' : 'Start Typing Test'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!hasStarted || isSubmitted) return;
                          setIsPaused((p) => {
                            const next = !p;
                            if (next) setFocusMode(false);
                            else setFocusMode(true);
                            return next;
                          });
                        }}
                        className="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:border-light-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          {isPaused ? 'play_circle' : 'pause_circle'}
                        </span>
                        <span>{isPaused ? 'Resume Test' : 'Pause Test'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleResetPassage}
                        className="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:border-light-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          restart_alt
                        </span>
                        <span>Reset Passage</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Auto-submits at 00:00
                      </span>
                      <button
                        type="button"
                        onClick={() => submitTypingSession(false)}
                        className="btn-3d-gold inline-flex items-center gap-gutter-xs px-6 py-2.5 rounded-md text-white font-label text-label-lg"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          task_alt
                        </span>
                        <span>Submit Typing Test</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column Sidebar */}
              {!focusMode && (
                <aside className="lg:col-span-3 flex flex-col gap-gutter-md">
                  <div className="card-3d-metric border border-accent-gold rounded-md p-3.5 flex items-center gap-gutter-sm">
                    <SafeImage
                      src={candidatePhoto}
                      alt={`Candidate Photo — ${candidateName}`}
                      className="w-14 h-14 rounded-md object-cover border-2 border-accent-gold shadow-sm shrink-0"
                      fallbackIcon="person"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-tertiary leading-tight">
                        Verified Candidate
                      </span>
                      <h2 className="font-headline text-title-md text-light-on-surface leading-tight">
                        {candidateName}
                      </h2>
                      <p className="font-mono text-body-sm text-light-on-surface-variant tabular-nums leading-tight">
                        {candidateId}
                      </p>
                    </div>
                  </div>

                  {/* Typing Controls */}
                  <div className="card-3d-metric border border-accent-gold rounded-md p-4 flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                      <div className="flex items-center gap-gutter-xs">
                        <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                          tune
                        </span>
                        <h2 className="font-headline text-title-md text-light-on-surface">
                          Typing Controls
                        </h2>
                      </div>
                      <span className="font-label text-label-sm text-light-tertiary">Rules</span>
                    </div>

                    <div className="flex flex-col gap-gutter-xs">
                      {[
                        {
                          label: 'Backspace Key',
                          desc: 'Allow corrections',
                          checked: allowBackspace,
                          toggle: () => setAllowBackspace((v) => !v),
                        },
                        {
                          label: 'Lock After Enter',
                          desc: 'No previous-line edit',
                          checked: lockAfterEnter,
                          toggle: () => setLockAfterEnter((v) => !v),
                        },
                        {
                          label: 'Highlight Word',
                          desc: 'Active word & errors',
                          checked: highlightWord,
                          toggle: () => setHighlightWord((v) => !v),
                        },
                        {
                          label: 'Disable Paste',
                          desc: 'Strict exam input',
                          checked: disablePaste,
                          toggle: () => setDisablePaste((v) => !v),
                        },
                      ].map((ctrl) => (
                        <div
                          key={ctrl.label}
                          className="flex items-center justify-between gap-gutter-xs bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-3 py-2"
                        >
                          <div className="flex flex-col">
                            <span className="font-label text-label-sm text-light-on-surface">
                              {ctrl.label}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {ctrl.desc}
                            </span>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={ctrl.checked}
                            aria-label={`Toggle ${ctrl.label}`}
                            onClick={ctrl.toggle}
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-state-change ease-state-change ${
                              ctrl.checked ? 'bg-light-primary' : 'bg-light-outline-variant'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 rounded-full bg-light-on-primary shadow-sm transition-transform duration-state-change ease-state-change ${
                                ctrl.checked ? 'translate-x-4' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Passage Selector */}
                  <div className="card-3d-metric border border-light-outline-variant rounded-md p-4 flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                      <h2 className="font-headline text-title-md text-light-on-surface">
                        Select Passage
                      </h2>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {livePassages.length} Drills
                      </span>
                    </div>

                    <div className="flex flex-col gap-gutter-xs">
                      {livePassages.map((p) => {
                        const isActive = activePassage?.id === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedPassageId(p.id);
                              setDifficulty(p.diff);
                              setTypingLang(p.lang.toLowerCase().includes('hindi') ? 'hindi' : 'english');
                              setTypedText('');
                              setBackspacesUsed(0);
                            }}
                            className={
                              isActive
                                ? 'w-full text-left px-3 py-2 rounded-md bg-light-surface-container-low border-2 border-light-primary flex items-center justify-between gap-gutter-xs'
                                : 'w-full text-left px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary flex items-center justify-between gap-gutter-xs transition-colors'
                            }
                          >
                            <span
                              className={`font-label text-label-sm ${
                                isActive ? 'text-light-primary' : 'text-light-on-surface'
                              }`}
                            >
                              {p.title} ({p.diff})
                            </span>
                            <span
                              className={`material-symbols-outlined text-body-md ${
                                isActive ? 'text-light-primary' : 'text-light-on-surface-variant'
                              }`}
                              aria-hidden="true"
                            >
                              {isActive ? 'check_circle' : 'chevron_right'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Exam Standards */}
                  <div className="card-3d-metric border border-accent-gold rounded-md p-4 flex flex-col gap-gutter-xs">
                    <div className="flex items-center gap-gutter-xs border-b border-light-outline-variant pb-gutter-xs">
                      <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                        rule
                      </span>
                      <h2 className="font-headline text-title-md text-light-on-surface">
                        Exam Standards
                      </h2>
                    </div>

                    <ul className="flex flex-col gap-gutter-xs">
                      <li className="flex items-start gap-gutter-xs">
                        <span className="material-symbols-outlined text-body-sm text-light-tertiary mt-0.5" aria-hidden="true">
                          check_circle
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          35 WPM (English) / 30 WPM (Hindi).
                        </span>
                      </li>
                      <li className="flex items-start gap-gutter-xs">
                        <span className="material-symbols-outlined text-body-sm text-light-tertiary mt-0.5" aria-hidden="true">
                          check_circle
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          5 keystrokes = 1 standard word.
                        </span>
                      </li>
                      <li className="flex items-start gap-gutter-xs">
                        <span className="material-symbols-outlined text-body-sm text-light-tertiary mt-0.5" aria-hidden="true">
                          check_circle
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          Full &amp; half mistakes tracked live.
                        </span>
                      </li>
                    </ul>
                  </div>
                </aside>
              )}
            </div>
          </section>
        ) : (
          /* MS Word Document View (Opens automatically after submission or timer completion) */
          <section className="py-gutter-lg" aria-label="MS Word Typed Transcript View">
            <div className="max-w-5xl mx-auto px-page-margin flex flex-col gap-gutter-md">
              <div className="rounded-lg overflow-hidden border border-[#1E3E70] shadow-2xl bg-[#F3F2F1]">
                {/* MS Word Title Bar */}
                <div className="bg-[#2B579A] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-sm bg-white text-[#2B579A] font-headline font-bold text-title-md">
                      W
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label text-label-sm font-bold leading-tight">
                        RM-Vidya_Typing_Transcript_{candidateId}.docx — Microsoft Word
                      </span>
                      <span className="font-body text-body-sm opacity-90 leading-tight">
                        Auto-opened after Typing Test completion
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.clipboard && typedText) {
                          navigator.clipboard.writeText(typedText).catch(() => {});
                        }
                        setCopiedWord(true);
                        setTimeout(() => setCopiedWord(false), 1500);
                      }}
                      className="px-3 py-1.5 rounded-sm bg-white/15 hover:bg-white/25 text-white font-label text-label-sm inline-flex items-center gap-1 transition-colors"
                    >
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        content_copy
                      </span>
                      <span>{copiedWord ? 'Copied!' : 'Copy Text'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/results')}
                      className="px-3.5 py-1.5 rounded-sm bg-accent-gold text-light-on-surface font-label text-label-sm font-bold inline-flex items-center gap-1 hover:opacity-95"
                    >
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        assessment
                      </span>
                      <span>View Result Dashboard</span>
                    </button>
                  </div>
                </div>

                {/* MS Word Ribbon Strip */}
                <div className="bg-white border-b border-[#D2D0CE] px-4 py-2 flex flex-wrap items-center justify-between gap-gutter-sm text-label-sm font-label text-[#323130]">
                  <div className="flex flex-wrap items-center gap-gutter-md">
                    <span className="px-2 py-0.5 rounded-sm bg-[#EDEBE9] border border-[#D2D0CE]">
                      Calibri (Body) • 12 pt
                    </span>
                    <span className="tabular-nums text-[#605E5C]">
                      {typedWords.length} Words • {metricsData.netWpm} Net WPM
                    </span>
                    <span className="text-[#107C10] font-bold inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        check_circle
                      </span>
                      <span>Ready in MS Word View</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMsWordView(false);
                      setIsSubmitted(false);
                    }}
                    className="text-[#2B579A] hover:underline font-label text-label-sm"
                  >
                    Back to Typing Test
                  </button>
                </div>

                {/* MS Word A4 Page Sheet */}
                <div className="p-6 sm:p-10 bg-[#E1DFDD]">
                  <div className="max-w-3xl mx-auto bg-white border border-[#C8C6C4] shadow-md p-8 sm:p-12 min-h-[420px] flex flex-col gap-gutter-md text-[#1B1A19]">
                    <div className="border-b border-[#D2D0CE] pb-3 flex flex-wrap items-center justify-between gap-gutter-sm text-body-sm text-[#605E5C]">
                      <div>
                        <p className="font-bold text-[#1B1A19]">
                          RM-Vidya Skill Test — Candidate Typing Transcript
                        </p>
                        <p>
                          Candidate: <strong className="text-[#1B1A19]">{candidateName}</strong> • Roll No:{' '}
                          <strong className="font-mono text-[#1B1A19]">{candidateId}</strong>
                        </p>
                      </div>
                      <div className="text-right font-mono text-body-sm">
                        <p>{activePassage?.title || 'Typing Assessment'}</p>
                        <p>Duration Configured: {selectedMinutes}:00</p>
                      </div>
                    </div>

                    <div className="font-body text-body-lg leading-relaxed whitespace-pre-wrap text-[#1B1A19]">
                      {typedText.trim() || '(No text typed during this session.)'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </CourseFeeGuard>
    </main>
  );
};
