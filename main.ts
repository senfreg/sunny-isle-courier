// ISLAND RUN R3 / Sunny Isle Courier — hook: 96 parcels before sunset, battery dies you walk.
// 590-node road graph, golden shortest route,
// near/mid/far contracts and battery trade-offs on one bright open-world island.
// game/ is plain static files a desktop browser loads offline; this program copies game/
// and screenshots/ to /output and writes /output/dossier.json with the vendored library.
// Serve locally with `node serve.ts`, then open http://localhost:8080.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(here, caps));
} catch (e) {
  if (e instanceof DossierError) { console.error(e.message); process.exit(1); }
  throw e;
}
console.log('ISLAND RUN R3 (590 nodes, 96 parcels before sunset, near/mid/far) dossier written to', out);
