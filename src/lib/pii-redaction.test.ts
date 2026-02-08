import { describe, expect, it } from 'vitest';

import { redactPIIFromObject } from './pii-redaction';

const EMAIL = 'redacted@example.com';

describe('redactPIIFromObject', () => {
  it('redacts string arrays when the parent key is allowlisted', () => {
    const payload = {
      notes: ['keep me', EMAIL],
    };

    const result = redactPIIFromObject(payload, ['notes']);

    expect(result.notes).toEqual(['keep me', '[REDACTED]']);
  });

  it('does not touch string arrays when the parent key is not allowlisted', () => {
    const payload = {
      tags: ['alpha', EMAIL],
    };

    const result = redactPIIFromObject(payload, ['notes']);

    expect(result.tags).toEqual(['alpha', EMAIL]);
  });
});
