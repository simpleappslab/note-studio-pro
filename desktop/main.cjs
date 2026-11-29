const { app, BrowserWindow, protocol, session, shell } = require('electron');
const path = require('node:path');

const scheme = 'note-studio';
const appUrl = scheme + '://editor';

protocol.registerSchemesAsPrivileged([
  { scheme, privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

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
    window.webContents.on('console-message', (_event, details) => {
      if (details.level === 'error') console.error(details.message);
    });
    const timeout = setTimeout(() => app.exit(1), 30000);
    window.webContents.once('did-finish-load', async () => {
      try {
        const result = await window.webContents.executeJavaScript(
          '({ editor: Boolean(document.querySelector(".CodeMirror")), title: document.title })'
        );
        console.log('Desktop smoke test:', result);
        app.exit(result.editor && result.title.startsWith('Note Studio Pro') ? 0 : 1);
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
  protocol.registerSource(scheme, {
    routes: [{
      match: { host: 'editor' },
      source: { type: 'directory', root: path.join(app.getAppPath(), 'dist'), index: 'index.html' },
    }],
  });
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
