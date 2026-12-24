/* Builds the public pages around the editor (dist/download, dist/help, ...) from site/. Run by `npm run build:pwa`. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL, RELEASES } from '../site/config.mjs';
import { pages } from '../site/pages.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => readFile(path.join(root, name), 'utf8');
const slugs = pages({ version: '', download: '', shortcutTables: '' }).map(page => page.slug);
// These pages load from the network, so they stay out of the editor's offline files.
export const siteFiles = ['site.css', 'site.js', 'sitemap.xml', '404.html', ...slugs];
export const isSiteFile = url => siteFiles.some(name => url === name || url === name + '/index.html');

const footer = up => `<footer class="st-foot"><div class="st-wrap st-foot-grid">
<div><p class="st-foot-line">Fast as a notepad. <br><em>Smart as an IDE.</em></p><a class="st-button st-button-main" href="${up}#editor">Open the editor</a></div>
${footerLinks(up)}
</div><div class="st-wrap st-foot-end"><p>Note Studio Pro is an independent app. It isn’t connected to the Notepad++ project.</p></div></footer>`;
export const footerLinks = up => `<nav aria-label="Site"><div><h2>App</h2><a href="${up}download/">Download</a><a href="${up}news/">What’s new</a><a href="${up}help/">Help</a><a href="${up}about/">About</a></div><div><h2>Free tools</h2><a href="${up}json-formatter/">JSON formatter</a><a href="${up}diff-checker/">Diff checker</a><a href="${up}notepad-plus-plus-for-mac/">Notepad++ for Mac</a></div></nav>`;

function shortcutTables(index, help) {
  const text = html => { if (/[<>]/.test(html)) throw Error('Tool names must be plain text: ' + html); return html; };
  const mac = keys => keys.replace(/Ctrl/g, '⌘').replace(/Alt/g, '⌥');
  const table = (name, rows) => `<h3>${name}</h3><table class="sp-keys"><thead><tr><th scope="col">Action</th><th scope="col">Windows</th><th scope="col">Mac</th></tr></thead><tbody>${rows.map(([label, keys, macKeys]) => `<tr><th scope="row">${label}</th><td><kbd>${keys}</kbd></td><td><kbd>${macKeys || mac(keys)}</kbd></td></tr>`).join('')}</tbody></table>`;
  const groups = [...index.matchAll(/<section class="tool-group" data-group="([a-z]+)">([\s\S]*?)<\/section>/g)].map(([, , html]) => [
    text(html.match(/<span class="tool-group-name">(.*?)<\/span>/)[1]),
    [...html.matchAll(/data-action="([^"]+)" data-key="([^"]+)"[^>]*>.*?<span class="tool-label">(.*?)<\/span>/g)]
      .filter(([, action]) => action !== 'pdf-studio').map(([, action, keys, label]) => [text(label), keys, action === 'replace' ? '⌘ ⌥ F' : '']),
  ]);
  if (groups.length !== 6 || groups.some(([, rows]) => !rows.length)) throw Error('The Tools panel markup changed. Update shortcutTables().');
  const extra = new Function('return ' + help.match(/const extraShortcuts = (\[[\s\S]*?\n  \]);/)[1])();
  return [table('Anywhere', [['Search every command', 'Ctrl K'], ['Close a dialog or leave focus mode', 'Esc']]), ...groups.map(([name, rows]) => table(name, rows)), table('More', extra)].join('\n');
}

export async function buildSite() {
  const { version } = JSON.parse(await read('package.json'));
  const index = await read('dist/index.html');
  const csp = index.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0];
  const icon = index.match(/<link rel="icon"[^>]*>/)[0];
  const download = `${RELEASES}v${version}/Note-Studio-Pro-${version}-`;
  const out = {};

  // One stylesheet: the start page's styles, the five themes, then the page styles. Themes sit on <html> here.
  const start = (await read('dist/start.css')).replace(/body\[data-theme/g, 'html[data-theme');
  out['site.css'] = '/* Built by scripts/build-site.mjs. Edit site/site.css and dist/start.css. */\n' + themesOnHtml(await read('dist/brand.css')) + start + '\n' + await read('site/site.css');
  out['site.js'] = await read('site/site.js');
  const tag = name => name + '?v=' + createHash('sha256').update(out[name]).digest('hex').slice(0, 10);

  const list = pages({ version, download, shortcutTables: shortcutTables(index, await read('dist/help.js')) });
  const nav = (up, current) => `<nav class="st-nav" aria-label="Main"><a href="${up}#st-features">Features</a>${list.filter(page => page.nav).map(page => `<a href="${up}${page.slug}/"${page.slug === current ? ' aria-current="page"' : ''}>${page.nav}</a>`).join('')}</nav>`;
  const shell = ({ up, url, title, description, robots = '', head = '', main, current }) => `<!DOCTYPE html>
<html lang="en" data-start data-theme="light">
<head>
<meta charset="UTF-8">
${csp}
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${description}">
<title>${title}</title>
${robots}${url ? `<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Note Studio Pro">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${SITE_URL}assets/start/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Note Studio Pro. Fast as a notepad. Smart as an IDE.">
<meta name="twitter:card" content="summary_large_image">
` : ''}${icon.replace('href="', 'href="' + up)}
<link rel="preload" href="${up}vendor/fonts/recursive-latin-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}${tag('site.css')}">
<script src="${up}${tag('site.js')}"></script>
${head}</head>
<body><div class="start">
<header class="st-mast"><div class="st-wrap st-bar"><a class="st-brand" href="${up}#start"><img src="${up}assets/note-studio-pro-mark-112.png" alt="" width="34" height="34">Note Studio Pro</a>${nav(up, current)}<a class="st-button st-button-quiet" href="${up}#editor">Open the editor</a></div></header>
${main}
${footer(up)}
</div></body>
</html>
`;
  for (const page of list) {
    const contents = [...page.body.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)];
    out[page.slug + '/index.html'] = shell({
      up: '../', url: SITE_URL + page.slug + '/', title: page.title, description: page.description, current: page.slug,
      head: (page.scripts || []).map(name => `<script defer src="../${name}"></script>\n`).join(''),
      main: `<main><div class="st-hero sp-head"><div class="st-wrap"><h1>${page.h1}</h1><p class="sp-lead">${page.lead}</p>${page.actions ? `<div class="st-actions">${page.actions}</div>` : ''}${page.tool || ''}</div></div>
<div class="st-wrap sp-body"><nav class="sp-toc" aria-label="On this page"><p>On this page</p>${contents.map(([, id, name]) => `<a href="#${id}">${name}</a>`).join('')}</nav><div class="sp-text">${page.body}</div></div></main>`,
    });
  }
  // GitHub Pages shows this for any missing address, at any depth, so its links are absolute.
  out['404.html'] = shell({
    up: SITE_URL, title: 'Page not found: Note Studio Pro', description: 'This page doesn’t exist.', robots: '<meta name="robots" content="noindex">\n',
    main: `<main><div class="st-hero sp-head"><div class="st-wrap"><h1>There’s no page here</h1><p class="sp-lead">The link may be old or mistyped. Your drafts are safe in the editor.</p><div class="st-actions"><a class="st-button st-button-main" href="${SITE_URL}#editor">Open the editor</a><a class="st-button st-button-quiet" href="${SITE_URL}#start">Go to the home page</a></div></div></div></main>`,
  });
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...list.map(page => page.slug + '/')].map(slug => `<url><loc>${SITE_URL}${slug}</loc></url>`).join('\n')}\n</urlset>\n`;

  // The home page lives in dist/index.html. Only its public address comes from site/config.mjs.
  out['index.html'] = index.replace(/<!-- PWA_HEAD_START -->[\s\S]*?<!-- PWA_HEAD_END -->/, head => {
    const old = head.match(/rel="canonical" href="([^"]+)"/)[1];
    return head.split(old).join(SITE_URL);
  });
  return out;
}

function themesOnHtml(brand) {
  const from = brand.indexOf('body{--mast-text'), to = brand.indexOf('body[data-theme] .titlebar{');
  if (from < 0 || to < from) throw Error('The theme block in dist/brand.css moved. Update themesOnHtml().');
  return brand.slice(from, to).replace(/\bbody(?=[[{])/g, 'html') + '\n';
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(await buildSite())) {
    const file = path.join(root, 'dist', name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, text);
  }
}
