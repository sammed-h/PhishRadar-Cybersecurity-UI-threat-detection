import type { DetectedKeywordMatch, FindingItem } from '@/types/threat';

export interface KeywordRule {
  phrase: string;
  regex: RegExp;
  category: DetectedKeywordMatch['category'];
  severity: DetectedKeywordMatch['severity'];
  points: number;
}

export const HIGH_RISK_KEYWORD_RULES: KeywordRule[] = [
  {
    phrase: 'Verify your account',
    regex: /\bverify\s+(?:your\s+)?(?:account|identity|profile|email|details)\b/gi,
    category: 'credential',
    severity: 'high',
    points: 14,
  },
  {
    phrase: 'Urgent action required',
    regex: /\burgent\s+(?:action|attention|response|update)\s+required\b/gi,
    category: 'urgency',
    severity: 'high',
    points: 14,
  },
  {
    phrase: 'Your account is suspended',
    regex: /\b(?:your\s+)?account\s+(?:is|has\s+been|will\s+be)\s+(?:suspended|locked|restricted|disabled|terminated|frozen)\b/gi,
    category: 'urgency',
    severity: 'high',
    points: 16,
  },
  {
    phrase: 'Claim your reward',
    regex: /\bclaim\s+(?:your\s+)?(?:reward|prize|bonus|cashback|gift)\b/gi,
    category: 'reward',
    severity: 'high',
    points: 14,
  },
  {
    phrase: 'Congratulations, you won',
    regex: /\bcongratulations[,!\s]+you(?:\s+have)?\s+won\b/gi,
    category: 'reward',
    severity: 'high',
    points: 15,
  },
  {
    phrase: 'Update your payment details',
    regex: /\bupdate\s+(?:your\s+)?(?:payment|billing|card|bank)\s+(?:details|information|method)\b/gi,
    category: 'financial',
    severity: 'high',
    points: 16,
  },
  {
    phrase: 'Bank account blocked',
    regex: /\bbank\s+account\s+(?:blocked|frozen|suspended|on\s+hold)\b/gi,
    category: 'financial',
    severity: 'high',
    points: 16,
  },
  {
    phrase: 'KYC verification required',
    regex: /\bkyc\s+(?:verification|update|pending|required|expired)\b/gi,
    category: 'credential',
    severity: 'high',
    points: 15,
  },
  {
    phrase: 'Click immediately',
    regex: /\b(?:click|act|respond|verify)\s+(?:immediately|now|within\s+\d+\s+(?:hours?|mins?|minutes?))\b/gi,
    category: 'urgency',
    severity: 'medium',
    points: 11,
  },
  {
    phrase: 'Password expired',
    regex: /\b(?:your\s+)?password\s+(?:has\s+)?(?:expired|compromised|reset\s+required)\b/gi,
    category: 'credential',
    severity: 'high',
    points: 14,
  },
  {
    phrase: 'OTP verification',
    regex: /\b(?:otp|one[- ]time\s+password|2fa\s+code|verification\s+code)\b/gi,
    category: 'otp',
    severity: 'medium',
    points: 10,
  },
  {
    phrase: 'Free gift',
    regex: /\bfree\s+(?:gift|iphone|crypto|voucher|trial\s+reward)\b/gi,
    category: 'reward',
    severity: 'medium',
    points: 11,
  },
  {
    phrase: 'Limited-time offer',
    regex: /\blimited[- ]time\s+(?:offer|deal|exclusive)\b/gi,
    category: 'reward',
    severity: 'low',
    points: 6,
  },
  {
    phrase: 'Unusual login detected',
    regex: /\b(?:unusual|suspicious|unauthorized)\s+(?:login|sign[- ]in|activity|access)\s+(?:detected|attempt)\b/gi,
    category: 'impersonation',
    severity: 'high',
    points: 14,
  },
];

