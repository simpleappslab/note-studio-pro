const {test, expect} = require('@playwright/test');
const result = page => page.locator('#st-output');

test('a new visitor can try the tools, then lands in the editor and stays there next time', async ({page}) => {
  const outside = [];
  page.on('request', request => { if (!/^(http:\/\/127\.0\.0\.1:4173|data:|blob:)/.test(request.url())) outside.push(request.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Stop pasting prod into random websites.');
  await expect(page).toHaveTitle(/^Note Studio Pro: /);
  await expect(result(page)).toContainText('[EMAIL_1]');
  await expect(result(page)).not.toContainText('priya.nair');
  await page.getByRole('button', {name: 'order.json'}).click();
  await expect(page.locator('#st-result-title')).toContainText('Valid JSON');
  await page.getByRole('button', {name: 'Masked', exact: true}).click();
  await expect(result(page)).toContainText('[PERSON_1]');
  await page.getByRole('button', {name: 'sales.csv'}).click();
  await expect(result(page).getByRole('row')).toHaveCount(4);
  await page.getByRole('button', {name: 'Use your own text'}).click();
  await expect(page.getByLabel('Your text')).toBeFocused();
  await page.getByLabel('Your text').fill('{"broken":');
  await expect(page.locator('#st-result-title')).toHaveText('This JSON has a mistake');
  await page.getByLabel('Your text').fill('<img src=x onerror=alert(1)> call 202-555-0134');
  await expect(result(page)).toContainText('<img src=x onerror=alert(1)> call [PHONE_1]');

  await page.reload();
  await expect(page.locator('#start')).toBeVisible();
  await page.getByLabel('Your text').fill('email: someone@example.com');
  await page.getByRole('button', {name: 'Open result in the editor'}).click();
  await expect(page.locator('#start')).toBeHidden();
  await expect(page.locator('#editor .CodeMirror-code')).toContainText('[EMAIL_1]');
  await expect(page).toHaveTitle(/masked\.txt/);
  await page.keyboard.type('typed ');
  await expect(page.locator('#editor .CodeMirror-code')).toContainText('typed');
  await page.reload();
  await expect(page.locator('#start')).toBeHidden();
  await page.locator('#menus').getByRole('button', {name: 'Help'}).click();
  await page.getByRole('menuitem', {name: 'Start page'}).click();
  await expect(page.locator('#start')).toBeVisible();
  expect(outside).toEqual([]);
});

test('tools open over the start page, shortcuts leave hidden documents alone, and files open the editor', async ({page}) => {
  await page.goto('/');
  await page.getByRole('button', {name: 'Compare two texts'}).click();
  await expect(page.locator('#diff-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', {name: 'Make a schema from JSON'}).click();
  await expect(page.locator('#schema-status')).not.toContainText('Choose or paste');
  await expect(page.locator('#schema-error')).toBeHidden();
  await page.keyboard.press('Escape');
  const before = await page.evaluate(() => document.querySelector('#editor .CodeMirror').CodeMirror.getValue());
  await page.getByLabel('Your text').focus();
  await page.keyboard.press('Alt+KeyO'); await page.keyboard.press('Alt+KeyM');
  expect(await page.evaluate(() => document.querySelector('#editor .CodeMirror').CodeMirror.getValue())).toBe(before);
  await expect(page.locator('#start')).toBeVisible();
  await page.locator('.st-themes').getByRole('button', {name: 'Paper'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
  await page.locator('#file-input').setInputFiles({name: 'dropped.txt', mimeType: 'text/plain', buffer: Buffer.from('from disk')});
  await expect(page.locator('#start')).toBeHidden();
  await expect(page.locator('#editor .CodeMirror-code')).toContainText('from disk');
});

test('the jobs list starts each tool on this page', async ({page}) => {
  await page.goto('/');
  const jobs = page.locator('.st-jobs'), input = page.getByLabel('Your text');
  await jobs.getByRole('button', {name: 'Try a broken example'}).click();
  await expect(page.locator('#st-result-title')).toHaveText('This JSON has a mistake');
  await expect(page.locator('.st-bench')).toBeInViewport();
  await jobs.getByRole('button', {name: 'Format my JSON'}).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await page.keyboard.insertText('{"a":[1,2]}');
  await expect(page.locator('#st-result-title')).toHaveText(/^Valid JSON/);
  await jobs.getByRole('button', {name: 'Mask an example'}).click();
  await expect(result(page)).toContainText('[EMAIL_1]');
  await jobs.getByRole('button', {name: 'Open the diff checker'}).click();
  await expect(page.locator('#diff-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await jobs.getByRole('button', {name: 'Start a note'}).click();
  await expect(page.locator('#start')).toBeHidden();
});

test('PDF Studio opens from the start page', async ({page}) => {
  await page.goto('/');
  await page.getByRole('button', {name: 'Open PDF Studio'}).click();
  await expect(page).toHaveURL(/pdf-studio\.html/);
});

for (const width of [320, 375, 768, 1440]) test(`nothing scrolls sideways at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 800});
  await page.goto('/');
  await expect(result(page)).toContainText('[EMAIL_1]');
  expect(await page.locator('#start').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  await expect(page.locator('.st-pitch').getByRole('button', {name: 'Open the editor'})).toBeInViewport();
});
