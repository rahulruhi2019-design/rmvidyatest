import type {
  AdminAuthConfig,
  CmsConfig,
  CourseKey,
  McqQuestion,
  PlatformMetrics,
  TestResultSummary,
  TrackKey,
} from '../types';

export const IMAGES = {
  logo: 'https://lh3.googleusercontent.com/aida/ALJJyrDPUk-UUb0vGlgRlkibuE6DnnnCQ5YzIcMWSNS7knlcYn68IMKhkXCM1GdRv_D-jQ4VJJUxTenTZJQt7YWqaRjOTtYWYXRReiapqLvqd390Wkjd9bNkqtASya118aXFseT9qaxioNdzHH2rf4RkyZkQbJ6EnDgGXCZsOT6Oh4GUaTUXziEmELIgbzrlYNWTkuxg5LInvmGd-gmZyXL9G2ZwpZZLZN8X6j-r3Wd__XVXNP54Dfb9XyF-7tw',
  heroBg: 'https://lh3.googleusercontent.com/aida/ALJJyrBkiWpXFFHqcar9L5mT98-t_LHyKp0vqJBeBlNztjtQ5l75YgyuN1KtNGE8uvoX_bd_Gv2QUzA9dQT0cWfrLD-oOzUUwyNih_Y2coiuauVXJSItyCctWkDi4LrlPmeqOFyF4WiYYlB0MZv78jJAAd11LYv7GqPqV9t7m_TQhOqyIMrq3My0D7hLDJadDkgD9MWq6ConusXFy5XOw2AqL46PhrBdWAH7QA09XKCyhDbRKywUo5yjyHOw_izg5g',
  heroStudents: 'https://lh3.googleusercontent.com/aida/ALJJyrBh58hQQrejH3S2lXkKJBhxI7dT8ZUp-Ng60mkKe6Hs69tXePi2rwwX6j1gJGEuJwbbMmJQgA1foOQg4wSay6rIWDwixSF7hAcJguG1VNhJNIj1HrSDfiFM4uxX6p9ak-aU0ZSCI4LYKhMeNF8fkRvZPRt-ClN2JsvyJdEhCZ4z7_VtzFAv2mUOLXK7XJduV0ijuJTgSkz8fagQ4N0Q2qoFPpgYQOCXFhRXQgPOOTrGMbSGzs_ZG-trJBUWFKWb',
  classroom1: 'https://lh3.googleusercontent.com/aida/ALJJyrAYl-KVKOLxXhOZAJG9CWzsceXV2YNR_56wLtElVPcSHSlnGQxxf4EI6fqFp5ML0kKPxJlPNRN0isPA9bBWPbM7iQRFw7cYB8spiTk6cRgXV671_FbSf533tHYZf5q_J-DuW1oZHPwiwDKmNY311FYtLTXKfJZhQZIhCuYyHR06RVnAZJDqHlw7f_4sjMzBKl5HQwCLaoe2c5T9eCCVoCZyxfh_4jKZxS5romCOfqxhsLMFQNXBYeibKSjUeIpM',
  classroom2: 'https://lh3.googleusercontent.com/aida/ALJJyrD25ryg-aj_JfeNXzZRQPQ-EpZ9unV9vSfED8zdOieFDMX3tlkF--esxGz5_ag38ao_TYLQgzp625Pod0ruxhkOsPmvjb3X4JrSPZDF_m4a4GR904wpQgvzMEPc1biyDPnUfZ3XOp5DeV6qc-eRuNmgRVREG4zv4b797KuDZAKCLT04TNkqTeg-zIE-rRuKXpbiHj_4Pr1Bqfxh0884Q9rcbc4c0uD5b7fcFDdoA79UZ1d_UrCRDJZIwsU6iC8',
  candidatePhoto: 'https://lh3.googleusercontent.com/aida/ALJJyrAXqJ2gW2kCnZ7ADhrHy6qNmycO0kXUMSpbuSTHbXBPKCjzzVN_4MoqizAu4kL1qZUrtQdX5ErZP0hxeuUXxGkL7cJ6OBH7TKw-hFYZyMShFZFRSNSb5k0DBDL0mBHzc_Le4XWMz0Oe3FxJyaV8lXnaUeXlzq69EqeY0JqTYxDMKuNCFuHxqyDswNGUGh_ZOsYn9anbowYuCtEcc4lRMo-fVO6uUulW0wMypQjU-O0QpyI3Qyu_1HFm2A',
};

