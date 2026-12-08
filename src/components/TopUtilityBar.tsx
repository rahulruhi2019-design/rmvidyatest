import React, { useEffect, useRef, useState } from 'react';
import { UI_TRANSLATIONS } from '../data/defaults';
import { useApp } from '../context/AppContext';

export const TopUtilityBar: React.FC = () => {
  const { cms, language, setLanguage, activeCandidate, setActiveCandidate, navigate } = useApp();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLang = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  return (
    <>
      {cms.toggles.noticeBar && cms.notice && (
        <div className="bg-light-primary text-light-on-primary text-center px-4 py-1.5 font-label text-label-sm border-b border-accent-gold/50">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-body-md text-accent-gold" aria-hidden="true">
              campaign
            </span>
            <span>{cms.notice}</span>
          </div>
        </div>
      )}
      <div className="bg-light-surface-container-low border-b border-light-outline-variant relative z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-1.5 flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-gutter-md">
          {cms.toggles.translate && (
            <div id="google_translate_element" ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-expanded={open}
                aria-haspopup="true"
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest border border-light-primary rounded-sm px-2.5 py-1 shadow-sm text-label-sm font-label text-light-on-surface hover:border-light-primary transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">
                  translate
                </span>
                <span className="hidden sm:inline text-light-on-surface-variant">Google Translate:</span>
                <span className="font-bold text-light-primary">{currentLang.label.split(' ')[0]}</span>
                <span className="material-symbols-outlined text-body-sm text-light-primary" aria-hidden="true">
                  {open ? 'expand_less' : 'expand_more'}
                </span>
              </button>

              {open && (
                <div className="block absolute left-0 sm:left-auto sm:right-0 top-full pt-1.5 w-56 z-50">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl py-1.5 flex flex-col">
                    <div className="px-3 py-1.5 border-b border-light-outline-variant flex items-center justify-between">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Select Language
                      </span>
                      <span className="material-symbols-outlined text-body-sm text-light-primary" aria-hidden="true">
                        g_translate
                      </span>
                    </div>
                    {Object.values(UI_TRANSLATIONS).map((item) => {
                      const active = item.code === language;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => {
                            setLanguage(item.code);
                            setOpen(false);
                          }}
                          className={`w-full text-left flex items-center justify-between px-3 py-2 text-label-sm font-label transition-colors duration-state-change ease-state-change ${
                            active
                              ? 'bg-light-surface-container-low text-light-primary font-bold'
                              : 'text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary'
                          }`}
                        >
                          <span>{item.label}</span>
                          {active && (
                            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                              check
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <span className="hidden sm:inline-block h-4 w-px bg-light-outline-variant" aria-hidden="true" />

          {activeCandidate ? (
            <div className="inline-flex items-center gap-3 text-label-sm font-label">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-gutter-xs text-light-tertiary font-bold hover:underline"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  verified_user
                </span>
                <span>{activeCandidate.name}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCandidate(null);
                  navigate('/login');
                }}
                className="text-light-on-surface-variant hover:text-light-error underline"
              >
                Switch Account
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-gutter-xs text-label-sm font-label text-light-on-surface hover:text-light-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                login
              </span>
              <span>{currentLang.nav.loginRegister}</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
};
