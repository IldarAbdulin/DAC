const adb = () => window.api || window.electronAPI;

export const joinLocalPath = (base: string, name: string) => {
  if (base.endsWith('/') || base.endsWith('\\')) {
    return `${base}${name}`;
  }
  return `${base}${base.includes('\\') ? '\\' : '/'}${name}`;
};

export const executeAdb = async (command: string, args: string[] = []) => {
  const result = await adb().executeAdb(command, args);
  if (!result?.success) {
    throw new Error(result?.message || 'Операция не удалась');
  }
  return result.stdout;
};

export const executeShell = async (command: string) => {
  const result = await adb().executeShell(command);
  if (!result?.success) {
    throw new Error(result?.message || 'Ошибка выполнения команды в системе автомобиля');
  }
  return result.stdout;
};

export const getSoftFolder = async () => adb().getSoftFolder();
export const listSoftApks = async () => adb().listSoftApks();
export const writeTempFile = async (fileName: string, content: string) =>
  adb().writeTempFile(fileName, content);