export const STORAGE_KEYS = {
  cms: 'rmvidya_cms_v1',
  registeredCandidates: 'rmvidya_registered_candidates',
  activeCandidate: 'rmvidya_active_candidate',
  candidatePhoto: 'rmvidya_candidate_photo',
  metrics: 'rmvidya_platform_metrics_v2',
  adminAuth: 'rmvidya_admin_auth',
  latestResult: 'rmvidya_latest_result',
  mcqAttempts: 'rmvidya_mcq_attempts',
  language: 'rmvidya_ui_language',
};

export const TRACK_TO_COURSES: Record<TrackKey, CourseKey[]> = {
  'mcq-only': ['computer-mcq'],
  'typing-only': ['typing'],
  'steno-only': ['stenography'],
  'mcq-typing': ['computer-mcq', 'typing'],
  'steno-typing': ['stenography', 'typing'],
  all: ['computer-mcq', 'typing', 'stenography'],
};

export const TRACK_LABELS: Record<TrackKey, string> = {
  'mcq-only': 'Computer MCQ Test Only',
  'typing-only': 'Typing Test Only (English & Hindi)',
  'steno-only': 'Stenography Test Only (Dictation)',
  'mcq-typing': 'Computer & Typing Test (Combined)',
  'steno-typing': 'Stenography & Typing Test (Combined)',
  all: 'All Courses Combo (Computer, Typing & Steno)',
};

export const VALIDITY_LABELS: Record<'1m' | '3m' | '6m' | '12m', string> = {
  '1m': '1 Month',
  '3m': '3 Months',
  '6m': '6 Months',
  '12m': '12 Months',
};

export const DEFAULT_METRICS: PlatformMetrics = {
  users: 12000,
  tests: 2000,
  subscriptions: 1800,
  attempted: 150000,
};

export const DEFAULT_ADMIN_AUTH: AdminAuthConfig = {
  userId: 'RMADMIN2026',
  password: 'RmVidya@999',
  mobile: '+91 9992502807',
  email: 'admin@rmvidya.in',
};

