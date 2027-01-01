import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { siteFiles } from '../scripts/build-site.mjs';

const version = JSON.parse(await readFile('package.json', 'utf8')).version;
const target = new URL('../desktop-stage/', import.meta.url);
await mkdir(target, { recursive: true });
await cp('dist', new URL('dist/', target), { recursive: true });
// The website's pages are for browsers only.
for (const name of siteFiles) await rm(new URL(`dist/${name}`, target), { recursive: true, force: true });
await mkdir(new URL('desktop/', target), { recursive: true });
await cp('desktop/main.cjs', new URL('desktop/main.cjs', target));
await cp('desktop/icon-mac.png', new URL('desktop/icon-mac.png', target));
await writeFile(new URL('package.json', target), JSON.stringify({
  name: 'note-studio-pro',
  productName: 'Note Studio Pro',
  description: 'A private text and code editing workspace',
  author: 'Simple Apps Lab',
  version,
  main: 'desktop/main.cjs',
  build: {
    appId: 'com.simpleappslab.notestudiopro',
    electronVersion: '45.8.2',
    artifactName: 'Note-Studio-Pro-${version}-${os}-${arch}.${ext}',
    directories: { output: '../desktop-release' },
    files: ['desktop/main.cjs', 'dist/**/*'],
    win: { target: 'nsis', icon: 'dist/assets/pwa-icon-512.png' },
    mac: {
      target: 'dmg',
      icon: 'desktop/icon-mac.png',
      category: 'public.app-category.productivity',
      identity: '-',
    },
  },
}, null, 2) + '\n');
