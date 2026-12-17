import { test, expect, type Page } from '@playwright/test';

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

test('home page renders every section without script errors', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Shammy Kumar' })).toBeVisible();
  for (const id of ['work', 'experience', 'skills', 'education']) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  await expect(page.locator('#work article')).toHaveCount(8);
  expect(errors).toEqual([]);
});

test('no phone number is published', async ({ page }) => {
  await page.goto('./');
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\(\d{3}\)\s?\d{3}-\d{4}/);
});

test('resume download link works', async ({ page, request }) => {
  await page.goto('./');
  const href = await page.getByRole('link', { name: /download resume/i }).getAttribute('href');
  const res = await request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});

test('theme toggle switches and persists', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./');
  const html = page.locator('html');
  const before = await html.getAttribute('data-theme');
  await page.locator('#theme-toggle').click();
  const after = await html.getAttribute('data-theme');
  expect(after).not.toBe(before);
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', after!);
  expect(errors).toEqual([]);
});

test('experience tabs switch with click and arrow keys', async ({ page }) => {
  await page.goto('./#experience');
  const bofa = page.getByRole('tab', { name: 'Bank of America' });
  await bofa.click();
  await expect(bofa).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-bofa')).toBeVisible();
  await expect(page.locator('#panel-sbm')).toBeHidden();
  await bofa.press('ArrowDown');
  await expect(page.getByRole('tab', { name: 'Infosys' })).toBeFocused();
  await expect(page.locator('#panel-infosys')).toBeVisible();
});

test('LeetCode ring matches the solved fraction', async ({ page }) => {
  await page.goto('./#skills');
  const ring = page.locator('.lc circle').nth(1);
  const dash = Number(await ring.getAttribute('stroke-dasharray'));
  const offset = Number(await ring.getAttribute('stroke-dashoffset'));
  const label = await page.locator('.lc .ring').getAttribute('aria-label');
  const [, solved, total] = label!.match(/(\d+) of (\d+)/)!.map(Number);
  expect(dash).toBeCloseTo(2 * Math.PI * 52, 1);
  expect(1 - offset / dash).toBeCloseTo(solved / total, 2);
});

test('every case study page renders', async ({ page }) => {
  await page.goto('./');
  const links = await page.locator('#work article h3 a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(links).toHaveLength(8);
  for (const href of links) {
    const errors = trackErrors(page);
    await page.goto(href);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.prose h2').first()).toBeVisible();
    expect(errors).toEqual([]);
  }
});

test('archive filters by area, search and language, and keeps state in the URL', async ({ page }) => {
  await page.goto('./projects/');
  const visible = page.locator('#grid .item:visible');
  const total = await visible.count();
  expect(total).toBeGreaterThan(40);

  await page.getByRole('button', { name: /^ML & LLMs/ }).click();
  const ml = await visible.count();
  expect(ml).toBeLessThan(total);
  await expect(page).toHaveURL(/cat=ml/);
  await expect(page.locator('#count')).toHaveText(`${ml} projects`);

  await page.getByLabel('Search projects').fill('megatron');
  await expect(visible).toHaveCount(1);
  await expect(visible.first()).toContainText('Torch Export Auto-Sharder');

  await page.getByLabel('Search projects').fill('zzzz-no-match');
  await expect(page.locator('#empty')).toBeVisible();

  await page.goto('./projects/?cat=systems');
  await expect(page.getByRole('button', { name: /^Systems/ })).toHaveAttribute('aria-pressed', 'true');
});

test('command palette opens with the keyboard and navigates', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard shortcut is a desktop feature');
  await page.goto('./');
  await page.keyboard.press('ControlOrMeta+k');
  const input = page.getByRole('combobox');
  await expect(input).toBeFocused();
  await input.fill('go');
  // Whole-word stack match: "go" must not rank MongoDB projects first.
  await expect(page.locator('#palette-list [role=option]').first()).not.toContainText('STMS');
  await input.fill('snapshot');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/projects\/snapshot-dedup-store\/$/);
});

test('404 page is served for unknown paths', async ({ page }) => {
  const res = await page.goto('./does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /does not exist/ })).toBeVisible();
});

test('Open Graph images exist for every page', async ({ page, request }) => {
  for (const path of ['./', './projects/', './projects/stms/']) {
    await page.goto(path);
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    const res = await request.get(new URL(og!).pathname.replace(/^\/portfolio\//, './'));
    expect(res.status(), og!).toBe(200);
    expect(res.headers()['content-type']).toContain('image/png');
  }
});