export const DEFAULT_CMS: CmsConfig = {
  siteName: 'RM-Vidya',
  tagline: 'ज्ञान से नई उड़ान • Computer, Steno & Typing Portal',
  heroTitle: 'RM-Vidya - Empowering Your Computer & Steno Career with Knowledge',
  heroSub:
    'A leading comprehensive online platform for Computer & shorthand learning, dictation, and typing, integrated with traditional wisdom for professional growth.',
  notice:
    'New SSC & High Court Typing + Steno Batch Admissions Open — Use code RMVIDYA10 for 10% off!',
  phone: '+91 9992502807',
  upi: 'rmvidya@sbi',
  address: 'Sector 19, Panchkula-134113 (Hry.)',
  toggles: {
    regOpen: true,
    noticeBar: false,
    coupons: true,
    translate: true,
  },
  pricing: {
    'mcq-only': { '1m': 149, '3m': 249, '6m': 449, '12m': 649 },
    'typing-only': { '1m': 99, '3m': 199, '6m': 299, '12m': 499 },
    'steno-only': { '1m': 349, '3m': 599, '6m': 799, '12m': 999 },
    'mcq-typing': { '1m': 199, '3m': 299, '6m': 599, '12m': 799 },
    'steno-typing': { '1m': 499, '3m': 799, '6m': 999, '12m': 1199 },
    all: { '1m': 599, '3m': 899, '6m': 1299, '12m': 1599 },
  },
  coupons: {
    RMVIDYA10: { type: 'percent', value: 10, label: '10% off' },
    RMVIDYA20: { type: 'percent', value: 20, label: '20% off' },
    WELCOME20: { type: 'percent', value: 20, label: '20% off' },
    FLAT50: { type: 'flat', value: 50, label: '₹50 off' },
    STUDENT100: { type: 'flat', value: 100, label: '₹100 off' },
  },
  coursesContent: {
    mcq: {
      title: 'Computer MCQ & CCC / Delhi Police Prep',
      desc: '30+ topic-wise MCQ sets covering MS Office, Shortcuts, Networking, and Hardware with instant scorecard.',
    },
    typing: {
      title: 'English & Hindi Typing Speed Drills',
      desc: 'Easy, Moderate, and Hard passages with Backspace lock, word highlight, and automatic timer submission.',
    },
    steno: {
      title: '80 / 100 / 120 WPM Shorthand Dictation',
      desc: 'SSC Grade C & D and Court exam audio dictations in English and Hindi with reference transcript evaluation.',
    },
  },
  featuredMedia: {
    title: 'How to Clear SSC Typing Test in 30 Days',
    url: 'https://www.youtube.com/watch?v=rmvidya-demo',
  },
  mcqTests: Array.from({ length: 9 }, (_, idx) => {
    const n = idx + 1;
    const topics = [
      'MS Office',
      'Internet, HTML/DHTML',
      'Windows & Computer Fundamentals',
      'Networking',
    ];
    return {
      id: `test-${n}`,
      title: `Test ${n}`,
      questions: 30,
      duration: 15,
      live: true,
      sampleTopic: topics[idx % 4],
      sampleQuestion:
        'Which shortcut key is used to insert a new worksheet in Microsoft Excel?',
      options: ['Shift + F11', 'Ctrl + N', 'Alt + Shift + F1', 'Ctrl + Shift + W'],
      answer: 0,
    };
  }),
  typingTests: [
    {
      id: 'typ-1',
      title: 'Preamble & Civic Administration',
      lang: 'English (QWERTY)',
      diff: 'Easy',
      duration: '10 Min',
      live: true,
      body: 'Every morning the office opens at nine and staff members review pending files, prepare clean letters, and reply to routine citizen emails with polite and clear wording. Transparent workflows and punctual desk handling build lasting trust between public institutions and citizens across every district.',
    },
    {
      id: 'typ-2',
      title: 'Digital Governance & Public Administration',
      lang: 'English (QWERTY)',
      diff: 'Moderate',
      duration: '10 Min',
      live: true,
      body: 'Public administration in the modern era relies heavily on transparent digital records, timely citizen services, and accurate data entry across government departments. Skilled office assistants and stenographers form the backbone of this workflow by converting official correspondence, court orders, and policy drafts into clean, error-free documents within strict deadlines. Consistent daily practice builds muscle memory, reduces unnecessary backspaces, and ensures steady rhythm during competitive skill examinations. Accuracy and composure under timed conditions remain the defining qualities of every successful candidate.',
    },
    {
      id: 'typ-3',
      title: 'Constitutional Provisions & Judicial Proceedings',
      lang: 'English (QWERTY)',
      diff: 'Hard',
      duration: '15 Min',
      live: true,
      body: 'Pursuant to Section 142(1) of the Code, the appellate tribunal examined documentary exhibits, verified statutory compliance certificates dated 14-08-2025, and recorded verbatim submissions without adjournment. All procedural memoranda (Ref. No. HC/2026/409-B) shall be archived electronically alongside certified indices.',
    },
    {
      id: 'typ-4',
      title: 'राजभाषा हिंदी कार्यालयीन टंकण',
      lang: 'Hindi (Mangal / Kruti Dev)',
      diff: 'Moderate',
      duration: '10 Min',
      live: true,
      body: 'सरकारी कार्यालयों में राजभाषा हिंदी के प्रभावी प्रयोग एवं त्वरित पत्राचार हेतु नियमित टंकण अभ्यास अत्यंत आवश्यक है। प्रत्येक कर्मचारी को शुद्ध वर्तनी, विराम चिह्नों के सही उपयोग तथा निर्धारित गति के साथ कार्य निष्पादन का निरंतर अभ्यास करना चाहिए।',
    },
  ],
  stenoTests: [
    {
      id: 'stn-1',
      title: 'General Administration Address',
      speed: '80 WPM (SSC Grade D)',
      lang: 'English Shorthand',
      live: true,
      transcript:
        'Respected members of the committee, today we review the quarterly progress of digital public services across regional centers. Timely disposal of applications, clear office circulars, and courteous citizen assistance remain our foremost administrative priorities for the current financial year.',
    },
    {
      id: 'stn-2',
      title: 'Constitutional Governance & Public Accountability',
      speed: '80 WPM (SSC Grade D)',
      lang: 'English Shorthand',
      live: true,
      transcript:
        'Madam Speaker, the functioning of democratic institutions depends upon the integrity, efficiency, and impartiality of the administrative machinery. Every public servant is entrusted with the responsibility of maintaining accurate official records and executing policy decisions without fear or favour. In recent years, digital record management and transparent citizen grievance portals have significantly strengthened accountability across central and state departments.',
    },
    {
      id: 'stn-3',
      title: 'High Court Judgment Dictation',
      speed: '100 WPM (SSC Grade C)',
      lang: 'English Shorthand',
      live: true,
      transcript:
        'Upon careful perusal of the pleadings and evidentiary record submitted by both learned counsel, this Court observes that procedural fairness requires reasoned orders supported by verified documents. The respondent authority is directed to complete the statutory verification within four weeks from the date of receipt of this certified copy.',
    },
    {
      id: 'stn-4',
      title: 'संसदीय वाद-विवाद एवं नीति वक्तव्य',
      speed: '120 WPM (Parliament / Court)',
      lang: 'Hindi Shorthand',
      live: true,
      transcript:
        'अध्यक्ष महोदय, मैं सदन के समक्ष इस महत्वपूर्ण विधेयक पर अपने विचार प्रस्तुत करना चाहता हूँ। लोकतांत्रिक व्यवस्था में पारदर्शिता, उत्तरदायित्व और समयबद्ध कार्यप्रणाली किसी भी प्रशासन की सफलता का आधार होती है।',
    },
  ],
  candidates: [
    {
      id: 'RMV-2026-1042',
      name: 'Ananya Sharma',
      phone: '+91 9876543210',
      email: 'ananya.sharma@gmail.com',
      track: 'All Courses Combo',
      validity: '12 Months',
      expiry: '2027-06-04',
      status: 'Active',
      photo: IMAGES.candidatePhoto,
    },
    {
      id: 'RMV-2026-1043',
      name: 'Rohan Verma',
      phone: '+91 9811223344',
      email: 'rohan.verma@gmail.com',
      track: 'Computer & Typing',
      validity: '3 Months',
      expiry: '2026-12-28',
      status: 'Active',
      photo: '',
    },
    {
      id: 'RMV-2026-1044',
      name: 'Priya Nair',
      phone: '+91 9988776655',
      email: 'priya.nair@gmail.com',
      track: 'Stenography & Typing',
      validity: '6 Months',
      expiry: '2027-03-15',
      status: 'Active',
      photo: '',
    },
    {
      id: 'RMV-2026-1045',
      name: 'Vikram Singh',
      phone: '+91 9765432109',
      email: 'vikram.singh@gmail.com',
      track: 'Typing Test Only',
      validity: '1 Month',
      expiry: '2026-11-20',
      status: 'Expired',
      photo: '',
    },
  ],
};

