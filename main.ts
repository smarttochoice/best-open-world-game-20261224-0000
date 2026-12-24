// Saltmarsh Courier — entrypoint.
//
// The game itself is the static site under game/ (index.html plus the ES
// modules in game/src/, no build step and no network requests). This program
// is only the courier that hands that site to the grader: it stages game/ and
// screenshots/ into the output directory and writes dossier.json beside them
// with the vendored make.fun library, so the judge reads one summary of what
// was shipped.
//
// Local run (MAKEFUN_OUTPUT_DIR stands in for the grader's /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it with: node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ENTRY_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this competition. text_max_bytes shapes the dossier
// bytes; the rest mirror what the scorer refuses outright, so checking them
// here turns a silent grading refusal into a readable local failure.
const CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

interface StagedTree {
  entries: number;
  bytes: number;
  problems: string[];
}

/** Walk a staged tree once, measuring it against the caps that apply to it. */
function measureTree(root: string, label: string, maxEntries: number, maxBytes: number, maxPathBytes: number): StagedTree {
  const problems: string[] = [];
  let entries = 0;
  let bytes = 0;
  const pending: string[] = [root];

  while (pending.length > 0) {
    const dir = pending.pop() as string;
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, item.name);
      const shown = `${label}/${relative(root, full).split(sep).join('/')}`;
      entries += 1;
      if (Buffer.byteLength(shown.slice(label.length + 1)) > maxPathBytes) {
        problems.push(`${shown}: path is longer than ${maxPathBytes} bytes`);
      }
      const stat = lstatSync(full);
      if (stat.isDirectory()) {
        pending.push(full);
      } else if (stat.isFile()) {
        bytes += stat.size;
      } else {
        problems.push(`${shown}: links and special files do not ship; plain files only`);
      }
    }
  }

  if (entries > maxEntries) problems.push(`${label}/: ${entries} entries, cap is ${maxEntries}`);
  if (bytes > maxBytes) problems.push(`${label}/: ${bytes} bytes in all, cap is ${maxBytes}`);
  return { entries, bytes, problems };
}

/** The cover shot leads, so screenshot names and sizes get their own pass. */
function checkScreenshots(dir: string): string[] {
  const problems: string[] = [];
  const max = CAPS.screenshots?.max ?? 4;
  const maxBytes = CAPS.screenshots?.max_bytes ?? 262_144;
  if (!existsSync(dir)) return ['screenshots/: missing; the first shot by name is the cover'];

  const shots = readdirSync(dir, { withFileTypes: true })
    .filter((item) => item.isFile() && !item.name.startsWith('.'))
    .map((item) => item.name)
    .sort();

  if (shots.length === 0) problems.push('screenshots/: no image; the first shot by name is the cover');
  if (shots.length > max) problems.push(`screenshots/: ${shots.length} files (${shots.join(', ')}), cap is ${max}`);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`screenshots/${name}: names are letters, digits and . _ -, at most 128 characters`);
    }
    const size = lstatSync(join(dir, name)).size;
    if (size > maxBytes) problems.push(`screenshots/${name}: ${size} bytes, cap is ${maxBytes}`);
  }
  return problems;
}

function stage(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function main(): number {
  const gameFrom = join(ENTRY_DIR, 'game');
  const shotsFrom = join(ENTRY_DIR, 'screenshots');
  if (!existsSync(join(gameFrom, 'index.html'))) {
    console.error('Saltmarsh Courier: game/index.html is missing, nothing to hand in');
    return 1;
  }

  stage(gameFrom, join(OUTPUT_DIR, 'game'));
  if (existsSync(shotsFrom)) stage(shotsFrom, join(OUTPUT_DIR, 'screenshots'));
  else mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });

  // Report every cap the staged copy breaks in one go, instead of making the
  // author fix them one grader run at a time.
  const game = measureTree(
    join(OUTPUT_DIR, 'game'),
    'game',
    CAPS.game_max_files ?? 993,
    CAPS.game_max_bytes ?? 50_331_648,
    CAPS.game_path_max_bytes ?? 1_000,
  );
  const problems = [...game.problems, ...checkScreenshots(join(OUTPUT_DIR, 'screenshots'))];
  if (problems.length > 0) {
    console.error(`Saltmarsh Courier: dossier.json not written, ${problems.length} problem(s):`);
    for (const problem of problems) console.error(`  ${problem}`);
    return 1;
  }

  try {
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), buildDossier(OUTPUT_DIR, CAPS));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`Saltmarsh Courier: dossier.json not written: ${err.message}`);
    return 1;
  }

  console.log(
    `Saltmarsh Courier staged: game/ (${game.entries} entries, ${game.bytes} bytes), ` +
      `screenshots/ and dossier.json in ${OUTPUT_DIR}`,
  );
  return 0;
}

process.exitCode = main();
