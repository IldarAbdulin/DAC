import { executeAdb, executeShell, writeTempFile } from './adbCore';

const CLUSTER_SCRIPT = `#!/usr/bin/env python3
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

export async function runClusterHmi(onLog: (msg: string) => void) {
  onLog('=== ЗАПУСК: Русификация приборной панели ===');
  onLog('[1/3] Подготовка устройства...');

  const tempPath = await writeTempFile('cluster_main.py', CLUSTER_SCRIPT);

  await executeShell('mkdir -p /tmp/hmi');
  await executeAdb('push', [tempPath, '/tmp/hmi/main.py']);

  onLog('[2/3] Русифицирую приборку...');

  const sshCommand = `dbclient root@192.168.100.1 "mkdir -p /tmp/hmi && cat > /tmp/hmi/main.py << 'EOF'
${CLUSTER_SCRIPT}
EOF
python3 /tmp/hmi/main.py 23
rm /tmp/hmi/main.py"`;

  await executeShell(sshCommand);

  onLog('[3/3] Очистка временных шлюзов и применение языкового пакета...');
  await executeShell('rm -rf /tmp/hmi');

  onLog('=== ИТОГ: Языковой пакет успешно применен к приборной панели! ===');
}
