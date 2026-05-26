import { app, BrowserWindow, Menu, ipcMain, shell } from 'electron';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import started from 'electron-squirrel-startup';

// Декларация глобальных переменных, которые внедряет Electron Forge + Vite
declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string;
declare const MAIN_WINDOW_VITE_NAME: string;

if (started) {
  app.quit();
}

// Кэш Chromium на OneDrive/кириллических путях часто падает с "Unable to create cache"
const appDataRoot = path.join(os.homedir(), '.dil-auto');
app.setPath('userData', appDataRoot);
app.setPath('cache', path.join(appDataRoot, 'Cache'));
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

const resolveDevIcon = () => {
  const assetsDir = path.resolve(__dirname, '../../assets');
  for (const name of ['icon.ico', 'logo.ico']) {
    const iconPath = path.join(assetsDir, name);
    if (existsSync(iconPath)) return iconPath;
  }
  return path.join(assetsDir, 'logo.ico');
};

const createWindow = () => {
  const isDev = MAIN_WINDOW_VITE_DEV_SERVER_URL;

  const iconPath = isDev
    ? resolveDevIcon()
    : path.join(process.resourcesPath, 'assets', 'icon.ico');

  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    icon: iconPath, // Применяем
    backgroundColor: '#1e1e24',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  });
};

app.on('ready', createWindow);

let cachedAdbVersion: string | null | undefined;

const getAdbVersion = (): Promise<string | null> => {
  if (cachedAdbVersion !== undefined) {
    return Promise.resolve(cachedAdbVersion);
  }

  return new Promise((resolve) => {
    execFile('adb', ['version'], (error, stdout) => {
      if (error) {
        cachedAdbVersion = null;
        resolve(null);
        return;
      }
      const match = stdout.match(/Android Debug Bridge version ([\d.]+)/i);
      cachedAdbVersion = match ? match[1] : stdout.split('\n')[0]?.trim() || null;
      resolve(cachedAdbVersion);
    });
  });
};

// Проверка статуса ADB
ipcMain.handle('check-adb-status', async () => {
  const adbVersion = await getAdbVersion();

  return new Promise((resolve) => {
    execFile('adb', ['devices'], (error, stdout) => {
      if (error) {
        resolve({
          success: false,
          message: 'ADB не найден в системе или заблокирован',
          deviceSerial: null,
          adbVersion,
        });
        return;
      }

      const lines = stdout.split('\n').map((line) => line.trim()).filter((line) => line);
      const devices = lines.filter((line) => !line.includes('List of attached devices'));

      const connectedDevice = devices.find((line) => {
        const parts = line.split(/\s+/);
        return parts.length >= 2 && parts[1] === 'device';
      });

      if (connectedDevice) {
        const parts = connectedDevice.split(/\s+/);
        const deviceSerial = parts[0];
        resolve({
          success: true,
          message: 'Устройство найдено',
          devices: stdout,
          deviceSerial,
          adbVersion,
        });
      } else {
        resolve({
          success: false,
          message: 'Устройства не подключены к ПК',
          deviceSerial: null,
          adbVersion,
        });
      }
    });
  });
});

const findSoftFolder = () => {
  const candidates = [
    path.join(process.cwd(), 'soft'),
    path.join(app.getAppPath(), '..', 'soft'),
    path.join(process.resourcesPath, 'soft'),
    path.join(process.resourcesPath, 'app.asar.unpacked', 'soft'),
    path.join(process.resourcesPath, 'app', 'soft'),
  ];

  return candidates.find((candidate) => existsSync(candidate)) || null;
};

ipcMain.handle('open-soft-folder', async () => {
  const folder = findSoftFolder();
  if (!folder) {
    return { success: false, message: 'Папка soft не найдена' };
  }
  await shell.openPath(folder);
  return { success: true, path: folder };
});

ipcMain.handle('get-soft-folder', async () => {
  return findSoftFolder();
});

ipcMain.handle('list-soft-apks', async () => {
  const softFolder = findSoftFolder();
  if (!softFolder) {
    return [];
  }
  return readdirSync(softFolder)
    .filter((file) => file.toLowerCase().endsWith('.apk'))
    .sort();
});

ipcMain.handle('write-temp-file', async (_, fileName: string, content: string) => {
  const tempPath = path.join(app.getPath('temp'), fileName);
  writeFileSync(tempPath, content, 'utf-8');
  return tempPath;
});

// Универсальное выполнение базовых команд ADB (adb reboot, adb push и т.д.)
ipcMain.handle('execute-adb', async (_, command: string, args: string[] = []) => {
  return new Promise((resolve) => {
    execFile('adb', [command, ...args], { timeout: 300000 }, (error, stdout, stderr) => {
      if (error) {
        resolve({
          success: false,
          message: `Ошибка ADB ${command}`,
          stdout: stderr || error.message
        });
      } else {
        // Возвращаем успех, но не забиваем лог гигабайтами вывода push
        resolve({ success: true, stdout: stdout.trim() });
      }
    });
  });
});

// Универсальное выполнение команд внутри оболочки Android (adb shell ...)
ipcMain.handle('execute-shell', async (_, shellCommand: string) => {
  return new Promise((resolve) => {
    // Используем execFile, передавая команду строкой (важно для пайпов типа echo | command)
    // Для сложных конструкций и пайпов в Windows надёжнее выполнять через аргументы shell
    const args = ['shell', shellCommand];
    execFile('adb', args, { timeout: 300000 }, (error, stdout, stderr) => {
      if (error) {
        resolve({
          success: false,
          message: `Ошибка выполнения операции в ГУ`,
          stdout: stderr || error.message
        });
      } else {
        resolve({ success: true, stdout: stdout.trim() });
      }
    });
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});