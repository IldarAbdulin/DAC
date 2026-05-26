const adb = (window as any).api || (window as any).electronAPI;

const joinLocalPath = (base: string, name: string) => {
  if (base.endsWith('/') || base.endsWith('\\')) {
    return `${base}${name}`;
  }
  return `${base}${base.includes('\\') ? '\\' : '/'}${name}`;
};

const executeAdb = async (command: string, args: string[] = []) => {
  const result = await adb.executeAdb(command, args);
  if (!result?.success) {
    throw new Error(result?.message || `Операция не удалась`);
  }
  return result.stdout;
};

const executeShell = async (command: string) => {
  const result = await adb.executeShell(command);
  if (!result?.success) {
    throw new Error(result?.message || `Ошибка выполнения команды в системе автомобиля`);
  }
  return result.stdout;
};

const getSoftFolder = async () => adb.getSoftFolder();
const listSoftApks = async () => adb.listSoftApks();
const writeTempFile = async (fileName: string, content: string) => adb.writeTempFile(fileName, content);

// 1. РУСИФИКАЦИЯ И ПРИЛОЖЕНИЯ
export async function runLocalization(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Русификация и установка приложений ===');
  
  onLog('[1/5] Авторизация и подготовка системы автомобиля...');
  await executeShell('disable-verify 1');
  await executeShell('am start -n com.android.settings/.Settings');

  const softFolder = await getSoftFolder();
  if (!softFolder) {
    onLog('[ОШИБКА] Папка "soft" не найдена!');
    return;
  }

  const apkFiles = await listSoftApks();
  if (!apkFiles.length) {
    onLog('[ПРЕДУПРЕЖДЕНИЕ] В папке "soft" не найдено APK.');
  } else {
    onLog(`[2/5] Найдено ${apkFiles.length} APK. Загрузка в ГУ...`);
    for (const apk of apkFiles) {
      // ВОТ ЗДЕСЬ ДОБАВИЛИ ОБЪЯВЛЕНИЕ ПЕРЕМЕННОЙ:
      const localPath = joinLocalPath(softFolder, apk);
      onLog(`   -> Загружается: ${apk}`);
      await executeAdb('push', [localPath, `/data/local/tmp/${apk}`]);
    }

    onLog('[3/5] Активация конфигурации...');
    await executeShell('setprop vecentek.model 1');

    onLog('[4/5] Установка приложений в систему...');
    for (const apk of apkFiles) {
      onLog(`   [+] Установка: ${apk}`);
      await executeShell(`pm install -r -g /data/local/tmp/${apk}`);
    }

    onLog('[5/5] Очистка временных файлов...');
    await executeShell('rm /data/local/tmp/*.apk');
  }

  onLog('=== ИТОГ: Русификация и APK успешно завершены! ===');
}

export async function openCarSettings(onLog: (msg: string) => void) {
  onLog('Открытие настроек автомобиля...');
  await executeShell('am start -n com.android.settings/.Settings');
  onLog('Настройки автомобиля открыты.');
}

export async function installSoftApks(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Установка приложений ===');

  const softFolder = await getSoftFolder();
  if (!softFolder) {
    onLog('[ОШИБКА] Папка soft не найдена.');
    return;
  }

  const apkFiles = await listSoftApks();
  if (!apkFiles.length) {
    onLog('[ПРЕДУПРЕЖДЕНИЕ] В папке soft не найдено APK для установки.');
    return;
  }

  onLog(`[1/4] Найдено ${apkFiles.length} APK. Загружаю в память автомобиля...`);
  for (const apk of apkFiles) {
    const localPath = joinLocalPath(softFolder, apk);
    onLog(`   -> ${apk}`);
    await executeAdb('push', [localPath, `/data/local/tmp/${apk}`]);
  }

  onLog('[2/4] Устанавливаю найденные APK...');
  for (const apk of apkFiles) {
    onLog(`   [+] Установка: ${apk}`);
    await executeShell(`pm install -r -g /data/local/tmp/${apk}`);
  }

  onLog('[3/4] Чищу временные файлы...');
  await executeShell('rm /data/local/tmp/*.apk');

  onLog('=== ИТОГ: Установка приложений завершена! ===');
}

export async function patchAppStore(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Патч магазина приложений ===');

  const softFolder = await getSoftFolder();
  if (!softFolder) {
    onLog('[ОШИБКА] Папка soft не найдена рядом с EXE.');
    return;
  }

  const apkFiles = await listSoftApks();
  const marketApk = apkFiles.find((apk: any) => apk.toLowerCase().includes('market'));
  if (!marketApk) {
    onLog('[ОШИБКА] Файл патча магазина приложений не найден в папке soft.');
    return;
  }

  const localPath = joinLocalPath(softFolder, marketApk);
  onLog(`Загружаю ${marketApk}...`);
  await executeAdb('push', [localPath, `/data/local/tmp/${marketApk}`]);

  onLog('Устанавливаю патч магазина...');
  await executeShell(`pm install -r -g /data/local/tmp/${marketApk}`);
  await executeShell('rm /data/local/tmp/*.apk');

  onLog('=== ИТОГ: Магазин приложений патчен! ===');
}

