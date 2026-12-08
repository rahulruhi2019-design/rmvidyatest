import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/defaults';
import { SafeImage } from '../components/SafeImage';

export const HomePage: React.FC = () => {
  const { cms, metrics, navigate, recordTask } = useApp();
  const [videoModal, setVideoModal] = useState<{ title: string; subtitle: string; url: string } | null>(null);

  const renderHeroTitle = () => {
    const title = cms.heroTitle || 'RM-Vidya - Empowering Your Computer & Steno Career with Knowledge';
    const site = cms.siteName || 'RM-Vidya';
    if (title.startsWith(site)) {
      return (
        <>
          <span className="text-light-primary">{site}</span>
          {title.slice(site.length)}
        </>
      );
    }
    return title;
  };

  const handleJoinTrack = (track: 'steno-only' | 'steno-typing') => {
    recordTask('subscribe');
    navigate('/register', { query: { track } });
  };

  const popularCourses = [
    {
      title: 'Computer MCQ Test Demo',
      sub: cms.coursesContent.mcq.title,
      action: () => {
        recordTask('test');
        navigate('/mcq-dashboard');
      },
    },
    {
      title: 'Computer Typing Test Demo',
      sub: cms.coursesContent.typing.title,
      action: () => {
        recordTask('test');
        navigate('/typing-test');
      },
    },
    {
      title: 'English Steno Test Demo',
      sub: cms.coursesContent.steno.title,
      action: () => {
        recordTask('test');
        navigate('/steno-test', { query: { lang: 'english' } });
      },
    },
    {
      title: 'Hindi Steno Test Demo',
      sub: cms.coursesContent.steno.title,
      action: () => {
        recordTask('test');
        navigate('/steno-test', { query: { lang: 'hindi' } });
      },
    },
    {
      title: 'Both Steno Test Demo',
      sub: 'English & Hindi Shorthand',
      action: () => {
        recordTask('test');
        navigate('/steno-test');
      },
    },
  ];

  return (
    <main className="flex-1">
      {/* Hero Section with 3D Tactile Texture */}
      <section
        id="home"
        className="relative overflow-hidden bg-light-surface-container-low surface-3d-texture border-b border-light-outline-variant"
      >
        <img
          src={IMAGES.heroBg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-page-margin py-section">
          <div id="about" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                {renderHeroTitle()}
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                {cms.heroSub}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="frame-3d-gold rounded-lg overflow-hidden border-2 border-accent-gold bg-light-surface-container-lowest">
                <SafeImage
                  src={IMAGES.heroStudents}
                  alt="Students practicing stenography and typing on desktop computers"
                  className="w-full h-52 sm:h-64 lg:h-72 object-cover"
                  fallbackLabel="RM-Vidya Computer & Steno Lab"
                />
              </div>
            </div>
          </div>

          {/* Test Portal 3D Push-Button Grid */}
          <div className="mt-gutter-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md sm:gap-gutter-lg">
            <button
              type="button"
              onClick={() => {
                recordTask('test');
                navigate('/steno-test');
              }}
              className="btn-3d-navy w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-md text-light-on-primary font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                edit_note
              </span>
              <span>Stenography Test</span>
            </button>

            <button
              type="button"
              onClick={() => {
                recordTask('test');
                navigate('/mcq-dashboard');
              }}
              className="btn-3d-gold w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-md text-light-on-secondary font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                quiz
              </span>
              <span>Computer MCQ Test</span>
            </button>

            <button
              type="button"
              onClick={() => {
                recordTask('test');
                navigate('/typing-test');
              }}
              className="btn-3d-gold w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-md text-light-on-secondary font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                keyboard
              </span>
              <span>Typing Test/Practice</span>
            </button>

            <button
              type="button"
              onClick={() => handleJoinTrack('steno-only')}
              className="btn-3d-navy w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-md text-light-on-primary font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span>Join Hindi Steno Test</span>
            </button>

            <button
              type="button"
              onClick={() => handleJoinTrack('steno-only')}
              className="btn-3d-navy w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-md text-light-on-primary font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span>Join English Steno Test</span>
            </button>

            <button
              type="button"
              onClick={() => handleJoinTrack('steno-typing')}
              className="btn-3d-navy w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-md text-light-on-primary font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span>Join Both Steno Tests</span>
            </button>
          </div>
        </div>
      </section>

      {/* Platform Metrics Section */}
      <section
        aria-label="Platform Statistics"
        className="bg-light-surface surface-3d-texture py-gutter-xl border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            <article className="card-3d-metric h-full border border-accent-gold rounded-md p-5 flex flex-col items-center text-center gap-gutter-xs">
              <header className="flex flex-col items-center gap-gutter-xs">
                <span className="w-11 h-11 rounded-full bg-light-surface-container flex items-center justify-center shadow-inner border border-light-outline-variant">
                  <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                    groups
                  </span>
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {metrics.users.toLocaleString('en-US')}+
                </h2>
                <p className="font-title text-title-md text-light-on-surface">Total Users</p>
              </header>
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  Registered users on our platform. Growing every day.
                </p>
              </div>
            </article>

            <article className="card-3d-metric h-full border border-accent-gold rounded-md p-5 flex flex-col items-center text-center gap-gutter-xs">
              <header className="flex flex-col items-center gap-gutter-xs">
                <span className="w-11 h-11 rounded-full bg-light-surface-container flex items-center justify-center shadow-inner border border-light-outline-variant">
                  <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                    description
                  </span>
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {metrics.tests.toLocaleString('en-US')}+
                </h2>
                <p className="font-title text-title-md text-light-on-surface">Total Tests</p>
              </header>
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  Practice &amp; mock tests available. Updated regularly for years.
                </p>
              </div>
            </article>

            <article className="card-3d-metric h-full border border-accent-gold rounded-md p-5 flex flex-col items-center text-center gap-gutter-xs">
              <header className="flex flex-col items-center gap-gutter-xs">
                <span className="w-11 h-11 rounded-full bg-light-surface-container flex items-center justify-center shadow-inner border border-light-outline-variant">
                  <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                    workspace_premium
                  </span>
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {metrics.subscriptions.toLocaleString('en-US')}+
                </h2>
                <p className="font-title text-title-md text-light-on-surface">Total Subscriptions</p>
              </header>
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  Active premium online tests trusted by learners nationwide.
                </p>
              </div>
            </article>

            <article className="card-3d-metric h-full border border-accent-gold rounded-md p-5 flex flex-col items-center text-center gap-gutter-xs">
              <header className="flex flex-col items-center gap-gutter-xs">
                <span className="w-11 h-11 rounded-full bg-light-surface-container flex items-center justify-center shadow-inner border border-light-outline-variant">
                  <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                    bar_chart
                  </span>
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {metrics.attempted.toLocaleString('en-US')}+
                </h2>
                <p className="font-title text-title-md text-light-on-surface">Tests Attempted</p>
              </header>
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  Tests attempted by learners showing steady growth and performance.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Guidance Videos & Hindi Info Section */}
      <section id="guidance" className="bg-light-surface-bright py-section border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="text-center mb-gutter-xl">
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              <span className="text-light-primary">{cms.siteName}</span> Guidance Videos
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left: 3D Video Thumbnails & Classroom Photos */}
            <div className="lg:col-span-6 flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <button
                  type="button"
                  onClick={() =>
                    setVideoModal({
                      title: 'RM-Vidya Hindi Skill Test Guidance',
                      subtitle: 'हिंदी स्टेनोग्राफी और मंगल/कृति देव टाइपिंग परीक्षा रणनीति (60–120 WPM)',
                      url: cms.featuredMedia.url,
                    })
                  }
                  className="card-3d-course group relative rounded-md overflow-hidden text-light-on-tertiary border border-accent-gold p-4 flex flex-col justify-between min-h-36 text-left"
                >
                  <div className="flex items-center justify-between gap-gutter-xs w-full">
                    <span className="font-label text-label-sm text-light-on-tertiary">
                      RM-Vidya Hindi Skill Test
                    </span>
                    <span className="material-symbols-outlined text-title-md text-light-on-tertiary" aria-hidden="true">
                      smart_display
                    </span>
                  </div>
                  <div className="my-3 flex items-center justify-center w-full">
                    <span className="btn-3d-gold w-12 h-9 rounded-md text-light-on-secondary flex items-center justify-center group-hover:scale-105 transition-transform duration-state-change ease-state-change">
                      <span
                        className="material-symbols-outlined text-headline-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        play_arrow
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between w-full">
                    <span className="font-headline text-title-md text-light-on-tertiary">Hindi Skill Test</span>
                    <span className="font-label text-label-sm text-light-on-tertiary">YouTube</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setVideoModal({
                      title: 'RM-Vidya English Skill Test Guidance',
                      subtitle: 'SSC Grade C & D Pitman Shorthand + High Court QWERTY Typing Speed Masterclass',
                      url: cms.featuredMedia.url,
                    })
                  }
                  className="card-3d-course group relative rounded-md overflow-hidden text-light-on-tertiary border border-accent-gold p-4 flex flex-col justify-between min-h-36 text-left"
                >
                  <div className="flex items-center justify-between gap-gutter-xs w-full">
                    <span className="font-label text-label-sm text-light-on-tertiary">
                      RM-Vidya English Skill Test
                    </span>
                    <span className="material-symbols-outlined text-title-md text-light-on-tertiary" aria-hidden="true">
                      smart_display
                    </span>
                  </div>
                  <div className="my-3 flex items-center justify-center w-full">
                    <span className="btn-3d-gold w-12 h-9 rounded-md text-light-on-secondary flex items-center justify-center group-hover:scale-105 transition-transform duration-state-change ease-state-change">
                      <span
                        className="material-symbols-outlined text-headline-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        play_arrow
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between w-full">
                    <span className="font-headline text-title-md text-light-on-tertiary">English Skill Test</span>
                    <span className="font-label text-label-sm text-light-on-tertiary">RM-Vidya</span>
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="rounded-md overflow-hidden border-2 border-accent-gold shadow-md bg-light-surface-container-lowest">
                  <SafeImage
                    src={IMAGES.classroom1}
                    alt="Instructor guiding stenography students in classroom"
                    className="w-full h-36 object-cover"
                    fallbackLabel="Classroom Guidance"
                  />
                </div>
                <div className="rounded-md overflow-hidden border-2 border-accent-gold shadow-md bg-light-surface-container-lowest">
                  <SafeImage
                    src={IMAGES.classroom2}
                    alt="Students practicing shorthand and typing together"
                    className="w-full h-36 object-cover"
                    fallbackLabel="Typing & Steno Lab"
                  />
                </div>
              </div>

              <div className="flex justify-center pt-gutter-xs">
                <button
                  type="button"
                  onClick={() =>
                    setVideoModal({
                      title: cms.featuredMedia.title || 'RM-Vidya YouTube Channel',
                      subtitle: 'Complete guidance series for SSC, High Court & State Skill Exams',
                      url: cms.featuredMedia.url,
                    })
                  }
                  className="btn-3d-gold inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-md text-light-on-secondary font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    play_circle
                  </span>
                  <span>RM-Vidya YouTube Channel</span>
                </button>
              </div>
            </div>

            {/* Right: 3D Raised Hindi Guidance Panel */}
            <div className="lg:col-span-6 card-3d-metric border border-light-outline-variant rounded-md p-6 flex flex-col gap-gutter-md font-devanagari">
              <p className="text-body-lg text-light-on-surface leading-relaxed text-pretty">
                प्रिय विद्यार्थियों, यह वेबसाइट और ऐप आपके लिए आगामी दिनों में कितना लाभदायक सिद्ध होगा, इसका आप इस बात से अंदाजा लगा सकते हैं कि यह Computer, Typing &amp; Steno Online Test Series लेने और Computer, Typing &amp; Steno Test की तैयारी करने के लिए सबसे उपयुक्त माध्यम है। इसकी मुख्य विशेषताएँ निम्नलिखित हैं:
              </p>
              <ul className="flex flex-col gap-gutter-sm text-body-md text-light-on-surface-variant list-disc pl-5">
                <li>
                  आपको 400 से अधिक कौशल परीक्षाओं का अभ्यास करने का अवसर मिलेगा, जिससे आप हर स्तर की परीक्षा के लिए तैयार हो सकेंगे।
                </li>
                <li>
                  आपको यहाँ वास्तविक परीक्षा जैसा Online Computer, Typing &amp; Steno Test अनुभव मिलता है, जहाँ आप अपनी गति और सटीकता का तुरंत मूल्यांकन कर सकते हैं।
                </li>
                <li>
                  वेबसाइट पोर्टल पर आपका डैशबोर्ड आपकी प्रगति को दर्शाता है, जिससे आप अपनी गलतियों को सुधारकर बेहतर परिणाम प्राप्त कर सकते हैं।
                </li>
                <li>
                  विभिन्न गतियों पर आधारित डिक्टेशन उपलब्ध हैं (
                  <span className="font-mono text-mono-md tabular-nums">60 to 120 wpm</span>
                  ), जो सभी प्रमुख सरकारी स्टेनोग्राफी परीक्षाओं के अनुरूप हैं।
                </li>
                <li>
                  कम समय में सटीक और नियमित अभ्यास के लिए विशेष रूप से तैयार की गई टेस्ट सीरीज।
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Courses Section with 3D Tactile Cards */}
      <section
        id="courses"
        className="bg-light-surface surface-3d-texture py-section border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="text-center mb-gutter-xl">
            <h2 className="font-headline text-headline-lg text-light-on-surface tracking-wide">
              POPULAR COURSES
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter-md items-stretch">
            {popularCourses.map((course) => (
              <article
                key={course.title}
                className="card-3d-course h-full text-light-on-tertiary border-2 border-accent-gold rounded-md p-4 flex flex-col items-center justify-between text-center gap-gutter-md"
              >
                <header className="flex flex-col items-center gap-gutter-sm">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-accent-gold text-on-accent-gold font-label text-label-sm shadow-sm">
                    Featured Courses
                  </span>
                  <h3 className="font-headline text-label-sm text-light-on-tertiary">
                    {course.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-tertiary/85">
                    {course.sub}
                  </p>
                </header>
                <footer>
                  <button
                    type="button"
                    onClick={course.action}
                    className="btn-3d-gold px-4 py-1.5 rounded text-white font-label text-label-sm transition-colors duration-state-change ease-state-change"
                  >
                    <span>Try Now</span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Guidance Video Preview Modal */}
      {videoModal && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guidance-modal-title"
        >
          <div className="card-3d-metric border-2 border-accent-gold rounded-lg max-w-lg w-full p-6 flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 id="guidance-modal-title" className="font-headline text-title-lg text-light-primary">
                  {videoModal.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {videoModal.subtitle}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close video preview"
                onClick={() => setVideoModal(null)}
                className="w-8 h-8 rounded-sm border border-light-outline-variant flex items-center justify-center hover:border-light-primary"
              >
                <span className="material-symbols-outlined text-body-md">close</span>
              </button>
            </div>

            <div className="card-3d-course rounded-md border border-accent-gold p-6 text-center text-light-on-tertiary flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-display-lg text-accent-gold">
                smart_display
              </span>
              <p className="font-title text-title-md">RM-Vidya Orientation &amp; Skill Blueprint</p>
              <p className="font-mono text-body-sm opacity-85 break-all">{videoModal.url}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setVideoModal(null);
                  navigate('/register');
                }}
                className="btn-3d-gold px-4 py-2 rounded-sm text-white font-label text-label-sm inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-body-md">person_add</span>
                <span>Enroll Now</span>
              </button>
              <button
                type="button"
                onClick={() => setVideoModal(null)}
                className="px-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm hover:border-light-primary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
