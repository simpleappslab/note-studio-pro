const { app, BrowserWindow, net, protocol, session, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const scheme = 'note-studio';
const appUrl = scheme + '://editor';
const dist = path.join(__dirname, '../dist');

protocol.registerSchemesAsPrivileged([
  { scheme, privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function serveAsset(request) {
  const url = new URL(request.url);
  if (url.host !== 'editor' || request.method !== 'GET') {
    return new Response(null, { status: 404 });
  }
  let segments;
  try {
    segments = decodeURIComponent(url.pathname).slice(1).split('/');
  } catch {
    return new Response(null, { status: 400 });
  }
  if (segments.some(segment => segment === '..' || /[\\:\x00]/.test(segment))) {
    return new Response(null, { status: 400 });
  }
  const asset = path.join(dist, ...segments, ...(url.pathname === '/' ? ['index.html'] : []));
  return net.fetch(pathToFileURL(asset).href).catch(() => new Response(null, { status: 404 }));
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1360,
    height: 900,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });

  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(appUrl + '/')) event.preventDefault();
  });
  window.webContents.setWindowOpenHandler(({ url }) => {
    // Web-app links initially open in a separate desktop window.
    if (url.startsWith(appUrl + '/')) return { action: 'allow' };
    const target = new URL(url);
    if (target.protocol === 'https:') void shell.openExternal(target.href).catch(console.error);
    return { action: 'deny' };
  });

  window.loadURL(appUrl + '/').catch(error => {
    console.error(error);
    app.exit(1);
  });

  if (process.argv.includes('--smoke-test')) {
    const timeout = setTimeout(() => app.exit(1), 30000);
    window.webContents.once('did-finish-load', async () => {
      try {
        const loaded = await window.webContents.executeJavaScript(
          'Boolean(document.querySelector(".CodeMirror")) && document.title.startsWith("Note Studio Pro")'
        );
        app.exit(loaded ? 0 : 1);
      } catch (error) {
        console.error(error);
        app.exit(1);
      } finally {
        clearTimeout(timeout);
      }
    });
  }
}

app.whenReady().then(() => {
  protocol.handle(scheme, serveAsset);
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}).catch(error => {
  console.error(error);
  app.exit(1);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
