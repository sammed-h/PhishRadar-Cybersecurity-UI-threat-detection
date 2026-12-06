import type { SavedAnalysisRecord } from '@/types/threat';

export const SAMPLE_THREAT_PRESETS = [
  {
    id: 'preset-paypal-phish',
    label: 'Phishing Email Lure',
    inputType: 'email' as const,
    content:
      'Urgent action required: Your account is suspended due to unusual login detected. Verify your account within 24 hours at http://paypa1-security-verify.xyz/login?redirect=https://evil-portal.top/auth&token=98213 or lose access permanently.',
  },
  {
    id: 'preset-bank-sms',
    label: 'Banking KYC SMS Scam',
    inputType: 'sms' as const,
    content:
      'ALERT: Bank account blocked! KYC verification required immediately. Click immediately to share your OTP verification code and update your payment details: https://bit.ly/kyc-update-now',
  },
  {
    id: 'preset-prize-scam',
    label: 'Reward / Prize Scam',
    inputType: 'message' as const,
    content:
      'Congratulations, you won a Free Gift voucher! Limited-time offer—claim your reward now by paying a small processing fee at http://198.51.100.42/claim?session=win99',
  },
  {
    id: 'preset-safe-url',
    label: 'Legitimate Security Resource',
    inputType: 'url' as const,
    content: 'https://www.cisa.gov/secure-our-world/recognize-and-report-phishing',
  },
];

export const DEMO_DASHBOARD_METRICS = {
  isSampleData: true,
  totalAnalyses: 1284,
  highRiskDetections: 246,
  mediumRiskDetections: 389,
  lowRiskDetections: 649,
  threatDistribution: [
    { name: 'Low Risk', value: 649, color: '#10B981' },
    { name: 'Medium Risk', value: 389, color: '#F59E0B' },
    { name: 'High Risk', value: 184, color: '#F97316' },
    { name: 'Critical', value: 62, color: '#EF4444' },
  ],
  weeklyTrend: [
    { day: 'Mon', total: 142, highRisk: 24, mediumRisk: 46 },
    { day: 'Tue', total: 178, highRisk: 31, mediumRisk: 52 },
    { day: 'Wed', total: 204, highRisk: 44, mediumRisk: 61 },
    { day: 'Thu', total: 186, highRisk: 37, mediumRisk: 58 },
    { day: 'Fri', total: 229, highRisk: 49, mediumRisk: 68 },
    { day: 'Sat', total: 165, highRisk: 29, mediumRisk: 49 },
    { day: 'Sun', total: 180, highRisk: 32, mediumRisk: 55 },
  ],
  topKeywords: [
    { keyword: 'Verify your account', count: 148 },
    { keyword: 'Urgent action required', count: 126 },
    { keyword: 'KYC verification required', count: 94 },
    { keyword: 'Update your payment details', count: 81 },
    { keyword: 'OTP verification', count: 74 },
    { keyword: 'Your account is suspended', count: 69 },
  ],
  recentAlerts: [
    {
      id: 'sample-alert-1',
      title: 'Lookalike Domain & Credential Lure (Sample)',
      preview: 'http://paypa1-security-verify.xyz/login?redirect=...',
      riskScore: 87,
      riskLevel: 'CRITICAL' as const,
      time: '12 mins ago (Sample Data)',
    },
    {
      id: 'sample-alert-2',
      title: 'Banking KYC & OTP Harvesting SMS (Sample)',
      preview: 'Bank account blocked! KYC verification required immediately...',
      riskScore: 78,
      riskLevel: 'CRITICAL' as const,
      time: '45 mins ago (Sample Data)',
    },
    {
      id: 'sample-alert-3',
      title: 'Shortened Redirect URL in Direct Message (Sample)',
      preview: 'Check this invoice link: https://bit.ly/3xSample...',
      riskScore: 42,
      riskLevel: 'MEDIUM' as const,
      time: '2 hours ago (Sample Data)',
    },
  ],
};

export const DEMO_SAMPLE_RECORDS: Array<
  Pick<
    SavedAnalysisRecord,
    'id' | 'createdAt' | 'inputType' | 'redactedPreview' | 'riskScore' | 'riskLevel' | 'classification'
  >
> = [
  {
    id: 'demo-rec-1',
    createdAt: '2026-12-06T12:15:00.000Z',
    inputType: 'email',
    redactedPreview:
      'Urgent action required: Your account is suspended. Verify your account at http://paypa1-security-verify.xyz/login...',
    riskScore: 87,
    riskLevel: 'CRITICAL',
    classification: 'Suspected Brand Impersonation & Credential Harvesting',
  },
  {
    id: 'demo-rec-2',
    createdAt: '2026-12-06T11:30:00.000Z',
    inputType: 'sms',
    redactedPreview:
      'Bank account blocked! KYC verification required immediately. Share OTP verification code...',
    riskScore: 76,
    riskLevel: 'CRITICAL',
    classification: 'Suspected Credential / OTP Harvesting Attempt',
  },
  {
    id: 'demo-rec-3',
    createdAt: '2026-12-06T10:10:00.000Z',
    inputType: 'url',
    redactedPreview: 'https://bit.ly/promo-gift-claim',
    riskScore: 34,
    riskLevel: 'MEDIUM',
    classification: 'Moderate Social Engineering / Phishing Indicators',
  },
  {
    id: 'demo-rec-4',
    createdAt: '2026-12-06T09:05:00.000Z',
    inputType: 'url',
    redactedPreview: 'https://www.cisa.gov/secure-our-world/recognize-and-report-phishing',
    riskScore: 0,
    riskLevel: 'LOW',
    classification: 'Low-Risk / No Strong Phishing Pattern Detected',
  },
];

// Supported public cybersecurity awareness stats and references (verifiable reputable agencies)
export const VERIFIED_AWARENESS_STATS = [
  {
    stat: '90%+',
    label: 'of cyberattacks start with phishing',
    source: 'CISA Secure Our World',
    detail:
      'CISA highlights phishing as one of the most common initial access vectors used to steal credentials and deliver malware.',
    url: 'https://www.cisa.gov/secure-our-world/recognize-and-report-phishing',
  },
  {
    stat: 'MFA',
    label: 'makes accounts dramatically harder to compromise',
    source: 'CISA Guidance',
    detail:
      'CISA recommends phishing-resistant multi-factor authentication (such as FIDO/WebAuthn passkeys) over SMS codes alone.',
    url: 'https://www.cisa.gov/secure-our-world/require-mfa',
  },
  {
    stat: '4 Red Flags',
    label: 'Urgency, Spoofed Links, Unusual Senders, Credential Requests',
    source: 'NCSC UK Phishing Guidance',
    detail:
      'The UK National Cyber Security Centre advises checking sender domains carefully and never rushing under artificial deadlines.',
    url: 'https://www.ncsc.gov.uk/collection/phishing-scams',
  },
];

