/* Retakes the start page's app screenshots and social preview from the real app.
   Usage: node scripts/capture-start.cjs   (serve dist/ on 127.0.0.1:4173 first; needs ImageMagick's convert) */
'use strict';
const {chromium} = require('playwright');
const {PDFDocument, StandardFonts, rgb} = require('pdf-lib');
const {execFileSync} = require('node:child_process');
const {mkdtempSync} = require('node:fs');
const os = require('node:os'), path = require('node:path');
const base = process.env.START_URL || 'http://127.0.0.1:4173/';
const out = path.resolve(__dirname, '../dist/assets/start');
const temp = mkdtempSync(path.join(os.tmpdir(), 'note-start-'));

const before = `const RETRIES = 3;

async function fetchOrder(id) {
  const response = await fetch("/api/orders/" + id);
  if (!response.ok) {
    throw new Error("Order request failed");
  }
  return response.json();
}

function total(order) {
  let sum = 0;
  for (const item of order.items) {
    sum += item.price * item.quantity;
  }
  return sum;
}

module.exports = { fetchOrder, total };
`;
const after = `const RETRIES = 5;
const TIMEOUT = 8000;

async function fetchOrder(id) {
  const response = await fetch("/api/orders/" + id, {
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) {
    throw new Error("Order " + id + " failed: " + response.status);
  }
  return response.json();
}

function total(order) {
  return order.items.reduce(
    (sum, item) => sum + item.price * item.quantity, 0);
}

module.exports = { fetchOrder, total };
`;
const order = JSON.stringify({order: 10482, status: 'paid', placed: '2026-12-21T09:14:02Z',
  customer: {name: 'Priya Nair', city: 'Pune', returning: true},
  items: [{sku: 'LAMP-01', title: 'Desk lamp', quantity: 1, price: 38.5}, {sku: 'NOTE-A5', title: 'Notebook, A5', quantity: 3, price: 6.25}],
  shipping: {method: 'standard', days: 4, tracked: true}, total: 57.25}, null, 2) + '\n';

async function pdf() {
  const doc = await PDFDocument.create();
  const text = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const [title, lines] of [
    ['Workshop agreement', ['This agreement covers a two-day writing workshop for up to', 'twelve people. The host provides the room, projector and lunch.', '', 'Dates: 14 and 15 January 2027', 'Place: Studio 2, first floor', 'Fee: due within 14 days of the workshop', '', 'Either side may cancel up to seven days before the start date.', 'Please sign below to confirm the booking.']],
    ['Schedule', ['Day one: planning, outlining and first drafts', 'Day two: editing in pairs and final read-through']],
    ['Room and equipment', ['Twelve seats, one projector, two whiteboards']]]) {
    const page = doc.addPage([595, 780]);
    page.drawText(title, {x: 56, y: 690, size: 28, font: bold, color: rgb(.08, .1, .21)});
    lines.forEach((line, i) => page.drawText(line, {x: 56, y: 640 - i * 24, size: 13, font: text, color: rgb(.2, .23, .33)}));
  }
  return Buffer.from(await doc.save());
}
function webp(name, png) {
  const file = path.join(temp, name + '.png');
  require('node:fs').writeFileSync(file, png);
  execFileSync('convert', [file, '-quality', '86', '-define', 'webp:method=6', path.join(out, name + '.webp')]);
}
(async () => {
  const browser = await chromium.launch({executablePath: process.env.ALLNOTE_CHROMIUM});
  await Promise.all(['light', 'dark'].map(async scheme => {
    const context = await browser.newContext({viewport: {width: 1180, height: 640}, deviceScaleFactor: 1.6, colorScheme: scheme, reducedMotion: 'reduce'});
    const page = await context.newPage();
    const ready = async () => { await page.goto(base + '#editor'); await page.locator('#editor .CodeMirror').waitFor(); };
    await ready();
    await page.locator('#editor .CodeMirror').click();
    await page.keyboard.press('Control+Alt+KeyD');
    await page.evaluate(([a, b]) => {
      const [left, right] = [...document.querySelectorAll('#diff-dialog .CodeMirror')].map(e => e.CodeMirror);
      left.setValue(a); right.setValue(b);
    }, [before, after]);
    await page.waitForTimeout(400);
    await page.locator('[data-diff=compare]').click();
    await page.waitForTimeout(700);
    await page.mouse.move(2, 2);
    webp('compare-' + scheme, await page.locator('#diff-dialog').screenshot());

    await page.setViewportSize({width: 1050, height: 700});
    await page.reload(); await page.locator('#editor .CodeMirror').waitFor();
    await page.locator('#file-input').setInputFiles({name: 'order.json', mimeType: 'application/json', buffer: Buffer.from(order)});
    await page.waitForTimeout(500);
    await page.locator('#json-view-tree').click();
    for (const name of ['customer', 'items']) await page.locator('#json-preview-tree summary', {hasText: name}).first().click();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(3600);
    // The public site has no PDF Studio, so its picture should not show the link.
    await page.addStyleTag({content: '#pdf-studio-link{display:none!important}'});
    webp('json-' + scheme, await page.screenshot());

    await page.setViewportSize({width: 1050, height: 700});
    await page.goto(base + 'pdf-studio.html');
    await page.locator('#pdf-app[aria-busy=false]').waitFor();
    await page.evaluate(() => { window.showOpenFilePicker = undefined; });
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', {name: 'Open PDF'}).click()]);
    await chooser.setFiles({name: 'workshop-agreement.pdf', mimeType: 'application/pdf', buffer: await pdf()});
    await page.waitForTimeout(2500);
    webp('pdf-' + scheme, await page.screenshot());
    await context.close();
  }));
  const context = await browser.newContext({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce'});
  const page = await context.newPage();
  await page.goto(base + '#start');
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.documentElement.classList.add('st-social'));
  await page.waitForTimeout(200);
  await page.screenshot({path: path.join(out, 'social.png')});
  await browser.close();
})();
