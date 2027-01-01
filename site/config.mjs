// The public address of the site, with a slash at the end. Canonical links, social previews and the sitemap follow it.
// pages.yml passes the address set under Settings > Pages, so a custom domain needs no change here. GitHub reports it
// as http until Enforce HTTPS is on, but search engines need https.
export const HOME = 'https://simpleappslab.github.io/note-studio-pro/';
export const siteAddress = given => given?.trim() ? new URL(given.trim().replace(/^http:/, 'https:').replace(/\/*$/, '/')).href : HOME;
export const SITE_URL = siteAddress(process.env.NOTE_STUDIO_SITE_URL);
export const RELEASES = 'https://github.com/simpleappslab/note-studio-pro/releases/download/';
