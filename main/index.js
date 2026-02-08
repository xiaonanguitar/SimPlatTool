const { app, BrowserWindow } = require('electron');
const path = require('path');
const ToolManager = require('./services/ToolManager');
const initIpcMain = require('./ipc/ipcMainHandler');

let mainWindow;

const createWindow = async () => {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // 加载 renderer 开发页面（使用 Vite 开发时请改为开发服务器地址）
  const isDev = process.env.NODE_ENV !== 'production';
  if (isDev) {
    const devUrl = 'http://localhost:5173';
    try {
      await mainWindow.loadURL(devUrl);
      mainWindow.webContents.openDevTools();
    } catch (e) {
      // fallback to file if dev server not available
      const indexPath = path.join(__dirname, '../renderer/index.html');
      await mainWindow.loadFile(indexPath);
    }
  } else {
    const indexPath = path.join(__dirname, '../renderer/index.html');
    await mainWindow.loadFile(indexPath);
  }
};

app.whenReady().then(async () => {
  await ToolManager.init();
  initIpcMain();
  console.log('Electron userData path:', app.getPath('userData'));
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
