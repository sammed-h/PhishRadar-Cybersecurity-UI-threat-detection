/**
 * Privacy-conscious redaction and server-side security event logging.
 * Never logs raw credentials, OTPs, full URLs with tokens, or sensitive user payloads.
 */

export function redactSensitiveContent(input: string, maxLength = 220): string {
  let redacted = input
    // Mask email addresses partially
    .replace(
      /([a-zA-Z0-9._%+-]{1,2})[a-zA-Z0-9._%+-]*(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
      '$1***$2'
    )
    // Mask long token-like query values
    .replace(
      /((?:token|session|auth|key|code|otp|password|pwd|secret|sid)=)([^&\s]+)/gi,
      '$1[REDACTED]'
    )
    // Mask potential credit card or long account numbers (12-19 digits)
    .replace(/\b(?:\d[ -]*?){12,19}\b/g, '[REDACTED_NUMBER]')
    // Mask standalone 4-8 digit OTP-like codes near otp/code keywords
    .replace(
      /\b((?:otp|code|pin|verification)\s*(?:is|:)?\s*)\d{4,8}\b/gi,
      '$1[REDACTED_CODE]'
    );

  redacted = redacted.replace(/\s+/g, ' ').trim();
  if (redacted.length > maxLength) {
    return `${redacted.slice(0, maxLength)}…`;
  }
  return redacted;
}

export function logSecurityEvent(
  event: string,
  meta: Record<string, string | number | boolean | undefined>
): void {
  const safeMeta = Object.fromEntries(
    Object.entries(meta).filter(([, value]) => value !== undefined)
  );
  console.info(
    JSON.stringify({
      ts: new Date().toISOString(),
      service: 'cybershield-ai',
      event,
      ...safeMeta,
    })
  );
}

