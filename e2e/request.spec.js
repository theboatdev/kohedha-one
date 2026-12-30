import { expect, test } from '@playwright/test';
import { connectMongo } from '../api/src/data/mongo.js';

/** @type {Awaited<ReturnType<typeof connectMongo>>} */
let database;

test.beforeAll(async () => {
  database = await connectMongo({ uri: 'mongodb://127.0.0.1:27099', dbName: 'kohedha_one_web_e2e' });
});
test.afterAll(() => database.close());

test.beforeEach(async ({ page }) => {
  // Nothing leaves the machine. What would be sent is still in window.dataLayer.
  await page.route(/googletagmanager|google-analytics|wa\.me/, (route) => route.abort());
});

const pick = (page, name) => page.getByRole('button', { name, exact: true }).click();
const next = (page) => pick(page, 'Next');
const events = (page) =>
  page.evaluate(() => JSON.stringify((window.dataLayer ?? []).map((args) => Array.from(args))));

async function fillForm(page) {
  await pick(page, 'Party');
  await pick(page, 'Negombo');
  await page.getByLabel('When is it?').fill('2099-01-01');
  await next(page);
  await pick(page, 'Under 500');
  await pick(page, '1');
  await pick(page, 'My team');
  await pick(page, 'No, only at the gate');
  await next(page);
  await page.getByLabel('Your name').fill('Playwright Person');
  await page.getByLabel('WhatsApp number').fill('077 123 4567');
}

test('the lead is saved even when WhatsApp is never opened', async ({ page, context }) => {
  await page.goto('/?utm_source=instagram');
  await page.getByRole('link', { name: 'Get a proposal' }).first().click();

  await next(page);
  await expect(page.getByText('3 answers missing.')).toBeVisible();

  await fillForm(page);
  await pick(page, 'Back');
  await expect(page.getByRole('button', { name: 'Under 500' })).toHaveAttribute('aria-pressed', 'true');
  await next(page);
  await expect(page.getByLabel('Your name')).toHaveValue('Playwright Person');

  await page.getByRole('button', { name: 'Show my plan' }).dblclick();
  await expect(page).toHaveURL(/\/proposal\/sent\?ref=[A-Z2-9]{10}$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your team sells. That’s Plan 1.');
  await expect(page.getByText('Your event fits our standard price.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send on WhatsApp' })).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/Playwright Person|771234567|LKR/);

  const saved = await database.db
    .collection('leads')
    .find({ 'contact.name': 'Playwright Person' })
    .toArray();
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({
    contact: { phone: '+94771234567' },
    source: { utmSource: 'instagram', landingPath: '/' },
  });
  expect(context.pages()).toHaveLength(1);

  const ref = new URL(page.url()).searchParams.get('ref');
  await expect.poll(() => events(page)).toContain('page_location');
  expect(await events(page)).not.toMatch(new RegExp(`${ref}|Playwright|771234567`));

  await page.getByRole('link', { name: 'Change my answers' }).click();
  await expect(page.getByRole('button', { name: 'Party' })).toHaveAttribute('aria-pressed', 'true');
});

test('a failed save keeps the answers and still offers WhatsApp', async ({ page }) => {
  await page.goto('/proposal');
  await fillForm(page);
  // Filling the hidden field makes the API refuse the request.
  await page.locator('input[name=companyUrl]').fill('x', { force: true });
  await page.getByRole('button', { name: 'Show my plan' }).click();

  await expect(page.getByText('We couldn’t save your request.')).toBeVisible();
  await expect(page.getByLabel('Your name')).toHaveValue('Playwright Person');
  const href = await page.getByRole('link', { name: 'Send on WhatsApp' }).getAttribute('href');
  expect(href).toContain('wa.me/94000000000');
  expect(decodeURIComponent(href ?? '')).not.toMatch(/Playwright|4567/);
});

test('a private proposal shows the price and stays private', async ({ page }) => {
  const res = await page.goto('/p/e2e-proposal-code-000001');
  expect(res?.status()).toBe(200);
  expect(res?.headers()['x-robots-tag']).toContain('noindex');
  expect(res?.headers()['cache-control']).toContain('no-store');
  expect(res?.headers()['referrer-policy']).toBe('no-referrer');
  await expect(page.getByText('LKR 12,345')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/Seed Person|770000001/);
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  await expect(page.locator('script[src*=googletagmanager]')).toHaveCount(0);

  expect((await page.goto('/p/not-a-real-code-at-all-000'))?.status()).toBe(404);
});

test('the price appears on no public page', async ({ request }) => {
  for (const path of ['/', '/plans', '/report', '/proposal', '/privacy', '/sitemap.xml']) {
    const body = await (await request.get(path)).text();
    expect(body, path).not.toContain('12,345');
    expect(body, path).not.toContain('/p/');
  }
});

for (const width of [360, 390, 768, 1280]) {
  test(`pages fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/', '/plans', '/report', '/proposal', '/privacy', '/p/e2e-proposal-code-000001', '/nope']) {
      await page.goto(path);
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(sideways, path).toBe(false);
      await expect(page.locator('h1'), path).toHaveCount(1);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('header a, footer a, main button, nav a')]
          .filter((el) => el.getBoundingClientRect().height < 44)
          .map((el) => el.textContent),
      );
      expect(small, path).toEqual([]);
    }
  });
}
