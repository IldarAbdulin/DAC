import {
  joinLocalPath,
  executeAdb,
  executeShell,
  getSoftFolder,
  listSoftApks,
} from './adbCore';

export async function runLocalization(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Русификация и установка приложений ===');

  onLog('[1/5] Подготовка системы автомобиля...');
  await executeShell('echo adb36987|disable-verify 1');
  await executeShell('am start -n com.android.settings/.Settings');

  const softFolder = await getSoftFolder();
  if (!softFolder) {
    onLog('[ОШИБКА] Папка "resources_car/soft" не найдена рядом с EXE!');
    return;
  }

  const apkFiles = await listSoftApks();
  if (!apkFiles.length) {
    onLog('[ПРЕДУПРЕЖДЕНИЕ] В папке "soft" не найдено кастомных APK файлов для установки.');
  } else {
    onLog(`[2/5] Найдено ${apkFiles.length} APK. Загрузка в память автомобиля...`);
    for (const apk of apkFiles) {
      const localPath = joinLocalPath(softFolder, apk);
      onLog(`   -> Загружается: ${apk}`);
      await executeAdb('push', [localPath, `/data/local/tmp/${apk}`]);
    }

    onLog('[3/5] Активация конфигурации...');
    await executeShell('setprop vecentek.model 1');

    onLog('[4/5] Установка приложений в систему (это может занять пару минут)...');
    for (const apk of apkFiles) {
      onLog(`   [+] Установка: ${apk}`);
      await executeShell(`pm install -r -g /data/local/tmp/${apk}`);
    }

    onLog('[5/5] Очистка временных файлов...');
    await executeShell('rm /data/local/tmp/*.apk');
  }

  onLog('=== ИТОГ: Русификация и APK успешно завершены! ===');
}

export async function runVoiceInstallation(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Установка голосового управления ===');

  onLog('[1/5] Подготовка компонентов ядра...');
  await executeShell('echo adb36987|disable-verify 1');
  await executeShell('setprop vecentek.model 1');

  const softFolder = await getSoftFolder();
  if (!softFolder) {
    onLog('[ОШИБКА] Папка с ресурсами не найдена.');
    return;
  }

  onLog('[2/5] Загрузка APK и медиа-ресурсов Iflytek в автомобиль...');
  const itemsToPush = [
    'WT_SpeechMiddleware.apk',
    'SpeechHMI.apk',
    'IflytekSpeech',
    'WT_ThemeResourcesDay',
    'WT_ThemeResourcesNight',
  ];

  for (const item of itemsToPush) {
    const localPath = joinLocalPath(softFolder, item);
    onLog(`   -> Отправка: ${item}...`);
    await executeAdb('push', [localPath, `/data/local/tmp/${item}`]);
  }

  onLog('[3/5] Инсталляция интерфейса голосового ассистента...');
  await executeShell('pm install -g -r /data/local/tmp/SpeechHMI.apk');

  onLog('[4/5] Развертывание системных ресурсов в директорию /resources/appdata/...');
  await executeShell('cp -r /data/local/tmp/IflytekSpeech /resources/appdata/tinnove/');
  await executeShell('mv /data/local/tmp/SpeechHMI.apk /resources/appdata/tinnove/');
  await executeShell('mv /data/local/tmp/WT_SpeechMiddleware.apk /resources/appdata/tinnove/');

  await executeShell(
    'mkdir -p /resources/appdata/tinnove/WT_ThemeResourcesDay/ /resources/appdata/tinnove/WT_ThemeResourcesNight/',
  );
  await executeShell('mv /data/local/tmp/WT_ThemeResourcesDay /resources/appdata/tinnove/WT_ThemeResourcesDay/');
  await executeShell('mv /data/local/tmp/WT_ThemeResourcesNight /resources/appdata/tinnove/WT_ThemeResourcesNight/');

  onLog('[5/5] Финальная очистка временного кэша...');
  await executeShell('rm -rf /data/local/tmp/IflytekSpeech');
  await executeShell('rm -f /data/local/tmp/*.apk');

  onLog('=== ИТОГ: Голосовой ассистент успешно настроен. Рекомендуется перезагрузка! ===');
}

export async function removeChineseApps(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Деинсталляция встроенного китайского софта ===');

  const apps = [
    'com.tinnove.scenemode',
    'com.tinnove.wecarnavi',
    'com.tinnove.wechatlink',
    'com.changan.appmarket',
    'com.tinnove.netease.music',
    'com.wtcl.electronicdirections',
  ];

  for (const appPackage of apps) {
    onLog('Success');
    await executeShell(`pm uninstall --user 0 ${appPackage}`);
  }

  onLog('=== ИТОГ: Все китайские приложения успешно удалены! ===');
}

export async function rebootCar(onLog: (msg: string) => void) {
  onLog('Отправка команды на перезагрузку мультимедиа системы...');
  await executeAdb('reboot');
  onLog('Система автомобиля ушла в перезагрузку. Связь разорвана.');
}

export async function openCarSettings(onLog: (msg: string) => void) {
  onLog('Открытие настроек автомобиля...');
  await executeShell('am start -n com.android.settings/.Settings');
  onLog('Настройки открыты на экране ГУ.');
}

export async function runInstallApps(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Установка приложений ===');

  const softFolder = await getSoftFolder();
  if (!softFolder) {
    onLog('[ОШИБКА] Папка "resources_car/soft" не найдена рядом с EXE!');
    return;
  }

  const apkFiles = await listSoftApks();
  if (!apkFiles.length) {
    onLog('[ПРЕДУПРЕЖДЕНИЕ] В папке "soft" не найдено APK файлов.');
    return;
  }

  onLog(`[1/3] Найдено ${apkFiles.length} APK. Загрузка...`);
  for (const apk of apkFiles) {
    const localPath = joinLocalPath(softFolder, apk);
    onLog(`   -> Загружается: ${apk}`);
    await executeAdb('push', [localPath, `/data/local/tmp/${apk}`]);
  }

  onLog('[2/3] Установка приложений...');
  for (const apk of apkFiles) {
    onLog(`   [+] Установка: ${apk}`);
    await executeShell(`pm install -r -g /data/local/tmp/${apk}`);
  }

  onLog('[3/3] Очистка временных файлов...');
  await executeShell('rm /data/local/tmp/*.apk');
  onLog('=== ИТОГ: Приложения установлены! ===');
}
