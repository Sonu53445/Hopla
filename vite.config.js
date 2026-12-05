import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const HERO_VIRTUAL_ID = 'virtual:hero-frames';
const RESOLVED_HERO_ID = '\0' + HERO_VIRTUAL_ID;

const SHOE_VIRTUAL_ID = 'virtual:shoe-images';
const RESOLVED_SHOE_ID = '\0' + SHOE_VIRTUAL_ID;

const IMAGE_EXT_RE = /\.(webp|png|jpe?g|svg)$/i;

function readSortedImages(dirPath, publicPrefix) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && IMAGE_EXT_RE.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
    .map((file) => `${publicPrefix}${file}`);
}

function scanShoeFolders(rootDir, base) {
  const shoesRoot = path.resolve(rootDir, 'public/assets/shoes');
  const manifest = {};
  if (!fs.existsSync(shoesRoot)) return manifest;

  for (const entry of fs.readdirSync(shoesRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const folderPath = path.join(shoesRoot, entry.name);
    manifest[entry.name] = readSortedImages(folderPath, `${base}assets/shoes/${entry.name}/`);
  }
  return manifest;
}

/**
 * Exposes:
 * - `virtual:hero-frames`  -> { desktop: [...], mobile: [...] }
 * - `virtual:shoe-images`  -> { "<shoe-folder>": [...] }
 */
function hoplaAssetManifestPlugin() {
  let rootDir = process.cwd();
  let baseUrl = '/';

  return {
    name: 'hopla-asset-manifest',
    configResolved(config) {
      rootDir = config.root;
      baseUrl = config.base || '/';
    },
    resolveId(id) {
      if (id === HERO_VIRTUAL_ID) return RESOLVED_HERO_ID;
      if (id === SHOE_VIRTUAL_ID) return RESOLVED_SHOE_ID;
      return null;
    },
    load(id) {
      const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

      if (id === RESOLVED_HERO_ID) {
        const desktopDir = path.resolve(rootDir, 'public/assets/hero/desktop');
        const mobileDir = path.resolve(rootDir, 'public/assets/hero/mobile');
        const manifest = {
          desktop: readSortedImages(desktopDir, `${base}assets/hero/desktop/`),
          mobile: readSortedImages(mobileDir, `${base}assets/hero/mobile/`),
        };
        return `export default ${JSON.stringify(manifest, null, 2)};`;
      }

      if (id === RESOLVED_SHOE_ID) {
        const manifest = scanShoeFolders(rootDir, base);
        return `export default ${JSON.stringify(manifest, null, 2)};`;
      }

      return null;
    },
    configureServer(server) {
      server.watcher.add(path.resolve(rootDir, 'public/assets'));
      const reloadAssets = (filePath) => {
        if (filePath.includes(path.join('assets', 'hero'))) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_HERO_ID);
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        } else if (filePath.includes(path.join('assets', 'shoes'))) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_SHOE_ID);
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('add', reloadAssets);
      server.watcher.on('unlink', reloadAssets);
    },
  };
}

export default defineConfig({
  plugins: [react(), hoplaAssetManifestPlugin()],
});
