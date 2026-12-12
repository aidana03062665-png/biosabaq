// БиоСабақ — Windows компьютер мен интерактивті тақтаға арналған қосымша (интернетсіз жұмыс істейді)
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
// Интерактивті тақталардың видеокартасы «қара тізімде» болса да, 3D-ні видеокартамен салу
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
function create() {
  const win = new BrowserWindow({
    width: 1366, height: 860, show: false, backgroundColor: '#f6f4ee', title: 'БиоСабақ',
    icon: path.join(__dirname, 'app', 'icons', 'icon-512.png'),
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'app', 'index.html'), { hash: 'home' });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') win.setFullScreen(!win.isFullScreen()); });
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
