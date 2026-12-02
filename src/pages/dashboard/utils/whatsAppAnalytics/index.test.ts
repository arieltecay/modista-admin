import { describe, expect, it } from 'vitest';
import { readRate, toWhatsAppAnalytics } from '.';

const PRODUCTION_SHAPE = {
  pricing: {
    available: true,
    since: '2026-11-01T00:00:00.000Z',
    currency: 'ARS',
    volume: 225,
    cost: 1959.35,
    byCategory: [
      { category: 'UTILITY', volume: 52, cost: 1959.35 },
      { category: 'SERVICE', volume: 173, cost: 0 },
    ],
    byType: [{ type: 'REGULAR', volume: 52, cost: 1959.35 }],
  },
  templates: {
    available: true,
    since: '2026-11-01T00:00:00.000Z',
    truncated: false,
    items: [{ templateId: '1', name: 'inscripcion_pago_utilidad', sent: 52, delivered: 52, read: 41, clicked: 0, cost: 1959.36 }],
  },
};

describe('toWhatsAppAnalytics', () => {
  it('keeps the cost by category and each template as the API sends them', () => {
    const { pricing, templates } = toWhatsAppAnalytics(PRODUCTION_SHAPE);
    expect(pricing).toEqual({
      available: true,
      since: '2026-11-01T00:00:00.000Z',
      currency: 'ARS',
      cost: 1959.35,
      byCategory: [
        { category: 'UTILITY', volume: 52, cost: 1959.35 },
        { category: 'SERVICE', volume: 173, cost: 0 },
      ],
    });
    expect(templates).toEqual({
      available: true,
      since: '2026-11-01T00:00:00.000Z',
      truncated: false,
      items: [{ templateId: '1', name: 'inscripcion_pago_utilidad', sent: 52, delivered: 52, read: 41, cost: 1959.36 }],
    });
  });

  it('passes on why a report is missing', () => {
    const result = toWhatsAppAnalytics({
      pricing: { available: false, reason: 'not_configured' },
      templates: { available: false, reason: 'out_of_window' },
    });
    expect(result.pricing).toEqual({ available: false, reason: 'not_configured' });
    expect(result.templates).toEqual({ available: false, reason: 'out_of_window' });
  });

  it('marks a malformed report as invalid instead of breaking the page', () => {
    expect(toWhatsAppAnalytics(null)).toEqual({
      pricing: { available: false, reason: 'invalid' },
      templates: { available: false, reason: 'invalid' },
    });
    const result = toWhatsAppAnalytics({
      pricing: { available: true, cost: 'mucho' },
      templates: { available: false, reason: 'anything' },
    });
    expect(result.pricing).toEqual({ available: false, reason: 'invalid' });
    expect(result.templates).toEqual({ available: false, reason: 'invalid' });
  });

  it('rejects a currency Intl cannot format, which would crash the page', () => {
    for (const currency of ['', 'PESOS', 'AR']) {
      const { pricing } = toWhatsAppAnalytics({ ...PRODUCTION_SHAPE, pricing: { ...PRODUCTION_SHAPE.pricing, currency } });
      expect(pricing).toEqual({ available: false, reason: 'invalid' });
    }
  });

  it('drops broken rows and fills missing counts with zero', () => {
    const { templates } = toWhatsAppAnalytics({
      ...PRODUCTION_SHAPE,
      templates: {
        available: true,
        since: '2026-11-01T00:00:00.000Z',
        truncated: true,
        items: [null, { name: 'sin_id' }, { templateId: '2', name: 'recordatorio' }],
      },
    });
    expect(templates).toEqual({
      available: true,
      since: '2026-11-01T00:00:00.000Z',
      truncated: true,
      items: [{ templateId: '2', name: 'recordatorio', sent: 0, delivered: 0, read: 0, cost: 0 }],
    });
  });
});

describe('readRate', () => {
  it('is the share of delivered messages that were read', () => {
    expect(readRate({ delivered: 52, read: 41 })).toBeCloseTo(78.85, 2);
  });

  it('is null when nothing was delivered', () => {
    expect(readRate({ delivered: 0, read: 0 })).toBeNull();
  });
});
