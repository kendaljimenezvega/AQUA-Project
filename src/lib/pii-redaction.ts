/**
 * PII (Personally Identifiable Information) Redaction Utility
 *
 * Detects and redacts sensitive information from text to comply with US10 privacy requirements.
 * Replaces detected PII with [REDACTED] placeholder.
 */

/**
 * Patterns for detecting PII
 */
const PII_PATTERNS = {
  // Email addresses
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,

  // Phone numbers (various formats)
  phone: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\d{3}-\d{3}-\d{4}|\d{10}/g,

  // Social Security Numbers (SSN)
  ssn: /\b\d{3}-\d{2}-\d{4}\b|\b\d{9}\b/g,

  // Credit card numbers (16 digits, may have spaces or dashes)
  creditCard: /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g,

  // Account numbers (8-20 digits, may have spaces or dashes)
  accountNumber: /\b\d{4}[-\s]?\d{4}[-\s]?\d{4,12}\b/g,

  // IP addresses
  ipAddress: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g,

  // URLs (may contain sensitive info)
  url: /https?:\/\/[^\s]+/g,

  // Dates that might be birth dates (MM/DD/YYYY or YYYY-MM-DD)
  // More specific patterns can be added if needed
  date: /\b\d{1,2}\/\d{1,2}\/\d{4}\b|\b\d{4}-\d{2}-\d{2}\b/g,
};

/**
 * Redacts PII from a given text string
 * @param text - The text to redact
 * @returns The text with PII replaced by [REDACTED]
 */
export function redactPII(text: string): string {
  if (!text || typeof text !== 'string') {
    return text;
  }

  let redactedText = text;

  // Apply each pattern and replace with [REDACTED]
  Object.values(PII_PATTERNS).forEach((pattern) => {
    redactedText = redactedText.replace(pattern, '[REDACTED]');
  });

  return redactedText;
}

/**
 * Redacts PII from an array of text strings
 * @param texts - Array of texts to redact
 * @returns Array of redacted texts
 */
export function redactPIIArray(texts: string[]): string[] {
  if (!Array.isArray(texts)) {
    return texts;
  }

  return texts.map(redactPII);
}

/**
 * Redacts PII from an object's string properties recursively
 * Useful for redacting nested objects like transcriptions
 * @param obj - Object to redact
 * @param fieldsToRedact - Array of field names to redact (defaults to common text fields)
 * @returns New object with redacted values
 */
export function redactPIIFromObject<T extends Record<string, unknown>>(
  obj: T,
  fieldsToRedact: string[] = ['text', 'transcriptionText', 'quote', 'summary', 'justification']
): T {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  const redacted = { ...obj } as Record<string, unknown>;

  for (const key in redacted) {
    if (fieldsToRedact.includes(key) && typeof redacted[key] === 'string') {
      redacted[key] = redactPII(redacted[key] as string);
    } else if (Array.isArray(redacted[key])) {
      redacted[key] =       (redacted[key] as unknown[]).map((item: unknown) => {
        if (typeof item === 'string') {
          return fieldsToRedact.includes(key) ? redactPII(item) : item;
        } else if (typeof item === 'object' && item !== null) {
          return redactPIIFromObject(item as Record<string, unknown>, fieldsToRedact);
        }
        return item;
      });
    } else if (typeof redacted[key] === 'object' && redacted[key] !== null) {
      redacted[key] = redactPIIFromObject(redacted[key] as Record<string, unknown>, fieldsToRedact);
    }
  }

  return redacted as T;
}

