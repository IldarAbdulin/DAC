/// <reference types="vite/client" />

interface AdbStatusResult {
  success: boolean;
  message: string;
  deviceSerial: string | null;
  adbVersion?: string | null;
}

interface AdbCommandResult {
  success: boolean;
  message?: string;
  stdout?: string;
}

interface DilAutoApi {
  checkAdbStatus: () => Promise<AdbStatusResult>;
  executeAdb: (command: string, args?: string[]) => Promise<AdbCommandResult>;
  executeShell: (command: string) => Promise<AdbCommandResult>;
  getSoftFolder: () => Promise<string | null>;
  listSoftApks: () => Promise<string[]>;
  writeTempFile: (fileName: string, content: string) => Promise<string>;
  openSoftFolder: () => Promise<{ success: boolean; path?: string }>;
}

declare global {
  interface Window {
    api: DilAutoApi;
    electronAPI?: DilAutoApi;
  }
}

export {};
