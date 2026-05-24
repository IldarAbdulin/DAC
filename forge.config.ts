import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Squirrel/rcedit на Windows ломается на путях с кириллицей — выводим артефакты в ASCII-папку.
const BUILD_ROOT = path.join(os.homedir(), '.dil-auto-build');
const STAGING_DIR = path.join(BUILD_ROOT, 'staging');
const OUT_DIR = path.join(BUILD_ROOT, 'out');

const stageBuildAssets = () => {
  fs.mkdirSync(STAGING_DIR, { recursive: true });
  const assetsDir = path.join(__dirname, 'assets');
  for (const file of ['icon.ico', 'loading.gif'] as const) {
    fs.copyFileSync(path.join(assetsDir, file), path.join(STAGING_DIR, file));
  }
};

const config: ForgeConfig = {
  outDir: OUT_DIR,
  packagerConfig: {
    asar: true,
    icon: './assets/icon',
    executableName: 'DilAuto',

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
    preMake: async () => {
      stageBuildAssets();
    },
  },
  makers: [
    new MakerSquirrel({
      name: 'DilAuto',
      title: 'Dil Auto',
      authors: 'Dil Auto',
      description: 'Changan 2026 Localization',
      setupIcon: path.join(STAGING_DIR, 'icon.ico'),
      loadingGif: path.join(STAGING_DIR, 'loading.gif'),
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
