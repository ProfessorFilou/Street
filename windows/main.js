const { app, BrowserWindow, Menu, shell } = require('electron');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({ width: 1600, height: 900, title: 'Street', backgroundColor: '#0c0e0d', autoHideMenuBar: true });
  w.maximize();
  w.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && i.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); }
  });
  w.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  w.loadFile('index.html');
});
app.on('window-all-closed', () => app.quit());
