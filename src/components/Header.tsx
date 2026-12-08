import React, { useState } from 'react';
import { IMAGES, UI_TRANSLATIONS } from '../data/defaults';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';

export const Header: React.FC = () => {
  const { route, navigate, cms, language } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);

  const t = (UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en).nav;
  const cleanPhone = (cms.phone || '+91 9992502807').replace(/[^0-9]/g, '');
  const waHref = `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}`;

  const isCoursesActive =
    route.path === '/mcq-dashboard' ||
    route.path === '/mcq-test' ||
    route.path === '/typing-test' ||
    route.path === '/steno-test' ||
    route.path === '/results';

  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant shadow-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-2.5 sm:py-3 flex items-center justify-between gap-3 lg:gap-gutter-lg">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            navigate('/');
          }}
          className="flex items-center gap-2.5 sm:gap-gutter-sm shrink-0 text-left"
        >
          <SafeImage
            src={IMAGES.logo}
            alt="RM-Vidya Emblem Logo"
            fallbackIcon="school"
            className="w-14 h-14 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full object-cover border-2 border-accent-gold shadow-md shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-headline text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-none border-b-2 border-accent-gold pb-0.5 inline-block">
              <span className="text-light-primary">
                {cms.siteName.includes('-') ? cms.siteName.split('-')[0] : cms.siteName}
              </span>
              {cms.siteName.includes('-') && (
                <span className="text-light-secondary">
                  -{cms.siteName.split('-').slice(1).join('-')}
                </span>
              )}
            </span>
            <span className="font-devanagari text-label-sm font-semibold text-light-tertiary mt-0.5">
              ज्ञान से नई उड़ान
            </span>
            <span className="hidden sm:inline font-label text-label-sm text-light-on-surface-variant">
              Computer, Steno &amp; Typing Portal
            </span>
          </div>
        </button>

        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-gutter-lg xl:gap-gutter-xl">
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`font-label text-label-lg pb-1 transition-colors duration-state-change ease-state-change ${
              route.path === '/'
                ? 'text-light-primary border-b-2 border-light-primary'
                : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            {t.home}
          </button>

          <button
            type="button"
            onClick={() => navigate('/', { sectionId: 'guidance' })}
            className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-state-change ease-state-change pb-1"
          >
            {t.about}
          </button>

          <div
            className="relative group"
            onMouseEnter={() => setCoursesOpen(true)}
            onMouseLeave={() => setCoursesOpen(false)}
          >
            <button
              type="button"
              aria-expanded={coursesOpen}
              aria-haspopup="true"
              onClick={() => setCoursesOpen((v) => !v)}
              className={`inline-flex items-center gap-gutter-xs font-label text-label-lg pb-1 transition-colors duration-state-change ease-state-change ${
                isCoursesActive
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              <span>{t.courses}</span>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                expand_more
              </span>
            </button>

            <div
              className={`${
                coursesOpen ? 'block' : 'hidden'
              } group-hover:block group-focus-within:block absolute left-0 top-full pt-2 w-64 z-50`}
            >
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg py-2 flex flex-col">
                <button
                  type="button"
                  onClick={() => {
                    setCoursesOpen(false);
                    navigate('/mcq-dashboard');
                  }}
                  className={`w-full text-left flex items-center justify-between px-4 py-2.5 text-label-sm font-label transition-colors duration-state-change ease-state-change ${
                    route.path === '/mcq-dashboard' || route.path === '/mcq-test'
                      ? 'bg-light-surface-container-low text-light-primary font-bold'
                      : 'text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary'
                  }`}
                >
                  <span>Computer MCQ Test</span>
                </button>

                <div className="relative group/typing">
                  <button
                    type="button"
                    onClick={() => {
                      setCoursesOpen(false);
                      navigate('/typing-test');
                    }}
                    className={`w-full text-left flex items-center justify-between px-4 py-2.5 text-label-sm font-label transition-colors duration-state-change ease-state-change ${
                      route.path === '/typing-test'
                        ? 'bg-light-surface-container-low text-light-primary font-bold'
                        : 'text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary'
                    }`}
                  >
                    <span>Typing Test</span>
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                  <div className="hidden group-hover/typing:block group-focus-within/typing:block absolute left-full top-0 pl-1 w-48 z-50">
                    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg py-2 flex flex-col">
                      <button
                        type="button"
                        onClick={() => {
                          setCoursesOpen(false);
                          navigate('/typing-test', { query: { lang: 'english' } });
                        }}
                        className="w-full text-left px-4 py-2 text-label-sm font-label text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change ease-state-change"
                      >
                        English Test
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoursesOpen(false);
                          navigate('/typing-test', { query: { lang: 'hindi' } });
                        }}
                        className="w-full text-left px-4 py-2 text-label-sm font-label text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change ease-state-change"
                      >
                        Hindi Test
                      </button>
                    </div>
                  </div>
                </div>

                <div className="relative group/steno">
                  <button
                    type="button"
                    onClick={() => {
                      setCoursesOpen(false);
                      navigate('/steno-test');
                    }}
                    className={`w-full text-left flex items-center justify-between px-4 py-2.5 text-label-sm font-label transition-colors duration-state-change ease-state-change ${
                      route.path === '/steno-test'
                        ? 'bg-light-surface-container-low text-light-primary font-bold'
                        : 'text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary'
                    }`}
                  >
                    <span>Stenography Test</span>
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                  <div className="hidden group-hover/steno:block group-focus-within/steno:block absolute left-full top-0 pl-1 w-52 z-50">
                    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg py-2 flex flex-col">
                      <button
                        type="button"
                        onClick={() => {
                          setCoursesOpen(false);
                          navigate('/steno-test', { query: { lang: 'english' } });
                        }}
                        className="w-full text-left px-4 py-2 text-label-sm font-label text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change ease-state-change"
                      >
                        English Steno
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoursesOpen(false);
                          navigate('/steno-test', { query: { lang: 'hindi' } });
                        }}
                        className="w-full text-left px-4 py-2 text-label-sm font-label text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change ease-state-change"
                      >
                        Hindi Steno
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoursesOpen(false);
                          navigate('/steno-test', { query: { lang: 'both' } });
                        }}
                        className="w-full text-left px-4 py-2 text-label-sm font-label text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change ease-state-change"
                      >
                        Both Language Steno
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/', { sectionId: 'guidance' })}
            className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-state-change ease-state-change pb-1"
          >
            {t.guidance}
          </button>

          <button
            type="button"
            onClick={() => {
              const contactEl = document.getElementById('contact');
              if (contactEl) {
                contactEl.scrollIntoView({ behavior: 'smooth' });
              } else {
                navigate('/', { sectionId: 'contact' });
              }
            }}
            className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-state-change ease-state-change pb-1"
          >
            {t.contact}
          </button>
        </nav>

        <div className="flex items-center gap-2 sm:gap-gutter-sm shrink-0">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat on WhatsApp (${cms.phone})`}
            title={`Chat on WhatsApp: ${cms.phone}`}
            className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-light-tertiary text-light-on-tertiary shadow-md hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary transition-transform duration-state-change ease-state-change"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.328-5.141-4.531-.141-.203-1.219-1.625-1.219-3.109s.766-2.203 1.047-2.5c.266-.297.594-.375.797-.375.188 0 .391 0 .563.016.172.016.406-.078.641.484.25.578.828 2.016.906 2.156.078.156.125.328.016.531-.094.203-.156.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.313-.125.625.188.313.813 1.344 1.75 2.172 1.203 1.078 2.219 1.406 2.531 1.563.313.156.5.125.688-.078.188-.219.797-.938 1.016-1.25.203-.313.422-.266.703-.156.297.109 1.844.875 2.156 1.031.313.156.516.234.594.359.078.141.078.797-.172 1.5z" />
            </svg>
          </a>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-primary hover:border-light-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-low px-4 sm:px-page-margin py-3"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/');
              }}
              className="w-full text-left px-3 py-2.5 rounded-sm font-label text-label-lg text-light-primary bg-light-surface-container-lowest"
            >
              {t.home}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/mcq-dashboard');
              }}
              className="w-full text-left px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-lowest"
            >
              Computer MCQ Test
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/typing-test');
              }}
              className="w-full text-left px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-lowest"
            >
              Typing Test (English &amp; Hindi)
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/steno-test');
              }}
              className="w-full text-left px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-lowest"
            >
              Stenography Test (English &amp; Hindi)
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/results');
              }}
              className="w-full text-left px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-lowest"
            >
              My Results
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/login');
              }}
              className="w-full text-left px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-lowest"
            >
              {t.loginRegister}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
