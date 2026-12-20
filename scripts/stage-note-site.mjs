import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const pdfUrl = 'https://simpleappslab.github.io/PdfStudioPro/';
const source = path.resolve('dist');
const output = path.resolve('note-site');
const pdfVendor = new Set([
  'pdfjs', 'qpdf', 'ocr', 'pdf-lib.min.js', 'LICENSE-pdf-lib.md',
  'fflate.mjs', 'LICENSE-fflate.txt',
]);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, {
  recursive: true,
  filter(file) {
    const [directory, asset] = path.relative(source, file).split(path.sep);
    return !directory.startsWith('pdf-') && !(directory === 'vendor' && pdfVendor.has(asset));
  },
});

const index = path.join(output, 'index.html');
const page = await readFile(index, 'utf8');
const original = '<a class="rail-button" id="pdf-studio-link" href="pdf-studio.html" aria-label="PDF Studio" title="Open PDF Studio (Alt+P)"><svg aria-hidden="true"><use href="#i-note"/></svg><span>PDF</span></a>';
if (!page.includes(original)) throw Error('PDF Studio rail link markup changed.');
const link = '<a class="rail-button" id="pdf-studio-link" href="' + pdfUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Open PDF Studio in a new tab" title="Open PDF Studio (Alt+P)"><svg aria-hidden="true"><use href="#i-note"/></svg><span>PDF</span></a>';
await writeFile(index, page.replace(original, link));