export const TRUSTED_BRANDS: Array<{ name: string; officialDomains: string[] }> = [
  { name: 'paypal', officialDomains: ['paypal.com'] },
  { name: 'google', officialDomains: ['google.com', 'accounts.google.com', 'gmail.com'] },
  { name: 'microsoft', officialDomains: ['microsoft.com', 'live.com', 'office.com', 'outlook.com'] },
  { name: 'apple', officialDomains: ['apple.com', 'icloud.com'] },
  { name: 'amazon', officialDomains: ['amazon.com', 'amazon.in', 'amazon.co.uk'] },
  { name: 'netflix', officialDomains: ['netflix.com'] },
  { name: 'meta', officialDomains: ['meta.com', 'facebook.com', 'instagram.com', 'whatsapp.com'] },
  { name: 'facebook', officialDomains: ['facebook.com'] },
  { name: 'instagram', officialDomains: ['instagram.com'] },
  { name: 'whatsapp', officialDomains: ['whatsapp.com'] },
  { name: 'chase', officialDomains: ['chase.com'] },
  { name: 'bankofamerica', officialDomains: ['bankofamerica.com'] },
  { name: 'wellsfargo', officialDomains: ['wellsfargo.com'] },
  { name: 'citibank', officialDomains: ['citi.com', 'citibank.com'] },
  { name: 'coinbase', officialDomains: ['coinbase.com'] },
  { name: 'binance', officialDomains: ['binance.com'] },
  { name: 'stripe', officialDomains: ['stripe.com'] },
  { name: 'github', officialDomains: ['github.com'] },
  { name: 'linkedin', officialDomains: ['linkedin.com'] },
  { name: 'dhl', officialDomains: ['dhl.com'] },
  { name: 'fedex', officialDomains: ['fedex.com'] },
  { name: 'usps', officialDomains: ['usps.com'] },
  { name: 'steam', officialDomains: ['steampowered.com', 'steamcommunity.com'] },
  { name: 'discord', officialDomains: ['discord.com'] },
  { name: 'dropbox', officialDomains: ['dropbox.com'] },
  { name: 'adobe', officialDomains: ['adobe.com'] },
  { name: 'sbi', officialDomains: ['onlinesbi.sbi', 'sbi.co.in'] },
  { name: 'hdfc', officialDomains: ['hdfcbank.com'] },
  { name: 'icici', officialDomains: ['icicibank.com'] },
];

export const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rebrand.ly',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
  's.id',
  'lnkd.in',
  'adf.ly',
  'v.gd',
  'short.io',
]);

export const HIGH_ABUSE_TLDS = new Set([
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'xyz',
  'top',
  'click',
  'zip',
  'mov',
  'icu',
  'buzz',
  'work',
  'rest',
  'loan',
  'cam',
  'surf',
  'support',
  'quest',
]);

export const SUSPICIOUS_QUERY_PARAMS = new Set([
  'redirect',
  'redir',
  'next',
  'url',
  'return',
  'returnurl',
  'return_url',
  'continue',
  'dest',
  'destination',
  'token',
  'session',
  'sessionid',
  'sid',
  'auth',
  'otp',
  'login',
  'verify',
  'account',
  'cmd',
  'passwd',
  'password',
]);

