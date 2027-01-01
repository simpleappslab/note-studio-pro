/* Draws every logo and app icon in dist/assets from mark.svg.
   Usage: node scripts/brand/build-brand.cjs   (then npm run build:pwa) */
'use strict';
const {chromium} = require('playwright');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const out = path.resolve(__dirname, '../../dist/assets');
const desktop = path.resolve(__dirname, '../../desktop');
const font = readFileSync(path.resolve(__dirname, '../../dist/vendor/fonts/recursive-latin-mono.woff2')).toString('base64');
const inner = readFileSync(path.join(__dirname, 'mark.svg'), 'utf8').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '');
const ink = '#09090b';
// scale is relative to the 512 grid. The mark's centre is x 256, or x 239 without the end bars.
const icon = ({scale, radius = 0, tile = true, bars = true, margin = 0}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-margin} ${-margin} ${512 + margin * 2} ${512 + margin * 2}" style="display:block;width:100%;height:100%">
  ${tile ? `<rect width="512" height="512" rx="${radius}" fill="${ink}"/>` : ''}
  <g transform="translate(256 256) scale(${scale}) translate(${bars ? -256 : -239} -256)">${bars ? inner : inner.replace(/<path id="bars"[^>]*>/, '')}</g></svg>`;
const rounded = {scale: 1, radius: 112};
const images = [
  // The smallest sizes give the mark more of the tile, so the cursor stays a clear stroke.
  ['icon16.png', 16, {scale: 1.24, radius: 96, bars: false}], ['icon32.png', 32, {scale: 1.16, radius: 104, bars: false}],
  ['icon48.png', 48, {scale: 1.08, radius: 108}], ['icon128.png', 128, rounded],
  ['pwa-icon-192.png', 192, rounded], ['pwa-icon-512.png', 512, rounded],
  // Apple and Android cut their own corners.
  ['pwa-icon-180.png', 180, {scale: 1}], ['pwa-maskable-512.png', 512, {scale: .86}],
  // Dock icons keep a clear margin, so the tile is 824 of 1024 pixels.
  [path.join(desktop, 'icon-mac.png'), 1024, {...rounded, margin: 512 * 100 / 824}],
  ['note-studio-pro-mark-112.png', 112, {scale: 1.4, tile: false}],
];
(async () => {
  const browser = await chromium.launch({executablePath: process.env.ALLNOTE_CHROMIUM});
  const page = await browser.newPage();
  const shoot = async (name, width, height, body) => {
    await page.setViewportSize({width, height});
    await page.setContent(`<style>@font-face{font-family:Recursive;font-weight:300 1000;src:url(data:font/woff2;base64,${font})}html,body{margin:0;height:100%;overflow:hidden}</style>${body}`);
    await page.evaluate(() => document.fonts.load('800 40px Recursive').then(() => document.fonts.ready));
    await page.screenshot({path: path.resolve(out, name), omitBackground: true});
  };
  for (const [name, size, options] of images) await shoot(name, size, size, icon(options));
  await shoot('note-studio-pro-logo.png', 1024, 400, `<div style="height:100%;background:${ink};display:flex;align-items:center;justify-content:center;gap:44px">
    <div style="width:230px;height:230px">${icon({scale: 1.4, tile: false})}</div>
    <div style="color:#fafafa;font:800 92px/1 Recursive;letter-spacing:-.04em">Note Studio<br>Pro</div></div>`);
  await browser.close();
})();
