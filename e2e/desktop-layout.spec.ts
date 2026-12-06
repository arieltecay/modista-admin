import { expect as baseExpect, test } from '@playwright/test';
import { mockApi, type MockApi } from './support/mockApi';
import { sectionsAnswer } from './support/sectionsApi';

// What the phone layout must not change on a computer.

const expect = baseExpect.configure({ timeout: 30_000 });
test.describe.configure({ timeout: 90_000 });

let api: MockApi;

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout only');
  api = await mockApi(page, sectionsAnswer);
});

test.afterEach(() => {
  expect(api?.unexpected ?? []).toEqual([]);
  expect(api?.blocked ?? []).toEqual([]);
});

test('tables are still tables', async ({ page }) => {
  for (const path of ['/admin/acquisition', '/admin/coupons', '/admin/coupons/c1', '/admin/invoices', '/admin/dashboard']) {
    await page.goto(path);
    for (const width of [768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const cell = page.locator('.stacked-table td').first();
      await expect(cell).toHaveCSS('display', 'table-cell');
      expect(await cell.evaluate((element) => getComputedStyle(element, '::before').content)).toBe('none');
    }
  }
});

test('metric help opens by hover and by focus, inside its card, and stays closed after Escape', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 });
  await page.goto('/admin/acquisition');
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Cobertura de atribución' }) });
  const button = card.getByRole('button');
  const tip = card.getByRole('tooltip');

  await button.hover();
  await expect(tip).toBeVisible();
  const [tipBox, cardBox] = [await tip.boundingBox(), await card.boundingBox()];
  expect(tipBox?.x ?? 0).toBeGreaterThanOrEqual(cardBox?.x ?? 0);
  expect((tipBox?.x ?? 0) + (tipBox?.width ?? 0)).toBeLessThanOrEqual((cardBox?.x ?? 0) + (cardBox?.width ?? 0));
  expect(Math.abs((tipBox?.y ?? 0) - (cardBox?.y ?? 0))).toBeLessThan(80);
  const buttonBox = await button.boundingBox();
  expect((buttonBox?.y ?? 0) + (buttonBox?.height ?? 0)).toBeLessThanOrEqual(tipBox?.y ?? 0);
  await page.mouse.move(700, 100);
  await expect(tip).toBeHidden();

  await button.focus();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await button.hover();
  await page.mouse.move(700, 100);
  await expect(tip).toBeHidden();
});

test('on a tablet only the table box scrolls, never the page', async ({ page }) => {
  for (const path of ['/admin/acquisition', '/admin/coupons', '/admin/coupons/c1', '/admin/invoices', '/admin/dashboard']) {
    await page.goto(path);
    await expect(page.locator('.stacked-table').last()).toBeVisible();
    for (const width of [768, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.locator('main.custom-scrollbar').evaluate((main) => main.scrollWidth - main.clientWidth);
      expect.soft(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('on a 1440px screen the invoices fit without scrolling and each action reads on one line', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/admin/invoices');
  await expect(page.getByText('Anulada')).toBeVisible();
  const box = page.locator('table').locator('..');
  expect(await box.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
  for (const action of await page.locator('tbody').getByRole('link').or(page.locator('tbody').getByRole('button')).all()) {
    const label = (await action.textContent())?.trim();
    expect.soft(await action.evaluate((element) => element.getClientRects().length === 1 && element.getBoundingClientRect().height < 32), `${label}`).toBe(true);
  }
});

test('from 1280 px the course list fits its card without a sideways scroll', async ({ page }) => {
  await page.goto('/admin/courses');
  const table = page.locator('table');
  await expect(table.getByText('CLASES LIBRES DE COSTURA')).toBeVisible();
  const box = table.locator('..');
  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect.soft(await box.evaluate((element) => element.scrollWidth - element.clientWidth), `${width}px`).toBeLessThanOrEqual(0);
  }
});

test('the sidebar menu scrolls with a thin scrollbar on a clear track, not the white default', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/admin/courses');
  const menu = page.getByRole('navigation');
  expect(await menu.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  await expect(menu).toHaveCSS('scrollbar-width', 'thin');
  expect(await menu.evaluate((element) => getComputedStyle(element).scrollbarColor)).toMatch(/ (transparent|rgba\(0, 0, 0, 0\))$/);
});

test('a dialog leaves the page visible behind it', async ({ page }) => {
  await page.goto('/admin/invoices');
  await page.getByRole('button', { name: 'Nota de crédito' }).click();
  await expect(page.getByRole('heading', { name: 'Emitir nota de crédito' })).toBeVisible();
  const backdrop = page.locator('[id^="headlessui-dialog"] .fixed.inset-0').first();
  // Tailwind 4 dropped `bg-opacity-*`: a solid backdrop hides the page.
  await expect.poll(() => backdrop.evaluate((element) => getComputedStyle(element).backgroundColor)).toMatch(/(\/ |, )0?\.75\)$/);
});

test('on a tablet the invoice texts keep a readable width; the table box scrolls instead', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/admin/invoices');
  await expect(page.getByText('Anulada')).toBeVisible();
  for (const label of ['Alumna', 'Curso', 'Estado']) {
    const width = await page.locator(`td[data-label="${label}"]`).first().evaluate((cell) => cell.getBoundingClientRect().width);
    expect.soft(width, label).toBeGreaterThanOrEqual(128);
  }
});

test('the sales dashboard puts courses and WhatsApp on one row from 1280 px and stacks them below', async ({ page }) => {
  await page.goto('/admin/dashboard');
  const courses = page.getByRole('region', { name: 'Inscripciones por curso' });
  const whatsApp = page.getByRole('region', { name: 'Mensajes de WhatsApp' });
  await expect(whatsApp.getByText('123.456')).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 900 });
  const [wide, narrow] = [await courses.boundingBox(), await whatsApp.boundingBox()];
  expect(Math.abs((wide?.y ?? 0) - (narrow?.y ?? 0))).toBeLessThan(2);
  expect((wide?.x ?? 0) + (wide?.width ?? 0)).toBeLessThan(narrow?.x ?? 0);
  expect(wide?.width ?? 0).toBeGreaterThan((narrow?.width ?? 0) * 1.8);
  if (process.env.SCREENSHOTS) await page.screenshot({ path: `${process.env.SCREENSHOTS}/dashboard-1440.png`, fullPage: true, animations: 'disabled' });

  await page.setViewportSize({ width: 768, height: 900 });
  const [top, below] = [await courses.boundingBox(), await whatsApp.boundingBox()];
  expect((top?.y ?? 0) + (top?.height ?? 0)).toBeLessThanOrEqual(below?.y ?? 0);
  if (process.env.SCREENSHOTS) await page.screenshot({ path: `${process.env.SCREENSHOTS}/dashboard-768.png`, fullPage: true, animations: 'disabled' });
});
