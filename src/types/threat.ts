export type InputType = 'url' | 'text' | 'email' | 'sms' | 'message';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type FindingCategory =
  | 'url_pattern'
  | 'keyword'
  | 'phishing_indicator'
  | 'domain_intel'
  | 'ai_context'
  | 'external_intel';

export type VerificationStatus =
  | 'heuristic_indicator'
  | 'verified_threat_intel'
  | 'inconclusive';

export interface FindingItem {
  id: string;
  title: string;
  description: string;
  category: FindingCategory;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: VerificationStatus;
  evidence?: string;
  points: number;
}

export interface DetectedKeywordMatch {
  keyword: string;
  category: 'urgency' | 'credential' | 'financial' | 'reward' | 'impersonation' | 'otp';
  count: number;
  severity: 'low' | 'medium' | 'high';
  positions: Array<{ start: number; end: number }>;
}

export interface ExternalIntelResult {
  provider: 'Google Safe Browsing' | 'VirusTotal' | 'URLhaus';
  status: 'clean' | 'flagged' | 'not_configured' | 'not_consented' | 'error' | 'inconclusive';
  summary: string;
  details?: string;
  checkedAt?: string;
}

export interface DomainAnalysisResult {
  rawUrl: string;
  extractedDomain: string;
  normalizedAscii: string;
  unicodeDisplay: string;
  protocol: string;
  port: string | null;
  pathname: string;
  queryParams: Array<{ key: string; valuePreview: string; suspicious: boolean }>;
  isIPAddress: boolean;
  isPunycode: boolean;
  hasHomoglyphs: boolean;
  isUrlShortener: boolean;
  suspiciousTld: boolean;
  subdomainDepth: number;
  lookalikeTarget?: {
    brand: string;
    similarity: number;
    reason: string;
  };
  dns: {
    status: 'resolved' | 'nxdomain' | 'timeout' | 'skipped' | 'error';
    aRecords: string[];
    mxRecords: string[];
    txtRecords: string[];
    note: string;
  };
  externalIntel: {
    consented: boolean;
    results: ExternalIntelResult[];
  };
  indicatorCount: number;
}

export interface RiskBreakdownItem {
  category: string;
  score: number;
  maxScore: number;
}

export interface AIContextAnalysis {
  enabled: boolean;
  provider?: string;
  summary?: string;
  tactics?: string[];
  estimatedLikelihood?: number;
  note: string;
}

export interface AnalysisReport {
  id: string;
  createdAt: string;
  inputType: InputType;
  redactedPreview: string;
  contentLength: number;
  riskScore: number;
  riskLevel: RiskLevel;
  phishingProbabilityEstimate: number;
  classification: string;
  detectedKeywords: DetectedKeywordMatch[];
  urlPatterns: FindingItem[];
  phishingIndicators: FindingItem[];
  domainAnalyses: DomainAnalysisResult[];
  findings: FindingItem[];
  riskBreakdown: RiskBreakdownItem[];
  explanation: string;
  recommendations: string[];
  aiAnalysis: AIContextAnalysis;
  limitations: string[];
  isDemo?: boolean;
  isHeuristicOnly: boolean;
}

export interface BulkUrlResultItem {
  url: string;
  domain: string;
  riskScore: number;
  riskLevel: RiskLevel;
  classification: string;
  indicatorCount: number;
  topFinding: string;
  report: AnalysisReport;
}

export interface EmailAnalysisMetadata {
  senderEmail?: string;
  replyToEmail?: string;
  subject?: string;
  attachmentNames?: string;
}

export interface AnalyzeRequestPayload {
  content: string;
  inputType: InputType;
  externalIntelConsent?: boolean;
  aiAnalysisConsent?: boolean;
  saveToHistory?: boolean;
  emailMetadata?: EmailAnalysisMetadata;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'analyst' | 'member';
  createdAt: string;
  preferences: {
    defaultExternalIntelConsent: boolean;
    defaultAiAnalysisConsent: boolean;
    redactSensitiveInExports: boolean;
  };
}

export interface SavedAnalysisRecord {
  id: string;
  userId: string;
  createdAt: string;
  inputType: InputType;
  redactedPreview: string;
  riskScore: number;
  riskLevel: RiskLevel;
  classification: string;
  report: AnalysisReport;
}

