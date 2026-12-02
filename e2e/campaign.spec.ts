import { expect, test } from '@playwright/test';
import { mockApi } from './support/mockApi';

const id = '507f1f77bcf86cd799439011';
const candidate = { _id: id, nombre: 'Ana', apellido: 'Pérez', celular: '5493815551234', courseTitle: 'Curso de camisa', fechaInscripcion: '2026-12-01T12:00:00Z' };

test('prepares a recovery campaign without calling real services', async ({ page }) => {
  let consent = false;
  let started = false;
  const api = await mockApi(page, (method, path, params) => {
    if (method === 'GET' && path === '/api/recovery-campaigns/candidates' && params.join(',') === 'course,page') return { rows: [{ ...candidate, contactPermission: consent, ...(consent ? { whatsappCampaignConsentAt: '2026-12-01T12:00:00Z' } : {}) }], total: 1, page: 1 };
    if (method === 'GET' && path === '/api/recovery-campaigns') return started ? [{ _id: 'campaign-1', templateName: 'recordatorio_inscripcion_v1', status: 'running', recipients: [{ inscriptionId: id, status: 'pending' }], createdAt: '2026-12-02T00:00:00Z' }] : [];
    if (method === 'GET' && path === '/api/notifications/whatsapp/templates') return [{ id: 'tpl-1', name: 'recordatorio_inscripcion_v1', language: 'es_AR', status: 'APPROVED', category: 'MARKETING', components: [{ type: 'BODY', text: 'Hola {{1}}, sobre {{2}}' }] }];
    if (method === 'POST' && path === `/api/recovery-campaigns/inscriptions/${id}/consent`) { consent = true; return {}; }
    if (method === 'GET' && path === '/api/recovery-campaigns/estimate' && params.join(',') === 'count,templateName,languageCode') return { available: true, amount: 1.25, currency: 'USD', basedOn: 100 };
    if (method === 'POST' && path === '/api/recovery-campaigns') { started = true; return { _id: 'campaign-1' }; }
    return undefined;
  });
  page.on('dialog', dialog => void dialog.accept());
  await page.goto('/admin/chat');
  await page.getByRole('tab', { name: 'Campañas' }).click();
  const checkbox = page.getByRole('checkbox');
  await expect(checkbox).toBeDisabled();
  await page.getByRole('button', { name: 'Registrar permiso' }).click();
  await page.getByPlaceholder('Fecha, canal y referencia verificable').fill('Formulario firmado #123');
  await page.getByRole('button', { name: 'Guardar permiso' }).click();
  await expect(checkbox).toBeEnabled();
  await checkbox.check();
  await page.getByLabel('Plantilla').selectOption('tpl-1');
  await expect(page.getByText(/Costo aproximado:/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Iniciar campaña' })).toBeDisabled();
  await page.getByLabel('Revisé el costo aproximado').check();
  await page.getByRole('button', { name: 'Iniciar campaña' }).click();
  await expect(page.getByText(/1 pendientes|0\/1 aceptados por Meta/)).toBeVisible();
  expect(api.unexpected).toEqual([]);
  expect(api.blocked).toEqual([]);
  expect(api.calls.filter(call => call.call === 'POST /api/recovery-campaigns').at(0)?.body).toMatchObject({ inscriptionIds: [id], templateName: 'recordatorio_inscripcion_v1' });
});
