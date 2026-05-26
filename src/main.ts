import { app, BrowserWindow, Menu, ipcMain, shell } from 'electron';
import path from 'node:path';
import { execFile, exec } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import started from 'electron-squirrel-startup';

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string;
declare const MAIN_WINDOW_VITE_NAME: string;

if (started) {
  app.quit();
} 

const createWindow = () => {
  const isDev = MAIN_WINDOW_VITE_DEV_SERVER_URL;
  
  const iconPath = isDev
    ? path.resolve(__dirname, '../../assets/icon.ico')
    : path.join(process.resourcesPath, 'assets', 'icon.ico')

  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    icon: iconPath,
    backgroundColor: '#1e1e24',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  Menu.setApplicationMenu(null);

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
};

app.on('ready', createWindow);

// 1. Проверка статуса (каждые 5 секунд из React)
ipcMain.handle('check-adb-status', async () => {
  return new Promise((resolve) => {
    execFile('adb', ['devices'], (error, stdout) => {
      if (error) {
        resolve({ success: false, message: 'ADB не найден в системе или заблокирован', deviceSerial: null });
        return;
      }

      const lines = stdout.split('\n').map(line => line.trim()).filter(line => line);
      
      // Удаляем заголовок "List of attached devices"
      const devices = lines.filter(line => !line.includes('List of attached devices'));

      // Ищем первое устройство которое подключено (не offline)
      const connectedDevice = devices.find(line => {
        const parts = line.split(/\s+/);
        return parts.length >= 2 && parts[1] === 'device';
      });

      if (connectedDevice) {
        const parts = connectedDevice.split(/\s+/);
        const deviceSerial = parts[0];
        resolve({ success: true, message: 'Устройство найдено', devices: stdout, deviceSerial });
      } else {
        resolve({ success: false, message: 'Устройства не подключены к ПК', deviceSerial: null });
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

ipcMain.handle('get-soft-folder', async () => {
  return findSoftFolder();
});

ipcMain.handle('open-config-folder', async (_, folderPath: string) => {
  if (!folderPath) {
    return { success: false, message: 'Путь не указан' };
  }
  const error = await shell.openPath(folderPath);
  if (error) {
    return { success: false, message: error };
  }
  return { success: true };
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
    // Собираем команду в одну строку для корректной работы в shell
    const fullCommand = `adb ${command} ${args.join(' ')}`;
    
    exec(fullCommand, { timeout: 300000 }, (error, stdout, stderr) => {
      if (error) {
        resolve({
          success: false,
          message: `Ошибка ADB ${command}`,
          stdout: stderr || error.message
        });
      } else {
        resolve({ success: true, stdout: stdout.trim() });
      }
    });
  });
});

// Универсальное выполнение команд внутри оболочки Android (adb shell ...)
ipcMain.handle('execute-shell', async (_, shellCommand: string) => {
  return new Promise((resolve) => {
    // ВАЖНО: Передаем пароль ПЕРЕД вызовом shell-команды через пайп на уровне системы ПК
    // Конструкция примет вид: echo adb36987 | adb shell "твоя_команда"
    const fullCommand = `echo adb36987 | adb shell "${shellCommand.replace(/"/g, '\\"')}"`;
    
    exec(fullCommand, { timeout: 300000 }, (error, stdout, stderr) => {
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