// 30-question balanced Computer MCQ bank covering all 4 topics equally
export const BASE_MCQ_BANK: McqQuestion[] = [
  // MS Office (8 questions)
  {
    id: 'q1',
    topic: 'MS Office',
    question: 'Which shortcut key is used to insert a new worksheet in Microsoft Excel?',
    hindi: 'माइक्रोसॉफ्ट एक्सेल (MS Excel) में नई वर्कशीट जोड़ने के लिए किस शॉर्टकट कुंजी का उपयोग किया जाता है?',
    options: ['Shift + F11', 'Ctrl + N', 'Alt + Shift + F1', 'Ctrl + Shift + W'],
    answer: 0,
  },
  {
    id: 'q2',
    topic: 'MS Office',
    question: 'In MS Word, which shortcut key opens the "Find and Replace" dialog box directly on the Replace tab?',
    hindi: 'MS Word में "Find and Replace" डायलॉग बॉक्स खोलने के लिए किस शॉर्टकट कुंजी का उपयोग होता है?',
    options: ['Ctrl + F', 'Ctrl + H', 'Ctrl + R', 'Alt + H'],
    answer: 1,
  },
  {
    id: 'q3',
    topic: 'MS Office',
    question: 'Every formula in Microsoft Excel must begin with which symbol?',
    hindi: 'माइक्रोसॉफ्ट एक्सेल में प्रत्येक फॉर्मूला किस चिह्न से शुरू होना चाहिए?',
    options: ['@', '=', '#', '$'],
    answer: 1,
  },
  {
    id: 'q4',
    topic: 'MS Office',
    question: 'Which function key starts a Slide Show from the very first slide in MS PowerPoint?',
    hindi: 'MS PowerPoint में पहली स्लाइड से स्लाइड शो शुरू करने के लिए किस फंक्शन कुंजी का उपयोग किया जाता है?',
    options: ['F5', 'Shift + F5', 'F7', 'F11'],
    answer: 0,
  },
  {
    id: 'q5',
    topic: 'MS Office',
    question: 'What is the default file extension for a document saved in MS Word 2016 and later?',
    hindi: 'MS Word 2016 और उसके बाद के संस्करणों में सहेजे गए दस्तावेज़ का डिफ़ॉल्ट फ़ाइल एक्सटेंशन क्या है?',
    options: ['.doc', '.docx', '.txt', '.rtf'],
    answer: 1,
  },
  {
    id: 'q6',
    topic: 'MS Office',
    question: 'Which MS Word feature allows creating personalized letters for multiple recipients from a data source?',
    hindi: 'MS Word की कौन-सी सुविधा डेटा स्रोत से कई प्राप्तकर्ताओं के लिए व्यक्तिगत पत्र बनाने की अनुमति देती है?',
    options: ['Macros', 'Track Changes', 'Mail Merge', 'Cross-Reference'],
    answer: 2,
  },
  {
    id: 'q7',
    topic: 'MS Office',
    question: 'In MS Excel, which function counts only the cells that contain numeric values in a range?',
    hindi: 'MS Excel में कौन-सा फ़ंक्शन केवल उन सेल की गिनती करता है जिनमें संख्यात्मक मान होते हैं?',
    options: ['COUNTA()', 'COUNT()', 'SUM()', 'COUNTBLANK()'],
    answer: 1,
  },
  {
    id: 'q8',
    topic: 'MS Office',
    question: 'Which shortcut key toggles Bold formatting on selected text in MS Office applications?',
    hindi: 'MS Office में चयनित टेक्स्ट को बोल्ड करने के लिए किस शॉर्टकट कुंजी का उपयोग किया जाता है?',
    options: ['Ctrl + I', 'Ctrl + U', 'Ctrl + B', 'Ctrl + E'],
    answer: 2,
  },

  // Internet, HTML/DHTML (7 questions)
  {
    id: 'q9',
    topic: 'Internet, HTML/DHTML',
    question: 'What does HTML stand for in web development?',
    hindi: 'वेब डेवलपमेंट में HTML का पूर्ण रूप क्या है?',
    options: [
      'Hyper Text Markup Language',
      'High Transfer Machine Language',
      'Hyperlink Text Management Language',
      'Hybrid Text Markup Logic',
    ],
    answer: 0,
  },
  {
    id: 'q10',
    topic: 'Internet, HTML/DHTML',
    question: 'Which HTML tag is used to create a hyperlink to another webpage?',
    hindi: 'किसी अन्य वेबपेज से हाइपरलिंक बनाने के लिए किस HTML टैग का उपयोग किया जाता है?',
    options: ['<link>', '<a>', '<href>', '<url>'],
    answer: 1,
  },
  {
    id: 'q11',
    topic: 'Internet, HTML/DHTML',
    question: 'Which three core technologies combine to form DHTML (Dynamic HTML)?',
    hindi: 'DHTML (डायनामिक HTML) किन तीन मुख्य तकनीकों के संयोजन से बनता है?',
    options: [
      'HTML, CSS & JavaScript',
      'XML, SQL & PHP',
      'HTTP, FTP & SMTP',
      'C++, Java & Python',
    ],
    answer: 0,
  },
  {
    id: 'q12',
    topic: 'Internet, HTML/DHTML',
    question: 'What is the full form of URL on the World Wide Web?',
    hindi: 'वर्ल्ड वाइड वेब पर URL का पूर्ण रूप क्या है?',
    options: [
      'Universal Reference Link',
      'Uniform Resource Locator',
      'Unified Routing Language',
      'User Retrieval Location',
    ],
    answer: 1,
  },
  {
    id: 'q13',
    topic: 'Internet, HTML/DHTML',
    question: 'Which protocol is specifically used to transfer web pages securely with encryption over the Internet?',
    hindi: 'इंटरनेट पर एन्क्रिप्शन के साथ सुरक्षित रूप से वेब पेज स्थानांतरित करने के लिए किस प्रोटोकॉल का उपयोग होता है?',
    options: ['HTTP', 'FTP', 'HTTPS', 'Telnet'],
    answer: 2,
  },
  {
    id: 'q14',
    topic: 'Internet, HTML/DHTML',
    question: 'Which HTML tag defines the largest standard heading on a webpage?',
    hindi: 'वेबपेज पर सबसे बड़ी मानक हेडिंग को परिभाषित करने के लिए किस HTML टैग का उपयोग किया जाता है?',
    options: ['<h6>', '<head>', '<h1>', '<header>'],
    answer: 2,
  },
  {
    id: 'q15',
    topic: 'Internet, HTML/DHTML',
    question: 'Which protocol is primarily used to send outgoing email messages across the Internet?',
    hindi: 'इंटरनेट पर आउटगोइंग ईमेल संदेश भेजने के लिए मुख्य रूप से किस प्रोटोकॉल का उपयोग किया जाता है?',
    options: ['POP3', 'IMAP', 'SMTP', 'SNMP'],
    answer: 2,
  },

  // Windows & Computer Fundamentals (8 questions)
  {
    id: 'q16',
    topic: 'Windows & Computer Fundamentals',
    question: 'What is the base (radix) of the hexadecimal number system?',
    hindi: 'हेक्साडेसिमल संख्या प्रणाली का आधार (Radix) क्या होता है?',
    options: ['2', '8', '10', '16'],
    answer: 3,
  },
  {
    id: 'q17',
    topic: 'Windows & Computer Fundamentals',
    question: 'Which memory type is volatile and loses its stored contents when power is switched off?',
    hindi: 'कौन-सी मेमोरी अस्थायी (Volatile) होती है और बिजली बंद होने पर अपना डेटा खो देती है?',
    options: ['ROM', 'RAM', 'SSD', 'Hard Disk'],
    answer: 1,
  },
  {
    id: 'q18',
    topic: 'Windows & Computer Fundamentals',
    question: 'In Windows OS, which shortcut opens Task Manager directly?',
    hindi: 'विंडोज़ ऑपरेटिंग सिस्टम में सीधे Task Manager खोलने के लिए किस शॉर्टकट का उपयोग होता है?',
    options: ['Ctrl + Shift + Esc', 'Alt + F4', 'Win + L', 'Ctrl + Alt + Tab'],
    answer: 0,
  },
  {
    id: 'q19',
    topic: 'Windows & Computer Fundamentals',
    question: 'How many bits are equal to 1 Byte in computer storage?',
    hindi: 'कंप्यूटर स्टोरेज में 1 बाइट (Byte) कितने बिट्स के बराबर होता है?',
    options: ['4 bits', '8 bits', '16 bits', '1024 bits'],
    answer: 1,
  },
  {
    id: 'q20',
    topic: 'Windows & Computer Fundamentals',
    question: 'Which key combination locks the Windows desktop screen immediately?',
    hindi: 'कौन-सी कुंजी संयोजन तुरंत विंडोज़ डेस्कटॉप स्क्रीन को लॉक कर देती है?',
    options: ['Win + D', 'Win + E', 'Win + L', 'Win + R'],
    answer: 2,
  },
  {
    id: 'q21',
    topic: 'Windows & Computer Fundamentals',
    question: 'Which part of the CPU performs arithmetic calculations and logical comparisons?',
    hindi: 'CPU का कौन-सा भाग अंकगणितीय गणना और तार्किक तुलना करता है?',
    options: ['Control Unit (CU)', 'Arithmetic Logic Unit (ALU)', 'Register Array', 'Cache Memory'],
    answer: 1,
  },
  {
    id: 'q22',
    topic: 'Windows & Computer Fundamentals',
    question: 'Which shortcut permanently deletes a selected file in Windows without sending it to the Recycle Bin?',
    hindi: 'विंडोज़ में Recycle Bin में भेजे बिना चयनित फ़ाइल को स्थायी रूप से हटाने का शॉर्टकट क्या है?',
    options: ['Delete', 'Ctrl + Delete', 'Shift + Delete', 'Alt + Delete'],
    answer: 2,
  },
  {
    id: 'q23',
    topic: 'Windows & Computer Fundamentals',
    question: 'Which software acts as an interface between the computer hardware and the user applications?',
    hindi: 'कौन-सा सॉफ्टवेयर कंप्यूटर हार्डवेयर और उपयोगकर्ता एप्लिकेशन के बीच इंटरफेस के रूप में कार्य करता है?',
    options: ['Compiler', 'Operating System', 'Antivirus', 'Spreadsheet'],
    answer: 1,
  },

  // Networking (7 questions)
  {
    id: 'q24',
    topic: 'Networking',
    question: 'How many layers are there in the OSI (Open Systems Interconnection) reference model?',
    hindi: 'OSI (Open Systems Interconnection) रेफरेंस मॉडल में कुल कितनी परतें (Layers) होती हैं?',
    options: ['4 Layers', '5 Layers', '7 Layers', '9 Layers'],
    answer: 2,
  },
  {
    id: 'q25',
    topic: 'Networking',
    question: 'Which networking device operates at the Network Layer (Layer 3) to forward packets between networks?',
    hindi: 'नेटवर्क के बीच डेटा पैकेट भेजने के लिए नेटवर्क लेयर (Layer 3) पर कौन-सा उपकरण काम करता है?',
    options: ['Hub', 'Repeater', 'Router', 'Bridge'],
    answer: 2,
  },
  {
    id: 'q26',
    topic: 'Networking',
    question: 'What is the total bit length of a standard IPv4 address?',
    hindi: 'एक मानक IPv4 एड्रेस की कुल बिट लंबाई कितनी होती है?',
    options: ['16 bits', '32 bits', '64 bits', '128 bits'],
    answer: 1,
  },
  {
    id: 'q27',
    topic: 'Networking',
    question: 'Which service translates human-readable domain names (like rmvidya.in) into IP addresses?',
    hindi: 'कौन-सी सेवा डोमेन नामों (जैसे rmvidya.in) को IP एड्रेस में परिवर्तित करती है?',
    options: ['DHCP', 'DNS', 'ARP', 'FTP'],
    answer: 1,
  },
  {
    id: 'q28',
    topic: 'Networking',
    question: 'What does LAN stand for in computer networking?',
    hindi: 'कंप्यूटर नेटवर्किंग में LAN का पूर्ण रूप क्या है?',
    options: [
      'Large Area Network',
      'Local Area Network',
      'Linked Access Node',
      'Logical Array Network',
    ],
    answer: 1,
  },
  {
    id: 'q29',
    topic: 'Networking',
    question: 'Which network topology connects every node directly to a central hub or switch?',
    hindi: 'किस नेटवर्क टोपोलॉजी में प्रत्येक नोड सीधे एक केंद्रीय हब या स्विच से जुड़ा होता है?',
    options: ['Bus Topology', 'Ring Topology', 'Star Topology', 'Mesh Topology'],
    answer: 2,
  },
  {
    id: 'q30',
    topic: 'Networking',
    question: 'What is the default port number used by standard unencrypted HTTP traffic?',
    hindi: 'मानक अनएन्क्रिप्टेड HTTP ट्रैफ़िक द्वारा उपयोग किया जाने वाला डिफ़ॉल्ट पोर्ट नंबर क्या है?',
    options: ['21', '25', '80', '443'],
    answer: 2,
  },
];

