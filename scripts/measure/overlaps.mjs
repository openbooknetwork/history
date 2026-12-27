// A measurement, not a part of the build: today's overlap check and the new one, side by side on the finished shapes
// of every story. It reads the saved shapes, cuts no zone, and writes only to --out. Run from the repo root:
//   node scripts/measure/overlaps.mjs --out <folder> [--shard <k>/<n>] [<story> ...]
//   node scripts/measure/overlaps.mjs --out <folder> --merge
// Without a story it runs every story, each in a process of its own. A shard runs the new way on every pair, so its
// time is the whole time, and today's check on each n-th pair. --merge reads the files of all shards, writes
// summary.md, and ends with an error if a verdict differs or a pair is missing.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createRequire } from 'module';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { parseArgs } from 'util';
import { readStory, storyFolders, hash } from '@openbooknetwork/kitap';
import engine from '../../node_modules/@openbooknetwork/harita/src/engine.mjs';

// the geometry library harita itself loads
const turf = createRequire(new URL('../../node_modules/@openbooknetwork/harita/src/engine.mjs', import.meta.url))('@turf/turf');
const SELF = fileURLToPath(import.meta.url), root = process.cwd(), cache = path.join(root, '.cache', 'kitap');
const LIMIT = 1, ASK_TODAY = 0.5; // km2: the build stops over the first, and the new way asks today's check over the second
const MARGIN = 0.01; // degrees around the box two polygons share
const CONTROL_EVERY = 10, CONTROL_SHIFT = 0.2; // each tenth pair again with one zone moved, so that some pairs do overlap

const { values: opt, positionals: named } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, shard: { type: 'string', default: '0/1' }, merge: { type: 'boolean' }, one: { type: 'string' } } });
const [shard, shards] = opt.shard.split('/').map(Number);
if (!opt.out || !(shard >= 0 && shard < shards)) { console.error('usage: overlaps.mjs --out <folder> [--shard <k>/<n>] [<story> ...] | --out <folder> --merge'); process.exit(2); }
const out = path.resolve(opt.out);
fs.mkdirSync(out, { recursive: true });
const km2 = f => turf.area(f) / 1e6;
const intersect = (a, b) => turf.intersect(turf.featureCollection([a, b]));
const polysOf = f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
const boxesMeet = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
const seconds = t0 => (performance.now() - t0) / 1e3;

// --- the new way: polygon by polygon, both cut to the box they share, the same two polygons measured once ---
const parts = f => polysOf(f).map(p => ({ p, box: turf.bbox(turf.polygon(p)), id: crypto.createHash('sha1').update(JSON.stringify(p)).digest('hex') }));
function cutTo(p, box) {
  const g = turf.bboxClip(turf.polygon(p), box);
  const polys = polysOf(g).filter(q => q[0]?.length >= 4).map(q => q.filter(r => r.length >= 4));
  return polys.length ? turf.multiPolygon(polys) : null;
}
function newArea(as, bs, seen) {
  let sum = 0;
  for (const a of as) for (const b of bs) {
    if (!boxesMeet(a.box, b.box)) continue;
    const key = a.id < b.id ? a.id + b.id : b.id + a.id;
    if (!seen.has(key)) {
      const box = [Math.max(a.box[0], b.box[0]) - MARGIN, Math.max(a.box[1], b.box[1]) - MARGIN, Math.min(a.box[2], b.box[2]) + MARGIN, Math.min(a.box[3], b.box[3]) + MARGIN];
      const p = cutTo(a.p, box), q = cutTo(b.p, box), o = p && q && intersect(p, q);
      seen.set(key, o ? km2(o) : 0);
    }
    sum += seen.get(key);
  }
  return sum;
}
const measure = fn => { const t0 = performance.now(); try { return { km2: fn(), s: seconds(t0) }; } catch (err) { return { error: err.message, s: seconds(t0) }; } };
// error, overlap or clean: what the check says of a pair
const verdict = r => r.error ? 'error' : r.km2 > LIMIT ? 'overlap' : 'clean';
function compare(a, b, fresh) {
  const today = measure(() => { const o = intersect(a, b); return o ? km2(o) : 0; });
  // over the second limit, and where the new way throws, today's check decides, so only a clean answer of it counts
  const asks = !!fresh.error || fresh.km2 > ASK_TODAY;
  return { today, new: fresh, asks, differs: verdict(asks ? today : fresh) !== verdict(today), alone: verdict(fresh) !== verdict(today) };
}

