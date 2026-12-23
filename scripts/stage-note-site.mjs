import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The public Note Studio site ships without PDF Studio. The desktop app and the
// extension keep it, so the markup stays in dist and is taken out here.
const pdfVendor = new Set([
  'pdfjs', 'qpdf', 'ocr', 'pdf-lib.min.js', 'LICENSE-pdf-lib.md',
  'fflate.mjs', 'LICENSE-fflate.txt',
]);
export const edits = {
  'index.html': [
    [/<a class="rail-button" id="pdf-studio-link"[^>]*>.*?<\/a>/g, ''],
    [/<button class="tool-item" data-action="pdf-studio"[^>]*>.*?<\/button>/g, ''],
    [/(<span class="tool-group-name">File<\/span><span class="tool-group-count">)(\d+)/g, (_, start, count) => start + (count - 1)],
    [/<div class="st-wrap st-duo">(?=\s*<div>(?:(?!<\/div>)[\s\S])*<\/div>\s*<div>\s*<figure class="st-shot"><img class="st-for-light" src="assets\/start\/pdf-)/g, '<div class="st-wrap st-duo st-duo-single">'],
    [/\s*<div>\s*<figure class="st-shot"><img class="st-for-light" src="assets\/start\/pdf-(?:(?!<\/div>)[\s\S])*<\/div>/g, ''],
  ],
  'app.js': [
    ["'Alt+KeyP':'pdf-studio',", ''],
    ["['pdf-studio','Open in PDF Studio','Alt P','note'],", ''],
    ["'schema','pdf-studio','install-app'", "'schema','install-app'"],
    ["      case 'pdf-studio':$('pdf-studio-link').click();break;\n", ''],
  ],
  'help.js': [
    [/\s*<h2>Open PDF Studio<\/h2>\s*<p>.*?<\/p>/g, ''],
    [/\s*<h2>PDF Studio<\/h2>[\s\S]*?<\/table>/g, ''],
  ],
};

export function withoutPdfStudio(name, text) {
  for (const [find, replacement] of edits[name]) {
    const matches = typeof find === 'string' ? text.split(find).length - 1 : [...text.matchAll(find)].length;
    if (matches !== 1) throw Error('PDF Studio markup changed in ' + name + ': ' + find);
    text = text.replace(find, replacement);
  }
  if (/pdf/i.test(text)) throw Error('PDF Studio is still mentioned in ' + name);
  return text;
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const source = path.resolve('dist');
  const output = path.resolve('note-site');
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  await cp(source, output, {
    recursive: true,
    filter(file) {
      const [directory, asset, name = ''] = path.relative(source, file).split(path.sep);
      return !directory.startsWith('pdf-') && !(directory === 'vendor' && pdfVendor.has(asset)) &&
        !(directory === 'assets' && asset === 'start' && name.startsWith('pdf-'));
    },
  });
  for (const name of Object.keys(edits)) {
    const file = path.join(output, name);
    await writeFile(file, withoutPdfStudio(name, await readFile(file, 'utf8')));
  }
}
