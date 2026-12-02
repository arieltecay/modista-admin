import { expect, it } from 'vitest';
import { metaUnavailableMessage } from '.';

it('explains each reason a Meta report is missing', () => {
  expect(metaUnavailableMessage('not_configured', '90 días')).toMatch(/Falta configurar/);
  expect(metaUnavailableMessage('out_of_window', '90 días de plantillas')).toBe('Meta guarda 90 días de plantillas: este período es anterior.');
  expect(metaUnavailableMessage('meta_error', '90 días')).toMatch(/Meta no respondió/);
  expect(metaUnavailableMessage('invalid', '90 días')).toMatch(/formato inesperado/);
});
