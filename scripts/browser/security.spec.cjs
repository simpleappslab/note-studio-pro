const {test, expect} = require('@playwright/test');
const {PDFDocument, PDFRawStream, StandardFonts, decodePDFRawStream} = require('pdf-lib');
const {readFileSync} = require('node:fs');

async function pdf() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const text of ['PUBLIC', 'HIDDEN-SALARY']) doc.addPage([400, 400]).drawText(text, {x: 20, y: 200, size: 14, font});
  const field = doc.getForm().createTextField('note');
  field.setText('HIDDEN-FIELD');
  field.addToPage(doc.getPage(0), {x: 20, y: 40, width: 200, height: 30, font});
  return Buffer.from(await doc.save());
}
// Everything stored in the file, whether or not a page still uses it.
async function contents(bytes) {
  const doc = await PDFDocument.load(bytes);
  const hex = text => text.replace(/<([\dA-Fa-f]+)>/g, (_, code) => Buffer.from(code, 'hex').toString('latin1'));
  return doc.context.enumerateIndirectObjects().map(([, object]) => object instanceof PDFRawStream
    ? hex(Buffer.from(decodePDFRawStream(object).decode()).toString('latin1')) : hex(object.toString())).join('\n');
}
async function open(page, input) {
  await page.goto('/pdf-studio.html');
  await page.evaluate(() => { window.showOpenFilePicker = window.showSaveFilePicker = undefined; });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', {name: 'Open PDF'}).click()]);
  await chooser.setFiles({name: 'a.pdf', mimeType: 'application/pdf', buffer: input});
  await expect(page.locator('#position')).toHaveText('1 / 2');
  await expect(page.locator('#pdf-app')).toHaveAttribute('aria-busy', 'false');
}
async function save(page) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-op="save-as"]').click()]);
  return readFileSync(await download.path());
}

test('deleted pages and cleared form values are not left in the saved PDF', async ({page}) => {
  page.on('dialog', dialog => dialog.accept());
  const input = await pdf();
  expect(await contents(input)).toContain('HIDDEN-SALARY');
  await open(page, input);
  expect((await save(page)).equals(input)).toBe(true);
  await page.getByLabel('Pages (e.g. 1,3-5)').fill('2');
  await page.locator('[data-op="remove"]').click();
  await expect(page.locator('#status')).toHaveText('Selected pages deleted.');
  const removed = await contents(await save(page));
  expect(removed).toContain('PUBLIC');
  expect(removed).not.toContain('HIDDEN-SALARY');
  expect(removed).toContain('HIDDEN-FIELD');
  await page.locator('[data-op="reset-form"]').evaluate(button => button.click());
  await expect(page.locator('#status')).toHaveText('Form data updated.');
  expect(await contents(await save(page))).not.toContain('HIDDEN-FIELD');
});

test('a Markdown file with repeated "<a@" does not freeze the editor', async ({page}) => {
  await page.goto('/index.html#editor');
  await page.setInputFiles('#file-input', {name: 'slow.md', mimeType: 'text/markdown', buffer: Buffer.from('<a@'.repeat(2000))});
  await expect(page.locator('#crumb-name')).toHaveText('slow.md', {timeout: 5000});
});

test('a backup with an unknown language name falls back to a listed language', async ({page}) => {
  await page.goto('/index.html#editor');
  const files = ['constructor', '__proto__'].map(language => ({name: language + '.txt', content: 'x', language, languageAuto: false}));
  await page.setInputFiles('#workspace-input', {name: 'b.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({app: 'note-studio-pro', version: 1, files}))});
  await expect(page.locator('#crumb-name')).toHaveText('constructor.txt');
  await expect(page.locator('#language-status')).toContainText('Plain text');
});
