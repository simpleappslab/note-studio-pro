const {test, expect} = require('@playwright/test');
const pages = ['download', 'help', 'news', 'about', 'json-formatter', 'diff-checker', 'notepad-plus-plus-for-mac'];

test('every page loads on its own, fits any width and contacts no other site', async ({page}) => {
  const problems = [];
  page.on('request', request => { if (!/^(http:\/\/127\.0\.0\.1:4173|data:|blob:)/.test(request.url())) problems.push(request.url()); });
  page.on('response', response => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
  for (const slug of pages) {
    await page.goto(`/${slug}/`);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({width, height: 900});
      const extra = await page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('.start')].map(el => el.scrollWidth - el.clientWidth)));
      expect(extra, `${slug} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
  expect(problems).toEqual([]);
});

test('visitors can walk from the start page to each section and back into the editor', async ({page}) => {
  await page.goto('/');
  for (const [name, path] of [['Download', 'download'], ['Help', 'help'], ['News', 'news'], ['About', 'about']]) {
    await page.locator('.st-mast').getByRole('link', {name, exact: true}).click();
    await expect(page).toHaveURL(new RegExp(`/${path}/$`));
    await expect(page.locator('.st-mast [aria-current="page"]')).toHaveText(name);
  }
  await page.locator('.st-mast').getByRole('link', {name: 'Features'}).click();
  await expect(page.locator('#st-features')).toBeInViewport();
  await page.goto('/about/');
  await page.locator('.st-mast').getByRole('link', {name: 'Open the editor'}).click();
  await expect(page.locator('#start')).toBeHidden();
  await expect(page.locator('#editor .CodeMirror')).toBeVisible();
});

test('the JSON page formats, minifies, copies and points at a mistake', async ({page, context, browserName}) => {
  test.skip(browserName === 'webkit', 'clipboard reading is Chromium only');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/json-formatter/');
  await expect(page.locator('#json-status')).toHaveText('Valid JSON');
  await page.getByLabel('Your JSON').fill('{"id":12345678901234567890,"note":"a  b"}');
  await expect(page.locator('#json-out')).toContainText('"id": 12345678901234567890');
  await page.getByRole('button', {name: 'Minified'}).click();
  await page.getByRole('button', {name: 'Copy result'}).click();
  await expect(page.getByRole('button', {name: 'Copied'})).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('{"id":12345678901234567890,"note":"a  b"}');
  await page.getByRole('button', {name: 'Try broken JSON'}).click();
  await expect(page.locator('#json-status')).toHaveText('Line 6, column 14');
  await expect(page.locator('#json-out mark')).toHaveText(',');
  await page.getByLabel('Your JSON').fill('{"a": <img src=x onerror=alert(1)>}');
  await expect(page.locator('#json-status')).toHaveText('Line 1, column 7');
  await expect(page.locator('#json-out img')).toHaveCount(0);
});

test('the diff page counts changes, can ignore spaces and shows markup as text', async ({page}) => {
  await page.goto('/diff-checker/');
  await expect(page.locator('#diff-status')).toHaveText('2 added, 1 removed');
  await page.getByLabel('Original').fill('one\n<b>two</b>\nthree');
  await page.getByLabel('Changed').fill('one\n<b>2</b>\nthree ');
  await expect(page.locator('#diff-status')).toHaveText('2 added, 2 removed');
  await expect(page.locator('#diff-out b')).toHaveCount(0);
  await page.getByLabel('Ignore spaces').check();
  await expect(page.locator('#diff-status')).toHaveText('1 added, 1 removed');
  await page.getByRole('button', {name: 'Clear both'}).click();
  await expect(page.locator('#diff-status')).toHaveText('Waiting for your text');
});

test('pages follow the theme chosen in the editor, and still open after the app is cached', async ({page}) => {
  await page.goto('/#editor');
  await page.evaluate(() => navigator.serviceWorker?.ready);
  await page.goto('/help/');
  await page.evaluate(() => localStorage.setItem('notepad-workspace-v1', JSON.stringify({settings: {theme: 'ocean'}})));
  await page.goto('/download/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'ocean');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Download Note Studio Pro');
});

test('the download page marks the version for this computer', async ({browser}) => {
  for (const [agent, os, count] of [['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'windows', 1], ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'mac', 2]]) {
    const context = await browser.newContext({userAgent: agent}), page = await context.newPage();
    await page.goto('http://127.0.0.1:4173/download/');
    await expect(page.locator('.is-yours')).toHaveCount(count);
    await expect(page.locator(`.is-yours[data-os="${os}"]`)).toHaveCount(count);
    await context.close();
  }
});
