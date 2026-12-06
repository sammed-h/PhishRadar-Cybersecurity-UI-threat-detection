import crypto from 'node:crypto';
import type {
  AnalysisReport,
  AnalyzeRequestPayload,
  DomainAnalysisResult,
  FindingItem,
  RiskLevel,
} from '@/types/threat';
import { redactSensitiveContent } from '@/lib/security/logger';
import { analyzeUrlAndDomain, extractUrlsFromText } from './domain-intel';
import { queryExternalThreatIntel, runOptionalAIContextAnalysis } from './external-intel';
import { detectHighRiskKeywords, detectPhishingIndicators } from './patterns';

function computeRiskLevel(score: number): RiskLevel {
  if (score >= 75) return 'CRITICAL';
  if (score >= 50) return 'HIGH';
  if (score >= 25) return 'MEDIUM';
  return 'LOW';
}

function classifyThreat(
  riskScore: number,
  findings: FindingItem[],
  domainAnalyses: DomainAnalysisResult[]
): string {
  const hasVerifiedFlag = findings.some((f) => f.status === 'verified_threat_intel');
  if (hasVerifiedFlag) return 'Verified External Threat Intelligence Match';

  const hasCredential = findings.some(
    (f) => f.id.includes('credential') || f.id.includes('otp') || f.id.includes('password')
  );
  const hasLookalike = domainAnalyses.some((d) => Boolean(d.lookalikeTarget) || d.hasHomoglyphs);
  const hasFinancial = findings.some(
    (f) => f.id.includes('payment') || f.id.includes('financial') || f.id.includes('bank')
  );

  if (riskScore < 25) return 'Low-Risk / No Strong Phishing Pattern Detected';
  if (hasLookalike && hasCredential) return 'Suspected Brand Impersonation & Credential Harvesting';
  if (hasLookalike) return 'Deceptive Lookalike / Homograph Domain Pattern';
  if (hasCredential) return 'Suspected Credential / OTP Harvesting Attempt';
  if (hasFinancial) return 'Suspected Financial Fraud / Payment Lure';
  if (domainAnalyses.length > 0 && riskScore >= 50) return 'High-Risk Suspicious URL & Social Engineering';
  return 'Moderate Social Engineering / Phishing Indicators';
}

function buildRecommendations(
  riskLevel: RiskLevel,
  domainAnalyses: DomainAnalysisResult[],
  findings: FindingItem[]
): string[] {
  const recs: string[] = [];

  if (riskLevel === 'CRITICAL' || riskLevel === 'HIGH') {
    recs.push(
      'Do not click links, download attachments, or enter passwords, OTPs, or payment details until independently verified.'
    );
    recs.push(
      'Navigate directly to the official organization website by typing its known address or using a trusted bookmark.'
    );
  } else if (riskLevel === 'MEDIUM') {
    recs.push(
      'Verify the sender through a separate trusted channel (official app, verified phone number, or known contact) before acting.'
    );
  } else {
    recs.push(
      'No strong threat indicators were detected locally, but remain cautious with unexpected links or credential prompts.'
    );
  }

  if (domainAnalyses.some((d) => d.isUrlShortener)) {
    recs.push('Avoid opening shortened URLs from unsolicited senders; inspect the final destination first.');
  }
  if (domainAnalyses.some((d) => d.protocol === 'http')) {
    recs.push('Do not submit sensitive data on unencrypted HTTP pages.');
  }
  if (findings.some((f) => f.id.includes('otp'))) {
    recs.push('Never share one-time passwords (OTPs) or 2FA codes with anyone, including claimed support staff.');
  }
  if (findings.some((f) => f.id.includes('attachment'))) {
    recs.push('Do not open unexpected scripts, archives, or macro-enabled documents; scan files in an isolated sandbox.');
  }

  recs.push(
    'If this targeted a workplace account, report it to your IT security / SOC team and enable phishing-resistant MFA.'
  );
  return recs;
}

