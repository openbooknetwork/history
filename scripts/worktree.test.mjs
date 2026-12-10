// The port a worktree takes: scripts/worktree.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { free, held } from './worktree.mjs';

test('a worktree takes the lowest port that no checkout holds and nothing listens on', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-'));
  const dir = (name, files) => { for (const [f, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(root, name, f)), { recursive: true }); fs.writeFileSync(path.join(root, name, f), text); } return path.join(root, name); };
  const dirs = [
    dir('main', { '.mcp.json': '{"url": "http://127.0.0.1:8866/mcp"}' }),
    dir('by-hand', { '.mcp.json': '{"url": "http://127.0.0.1:8867/mcp"}' }),
    dir('by-script', { '.winslow/port': '8868\n', '.mcp.json': '{"url": "http://127.0.0.1:8866/mcp"}' }),
    dir('here', { '.mcp.json': '{"url": "http://127.0.0.1:8866/mcp"}' }),
  ];
  const ports = held(dirs, dirs[3]);
  assert.deepEqual([...ports].sort(), [8866, 8867, 8868]);
  assert.equal(free(ports, () => false), 8869);
  assert.equal(free(ports, p => p === 8869), 8870);
});
