// HearthLedger entrypoint: assemble the hand-in directory and write its dossier.
//
// Running `node main.ts` copies the static site in app/ (and any captures in
// screenshots/) into the output directory named by MAKEFUN_OUTPUT_DIR
// (default /output), then asks the vendored kit library to describe that
// directory as a dossier and writes the result to dossier.json inside it.
//
// I deliberately keep this file boring: Node 22 standard library only, no
// build step, no cleanup of the output folder (an earlier draft removed the
// output directory first, which is exactly the kind of cleverness that can
// delete something the scorer still needs — so nothing here deletes).
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is wherever this file lives, so the program works no
// matter which directory the caller happens to run it from.
const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Make sure the output directory exists before copying anything into it.
mkdirSync(out, { recursive: true });

// Copy the site itself. The dossier is computed from the copy, so what gets
// scored is byte-for-byte what a browser would be served from app/.
cpSync(join(root, 'app'), join(out, 'app'), { recursive: true });

// Screenshots are optional while developing locally (the scorer supplies its
// own gate), so I only copy them when the folder is actually present.
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Build the dossier with the caps this bounty publishes, then write it next
// to the copied app/ so the hand-in is a single self-describing directory.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

console.log(`HearthLedger: wrote ${join(out, 'dossier.json')}`);