export const DEFAULT_RESULT_SUMMARY: TestResultSummary = {
  testType: 'computer-mcq',
  title: 'Test Result Dashboard',
  subtitle: 'Computer MCQ Test (Mock Exam #01) • 30 Questions • 15 Minutes • Completed on 02 Dec 2026',
  completedAt: '02 Dec 2026',
  qualified: true,
  scoreLabel: '26 / 30',
  scoreSubLabel: '86.7% • Passed Cut-off (60%)',
  accuracyLabel: '89.7%',
  accuracySubLabel: '26 Correct • 3 Incorrect • 1 Skipped',
  timeTakenLabel: '11m 48s',
  timeSubLabel: 'Out of 15:00 Allowed (3m 12s saved)',
  rankLabel: '#142',
  rankSubLabel: 'Top 4% of 3,840 Candidates',
  bannerTitle: 'Congratulations! You have cleared the Computer MCQ Test.',
  bannerDesc:
    'Well done! You surpassed the qualifying cut-off with 86.7% overall score and 89.7% accuracy.',
  percentage: 86.7,
  topicBreakdown: [
    { topic: 'MS Excel & Shortcuts', correct: 6, total: 6 },
    { topic: 'MS Word & Formatting', correct: 6, total: 7 },
    { topic: 'Operating Systems & Memory', correct: 5, total: 6 },
    { topic: 'Internet & Networking', correct: 5, total: 6 },
    { topic: 'Number Systems & Hardware', correct: 4, total: 5 },
  ],
  reviews: [
    {
      qNumber: 1,
      topic: 'MS Excel & Shortcuts',
      question: 'Which shortcut key is used to insert a new worksheet in Microsoft Excel?',
      userAnswer: 'Shift + F11',
      correctAnswer: 'Shift + F11',
      status: 'correct',
    },
    {
      qNumber: 4,
      topic: 'MS Word & Shortcuts',
      question: 'In MS Word, which shortcut key opens the "Find and Replace" dialog box?',
      userAnswer: 'Ctrl + F',
      correctAnswer: 'Ctrl + H',
      status: 'incorrect',
    },
    {
      qNumber: 5,
      topic: 'Number Systems',
      question: 'What is the base (radix) of the hexadecimal number system?',
      userAnswer: '16',
      correctAnswer: '16',
      status: 'correct',
    },
  ],
};

