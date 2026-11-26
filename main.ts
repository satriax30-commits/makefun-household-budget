// Hearth & Ledger — make.fun entry program (Node 22, standard library only).
// The site is plain static files under app/ (index.html plus ES modules, CSS,
// no build step) and its screenshots under screenshots/. This program hands
// both in: it copies app/ and screenshots/ beside this file to /output and
// writes /output/dossier.json with the vendored make.fun library, exactly as
// the kit's starter does. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly, before writing anything, if the site entry point is missing:
// a dossier built from a half-copied app would be worse than no dossier.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing — refusing to build a dossier');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
