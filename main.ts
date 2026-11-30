// Emberfall Vale's hand-in: preserve the destination and hand the judge our offline valley.
import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';
const local = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
mkdirSync(destination, { recursive: true });
cpSync(join(local, 'game'), join(destination, 'game'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
if (existsSync(join(local, 'screenshots'))) cpSync(join(local, 'screenshots'), join(destination, 'screenshots'), { recursive: true });
try {
  writeFileSync(join(destination, 'dossier.json'), buildDossier(destination, caps));
  console.log('Emberfall Vale dossier written. Keep the last ember alive.');
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(refusalReport(destination, caps, error));
  process.exitCode = 1;
}

// Enumerate independent refusals so a single bad image cannot hide an oversized game.
function dossierRefusals(dir: string, limits: DossierCaps): string[] {
  const refusals: string[] = [];
  const n = (value: number) => value.toLocaleString('en-US');
  const isDir = (path: string) => { try { return lstatSync(path).isDirectory(); } catch { return false; } };
  const list = (path: string, label: string) => {
    try { return readdirSync(path, { withFileTypes: true }); }
    catch { refusals.push(`dossier: ${label} cannot be read`); return []; }
  };
  const root = join(dir, 'game');
  if (!isDir(root)) refusals.push('dossier: game/ is missing or not a directory (static files require game/index.html)');
  else {
    let count = 0, bytes = 0;
    const stack = [''];
    const files: {path: string; bytes: number}[] = [];
    while (stack.length) {
      const parent = stack.pop()!;
      for (const entry of list(join(root, parent), 'game/' + parent)) {
        const path = parent ? parent + '/' + entry.name : entry.name;
        count++;
        const pathBytes = Buffer.byteLength(path), maxPath = limits.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;
        if (pathBytes > maxPath) refusals.push(`dossier cap: game/${path} is a path of ${n(pathBytes)} bytes (max ${n(maxPath)})`);
        const stat = lstatSync(join(root, path));
        if (stat.isDirectory()) {
          stack.push(path);
          if (path === 'index.html') refusals.push('dossier: game/index.html is a directory, not the page');
        } else if (stat.isFile()) { bytes += stat.size; files.push({path, bytes:stat.size}); }
        else refusals.push(`dossier: game/${path} is a symbolic link or special file (plain files and directories only)`);
      }
    }
    if (count > (limits.game_max_files ?? Infinity)) refusals.push(`dossier cap: game/ has ${n(count)} files and directories (max ${n(limits.game_max_files!)})`);
    if (bytes > (limits.game_max_bytes ?? Infinity)) refusals.push(`dossier cap: game/'s files come to ${n(bytes)} bytes (max ${n(limits.game_max_bytes!)})`);
    const index = files.find(f => f.path === 'index.html');
    if (!index && !isDir(join(root,'index.html'))) refusals.push('dossier: game/index.html is missing (the page a browser opens)');
    if (index && index.bytes > INDEX_HTML_MAX_BYTES) refusals.push(`dossier cap: game/index.html is ${n(index.bytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  }
  const shots = join(dir,'screenshots');
  if (!isDir(shots)) refusals.push('dossier: screenshots/ is missing or not a directory (PNG or JPEG screenshots, first by name is the cover)');
  else {
    const names = list(shots,'screenshots/').filter(e => e.isFile() && !e.name.startsWith('.')).map(e => e.name).sort();
    const max = Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES,DOSSIER_MAX_IMAGES);
    const maxBytes = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES,DOSSIER_MAX_BYTES);
    if (!names.length) refusals.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (names.length > max) refusals.push(`dossier cap: screenshots/ has ${names.length} files (max ${max}): ${names.join(', ')}`);
    for (const name of names) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) refusals.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      const path = join(shots,name), size = lstatSync(path).size;
      if (size > maxBytes) refusals.push(`dossier cap: screenshots/${name} is ${n(size)} bytes (max ${n(maxBytes)})`);
      const head = Buffer.alloc(8), fd = openSync(path,'r');
      try { readSync(fd,head,0,8,0); } finally { closeSync(fd); }
      if (!head.equals(Buffer.from([137,80,78,71,13,10,26,10])) && !(head[0]===255 && head[1]===216 && head[2]===255)) refusals.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return refusals;
}
function refusalReport(dir: string, limits: DossierCaps, error: Error): string {
  let reasons: string[] = [];
  try { reasons = dossierRefusals(dir, limits); } catch { /* The original refusal still explains an unreadable path. */ }
  if (!reasons.length) return `main.ts: no dossier.json written: ${error.message}`;
  return [`main.ts: no dossier.json written: buildDossier refuses this entry (${reasons.length} ${reasons.length===1?'reason':'reasons'}):`, ...reasons.map(r=>'  '+r), `(buildDossier stopped at the first it met: ${error.message})`].join('\n');
}