export async function analyzeThreatContent(
  payload: AnalyzeRequestPayload
): Promise<AnalysisReport> {
  const rawContent = payload.content.trim();
  const inputType = payload.inputType;
  const emailMeta = payload.emailMetadata;

  // Combine email metadata safely if provided
  const combinedText = [
    emailMeta?.subject ? `Subject: ${emailMeta.subject}` : '',
    emailMeta?.senderEmail ? `From: ${emailMeta.senderEmail}` : '',
    emailMeta?.replyToEmail ? `Reply-To: ${emailMeta.replyToEmail}` : '',
    emailMeta?.attachmentNames ? `Attachments: ${emailMeta.attachmentNames}` : '',
    rawContent,
  ]
    .filter(Boolean)
    .join('\n');

  const extractedUrls = extractUrlsFromText(combinedText);
  const domainResults: DomainAnalysisResult[] = [];
  const urlFindings: FindingItem[] = [];
  let urlScoreMax = 0;

  for (const url of extractedUrls.slice(0, 6)) {
    const res = await analyzeUrlAndDomain(url, { performDns: true });
    domainResults.push(res.domainResult);
    urlFindings.push(...res.findings);
    if (res.score > urlScoreMax) urlScoreMax = res.score;
  }

  // Deduplicate URL findings by id
  const uniqueUrlFindings = Array.from(
    new Map(urlFindings.map((f) => [f.id, f])).values()
  );

  // Keyword detection
  const keywordResult = detectHighRiskKeywords(combinedText);

  // Phishing indicators
  const extractedDomains = domainResults.map((d) => d.extractedDomain);
  const phishingResult = detectPhishingIndicators(combinedText, extractedDomains);

  // Email-specific sender mismatch check
  const extraEmailFindings: FindingItem[] = [];
  let emailBonusScore = 0;
  if (inputType === 'email' && emailMeta?.senderEmail && emailMeta?.replyToEmail) {
    const senderDomain = emailMeta.senderEmail.split('@')[1]?.toLowerCase();
    const replyDomain = emailMeta.replyToEmail.split('@')[1]?.toLowerCase();
    if (senderDomain && replyDomain && senderDomain !== replyDomain) {
      emailBonusScore += 14;
      extraEmailFindings.push({
        id: 'email-replyto-mismatch',
        title: 'Sender and Reply-To Domain Mismatch',
        description: `From domain (${senderDomain}) differs from Reply-To domain (${replyDomain}), a common spoofing/BEC signal.`,
        category: 'phishing_indicator',
        severity: 'high',
        status: 'heuristic_indicator',
        evidence: `${senderDomain} -> ${replyDomain}`,
        points: 14,
      });
    }
  }

  // External Threat Intelligence (ONLY when consented)
  const externalIntelResults = await queryExternalThreatIntel(
    extractedUrls,
    Boolean(payload.externalIntelConsent)
  );
  for (const d of domainResults) {
    d.externalIntel = {
      consented: Boolean(payload.externalIntelConsent),
      results: externalIntelResults,
    };
  }

  const externalFindings: FindingItem[] = [];
  let externalVerifiedScore = 0;
  for (const ext of externalIntelResults) {
    if (ext.status === 'flagged') {
      externalVerifiedScore += 35;
      externalFindings.push({
        id: `ext-flagged-${ext.provider.toLowerCase().replace(/\s+/g, '-')}`,
        title: `Verified Threat Intel Match (${ext.provider})`,
        description: ext.summary,
        category: 'external_intel',
        severity: 'critical',
        status: 'verified_threat_intel',
        evidence: ext.provider,
        points: 35,
      });
    } else if (ext.status === 'inconclusive' || ext.status === 'error') {
      externalFindings.push({
        id: `ext-inconclusive-${ext.provider.toLowerCase().replace(/\s+/g, '-')}`,
        title: `External Intel Inconclusive (${ext.provider})`,
        description: ext.summary,
        category: 'external_intel',
        severity: 'low',
        status: 'inconclusive',
        points: 0,
      });
    }
  }

  // Optional AI contextual analysis
  const aiAnalysis = await runOptionalAIContextAnalysis(
    combinedText,
    inputType,
    Boolean(payload.aiAnalysisConsent)
  );

  // Calibrated heuristic combination:
  // Rule: Never claim a URL is malicious from a single weak characteristic.
  const allPositiveHeuristicFindings = [
    ...uniqueUrlFindings,
    ...keywordResult.findings,
    ...phishingResult.findings,
    ...extraEmailFindings,
  ].filter((f) => f.points > 0);

  let rawCombined =
    urlScoreMax +
    keywordResult.totalScore +
    phishingResult.totalScore +
    emailBonusScore +
    externalVerifiedScore;

  if (aiAnalysis.enabled && typeof aiAnalysis.estimatedLikelihood === 'number') {
    rawCombined = Math.round(rawCombined * 0.8 + aiAnalysis.estimatedLikelihood * 0.25);
  }

  // Guardrail: if only 1 non-critical heuristic finding exists and no verified threat intel match,
  // cap score at 38 (MEDIUM) so a single weak characteristic never triggers HIGH/CRITICAL alone.
  if (allPositiveHeuristicFindings.length <= 1 && externalVerifiedScore === 0) {
    rawCombined = Math.min(rawCombined, 38);
  }

  const riskScore = Math.max(0, Math.min(100, Math.round(rawCombined)));
  const riskLevel = computeRiskLevel(riskScore);

  const phishingProbabilityEstimate = Math.max(
    0,
    Math.min(
      98,
      Math.round(
        externalVerifiedScore > 0
          ? Math.max(riskScore, 88)
          : riskScore * 0.92 + (allPositiveHeuristicFindings.length >= 3 ? 6 : 0)
      )
    )
  );

  const allFindings = [
    ...externalFindings,
    ...uniqueUrlFindings,
    ...keywordResult.findings,
    ...phishingResult.findings,
    ...extraEmailFindings,
  ];

  const classification = classifyThreat(riskScore, allFindings, domainResults);
  const recommendations = buildRecommendations(riskLevel, domainResults, allFindings);

  const explanationParts: string[] = [];
  if (allPositiveHeuristicFindings.length === 0 && externalVerifiedScore === 0) {
    explanationParts.push(
      'Local pattern, URL structure, and keyword scanners did not detect strong phishing or social-engineering indicators in the submitted content.'
    );
  } else {
    explanationParts.push(
      `Analysis identified ${allPositiveHeuristicFindings.length} heuristic indicator(s)` +
        (externalVerifiedScore > 0
          ? ' along with verified external threat-intelligence match(es).'
          : ' across URL structure, domain traits, high-risk keywords, and social-engineering patterns.')
    );
  }

  if (allPositiveHeuristicFindings.length === 1 && externalVerifiedScore === 0) {
    explanationParts.push(
      'Because only a single heuristic characteristic was detected without corroborating indicators or verified threat-intel hits, the risk score is capped and should not be treated as a confirmed malicious verdict.'
    );
  }

  if (aiAnalysis.enabled && aiAnalysis.summary) {
    explanationParts.push(`Contextual AI note: ${aiAnalysis.summary}`);
  }

  const riskBreakdown = [
    { category: 'URL & Domain Patterns', score: Math.min(40, urlScoreMax), maxScore: 40 },
    { category: 'High-Risk Keywords', score: Math.min(30, keywordResult.totalScore), maxScore: 30 },
    {
      category: 'Phishing & Social Tactics',
      score: Math.min(30, phishingResult.totalScore + emailBonusScore),
      maxScore: 30,
    },
    {
      category: 'Verified Threat Intel',
      score: Math.min(35, externalVerifiedScore),
      maxScore: 35,
    },
  ];

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    inputType,
    redactedPreview: redactSensitiveContent(rawContent),
    contentLength: rawContent.length,
    riskScore,
    riskLevel,
    phishingProbabilityEstimate,
    classification,
    detectedKeywords: keywordResult.matches,
    urlPatterns: uniqueUrlFindings,
    phishingIndicators: [...phishingResult.findings, ...extraEmailFindings],
    domainAnalyses: domainResults,
    findings: allFindings,
    riskBreakdown,
    explanation: explanationParts.join(' '),
    recommendations,
    aiAnalysis,
    limitations: [
      'Heuristic risk scores and probability estimates are decision-support signals, not confirmed malware verdicts.',
      'Submitted URLs are never visited, rendered, or executed by CyberShield AI.',
      payload.externalIntelConsent
        ? 'External threat intelligence results depend on server API configuration and network availability.'
        : 'External threat intelligence APIs were not queried because external lookup consent was not enabled.',
    ],
    isHeuristicOnly: externalVerifiedScore === 0,
  };
}

