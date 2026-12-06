import dns from 'node:dns/promises';
import { domainToASCII, domainToUnicode } from 'node:url';
import type { DomainAnalysisResult, FindingItem } from '@/types/threat';
import {
  HIGH_ABUSE_TLDS,
  SUSPICIOUS_QUERY_PARAMS,
  TRUSTED_BRANDS,
  URL_SHORTENERS,
} from './patterns';

const URL_EXTRACT_REGEX =
  /(?:https?:\/\/|hxxps?:\/\/|www\.)[^\s<>"'`)\]]+|(?:\b[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+\b(?:\/[^\s<>"'`)\]]*)?)/gi;

const COMMON_FILE_EXTENSIONS = new Set([
  'txt',
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'png',
  'jpg',
  'jpeg',
  'gif',
  'svg',
  'csv',
  'json',
  'xml',
  'exe',
  'zip',
  'rar',
  'html',
  'js',
]);

export function extractUrlsFromText(input: string, maxUrls = 15): string[] {
  const found = new Set<string>();
  const matches = input.match(URL_EXTRACT_REGEX) ?? [];

  for (const raw of matches) {
    // Strip trailing punctuation
    const cleaned = raw
      .replace(/^hxxp/i, 'http')
      .replace(/[.,;:!?]+$/, '')
      .trim();

    if (!cleaned || cleaned.length < 4) continue;
    // Skip email addresses like user@domain.com
    const idx = input.indexOf(raw);
    if (idx > 0 && input[idx - 1] === '@') continue;

    // Skip plain file names like invoice.pdf
    const withoutPath = cleaned.replace(/^https?:\/\//i, '').split('/')[0];
    const parts = withoutPath.split('.');
    const lastPart = parts[parts.length - 1]?.toLowerCase() ?? '';
    if (
      !cleaned.startsWith('http') &&
      !cleaned.startsWith('www.') &&
      parts.length === 2 &&
      COMMON_FILE_EXTENSIONS.has(lastPart)
    ) {
      continue;
    }

    const normalized = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    try {
      const parsed = new URL(normalized);
      if (parsed.hostname && (parsed.hostname.includes('.') || /^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname))) {
        found.add(cleaned.startsWith('http') ? cleaned : normalized);
      }
    } catch {
      // Ignore unparseable tokens
    }
    if (found.size >= maxUrls) break;
  }

  return Array.from(found);
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeLeetHomoglyphs(label: string): string {
  return label
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function detectLookalikeBrand(hostname: string): DomainAnalysisResult['lookalikeTarget'] | undefined {
  const lowerHost = hostname.toLowerCase().replace(/^www\./, '');
  const parts = lowerHost.split('.');
  const rootLabel = parts.length >= 2 ? parts[parts.length - 2] : lowerHost;
  const normalizedLabel = normalizeLeetHomoglyphs(rootLabel);

  for (const brand of TRUSTED_BRANDS) {
    if (brand.officialDomains.some((d) => lowerHost === d || lowerHost.endsWith(`.${d}`))) {
      return undefined;
    }

    // Case 1: Brand name embedded as subdomain or hyphenated token (e.g. paypal-verify.xyz or paypal.com.evil.top)
    if (
      lowerHost.includes(brand.name) &&
      !brand.officialDomains.some((d) => lowerHost === d || lowerHost.endsWith(`.${d}`))
    ) {
      return {
        brand: brand.name,
        similarity: 92,
        reason: `Contains "${brand.name}" inside an unofficial domain (${lowerHost})`,
      };
    }

    // Case 2: Leet-speak or typosquatting distance <= 2 on main label
    if (normalizedLabel === brand.name && rootLabel !== brand.name) {
      return {
        brand: brand.name,
        similarity: 96,
        reason: `Homoglyph/character-substitution spoofing of "${brand.name}" (${rootLabel})`,
      };
    }

    const dist = levenshtein(rootLabel, brand.name);
    if (brand.name.length >= 5 && dist > 0 && dist <= 2) {
      const similarity = Math.round(((brand.name.length - dist) / brand.name.length) * 100);
      return {
        brand: brand.name,
        similarity,
        reason: `Misspelled lookalike of "${brand.name}" (edit distance: ${dist})`,
      };
    }
  }

  return undefined;
}

function isPrivateOrReservedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower.endsWith('.local') || lower.endsWith('.internal')) return true;
  if (/^127\.|^10\.|^192\.168\.|^169\.254\.|^0\./.test(lower)) return true;
  const match172 = /^172\.(\d+)\./.exec(lower);
  if (match172 && Number(match172[1]) >= 16 && Number(match172[1]) <= 31) return true;
  return false;
}

async function resolveDnsSafely(hostname: string): Promise<DomainAnalysisResult['dns']> {
  if (!hostname || isPrivateOrReservedHost(hostname) || /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    return {
      status: 'skipped',
      aRecords: [],
      mxRecords: [],
      txtRecords: [],
      note: 'DNS lookup skipped for IP literal or private/reserved hostname.',
    };
  }

  const withTimeout = <T,>(promise: Promise<T>, ms = 2200): Promise<T> =>
    Promise.race([
      promise,
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('DNS_TIMEOUT')), ms)),
    ]);

  try {
    const [aRes, mxRes, txtRes] = await Promise.allSettled([
      withTimeout(dns.resolve4(hostname)),
      withTimeout(dns.resolveMx(hostname)),
      withTimeout(dns.resolveTxt(hostname)),
    ]);

    const aRecords = aRes.status === 'fulfilled' ? aRes.value.slice(0, 5) : [];
    const mxRecords =
      mxRes.status === 'fulfilled'
        ? mxRes.value.slice(0, 5).map((m) => `${m.exchange} (pri ${m.priority})`)
        : [];
    const txtRecords =
      txtRes.status === 'fulfilled'
        ? txtRes.value.slice(0, 4).map((chunks) => chunks.join('').slice(0, 120))
        : [];

    if (aRecords.length === 0 && mxRecords.length === 0 && txtRecords.length === 0) {
      const firstErr = [aRes, mxRes, txtRes].find((r) => r.status === 'rejected') as
        | PromiseRejectedResult
        | undefined;
      const errMsg = firstErr?.reason instanceof Error ? firstErr.reason.message : '';
      if (errMsg.includes('DNS_TIMEOUT')) {
        return {
          status: 'timeout',
          aRecords: [],
          mxRecords: [],
          txtRecords: [],
          note: 'DNS lookup timed out or network DNS is unavailable in this environment (inconclusive).',
        };
      }
      if (errMsg.includes('ENOTFOUND') || errMsg.includes('ENODATA')) {
        return {
          status: 'nxdomain',
          aRecords: [],
          mxRecords: [],
          txtRecords: [],
          note: 'Domain did not return A/MX/TXT records (unregistered, sinkholed, or offline DNS).',
        };
      }
      return {
        status: 'error',
        aRecords: [],
        mxRecords: [],
        txtRecords: [],
        note: 'DNS records could not be resolved (inconclusive).',
      };
    }

    return {
      status: 'resolved',
      aRecords,
      mxRecords,
      txtRecords,
      note: `Resolved ${aRecords.length} A record(s), ${mxRecords.length} MX record(s), and ${txtRecords.length} TXT record(s).`,
    };
  } catch {
    return {
      status: 'error',
      aRecords: [],
      mxRecords: [],
      txtRecords: [],
      note: 'DNS query could not complete (inconclusive).',
    };
  }
}

