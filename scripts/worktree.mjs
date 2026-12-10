// This book's own setup of a story's worktree, which `harita worktree <story>` runs there after its install, as
// `npm run worktree -- <story>`. Safe to run again, and it does nothing in the main checkout:
//   node scripts/worktree.mjs <story>
// 1. A Winslow port of the worktree's own, in `.winslow/port`. A Winslow server serves the checkout it was started
//    in and no other, so each worktree has its server, and each server its port. The main checkout keeps 8866.
//    `launcher.py`, `scripts/winslow-port.sh`, `scripts/keep-server.sh` and `scripts/claude.sh` read the file.
// 2. `uv sync`: the Python of the pipeline.
// Claude Code learns the port from `WINSLOW_PORT` in the shell that starts it, and from nowhere else: a settings
// file's `env` is not read for `.mcp.json`, and a server of the local scope is kept by the main checkout's folder
// for every worktree. So the session is started with `scripts/claude.sh`.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const FIRST = 8867; // 8866 is the main checkout's
const out = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8' });
const read = file => { const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : ''; return /^\d+$/.test(text) ? Number(text) : null; };

// the ports the other checkouts hold: the file of each, or the port its .mcp.json names where a hand wrote it there
export function held(dirs, here) {
  const ports = new Set([FIRST - 1]);
  for (const dir of dirs.filter(d => path.resolve(d) !== path.resolve(here))) {
    const port = read(path.join(dir, '.winslow/port')), mcp = path.join(dir, '.mcp.json');
    if (port) ports.add(port);
    else if (fs.existsSync(mcp)) for (const [, p] of fs.readFileSync(mcp, 'utf8').matchAll(/127\.0\.0\.1:(\d+)/g)) ports.add(Number(p));
  }
  return ports;
}
// the lowest port from FIRST that no checkout holds and no program listens on
export function free(ports, listens = p => out('lsof', ['-ti', `tcp:${p}`, '-sTCP:LISTEN']).stdout.trim() !== '') {
  for (let p = FIRST; p < FIRST + 200; p++) if (!ports.has(p) && !listens(p)) return p;
  throw new Error(`no free port from ${FIRST}`);
}

function main() {
  const story = process.argv[2] ?? process.env.KITAP_STORY ?? '<story>';
  const dirs = [...out('git', ['worktree', 'list', '--porcelain']).stdout.matchAll(/^worktree (.*)$/gm)].map(m => m[1]);
  const here = fs.realpathSync(process.cwd());
  if (!dirs.length || fs.realpathSync(dirs[0]) === here) { console.log('the main checkout: its port stays 8866, nothing to set up'); return; }
  const file = '.winslow/port';
  let port = read(file);
  if (!port) {
    port = free(held(dirs, here));
    fs.mkdirSync('.winslow', { recursive: true });
    fs.writeFileSync(file, `${port}\n`, { flag: 'w' });
  }
  if (fs.existsSync('pyproject.toml') && spawnSync('uv', ['sync'], { stdio: 'inherit' }).status !== 0) process.exit(1);
  console.log(`Winslow port of this worktree: ${port}\nStart Claude here with: scripts/claude.sh\nthen type: /build-story ${story}`);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) main();
