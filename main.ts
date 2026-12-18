// KITECOURT hand-in entrypoint (Node 22 stdlib only).
// Copies static game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output)
// and generates /output/dossier.json via the untouched vendored kit library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });

const outShots = join(outDir, 'screenshots');
mkdirSync(outShots, { recursive: true });
const srcShots = join(repoRoot, 'screenshots');
if (existsSync(srcShots)) {
  cpSync(srcShots, outShots, { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierBytes = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier refused entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