export async function analyzeUrlAndDomain(
  rawUrl: string,
  options: { performDns?: boolean } = {}
): Promise<{ domainResult: DomainAnalysisResult; findings: FindingItem[]; score: number }> {
  const normalizedInput = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const findings: FindingItem[] = [];
  let score = 0;

  let parsed: URL;
  try {
    parsed = new URL(normalizedInput);
  } catch {
    findings.push({
      id: `url-malformed-${Buffer.from(rawUrl).toString('hex').slice(0, 8)}`,
      title: 'Malformed URL Syntax',
      description: 'Submitted link could not be parsed cleanly as a valid standard URL.',
      category: 'url_pattern',
      severity: 'medium',
      status: 'heuristic_indicator',
      evidence: rawUrl.slice(0, 80),
      points: 12,
    });
    return {
      domainResult: {
        rawUrl,
        extractedDomain: rawUrl.slice(0, 64),
        normalizedAscii: rawUrl.slice(0, 64),
        unicodeDisplay: rawUrl.slice(0, 64),
        protocol: 'unknown',
        port: null,
        pathname: '',
        queryParams: [],
        isIPAddress: false,
        isPunycode: false,
        hasHomoglyphs: false,
        isUrlShortener: false,
        suspiciousTld: false,
        subdomainDepth: 0,
        dns: {
          status: 'skipped',
          aRecords: [],
          mxRecords: [],
          txtRecords: [],
          note: 'Skipped due to malformed URL syntax.',
        },
        externalIntel: { consented: false, results: [] },
        indicatorCount: 1,
      },
      findings,
      score: 12,
    };
  }

  const rawHost = parsed.hostname;
  const normalizedAscii = domainToASCII(rawHost) || rawHost.toLowerCase();
  const unicodeDisplay = domainToUnicode(normalizedAscii) || rawHost;
  const hostParts = normalizedAscii.split('.').filter(Boolean);
  const tld = hostParts[hostParts.length - 1]?.toLowerCase() ?? '';
  const subdomainDepth = Math.max(0, hostParts.length - 2);

  const isIPAddress =
    /^\d{1,3}(\.\d{1,3}){3}$/.test(rawHost) ||
    /^0x[0-9a-f]+/i.test(rawHost) ||
    /^\d{8,10}$/.test(rawHost) ||
    rawHost.startsWith('[');
  const isPunycode = normalizedAscii.includes('xn--') || rawHost.toLowerCase().includes('xn--');
  const hasNonAscii = /[^\x00-\x7F]/.test(rawUrl) || /[^\x00-\x7F]/.test(unicodeDisplay);
  const hasHomoglyphs = isPunycode || hasNonAscii;
  const bareRoot = hostParts.slice(-2).join('.');
  const isUrlShortener = URL_SHORTENERS.has(normalizedAscii) || URL_SHORTENERS.has(bareRoot);
  const suspiciousTld = HIGH_ABUSE_TLDS.has(tld);
  const lookalikeTarget = detectLookalikeBrand(normalizedAscii);

  const addFinding = (item: FindingItem) => {
    findings.push(item);
    score += item.points;
  };

  if (isIPAddress) {
    addFinding({
      id: `url-ip-${normalizedAscii}`,
      title: 'IP-Address-Based URL',
      description: 'Uses a raw numeric/IP host instead of a registered domain name, a common evasion technique.',
      category: 'url_pattern',
      severity: 'high',
      status: 'heuristic_indicator',
      evidence: rawHost,
      points: 18,
    });
  }

  if (hasHomoglyphs) {
    addFinding({
      id: `url-idn-${normalizedAscii}`,
      title: 'Homograph / IDN Punycode Characters Detected',
      description: `Hostname uses internationalized or punycode encoding (${normalizedAscii}), which can visually mimic standard Latin domains.`,
      category: 'domain_intel',
      severity: 'high',
      status: 'heuristic_indicator',
      evidence: `${unicodeDisplay} (${normalizedAscii})`,
      points: 18,
    });
  }

  if (lookalikeTarget) {
    addFinding({
      id: `url-lookalike-${lookalikeTarget.brand}`,
      title: `Lookalike / Misspelled Domain Targeting "${lookalikeTarget.brand}"`,
      description: `${lookalikeTarget.reason}. Similarity estimate: ${lookalikeTarget.similarity}%.`,
      category: 'domain_intel',
      severity: 'high',
      status: 'heuristic_indicator',
      evidence: normalizedAscii,
      points: 22,
    });
  }

  if (isUrlShortener) {
    addFinding({
      id: `url-shortener-${normalizedAscii}`,
      title: 'URL Shortener Obfuscates Destination',
      description: 'Shortened links hide the true final destination until clicked; verify independently before opening.',
      category: 'url_pattern',
      severity: 'medium',
      status: 'heuristic_indicator',
      evidence: normalizedAscii,
      points: 11,
    });
  }

  if (subdomainDepth >= 3) {
    addFinding({
      id: `url-subdomains-${normalizedAscii}`,
      title: 'Excessive / Unusual Subdomain Depth',
      description: `Hostname contains ${subdomainDepth} subdomain levels, a pattern often used to place trusted words before an unrelated root domain.`,
      category: 'url_pattern',
      severity: 'medium',
      status: 'heuristic_indicator',
      evidence: normalizedAscii,
      points: 12,
    });
  }

  if (suspiciousTld) {
    addFinding({
      id: `url-tld-${tld}`,
      title: `High-Abuse / Misleading Domain Extension (.${tld})`,
      description: `The .${tld} TLD appears frequently in disposable or deceptive campaigns, though legitimate sites can also use it.`,
      category: 'domain_intel',
      severity: 'low',
      status: 'heuristic_indicator',
      evidence: `.${tld}`,
      points: 8,
    });
  }

  if (parsed.protocol === 'http:') {
    addFinding({
      id: `url-http-${normalizedAscii}`,
      title: 'Unencrypted HTTP Protocol',
      description: 'Link uses unencrypted HTTP instead of HTTPS. Avoid entering credentials or personal details.',
      category: 'url_pattern',
      severity: 'medium',
      status: 'heuristic_indicator',
      evidence: 'http://',
      points: 10,
    });
  }

  if (parsed.username || parsed.password || rawUrl.includes('@')) {
    addFinding({
      id: `url-userinfo-${normalizedAscii}`,
      title: 'URL Credential / "@" Redirection Trick',
      description: 'Contains "@" userinfo syntax before the actual host, which can mislead users about which domain loads.',
      category: 'url_pattern',
      severity: 'high',
      status: 'heuristic_indicator',
      evidence: rawUrl.slice(0, 70),
      points: 20,
    });
  }

  const queryParams: DomainAnalysisResult['queryParams'] = [];
  let hasSuspiciousParam = false;
  let hasRedirectPattern = false;

  parsed.searchParams.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    const isSuspiciousKey = SUSPICIOUS_QUERY_PARAMS.has(lowerKey);
    const valueContainsUrl = /https?:\/\/|%2f%2f|^\/\//i.test(value);
    if (isSuspiciousKey) hasSuspiciousParam = true;
    if (valueContainsUrl) hasRedirectPattern = true;
    queryParams.push({
      key,
      valuePreview: value.length > 36 ? `${value.slice(0, 36)}…` : value,
      suspicious: isSuspiciousKey || valueContainsUrl,
    });
  });

  if (hasSuspiciousParam) {
    addFinding({
      id: `url-params-${normalizedAscii}`,
      title: 'Suspicious Query Parameters Detected',
      description: 'URL passes session, redirect, verification, or token-style query parameters.',
      category: 'url_pattern',
      severity: 'medium',
      status: 'heuristic_indicator',
      evidence: queryParams
        .filter((q) => q.suspicious)
        .map((q) => q.key)
        .join(', '),
      points: 10,
    });
  }

  if (hasRedirectPattern || parsed.pathname.includes('//')) {
    addFinding({
      id: `url-redirect-${normalizedAscii}`,
      title: 'URL Redirection Pattern',
      description: 'Embedded redirect target or double-slash path forwarding detected inside the URL.',
      category: 'url_pattern',
      severity: 'medium',
      status: 'heuristic_indicator',
      evidence: parsed.search.slice(0, 70) || parsed.pathname.slice(0, 70),
      points: 12,
    });
  }

  const encodedMatches = rawUrl.match(/%[0-9a-fA-F]{2}/g) ?? [];
  if (encodedMatches.length >= 4 || /%25[0-9a-fA-F]{2}/.test(rawUrl)) {
    addFinding({
      id: `url-encoded-${normalizedAscii}`,
      title: 'Heavy or Double URL Percent-Encoding',
      description: `Found ${encodedMatches.length} percent-encoded sequences, which can obscure payloads or redirect destinations.`,
      category: 'url_pattern',
      severity: 'medium',
      status: 'heuristic_indicator',
      evidence: `${encodedMatches.length} encoded sequences`,
      points: 10,
    });
  }

  const specialCharCount = (rawHost.match(/[-_]/g) ?? []).length;
  if (specialCharCount >= 3 || rawUrl.length > 130) {
    addFinding({
      id: `url-special-${normalizedAscii}`,
      title: 'Excessive Special Characters or Abnormal URL Length',
      description: `Domain hyphens/underscores (${specialCharCount}) or total URL length (${rawUrl.length} chars) exceed typical clean URL baselines.`,
      category: 'url_pattern',
      severity: 'low',
      status: 'heuristic_indicator',
      evidence: `${rawUrl.length} chars, ${specialCharCount} separators in host`,
      points: 7,
    });
  }

  const dnsResult =
    options.performDns !== false
      ? await resolveDnsSafely(normalizedAscii)
      : {
          status: 'skipped' as const,
          aRecords: [],
          mxRecords: [],
          txtRecords: [],
          note: 'DNS inspection disabled for this request.',
        };

  return {
    domainResult: {
      rawUrl,
      extractedDomain: normalizedAscii,
      normalizedAscii,
      unicodeDisplay,
      protocol: parsed.protocol.replace(':', ''),
      port: parsed.port || null,
      pathname: parsed.pathname || '/',
      queryParams: queryParams.slice(0, 12),
      isIPAddress,
      isPunycode,
      hasHomoglyphs,
      isUrlShortener,
      suspiciousTld,
      subdomainDepth,
      lookalikeTarget,
      dns: dnsResult,
      externalIntel: {
        consented: false,
        results: [],
      },
      indicatorCount: findings.length,
    },
    findings,
    score: Math.min(score, 60),
  };
}

