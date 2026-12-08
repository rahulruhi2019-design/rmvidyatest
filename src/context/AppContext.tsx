import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_ADMIN_AUTH,
  DEFAULT_CMS,
  DEFAULT_METRICS,
  DEFAULT_RESULT_SUMMARY,
  IMAGES,
  STORAGE_KEYS,
} from '../data/defaults';
import type {
  AdminAuthConfig,
  CandidateAccount,
  CmsConfig,
  McqAttemptRecord,
  PlatformMetrics,
  RoutePath,
  RouteState,
  TestResultSummary,
} from '../types';

const VALID_PATHS: RoutePath[] = [
  '/',
  '/register',
  '/login',
  '/mcq-dashboard',
  '/mcq-test',
  '/typing-test',
  '/steno-test',
  '/results',
  '/admin-login',
  '/admin',
];

function parseHashRoute(): RouteState {
  const rawHash = window.location.hash.replace(/^#/, '');
  if (!rawHash || rawHash.startsWith('lang-')) {
    return { path: '/', query: {} };
  }
  const [pathPart, queryPart] = rawHash.split('?');
  const normalized = (pathPart.startsWith('/') ? pathPart : `/${pathPart}`) as RoutePath;
  const path: RoutePath = VALID_PATHS.includes(normalized) ? normalized : '/';
  const query: Record<string, string> = {};
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    params.forEach((v, k) => {
      query[k] = v;
    });
  }
  return { path, query };
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) ? parsed : fallback) as T;
    }
    if (typeof fallback === 'object' && fallback !== null) {
      return Object.assign({}, fallback, parsed) as T;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

interface AppContextValue {
  route: RouteState;
  navigate: (path: RoutePath, options?: { query?: Record<string, string>; sectionId?: string }) => void;
  cms: CmsConfig;
  updateCms: (next: CmsConfig) => void;
  resetCms: () => void;
  metrics: PlatformMetrics;
  recordTask: (type: 'register' | 'subscribe' | 'new-test' | 'test') => void;
  registeredCandidates: CandidateAccount[];
  registerCandidate: (account: CandidateAccount) => void;
  activeCandidate: CandidateAccount | null;
  setActiveCandidate: (account: CandidateAccount | null) => void;
  candidatePhoto: string;
  setCandidatePhoto: (photoDataUrl: string) => void;
  adminAuth: AdminAuthConfig;
  updateAdminAuth: (next: AdminAuthConfig) => void;
  adminAuthenticated: boolean;
  setAdminAuthenticated: (val: boolean) => void;
  latestResult: TestResultSummary;
  setLatestResult: (res: TestResultSummary) => void;
  mcqAttempts: Record<string, McqAttemptRecord>;
  recordMcqAttempt: (attempt: McqAttemptRecord) => void;
  language: string;
  setLanguage: (langCode: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute());
  const [cms, setCms] = useState<CmsConfig>(() =>
    readJsonStorage<CmsConfig>(STORAGE_KEYS.cms, JSON.parse(JSON.stringify(DEFAULT_CMS)))
  );
  const [metrics, setMetrics] = useState<PlatformMetrics>(() => {
    const saved = readJsonStorage<PlatformMetrics>(STORAGE_KEYS.metrics, DEFAULT_METRICS);
    return {
      users: Math.max(DEFAULT_METRICS.users, Number(saved.users) || DEFAULT_METRICS.users),
      tests: Math.max(DEFAULT_METRICS.tests, Number(saved.tests) || DEFAULT_METRICS.tests),
      subscriptions: Math.max(
        DEFAULT_METRICS.subscriptions,
        Number(saved.subscriptions) || DEFAULT_METRICS.subscriptions
      ),
      attempted: Math.max(
        DEFAULT_METRICS.attempted,
        Number(saved.attempted) || DEFAULT_METRICS.attempted
      ),
    };
  });
  const [registeredCandidates, setRegisteredCandidates] = useState<CandidateAccount[]>(() =>
    readJsonStorage<CandidateAccount[]>(STORAGE_KEYS.registeredCandidates, [])
  );
  const [activeCandidate, setActiveCandidateState] = useState<CandidateAccount | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.activeCandidate);
      return raw ? (JSON.parse(raw) as CandidateAccount) : null;
    } catch {
      return null;
    }
  });
  const [candidatePhoto, setCandidatePhotoState] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.candidatePhoto) || '';
    } catch {
      return '';
    }
  });
  const [adminAuth, setAdminAuthState] = useState<AdminAuthConfig>(() =>
    readJsonStorage<AdminAuthConfig>(STORAGE_KEYS.adminAuth, DEFAULT_ADMIN_AUTH)
  );
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(false);
  const [latestResult, setLatestResultState] = useState<TestResultSummary>(() =>
    readJsonStorage<TestResultSummary>(STORAGE_KEYS.latestResult, DEFAULT_RESULT_SUMMARY)
  );
  const [mcqAttempts, setMcqAttempts] = useState<Record<string, McqAttemptRecord>>(() =>
    readJsonStorage<Record<string, McqAttemptRecord>>(STORAGE_KEYS.mcqAttempts, {
      'test-1': { testId: 'test-1', percentage: 86.7, qualified: true },
    })
  );
  const [language, setLanguageState] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.language) || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(STORAGE_KEYS.language, language);
    } catch {
      // ignore
    }
  }, [language]);

  const navigate = useCallback(
    (path: RoutePath, options?: { query?: Record<string, string>; sectionId?: string }) => {
      const qs = options?.query
        ? '?' + new URLSearchParams(options.query).toString()
        : '';
      const targetHash = `#${path}${qs}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      setRoute({ path, query: options?.query || {} });

      if (options?.sectionId) {
        setTimeout(() => {
          const el = document.getElementById(options.sectionId!);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const updateCms = useCallback((next: CmsConfig) => {
    setCms(next);
    writeJsonStorage(STORAGE_KEYS.cms, next);
  }, []);

  const resetCms = useCallback(() => {
    const fresh = JSON.parse(JSON.stringify(DEFAULT_CMS)) as CmsConfig;
    setCms(fresh);
    writeJsonStorage(STORAGE_KEYS.cms, fresh);
  }, []);

  const recordTask = useCallback((type: 'register' | 'subscribe' | 'new-test' | 'test') => {
    setMetrics((prev) => {
      const next = { ...prev };
      if (type === 'register') {
        next.users += 1;
      } else if (type === 'subscribe') {
        next.subscriptions += 1;
        next.attempted += 1;
      } else if (type === 'new-test') {
        next.tests += 1;
        next.attempted += 1;
      } else {
        next.attempted += 1;
      }
      writeJsonStorage(STORAGE_KEYS.metrics, next);
      return next;
    });
  }, []);

  const registerCandidate = useCallback((account: CandidateAccount) => {
    setRegisteredCandidates((prev) => {
      const next = [...prev, account];
      writeJsonStorage(STORAGE_KEYS.registeredCandidates, next);
      return next;
    });
  }, []);

  const setActiveCandidate = useCallback((account: CandidateAccount | null) => {
    setActiveCandidateState(account);
    try {
      if (account) {
        localStorage.setItem(STORAGE_KEYS.activeCandidate, JSON.stringify(account));
      } else {
        localStorage.removeItem(STORAGE_KEYS.activeCandidate);
      }
    } catch {
      // ignore
    }
  }, []);

  const setCandidatePhoto = useCallback((photoDataUrl: string) => {
    setCandidatePhotoState(photoDataUrl);
    try {
      if (photoDataUrl) {
        localStorage.setItem(STORAGE_KEYS.candidatePhoto, photoDataUrl);
      } else {
        localStorage.removeItem(STORAGE_KEYS.candidatePhoto);
      }
    } catch {
      // ignore
    }
  }, []);

  const updateAdminAuth = useCallback((next: AdminAuthConfig) => {
    setAdminAuthState(next);
    writeJsonStorage(STORAGE_KEYS.adminAuth, next);
  }, []);

  const setLatestResult = useCallback((res: TestResultSummary) => {
    setLatestResultState(res);
    writeJsonStorage(STORAGE_KEYS.latestResult, res);
  }, []);

  const recordMcqAttempt = useCallback((attempt: McqAttemptRecord) => {
    setMcqAttempts((prev) => {
      const next = { ...prev, [attempt.testId]: attempt };
      writeJsonStorage(STORAGE_KEYS.mcqAttempts, next);
      return next;
    });
  }, []);

  const setLanguage = useCallback((langCode: string) => {
    setLanguageState(langCode);
  }, []);

  const resolvedPhoto =
    activeCandidate?.photo || candidatePhoto || IMAGES.candidatePhoto;

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        cms,
        updateCms,
        resetCms,
        metrics,
        recordTask,
        registeredCandidates,
        registerCandidate,
        activeCandidate,
        setActiveCandidate,
        candidatePhoto: resolvedPhoto,
        setCandidatePhoto,
        adminAuth,
        updateAdminAuth,
        adminAuthenticated,
        setAdminAuthenticated,
        latestResult,
        setLatestResult,
        mcqAttempts,
        recordMcqAttempt,
        language,
        setLanguage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
