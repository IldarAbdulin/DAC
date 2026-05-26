import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  checkAdbStatus: async () => {
    return ipcRenderer.invoke('check-adb-status');
  },
  executeAdb: async (command: string, args: string[] = []) => {
    return ipcRenderer.invoke('execute-adb', command, args);
  },
  executeShell: async (command: string) => {
    return ipcRenderer.invoke('execute-shell', command);
  },
  getSoftFolder: async () => {
    return ipcRenderer.invoke('get-soft-folder');
  },
  listSoftApks: async () => {
    return ipcRenderer.invoke('list-soft-apks');
  },
  writeTempFile: async (fileName: string, content: string) => {
    return ipcRenderer.invoke('write-temp-file', fileName, content);
  },
  openConfigFolder: async (folderPath: string) => {
    return ipcRenderer.invoke('open-config-folder', folderPath);
  },
});