export const UI_TRANSLATIONS: Record<
  string,
  {
    code: string;
    label: string;
    nav: {
      home: string;
      about: string;
      courses: string;
      guidance: string;
      contact: string;
      loginRegister: string;
    };
  }
> = {
  en: {
    code: 'en',
    label: 'English',
    nav: {
      home: 'Home',
      about: 'About RM-Vidya',
      courses: 'Courses',
      guidance: 'Guidance Videos',
      contact: 'Contact',
      loginRegister: 'Login / Register',
    },
  },
  hi: {
    code: 'hi',
    label: 'हिन्दी (Hindi)',
    nav: {
      home: 'मुख्य पृष्ठ',
      about: 'RM-Vidya परिचय',
      courses: 'पाठ्यक्रम',
      guidance: 'मार्गदर्शन वीडियो',
      contact: 'संपर्क',
      loginRegister: 'लॉगिन / पंजीकरण',
    },
  },
  pa: {
    code: 'pa',
    label: 'ਪੰਜਾਬੀ (Punjabi)',
    nav: {
      home: 'ਮੁੱਖ ਪੰਨਾ',
      about: 'RM-Vidya ਬਾਰੇ',
      courses: 'ਕੋਰਸ',
      guidance: 'ਮਾਰਗਦਰਸ਼ਨ ਵੀਡੀਓ',
      contact: 'ਸੰਪਰਕ',
      loginRegister: 'ਲੌਗਇਨ / ਰਜਿਸਟਰ',
    },
  },
  mr: {
    code: 'mr',
    label: 'मराठी (Marathi)',
    nav: {
      home: 'मुख्यपृष्ठ',
      about: 'RM-Vidya बद्दल',
      courses: 'अभ्यासक्रम',
      guidance: 'मार्गदर्शन व्हिडिओ',
      contact: 'संपर्क',
      loginRegister: 'लॉगिन / नोंदणी',
    },
  },
  gu: {
    code: 'gu',
    label: 'ગુજરાતી (Gujarati)',
    nav: {
      home: 'મુખ્ય પૃષ્ઠ',
      about: 'RM-Vidya વિશે',
      courses: 'અભ્યાસક્રમો',
      guidance: 'માર્ગદર્શન વિડિઓ',
      contact: 'સંપર્ક',
      loginRegister: 'લોગિન / નોંધણી',
    },
  },
  ta: {
    code: 'ta',
    label: 'தமிழ் (Tamil)',
    nav: {
      home: 'முகப்பு',
      about: 'RM-Vidya பற்றி',
      courses: 'பாடங்கள்',
      guidance: 'வழிகாட்டி வீடியோ',
      contact: 'தொடர்பு',
      loginRegister: 'உள்நுழை / பதிவு',
    },
  },
  bn: {
    code: 'bn',
    label: 'বাংলা (Bengali)',
    nav: {
      home: 'হোম',
      about: 'RM-Vidya সম্পর্কে',
      courses: 'কোর্সসমূহ',
      guidance: 'নির্দেশিকা ভিডিও',
      contact: 'যোগাযোগ',
      loginRegister: 'লগইন / নিবন্ধন',
    },
  },
  te: {
    code: 'te',
    label: 'తెలుగు (Telugu)',
    nav: {
      home: 'హోమ్',
      about: 'RM-Vidya గురించి',
      courses: 'కోర్సులు',
      guidance: 'గైడెన్స్ వీడియోలు',
      contact: 'సంప్రదించండి',
      loginRegister: 'లాగిన్ / నమోదు',
    },
  },
};
