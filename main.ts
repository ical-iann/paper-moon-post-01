// Paper Moon Post — a roguelike deckbuilder entry for make.fun (Node 22, standard library only).
//
// The game itself lives in game/ as plain static files (index.html plus ES modules and one
// stylesheet, no libraries, no network requests), so a desktop browser can play it offline.
// This entrypoint hands the entry in: it copies game/ and screenshots/ from beside this file
// into the output directory (/output in the grader, or $MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with the vendored make.fun library, which summarises exactly what was
// handed in. The copy is byte-for-byte and nothing here reads the clock or the network, so
// repeated runs over the same staging tree produce identical output.
//
// Play locally with `node serve.ts` (http://localhost:8080), or just open game/index.html.
// Local dossier test:  MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, identical to the starter kit's: the dossier text budget, at most four
// screenshots of at most 256 KiB each, and the game/ tree limits (entry count, total bytes,
// and the longest allowed path under game/).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shotCount = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  console.log(
    `dossier.json written to ${join(out, 'dossier.json')} ` +
      `(${dossier.length} bytes, game/ copied, ${shotCount} screenshot${shotCount === 1 ? '' : 's'})`,
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list every obvious problem at once so a local
  // run shows the whole repair list instead of one item per attempt.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const problem of obviousProblems(out)) console.error(`  ${problem}`);
  process.exitCode = 1;
}

/** Cheap pre-flight checks mirroring the caps above: missing index, screenshot count/size,
 *  and the game/ entry count and total bytes. Returns one line per problem found. */
function obviousProblems(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) found.push('game/index.html is missing');
  let entries = 0;
  let bytes = 0;
  const stack = [gameDir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    let listing;
    try {
      listing = readdirSync(current, { withFileTypes: true });
    } catch {
      found.push(`${current} cannot be read`);
      continue;
    }
    for (const entry of listing) {
      entries += 1;
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) bytes += lstatSync(path).size;
      else found.push(`${path} is not a plain file or directory`);
    }
  }
  if (entries > (caps.game_max_files ?? Infinity)) {
    found.push(`game/ has ${entries} entries (max ${caps.game_max_files})`);
  }
  if (bytes > (caps.game_max_bytes ?? Infinity)) {
    found.push(`game/ files total ${bytes} bytes (max ${caps.game_max_bytes})`);
  }
  const shotsDir = join(dir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir, { withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith('.'))
    : [];
  if (shots.length === 0) found.push('screenshots/ holds no image');
  if (shots.length > (caps.screenshots?.max ?? 4)) {
    found.push(`screenshots/ has ${shots.length} files (max ${caps.screenshots?.max})`);
  }
  for (const shot of shots) {
    const size = lstatSync(join(shotsDir, shot.name)).size;
    if (size > (caps.screenshots?.max_bytes ?? 262144)) {
      found.push(`screenshots/${shot.name} is ${size} bytes (max ${caps.screenshots?.max_bytes})`);
    }
    if (!/\.(png|jpe?g)$/i.test(shot.name)) found.push(`screenshots/${shot.name} is not a PNG or JPEG name`);
  }
  return found;
}
