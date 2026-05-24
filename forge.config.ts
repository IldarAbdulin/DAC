import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { MakerDeb } from '@electron-forge/maker-deb';
import { MakerRpm } from '@electron-forge/maker-rpm';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';
import fs from 'node:fs';
import path from 'node:path';

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    icon: './assets/icon', 
    
    afterCopy: [
      (buildPath, electronVersion, platform, arch, callback) => {
        const localesPath = path.join(buildPath, 'locales');
        if (fs.existsSync(localesPath)) {
          const files = fs.readdirSync(localesPath);
          files.forEach((file) => {
            if (file !== 'ru.pak' && file !== 'en-US.pak') {
              try {
                fs.unlinkSync(path.join(localesPath, file));
              } catch (err) {
                // Игнорируем ошибки блокировки файлов, если они возникнут
              }
            }
          });
        }
        callback();
      },
    ],
  },
  rebuildConfig: {},
makers: [
new MakerSquirrel({
      setupIcon: './assets/icon.ico',
      iconUrl: 'https://raw.githubusercontent.com/your-repo/icon.ico',
      loadingGif: path.resolve(__dirname, 'assets/loading.gif'), 
    }),
    new MakerZIP({}, ['darwin']),
    new MakerRpm({}),
    new MakerDeb({}),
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
          config: 'vite.renderer.config.ts',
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