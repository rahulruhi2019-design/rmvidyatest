import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CourseFeeGuard } from '../components/CourseFeeGuard';
import { SafeImage } from '../components/SafeImage';

export const StenographyTestPage: React.FC = () => {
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
  const [stenoLang, setStenoLang] = useState<'english' | 'hindi'>(initialLang);
  const [speedWpm, setSpeedWpm] = useState<80 | 100 | 120>(80);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(40 * 60);

  const liveDictations = useMemo(
    () => cms.stenoTests.filter((s) => s.live),
    [cms.stenoTests]
  );

  const [selectedSetId, setSelectedSetId] = useState<string>('stn-2');
  const activeTrack = useMemo(() => {
    const byId = liveDictations.find((d) => d.id === selectedSetId);
    if (byId) return byId;
    const byLang = liveDictations.find((d) =>
      stenoLang === 'hindi' ? d.lang.toLowerCase().includes('hindi') : d.lang.toLowerCase().includes('english')
    );
    return byLang || liveDictations[0] || cms.stenoTests[0];
  }, [liveDictations, selectedSetId, stenoLang, cms.stenoTests]);

  const refWords = useMemo(
    () => (activeTrack?.transcript || '').trim().split(/\s+/).filter(Boolean),
    [activeTrack]
  );

  const [transcription, setTranscription] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSeconds, setPlaybackSeconds] = useState(0);
  const totalDictationSeconds = Math.max(60, Math.round((refWords.length / speedWpm) * 60) || 300);

  const timerActiveRef = useRef(false);

  const transcribedWords = useMemo(() => {
    const trimmed = transcription.trim();
    return trimmed ? trimmed.split(/\s+/) : [];
  }, [transcription]);

  const liveEval = useMemo(() => {
    if (transcribedWords.length === 0) {
      return { errors: 0, accuracy: 100 };
    }
    let matched = 0;
    let errors = 0;
    transcribedWords.forEach((w, idx) => {
      if (refWords[idx] && w.toLowerCase() === refWords[idx].toLowerCase()) {
        matched += 1;
      } else {
        errors += 1;
      }
    });
    const accuracy = Math.round((matched / transcribedWords.length) * 1000) / 10;
    return { errors, accuracy };
  }, [transcribedWords, refWords]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    timerActiveRef.current = true;
    const id = window.setInterval(() => {
      setPlaybackSeconds((prev) => {
        if (prev >= totalDictationSeconds) {
          setIsPlaying(false);
          return totalDictationSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, totalDictationSeconds]);

  // Countdown transcription timer once dictation starts or typing begins
  useEffect(() => {
    if (!isPlaying && transcribedWords.length === 0) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, transcribedWords.length > 0]);

  const togglePlayDictation = () => {
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (nextPlaying && activeTrack?.transcript) {
        try {
          const utter = new SpeechSynthesisUtterance(activeTrack.transcript);
          utter.lang = stenoLang === 'hindi' ? 'hi-IN' : 'en-IN';
          utter.rate = speedWpm === 120 ? 1.15 : speedWpm === 100 ? 1.0 : 0.85;
          utter.onend = () => setIsPlaying(false);
          window.speechSynthesis.speak(utter);
        } catch {
          // SpeechSynthesis fallback handled by playback ticker
        }
      }
    }
  };

  const handleSubmitSteno = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);

    const wordsCount = transcribedWords.length;
    const totalRef = Math.max(1, refWords.length);
    const omissions = Math.max(0, totalRef - wordsCount);
    const totalErrors = liveEval.errors + Math.round(omissions * 0.5);
    const errorRate = Math.round((totalErrors / totalRef) * 1000) / 10;
    const finalAccuracy = Math.max(0, Math.round((100 - errorRate) * 10) / 10);
    const qualified = wordsCount > 0 && errorRate <= 7;

    const elapsedSec = Math.max(1, 40 * 60 - remainingSeconds);
    const elM = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const elS = String(elapsedSec % 60).padStart(2, '0');

    setLatestResult({
      testType: 'stenography',
      title: `Stenography Test — ${activeTrack?.title || 'Dictation Track'}`,
      subtitle: `${stenoLang === 'hindi' ? 'Hindi (Rishi)' : 'English (Pitman)'} • ${speedWpm} WPM • ${totalRef} Reference Words`,
      completedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      qualified,
      scoreLabel: `${wordsCount} / ${totalRef}`,
      scoreSubLabel: `Dictated at ${speedWpm} WPM`,
      accuracyLabel: `${finalAccuracy}%`,
      accuracySubLabel: `${errorRate}% Error Rate (Max 7% UR)`,
      timeTakenLabel: `${elM}:${elS}`,
      timeSubLabel: 'Out of 40:00 Mins',
      rankLabel: qualified ? 'Skill Cleared' : 'Practice Needed',
      rankSubLabel: `${totalErrors} Mistakes Evaluated`,
      bannerTitle: qualified
        ? 'Stenography Skill Standard Qualified!'
        : 'Stenography Transcription Recorded — Keep Practicing',
      bannerDesc: `Transcribed ${wordsCount} words against ${totalRef} reference words with ${finalAccuracy}% net accuracy.`,
      topicBreakdown: [
        { topic: 'Exact Word Transcription', correct: Math.max(0, wordsCount - liveEval.errors), total: totalRef },
        { topic: 'Dictation Coverage', correct: Math.min(wordsCount, totalRef), total: totalRef },
      ],
      reviews: [
        {
          qNumber: 1,
          topic: `${speedWpm} WPM Dictation Check`,
          question: activeTrack?.title || 'Stenography Dictation',
          userAnswer: `${wordsCount} words transcribed (${totalErrors} total mistakes)`,
          correctAnswer: `${totalRef} words (≤ 7% mistakes allowed)`,
          status: qualified ? 'correct' : 'incorrect',
        },
      ],
      percentage: finalAccuracy,
    });

    recordTask('test');
    navigate('/results');
  };

  const formatClock = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const progressPct = Math.min(
    100,
    Math.round((playbackSeconds / Math.max(1, totalDictationSeconds)) * 100)
  );
  const dictatedWordsSoFar = Math.min(
    refWords.length,
    Math.round((progressPct / 100) * refWords.length)
  );

  const candidateName = activeCandidate?.name || 'Ananya Sharma';
  const candidateId = activeCandidate?.id || 'RMV-2026-1042';

  return (
    <main id="steno-workspace" className="flex-1 bg-light-surface surface-3d-texture">
      <CourseFeeGuard courseKey="stenography" courseLabel="Stenography Test">
        {/* Stenography Test Header & Configuration Bar */}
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
                <span className="text-light-primary font-bold">Stenography Test</span>
              </nav>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                English &amp; Hindi Stenography Dictation Test
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Audio Dictation &amp; Shorthand Transcription • SSC Grade C/D &amp; High Court Steno Standard
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {/* Shorthand System Selector */}
              <div className="inline-flex items-center rounded-md bg-light-surface-container p-1 border border-light-outline-variant" role="group" aria-label="Shorthand Language">
                <button
                  type="button"
                  onClick={() => {
                    setStenoLang('english');
                    const eng = liveDictations.find((d) => d.lang.toLowerCase().includes('english'));
                    if (eng) setSelectedSetId(eng.id);
                  }}
                  className={
                    stenoLang === 'english'
                      ? 'px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm'
                      : 'px-2.5 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary'
                  }
                >
                  English (Pitman)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStenoLang('hindi');
                    const hin = liveDictations.find((d) => d.lang.toLowerCase().includes('hindi'));
                    if (hin) setSelectedSetId(hin.id);
                  }}
                  className={
                    stenoLang === 'hindi'
                      ? 'px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm'
                      : 'px-2.5 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary'
                  }
                >
                  Hindi (Rishi)
                </button>
              </div>

              {/* Dictation Speed Selector */}
              <div className="inline-flex items-center rounded-md bg-light-surface-container p-1 border border-light-outline-variant" role="group" aria-label="Dictation Speed">
                {([80, 100, 120] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setSpeedWpm(spd)}
                    className={
                      speedWpm === spd
                        ? 'px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums'
                        : 'px-2.5 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary tabular-nums'
                    }
                  >
                    {spd} WPM
                  </button>
                ))}
              </div>

              {/* Live Countdown Timer */}
              <div className="card-3d-metric border border-accent-gold rounded-md px-3.5 py-1.5 flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  timer
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant leading-none">
                    Transcription Time
                  </span>
                  <span className="font-mono text-title-md text-light-primary tabular-nums leading-tight">
                    {formatClock(remainingSeconds)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Stenography Metrics Strip */}
        <section aria-label="Live Stenography Metrics" className="py-gutter-md border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            <article className="card-3d-metric h-full border border-accent-gold rounded-md p-3 flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">Dictation Speed</span>
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  graphic_eq
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-primary tabular-nums">
                {speedWpm} WPM
              </h2>
              <p className="font-body text-body-sm text-light-tertiary">
                {speedWpm === 80 ? 'SSC Grade D Qualifying' : speedWpm === 100 ? 'SSC Grade C Standard' : 'Parliament / Court'}
              </p>
            </article>

            <article className="card-3d-metric h-full border border-accent-gold rounded-md p-3 flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">Transcribed Words</span>
                <span className="material-symbols-outlined text-title-md text-light-tertiary" aria-hidden="true">
                  edit_note
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-tertiary tabular-nums">
                {transcribedWords.length} / {refWords.length}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">Dictation Passage</p>
            </article>

            <article className="card-3d-metric h-full border border-accent-gold rounded-md p-3 flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">Accuracy</span>
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  verified
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-primary tabular-nums">
                {liveEval.accuracy}%
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">Max 7% Error Allowed</p>
            </article>

            <article className="card-3d-metric h-full border border-accent-gold rounded-md p-3 flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">Error Count</span>
                <span className="material-symbols-outlined text-title-md text-light-error" aria-hidden="true">
                  spellcheck
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {liveEval.errors} Errors
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">Full &amp; Half Mistakes</p>
            </article>
          </div>
        </section>

        {/* Main Stenography Workspace */}
        <section className="py-gutter-lg">
          <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
            {/* Left Column */}
            <div className="lg:col-span-9 flex flex-col gap-gutter-md">
              <div className="card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-light-tertiary">
                      {activeTrack?.speed || `${speedWpm} WPM`} • {activeTrack?.lang} • {refWords.length} Words
                    </span>
                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      {activeTrack?.title || 'Constitutional Governance & Public Accountability'}
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary">
                    {isPlaying ? 'Dictating Live Audio' : 'Dictation Audio Ready'}
                  </span>
                </div>

                {/* Audio Dictation Player */}
                <div className="bg-light-surface-container-lowest border border-accent-gold rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={togglePlayDictation}
                      className="btn-3d-navy w-12 h-12 rounded-full text-light-on-primary flex items-center justify-center shrink-0"
                      aria-label="Play or Pause Audio Dictation"
                    >
                      <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                        {isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>
                    <div className="flex flex-col">
                      <span className="font-label text-label-lg text-light-on-surface">
                        Audio Dictation: {activeTrack?.title}
                      </span>
                      <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums">
                        {formatClock(playbackSeconds)} / {formatClock(totalDictationSeconds)} • {speedWpm} WPM Clear Voice
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 max-w-md flex flex-col gap-1">
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className="h-full bg-light-primary rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-label-sm font-mono text-light-on-surface-variant tabular-nums">
                      <span>{dictatedWordsSoFar} Words Dictated</span>
                      <span>{progressPct}% Complete</span>
                    </div>
                  </div>
                </div>

                {/* Candidate Transcription Input */}
                <label className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Transcribe Shorthand Notes Here
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                      {transcribedWords.length} / {refWords.length} Words
                    </span>
                  </div>
                  <textarea
                    rows={10}
                    value={transcription}
                    onChange={(e) => setTranscription(e.target.value)}
                    spellCheck={false}
                    autoComplete="off"
                    placeholder="Listen to the audio dictation, take shorthand notes, and transcribe the complete passage here..."
                    className={`input-3d-recessed w-full rounded-md border border-light-outline bg-light-surface-container-lowest p-5 font-mono text-title-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary leading-relaxed ${
                      stenoLang === 'hindi' ? 'font-devanagari' : ''
                    }`}
                  />
                </label>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs border-t border-light-outline-variant">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={togglePlayDictation}
                      className="btn-3d-navy inline-flex items-center gap-gutter-xs px-5 py-2.5 rounded-md text-light-on-primary font-label text-label-lg"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        mic
                      </span>
                      <span>{isPlaying ? 'Pause Dictation' : 'Start Dictation'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTranscription('');
                        setPlaybackSeconds(0);
                        setIsPlaying(false);
                        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                          window.speechSynthesis.cancel();
                        }
                      }}
                      className="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:border-light-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        restart_alt
                      </span>
                      <span>Clear Transcription</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmitSteno}
                    className="btn-3d-gold inline-flex items-center gap-gutter-xs px-6 py-2.5 rounded-md text-white font-label text-label-lg"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      task_alt
                    </span>
                    <span>Submit Stenography Test</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column Sidebar */}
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

              {/* Dictation Sets Selector */}
              <div className="card-3d-metric border border-light-outline-variant rounded-md p-4 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-xs">
                  <h2 className="font-headline text-title-md text-light-on-surface">Dictation Sets</h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {liveDictations.length} Tracks
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  {liveDictations.map((track) => {
                    const isSelected = activeTrack?.id === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          setSelectedSetId(track.id);
                          setIsPlaying(false);
                          setPlaybackSeconds(0);
                          if (track.lang.toLowerCase().includes('hindi')) setStenoLang('hindi');
                          else setStenoLang('english');
                          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                            window.speechSynthesis.cancel();
                          }
                        }}
                        className={
                          isSelected
                            ? 'w-full text-left px-3 py-2 rounded-md bg-light-surface-container-low border-2 border-light-primary flex items-center justify-between gap-gutter-xs'
                            : 'w-full text-left px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary flex items-center justify-between gap-gutter-xs transition-colors'
                        }
                      >
                        <span
                          className={`font-label text-label-sm ${
                            isSelected ? 'text-light-primary' : 'text-light-on-surface'
                          }`}
                        >
                          {track.title} ({track.speed.split(' ')[0]} WPM)
                        </span>
                        <span
                          className={`material-symbols-outlined text-body-md ${
                            isSelected ? 'text-light-primary' : 'text-light-on-surface-variant'
                          }`}
                          aria-hidden="true"
                        >
                          {isSelected ? 'check_circle' : 'chevron_right'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Steno Standards */}
              <div className="card-3d-metric border border-accent-gold rounded-md p-4 flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs border-b border-light-outline-variant pb-gutter-xs">
                  <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                    rule
                  </span>
                  <h2 className="font-headline text-title-md text-light-on-surface">Steno Standards</h2>
                </div>

                <ul className="flex flex-col gap-gutter-xs">
                  <li className="flex items-start gap-gutter-xs">
                    <span className="material-symbols-outlined text-body-sm text-light-tertiary mt-0.5" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      5-minute dictation + 40-minute transcription.
                    </span>
                  </li>
                  <li className="flex items-start gap-gutter-xs">
                    <span className="material-symbols-outlined text-body-sm text-light-tertiary mt-0.5" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Up to 7% mistakes permitted (UR).
                    </span>
                  </li>
                  <li className="flex items-start gap-gutter-xs">
                    <span className="material-symbols-outlined text-body-sm text-light-tertiary mt-0.5" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Omissions &amp; spelling errors checked live.
                    </span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </section>
      </CourseFeeGuard>
    </main>
  );
};
