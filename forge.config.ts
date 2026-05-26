import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pngToIco from 'png-to-ico';

const BUILD_ROOT = path.join(os.homedir(), '.dil-auto-build');
const STAGING_DIR = path.join(BUILD_ROOT, 'staging');
const OUT_DIR = path.join(BUILD_ROOT, 'out');

const isValidIco = (filePath: string) => {
  if (!fs.existsSync(filePath)) return false;
  const header = fs.readFileSync(filePath).subarray(0, 4);
  return header[0] === 0 && header[1] === 0 && header[2] === 1 && header[3] === 0;
};

const ensureBuildIcon = async () => {
  const assetsDir = path.join(__dirname, 'assets');
  const logoIco = path.join(assetsDir, 'logo.ico');
  const logoPng = path.join(assetsDir, 'logo.png');
  const iconOut = path.join(assetsDir, 'icon.ico');
  const stagingIcon = path.join(STAGING_DIR, 'icon.ico');

  fs.mkdirSync(STAGING_DIR, { recursive: true });

  if (isValidIco(logoIco)) {
    fs.copyFileSync(logoIco, stagingIcon);
    fs.copyFileSync(logoIco, iconOut);
  } else if (fs.existsSync(logoPng)) {
    const ico = await pngToIco(logoPng);
    fs.writeFileSync(stagingIcon, ico);
    fs.writeFileSync(iconOut, ico);
  } else {
    throw new Error('Нужен assets/logo.ico или assets/logo.png для сборки');
  }

  const loadingGif = path.join(assetsDir, 'loading.gif');
  if (fs.existsSync(loadingGif)) {
    fs.copyFileSync(loadingGif, path.join(STAGING_DIR, 'loading.gif'));
  }
};

const config: ForgeConfig = {
  outDir: OUT_DIR,
  packagerConfig: {
    asar: true,
    icon: path.join(STAGING_DIR, 'icon.ico'),
    executableName: 'DilAuto',
    extraResource: [path.join(__dirname, 'assets')],

    afterCopy: [
      (buildPath, electronVersion, platform, arch, callback) => {
        const localesPath = path.join(buildPath, 'locales');
        if (fs.existsSync(localesPath)) {
          const files = fs.readdirSync(localesPath);
          files.forEach((file) => {
            if (file !== 'ru.pak' && file !== 'en-US.pak') {
              try {
                fs.unlinkSync(path.join(localesPath, file));
              } catch {
                // ignore locked locale files
              }
            }
          });
        }
        callback();
      },
    ],
  },
  rebuildConfig: {},
  hooks: {
    generateAssets: async () => {
      await ensureBuildIcon();
    },
  },
  makers: [
    new MakerSquirrel({
      name: 'DilAuto',
      title: 'Dil Auto',
      authors: 'Dil Auto',
      description: 'Changan 2026 Localization',
      setupIcon: path.join(STAGING_DIR, 'icon.ico'),
      setupExe: 'DilAutoSetup.exe',
    }),
    new MakerZIP({}, ['win32']),
  ],
  plugins: [
    new VitePlugin({
      build: [
        {
          entry: 'src/main.ts',
          config: 'vite.main.config.ts',
          target: 'main',
        },
        {
          entry: 'src/preload.ts',
          config: 'vite.preload.config.ts',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.mts',
        },
      ],
    }),
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

export default config;