// 2. РУСИФИКАЦИЯ ПРИБОРНОЙ ПАНЕЛИ
export async function runClusterHmi(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Русификация приборной панели ===');
  onLog('[1/3] Подготовка устройства...');

  const script = `#!/usr/bin/env python3
import zipfile, shutil, sys, os, re, json, subprocess
if len(sys.argv) < 2:
    sys.exit(1)
lang = int(sys.argv[1])
DIR = "/usr/bin/cluster-hmi"
PERSIST = DIR + "/app.persist"
with open(DIR + "/application.json") as f:
    zip_name = json.load(f)["ZipFileName"]
persist = open(PERSIST).read()
if "data_oil_phev.zip" in zip_name or "data_ev.zip" in zip_name or "gauge.language_sync_config" in persist:
    JS_PATHS = {"data_oil_phev.zip": "assets/start-scene/index.js", "data_ev.zip": "assets/main/index.js", "data.zip": "assets/main/index.js"}
    js = JS_PATHS.get(zip_name)
    if not js:
        sys.exit(1)
    live = DIR + "/" + zip_name
    orig = live + ".orig"
    tmp = "/tmp/data_patched.zip"
    old = b"this.languagesType!=Number(e.data)&&(A.getInstance().setLanguageType(Number(e.data)),E.getInstance().dispatchEvent(p.LANGUAGE_CHANGE,Number(e.data))"
    new = ("this.languagesType!={0}&&(A.getInstance().setLanguageType({0}),E.getInstance().dispatchEvent(p.LANGUAGE_CHANGE,{0})").format(lang).encode()
    if not os.path.exists(orig):
        shutil.copy2(live, orig)
    with zipfile.ZipFile(orig, "r") as zin:
        with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                data = zin.read(item.filename)
                if item.filename == js:
                    if old not in data:
                        sys.exit(1)
                    data = data.replace(old, new, 1)
                zout.writestr(item, data)
    shutil.copy2(tmp, live); os.remove(tmp)
else:
    patched = re.sub(r'dot_language_sync_config\\*int\\*\\d+', f'dot_language_sync_config*int*{lang}', persist)
    with open(PERSIST, "w") as f: f.write(patched)
subprocess.run(["killall", "cluster_hmi"])
`;

  const tempPath = await writeTempFile('cluster_main.py', script);
  
  await executeShell('mkdir -p /tmp/hmi');
  await executeAdb('push', [tempPath, '/tmp/hmi/main.py']);

  onLog('[2/3] Русифицирую приборку...');
  
  const sshCommand = `dbclient root@192.168.100.1 "mkdir -p /tmp/hmi && cat > /tmp/hmi/main.py << 'EOF'
  ${script}
  EOF
  python3 /tmp/hmi/main.py 23
  rm /tmp/hmi/main.py"`;

  await executeShell(sshCommand);

  onLog('[3/3] Применение языкового пакета...');
  await executeShell('rm -rf /tmp/hmi');
  
  onLog('=== ИТОГ: Приборная панель готова! ===');
}

// 3. ГОЛОСОВОЕ УПРАВЛЕНИЕ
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
    'WT_ThemeResourcesNight'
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
  
  await executeShell('mkdir -p /resources/appdata/tinnove/WT_ThemeResourcesDay/ /resources/appdata/tinnove/WT_ThemeResourcesNight/');
  await executeShell('mv /data/local/tmp/WT_ThemeResourcesDay /resources/appdata/tinnove/WT_ThemeResourcesDay/');
  await executeShell('mv /data/local/tmp/WT_ThemeResourcesNight /resources/appdata/tinnove/WT_ThemeResourcesNight/');

  onLog('[5/5] Финальная очистка временного кэша...');
  await executeShell('rm -rf /data/local/tmp/IflytekSpeech');
  await executeShell('rm -f /data/local/tmp/*.apk');

  onLog('=== ИТОГ: Голосовой ассистент успешно настроен. Рекомендуется перезагрузка! ===');
}

// 4. УДAЛЕНИЕ КИТАЙСКИХ ПРИЛОЖЕНИЙ
export async function removeChineseApps(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Деинсталляция встроенного китайского софта ===');
  
  const apps = [
    'com.tinnove.scenemode',
    'com.tinnove.wecarnavi',
    'com.tinnove.wechatlink',
    'com.changan.appmarket',
    'com.tinnove.netease.music',
    'com.wtcl.electronicdirections'
  ];

  for (const appPackage of apps) {
    onLog(`Success`);
    await executeShell(`pm uninstall --user 0 ${appPackage}`);
  }

  onLog('=== ИТОГ: Все китайские приложения успешно удалены! ===');
}

// 5. ПЕРЕЗАГРУЗКА
export async function rebootCar(onLog: (msg: string) => void) {
  onLog('Отправка команды на перезагрузку мультимедиа системы...');
  await executeAdb('reboot');
  onLog('Система автомобиля ушла в перезагрузку. Связь разорвана.');
}