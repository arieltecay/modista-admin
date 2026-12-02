import { describe, expect, it } from 'vitest';
import { formatMetaCost, formatMetaDay } from '.';

describe('formatMetaDay', () => {
  it("shows Meta's UTC day boundary as that same day, not the evening before in Argentina", () => {
    expect(formatMetaDay('2026-11-01T00:00:00.000Z')).toBe('1/11/2026');
  });
});

describe('formatMetaCost', () => {
  it('keeps the cents Meta charges per message', () => {
    expect(formatMetaCost(37.68, 'ARS')).toMatch(/^\$\s37,68$/);
  });
});
