export type CourseKey = 'computer-mcq' | 'typing' | 'stenography';

export type TrackKey =
  | 'mcq-only'
  | 'typing-only'
  | 'steno-only'
  | 'mcq-typing'
  | 'steno-typing'
  | 'all';

export type ValidityPeriod = '1m' | '3m' | '6m' | '12m';

export type RoutePath =
  | '/'
  | '/register'
  | '/login'
  | '/mcq-dashboard'
  | '/mcq-test'
  | '/typing-test'
  | '/steno-test'
  | '/results'
  | '/admin-login'
  | '/admin';

export interface RouteState {
  path: RoutePath;
  query: Record<string, string>;
  hash?: string;
}

export interface CouponConfig {
  type: 'percent' | 'flat';
  value: number;
  label: string;
}

export interface McqQuestion {
  id: string;
  topic: string;
  question: string;
  hindi: string;
  options: [string, string, string, string];
  answer: number;
}

export interface McqTestConfig {
  id: string;
  title: string;
  questions: number;
  duration: number;
  live: boolean;
  sampleTopic: string;
  sampleQuestion: string;
  options: [string, string, string, string];
  answer: number;
  customQuestions?: McqQuestion[];
}

export interface TypingTestItem {
  id: string;
  title: string;
  lang: string;
  diff: 'Easy' | 'Moderate' | 'Hard';
  duration: string;
  live: boolean;
  body: string;
}

export interface StenoTestItem {
  id: string;
  title: string;
  speed: string;
  lang: string;
  live: boolean;
  transcript: string;
  audioName?: string;
}

export interface AdminCandidateItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  track: string;
  validity: string;
  expiry: string;
  status: 'Active' | 'Expired' | 'Suspended';
  photo: string;
}

export interface CourseContentItem {
  title: string;
  desc: string;
}

export interface CmsConfig {
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroSub: string;
  notice: string;
  phone: string;
  upi: string;
  address: string;
  toggles: {
    regOpen: boolean;
    noticeBar: boolean;
    coupons: boolean;
    translate: boolean;
  };
  pricing: Record<string, Record<ValidityPeriod, number>>;
  coupons: Record<string, CouponConfig>;
  coursesContent: {
    mcq: CourseContentItem;
    typing: CourseContentItem;
    steno: CourseContentItem;
  };
  featuredMedia: {
    title: string;
    url: string;
  };
  mcqTests: McqTestConfig[];
  typingTests: TypingTestItem[];
  stenoTests: StenoTestItem[];
  candidates: AdminCandidateItem[];
}

export interface CandidateAccount {
  id: string;
  name: string;
  mobile: string;
  email: string;
  password?: string;
  paidTrack: TrackKey;
  trackLabel: string;
  paidCourses: CourseKey[];
  validity: string;
  feePaid?: number;
  paymentMethod?: string;
  paymentStatus: 'paid';
  photo?: string;
}

export interface PlatformMetrics {
  users: number;
  tests: number;
  subscriptions: number;
  attempted: number;
}

export interface AdminAuthConfig {
  userId: string;
  password: string;
  mobile: string;
  email: string;
}

export interface TopicScoreBreakdown {
  topic: string;
  correct: number;
  total: number;
}

export interface ReviewItem {
  qNumber: number;
  topic: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  status: 'correct' | 'incorrect' | 'skipped';
}

export interface TestResultSummary {
  testType: 'computer-mcq' | 'typing' | 'stenography';
  title: string;
  subtitle: string;
  completedAt: string;
  qualified: boolean;
  scoreLabel: string;
  scoreSubLabel: string;
  accuracyLabel: string;
  accuracySubLabel: string;
  timeTakenLabel: string;
  timeSubLabel: string;
  rankLabel: string;
  rankSubLabel: string;
  bannerTitle: string;
  bannerDesc: string;
  topicBreakdown: TopicScoreBreakdown[];
  reviews: ReviewItem[];
  percentage: number;
}

export interface McqAttemptRecord {
  testId: string;
  percentage: number;
  qualified: boolean;
}