export function detectHighRiskKeywords(text: string): {
  matches: DetectedKeywordMatch[];
  findings: FindingItem[];
  totalScore: number;
} {
  const matches: DetectedKeywordMatch[] = [];
  const findings: FindingItem[] = [];
  let rawScore = 0;

  for (const rule of HIGH_RISK_KEYWORD_RULES) {
    const regex = new RegExp(rule.regex.source, rule.regex.flags);
    const positions: Array<{ start: number; end: number }> = [];
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      positions.push({ start: match.index, end: match.index + match[0].length });
      if (positions.length > 20) break;
    }

    if (positions.length > 0) {
      matches.push({
        keyword: rule.phrase,
        category: rule.category,
        count: positions.length,
        severity: rule.severity,
        positions,
      });

      const points = Math.min(rule.points + (positions.length - 1) * 2, rule.points + 6);
      rawScore += points;

      findings.push({
        id: `kw-${rule.phrase.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        title: `High-Risk Keyword Pattern: "${rule.phrase}"`,
        description: `Detected ${positions.length} occurrence(s) of "${rule.phrase}"-style ${rule.category} phrasing commonly seen in phishing or social engineering lures.`,
        category: 'keyword',
        severity: rule.severity,
        status: 'heuristic_indicator',
        evidence: text.slice(positions[0].start, positions[0].end),
        points,
      });
    }
  }

  return {
    matches,
    findings,
    totalScore: Math.min(rawScore, 40),
  };
}

interface PhishingIndicatorRule {
  id: string;
  title: string;
  description: string;
  regex: RegExp;
  severity: FindingItem['severity'];
  points: number;
}

const PHISHING_INDICATOR_RULES: PhishingIndicatorRule[] = [
  {
    id: 'ind-urgency-deadline',
    title: 'Urgency & Pressure Tactics',
    description: 'Uses countdowns, deadlines, or threat of imminent account loss to rush decision-making.',
    regex: /\b(?:within\s+(?:24|48|12)\s+hours?|immediately|final\s+(?:notice|warning)|avoid\s+suspension|last\s+chance|expires?\s+today|act\s+now)\b/i,
    severity: 'high',
    points: 12,
  },
  {
    id: 'ind-credential-harvesting',
    title: 'Credential Harvesting Language',
    description: 'Requests sensitive authentication data such as passwords, PINs, SSN, or full card numbers.',
    regex: /\b(?:enter\s+(?:your\s+)?(?:password|pin|passcode|credentials)|confirm\s+(?:your\s+)?(?:ssn|social\s+security|cvv|card\s+number)|sign\s+in\s+to\s+verify|log\s*in\s+below)\b/i,
    severity: 'high',
    points: 16,
  },
  {
    id: 'ind-unexpected-otp',
    title: 'Unexpected OTP / Verification Code Request',
    description: 'Prompts recipient to share, reply with, or enter a one-time verification code.',
    regex: /\b(?:share|send|reply\s+with|provide|enter)\s+(?:your\s+)?(?:otp|6[- ]digit\s+code|verification\s+code|2fa)\b/i,
    severity: 'high',
    points: 15,
  },
  {
    id: 'ind-fake-payment',
    title: 'Fake Payment / Billing Failure Lure',
    description: 'Mentions unpaid invoices, failed billing, wire transfers, crypto transfers, or gift card payments.',
    regex: /\b(?:billing\s+(?:issue|failed|suspended)|overdue\s+invoice|wire\s+transfer|gift\s+card\s+payment|processing\s+fee|customs\s+fee|refund\s+pending|crypto\s+wallet)\b/i,
    severity: 'high',
    points: 13,
  },
  {
    id: 'ind-suspicious-attachment',
    title: 'Suspicious Attachment Reference',
    description: 'References executable, script, macro-enabled, or archive file types frequently used to deliver malware.',
    regex: /\b[\w-]+\.(?:exe|scr|bat|cmd|vbs|js|iso|img|docm|xlsm|zip|rar|html)\b|\b(?:open|download|review)\s+(?:the\s+)?attached\s+(?:invoice|document|receipt|form)\b/i,
    severity: 'high',
    points: 14,
  },
  {
    id: 'ind-fake-support',
    title: 'Fake Customer Support / Helpdesk Pattern',
    description: 'Mimics technical support, fraud prevention desk, or asks to call an unverified support number.',
    regex: /\b(?:customer\s+support\s+team|fraud\s+department|security\s+helpdesk|call\s+(?:us\s+)?(?:at|immediately)\s+\+?\d[\d\s()-]{6,}|ticket\s*#\s*\d{4,})\b/i,
    severity: 'medium',
    points: 10,
  },
  {
    id: 'ind-financial-fraud',
    title: 'Financial Fraud / Prize Scam Pattern',
    description: 'Promises unsolicited winnings, inheritance payouts, tax refunds, or guaranteed investment returns.',
    regex: /\b(?:lottery|jackpot|unclaimed\s+funds|tax\s+refund|guaranteed\s+returns?|double\s+your\s+(?:bitcoin|crypto|money)|inheritance\s+fund)\b/i,
    severity: 'high',
    points: 15,
  },
];

export function detectPhishingIndicators(
  text: string,
  extractedDomains: string[]
): { findings: FindingItem[]; totalScore: number } {
  const findings: FindingItem[] = [];
  let totalScore = 0;

  for (const rule of PHISHING_INDICATOR_RULES) {
    const match = rule.regex.exec(text);
    if (match) {
      totalScore += rule.points;
      findings.push({
        id: rule.id,
        title: rule.title,
        description: rule.description,
        category: 'phishing_indicator',
        severity: rule.severity,
        status: 'heuristic_indicator',
        evidence: match[0],
        points: rule.points,
      });
    }
  }

  // Brand impersonation check: mentions a trusted brand in text, while extracted domains do not match official domains
  const lower = text.toLowerCase();
  for (const brand of TRUSTED_BRANDS) {
    if (new RegExp(`\\b${brand.name}\\b`, 'i').test(lower) && extractedDomains.length > 0) {
      const hasOfficial = extractedDomains.some((d) =>
        brand.officialDomains.some((official) => d === official || d.endsWith(`.${official}`))
      );
      if (!hasOfficial) {
        const points = 15;
        totalScore += points;
        findings.push({
          id: `ind-brand-impersonation-${brand.name}`,
          title: `Potential Brand Impersonation (${brand.name.toUpperCase()})`,
          description: `Content references "${brand.name}", but linked domain(s) (${extractedDomains.join(', ')}) do not match known official domains (${brand.officialDomains.join(', ')}).`,
          category: 'phishing_indicator',
          severity: 'high',
          status: 'heuristic_indicator',
          evidence: extractedDomains.join(', '),
          points,
        });
        break;
      }
    }
  }

  return { findings, totalScore: Math.min(totalScore, 45) };
}