// The saved shapes of a story as the build finds them: harita works out the key, and a story whose shapes are not
// saved for its state today is an error here, where the build would cut it.
function load(story) {
  const rel = p => path.relative(root, p), dir = storyFolders(path.join(root, 'content'), rel).get(story);
  if (!dir) throw new Error(`"${story}" is not a story folder`);
  const fail = (where, msg) => { throw new Error(`${where}: ${msg}`); };
  const content = readStory({ root, story, engine });
  let saved = null;
  const readCache = file => {
    if (!fs.existsSync(file)) throw new Error(`no saved shapes for the state of today, ${rel(file)} is missing`);
    return saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  };
  const writeCache = () => { throw new Error('the saved shapes have another key, so harita cut the story again'); };
  engine.bundle(content, { root, where: rel(dir), log: () => {}, fail, cache, hash, readCache, writeCache, rel, options: {}, overlaps: [] });
  const zones = Object.values(content.state.zones), shapes = saved.shapes;
  const together = new Set(content.pages.flatMap(pg => pg.harita.zones.flatMap(a => pg.harita.zones.map(b => a + ' ' + b))));
  const box = Object.fromEntries(zones.map(z => [z.id, turf.bbox(shapes[z.id])]));
  // the pairs cleanZones checks
  const pairs = zones.flatMap(z => zones.filter(h => h.family !== z.family && h.id > z.id && together.has(z.id + ' ' + h.id) && boxesMeet(box[z.id], box[h.id])).map(h => [z.id, h.id]));
  return { shapes, pairs, zones: zones.length };
}

function runStory(story) {
  const t0 = performance.now(), { shapes, pairs, zones } = load(story), read = seconds(t0), t1 = performance.now();
  const P = Object.fromEntries([...new Set(pairs.flat())].map(id => [id, parts(shapes[id])])), prepare = seconds(t1);
  const seen = new Map(), fresh = pairs.map(([a, b]) => measure(() => newArea(P[a], P[b], seen)));
  const rows = [], controls = [];
  pairs.forEach(([a, b], i) => {
    if (i % shards !== shard) return;
    rows.push({ i, a, b, ...compare(shapes[a], shapes[b], fresh[i]) });
    if (Math.floor(i / shards) % CONTROL_EVERY) return;
    const moved = structuredClone(shapes[b]);
    turf.coordEach(moved, c => { c[0] += CONTROL_SHIFT; });
    controls.push({ i, a, b, ...compare(shapes[a], moved, measure(() => newArea(P[a], parts(moved), new Map()))) });
  });
  const result = { story, shard, shards, node: process.version, zones, pairs: pairs.length, read, new: prepare + fresh.reduce((n, r) => n + r.s, 0), rows, controls };
  fs.writeFileSync(path.join(out, `${story}.${shard}.json`), JSON.stringify(result, null, 1) + '\n');
}

// the files of all shards as one result for each story, and the stories that lack a shard or a pair
function merge() {
  const files = fs.readdirSync(out, { recursive: true }).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(out, f), 'utf8')));
  const byStory = Map.groupBy(files, f => f.story), done = [], failed = [];
  for (const s of stories) {
    const list = byStory.get(s) ?? [], rows = list.flatMap(f => f.rows).sort((a, b) => a.i - b.i);
    if (!list.length || list.length !== list[0].shards || rows.length !== list[0].pairs || rows.some((r, i) => r.i !== i)) { failed.push(s); continue; }
    // the middle time of the shards, and today's check where the new way asks it
    const news = list.map(f => f.new).sort((a, b) => a - b);
    done.push({ story: s, zones: list[0].zones, pairs: list[0].pairs, rows, controls: list.flatMap(f => f.controls), today: rows.reduce((n, r) => n + r.today.s, 0), new: news[news.length >> 1] + rows.reduce((n, r) => n + (r.asks ? r.today.s : 0), 0) });
  }
  return summary(done, failed);
}

