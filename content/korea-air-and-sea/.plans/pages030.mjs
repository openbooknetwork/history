// Writes the page files, routes and markers of section 030, mines-fire-and-jets. Run from the repo root:
//   node content/korea-air-and-sea/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-air-and-sea/.plan/030-mines-fire-and-jets/{pages,map,text}.yaml: titles, dates,
// frames, zones, labels, notes, sources and images are read from it, and the stages of the zones from .plan/stages.yaml.
// The numbers 020 to 040 are left for the phase pages of wonsan-mines-1950, which the battle implementor writes.
// Two markers that several pages show, sinuiju-november and antung-november, go into shared/markers.yaml, in a block
// of this script's own. One id has one rank, and the plan ranks the two differently from page to page: they have an
// equal rank here, so the one that a page lists first leads, which is the one the plan has lead on each page.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-air-and-sea';
const PLAN = `${STORY}/.plan/030-mines-fire-and-jets`;
const SEC = `${STORY}/pages/030-mines-fire-and-jets`;
const HEAD = `# Written by ${STORY}/.plans/pages030.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places, as the plan's markers give them. Mukden, Anshan and Hyesanjin, which the plan gives no point, stand at the
// coordinates of the Wikipedia articles on Shenyang, Anshan and Hyesan.
const P = {
  wonsan: [127.443, 39.153], kalma: [127.49, 39.19], yodo: [127.63, 39.235], ungdo: [127.63, 39.285],
  sindo: [127.535, 39.212], hwangtodo: [127.555, 39.17], kanggye: [126.6, 40.967], sinuiju: [124.4, 40.1],
  antung: [124.385, 40.12], bridges: [124.3915, 40.1149], hyesanjin: [128.1833, 41.4], chinnampo: [125.409, 38.736],
  mukden: [123.4281, 41.8025], anshan: [122.994, 41.108], suiho: [124.963, 40.462], gimpo: [126.791, 37.558],
  // the carriers: no file gives their position. A point in the Sea of Japan some 220 miles from Sinuiju, by the plan
  carriers: [128.5, 39.9],
  // the battle cards of the two air fights, where the routes to them end
  jetFight: [124.44, 40.085], sabreFight: [124.42, 40.0],
};

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });

const SINUIJU = { at: P.sinuiju, icon: 'landmark', color: 'north-korea', shared: true, rank: 1 };
// no zone of the page holds Antung: the marker takes the family the map design gives the towns beyond the Yalu
const ANTUNG = { at: P.antung, icon: 'plane', color: 'china', shared: true, rank: 1 };

const pages = {
  'the-mines-of-wonsan': { dir: '010', markers: {
    'wonsan-october': { at: P.wonsan, icon: 'anchor', color: 'south-korea' },
    'kalma-october': { at: P.kalma, icon: 'target', color: 'north-korea' },
    'yo-do-october': { at: P.yodo, icon: 'map-pin', color: 'north-korea' },
    'ung-do-october': { at: P.ungdo, icon: 'map-pin', color: 'north-korea' },
    'sin-do-october': { at: P.sindo, icon: 'map-pin', color: 'north-korea' },
    'hwangto-do-october': { at: P.hwangtodo, icon: 'map-pin', color: 'north-korea' },
  } },
  'kanggye-burns': { dir: '050', markers: {
    kanggye: { at: P.kanggye, icon: 'flame', color: 'north-korea' },
    'sinuiju-november': SINUIJU,
  } },
  'jets-fight-jets': { dir: '060',
    routes: {
      // over the Yalu from Antung to Sinuiju (Futrell, Y'Blood), and on to the card just east of the town, so the line
      // shows from under the two icons. The turns of the fight are not drawn
      'soviet-migs-1950-sinuiju': route('Soviet MiG-15s come over the Yalu from Antung to Sinuiju, 8 November 1950', 'soviet',
        [P.antung, P.sinuiju, P.jetFight]),
    },
    markers: { 'sinuiju-november': null, 'antung-november': ANTUNG } },
  'sinuiju-burns': { dir: '070', markers: {
    'sinuiju-november': null,
    'antung-november': null,
    // over Antung where the two icons meet, as the plan ranks them
    'sinuiju-bridges-november': { at: P.bridges, icon: 'bomb', color: 'north-korea', rank: 2 },
  } },
  'the-yalu-bridges': { dir: '080',
    // no file gives the day of the attacks on Hyesanjin, so neither route comes first
    legs: [['task-force-77-1950-sinuiju', 'task-force-77-1950-hyesanjin']],
    routes: {
      // reconstructions: both start at the inferred point of the carriers and run straight, over Korea alone
      'task-force-77-1950-sinuiju': route('Aircraft of Task Force 77 fly from the Sea of Japan to Sinuiju, November 1950', 'usa',
        [P.carriers, P.sinuiju]),
      'task-force-77-1950-hyesanjin': route('Aircraft of Task Force 77 fly from the Sea of Japan to Hyesanjin, November 1950', 'usa',
        [P.carriers, P.hyesanjin]),
    },
    markers: {
      'sinuiju-november': null,
      'antung-november': null,
      hyesanjin: { at: P.hyesanjin, icon: 'unlink', color: 'north-korea' },
      chinnampo: { at: P.chinnampo, icon: 'anchor', color: 'south-korea' },
    } },
  'the-soviet-fighter-corps': { dir: '090',
    // the units move at about the same time
    legs: [['soviet-fighters-1950-mukden-antung', 'soviet-fighters-1950-anshan-antung']],
    routes: {
      // Shen Zhihua gives the bases and no path: both are drawn straight
      'soviet-fighters-1950-mukden-antung': route('Soviet fighters move from Mukden to Antung, about the end of November 1950', 'soviet',
        [P.mukden, P.antung]),
      'soviet-fighters-1950-anshan-antung': route('Soviet fighters move from Anshan to Antung, about the end of November 1950', 'soviet',
        [P.anshan, P.antung]),
    },
    markers: {
      mukden: { at: P.mukden, icon: 'plane', color: 'china' },
      anshan: { at: P.anshan, icon: 'plane', color: 'china' },
      'antung-november': null,
      'sinuiju-november': null,
      'suiho-november': { at: P.suiho, icon: 'zap', color: 'north-korea' },
    } },
  'the-first-sabres': { dir: '100',
    routes: {
      // only the two ends are given: straight, to the card a few miles south of Sinuiju
      'sabres-1950-gimpo-sinuiju': route('American Sabres fly from Gimpo towards Sinuiju, 17 December 1950', 'usa',
        [P.gimpo, P.sabreFight]),
    },
    markers: {
      'gimpo-december': { at: P.gimpo, icon: 'plane', color: 'south-korea' },
      'sinuiju-november': null,
    } },
};
// a marker given as null is written by another page, in the shared file

// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones];
  const patch = patches[id];
  for (const z of (Array.isArray(patch) ? patch : patch?.zones) || []) {
    const zone = typeof z === 'string' ? z : z.id;
    if (!list.includes(zone)) list.push(zone);
  }
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) || z);
};
const list = a => '[' + a.map(x => (Array.isArray(x) ? list(x) : x)).join(', ') + ']';
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Mines, Fire and Jets"\n');
let shared = '';
for (const p of plan.filter(x => !x.phase_of)) {
  const page = pages[p.id], map = maps[p.id], routes = page.routes || {};
  same(p.markers, Object.keys(page.markers), p.id);
  same((map.routes || []).map(r => r.id), Object.keys(routes), p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: ${list(page.legs || Object.keys(routes))}\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  let m = HEAD;
  for (const id of p.markers) {
    const d = page.markers[id], own = map.markers[id];
    if (!d) continue;
    const pictures = d.shared ? Object.values(texts).flatMap(t => t.images || []) : texts[p.id].images || [];
    const image = pictures.find(i => i.on === `marker ${id}`);
    const note = d.note || own.note;
    const text = `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
      (image ? `  image: ${image.name}\n` : '') + `  label: ${q(d.label || own.name)}\n` + (note ? `  note: ${q(note)}\n` : '') +
      (d.rank || own.rank ? `  rank: ${d.rank || own.rank}\n` : '');
    if (d.shared) shared += text; else m += text;
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m);
  for (const [id, f] of Object.entries(routes)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
// the shared markers, in this script's block of the story's file
const OPEN = `# section 030: written by ${STORY}/.plans/pages030.mjs\n`, CLOSE = '# section 030: the end\n';
const FILE = `${STORY}/shared/markers.yaml`;
const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const from = old.indexOf(OPEN), to = old.indexOf(CLOSE);
const block = OPEN + shared + CLOSE;
fs.writeFileSync(FILE, from < 0 ? old + (old && !old.endsWith('\n') ? '\n' : '') + block : old.slice(0, from) + block + old.slice(to + CLOSE.length));
console.log('section 030: wrote', Object.keys(pages).length, 'pages');
