import { expect, it } from 'vitest';
import { toRangeParams } from '.';

it('sends the end day as its last instant so the whole day counts', () => {
  expect(toRangeParams('2026-11-01', '2026-11-30')).toEqual({ startDate: '2026-11-01', endDate: '2026-11-30T23:59:59.999Z' });
});