function summary(done, failed) {
  const count = (list, f) => list.filter(f).length, all = done.flatMap(d => d.rows.map(r => ({ story: d.story, ...r }))), moved = done.flatMap(d => d.controls.map(r => ({ story: d.story, ...r })));
  const show = r => r.error ? `error: ${r.error}` : `${r.km2.toFixed(4)} km2`;
  const line = r => `- ${r.story}: ${r.a} and ${r.b}: today ${show(r.today)}, new ${show(r.new)}`;
  const list = (title, rows) => [`\n**${title}: ${rows.length}**\n`, ...rows.slice(0, 40).map(line), ...(rows.length > 40 ? [`- and ${rows.length - 40} more, in the files`] : [])];
  const wrong = [...all, ...moved].filter(r => r.differs), total = f => done.reduce((n, d) => n + d[f], 0);
  // where the new way differs from today's area by more than a millionth part, or 0.000001 km2
  const area = [...all, ...moved].filter(r => !r.today.error && !r.new.error && Math.abs(r.today.km2 - r.new.km2) > 1e-6 * Math.max(1, r.today.km2));
  const text = [
    `## ${wrong.length || failed.length ? 'NOT EQUAL OR NOT COMPLETE' : 'Every verdict is equal'}`,
    `\n${done.length} of ${done.length + failed.length} stories, ${all.length} pairs, and ${moved.length} pairs again with one zone moved ${CONTROL_SHIFT} degrees, ${count(moved, r => verdict(r.today) === 'overlap')} of which overlap. Node ${process.version}.`,
    '\n| story | zones | pairs | today, s | new, s | times faster |\n|---|---|---|---|---|---|',
    ...[...done].sort((a, b) => b.today - a.today).map(d => `| ${d.story} | ${d.zones} | ${d.pairs} | ${d.today.toFixed(1)} | ${d.new.toFixed(1)} | ${d.pairs ? (d.today / d.new).toFixed(1) : '-'} |`),
    `| **all** | ${total('zones')} | ${total('pairs')} | ${total('today').toFixed(1)} | ${total('new').toFixed(1)} | ${total('new') ? (total('today') / total('new')).toFixed(1) : '-'} |`,
    ...list('Verdict differs', wrong), ...list('Verdict of the new way alone differs, before it asks today\'s check', [...all, ...moved].filter(r => r.alone && !r.differs)),
    ...list('Area differs', area), ...list('Real pairs between 0.5 and 1 km2', all.filter(r => r.today.km2 > ASK_TODAY && r.today.km2 <= LIMIT)),
    ...list('Real pairs where the new way asks today\'s check', all.filter(r => r.asks)), ...list('Errors', [...all, ...moved].filter(r => r.today.error || r.new.error)),
    ...(failed.length ? [`\n**Stories without a result:** ${failed.join(', ')}. The log says why.`] : []),
    '\nThe finished shapes are already without their small pieces, so this run cannot show what dropping them first changes.',
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(out, 'summary.md'), text);
  console.log(text);
  return wrong.length || failed.length ? 1 : 0;
}

const stories = named.length ? named : [...storyFolders(path.join(root, 'content'), p => path.relative(root, p)).keys()].sort();
if (opt.merge) process.exitCode = merge();
else if (opt.one) runStory(opt.one);
else for (const s of stories) {
  const t0 = performance.now();
  const { status } = spawnSync(process.execPath, ['--max-old-space-size=10000', SELF, '--out', out, '--shard', opt.shard, '--one', s], { stdio: 'inherit' });
  console.log(`${s}: ${status === 0 ? 'done' : 'FAILED'} in ${seconds(t0).toFixed(1)} s`);
  if (status !== 0) process.exitCode = 1;
}
