// Writes the page files, routes and markers of section 010, the-first-week. Run from the repo root:
//   node content/korea-air-and-sea/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-air-and-sea/.plan/010-the-first-week/{pages,map,text}.yaml: titles, dates, frames,
// zones, labels, notes, sources and images are read from it, the zones build adds from .plan/zone-patches.yaml, and
// the stages of the zones from .plan/stages.yaml.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-air-and-sea';
const PLAN = `${STORY}/.plan/010-the-first-week`;
const SEC = `${STORY}/pages/010-the-first-week`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => (fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) : null);

const plan = load(`${PLAN}/pages.yaml`).filter(p => !p.phase_of), maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const patches = load(`${STORY}/.plan/zone-patches.yaml`) || {}, stages = load(`${STORY}/.plan/stages.yaml`) || {};

// Places by the coordinates of their Wikipedia articles (read 1 January 2027), unless a comment says otherwise
const P = {
  jinhae: [128.6667, 35.15], bangeojin: [129.4224, 35.5107], gimpo: [126.7906, 37.5581], jumunjin: [128.8333, 37.8833],
  samcheok: [129.165, 37.45], pyongyang: [125.7475, 39.0167],
  suwon: [127.0069, 37.2386],      // Suwon Air Base: both pages mark the airfield
  busan: [129.04, 35.103],         // the harbour, as korea-invasion-1950 marks it: the article's point is some 9 km inland
  seoul: [126.978, 37.566],        // as korea-invasion-1950 and this story's zones.mjs have it
  blockade: [129.0, 39.6],         // no place: open water off the east coast, between the 38th parallel and 41 degrees north
};
// The sites of the battle cards, where routes end
const site = id => load(`${STORY}/shared/battles/${id}/battle.yaml`).lnglat;

const route = (name, color, coordinates, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } });
const N = 'north-korea', S = 'south-korea';

const pages = {
  'the-ship-off-busan': { dir: '010',
    together: [['baekdusan-1950-korea-strait', 'northern-steamer-1950-korea-strait']],
    routes: {
      // a reconstruction: out of the bay of Jinhae west of Gadeokdo, round the south of Busan on open water and up the
      // coast to three miles east of Bangeojin; then toward the smoke in the east, and south after the ship to the card
      'baekdusan-1950-korea-strait': route('The Baekdusan sails from Jinhae and follows the unmarked ship, 25–26 June 1950', S,
        [P.jinhae, [128.65, 35.135], [128.66, 35.10], [128.69, 35.06], [128.765, 35.03], [128.80, 34.97], [128.95, 34.97], [129.13, 35.03], [129.27, 35.17],
          [129.40, 35.34], [129.49, 35.485], [129.55, 35.45], [129.54, 35.35], [129.47, 35.26], site('korea-strait-1950')]),
      // a reconstruction: from the horizon east of the Baekdusan south to the card, without the turns she made
      'northern-steamer-1950-korea-strait': route('The unmarked North Korean ship heads south, 25–26 June 1950', N,
        [[129.72, 35.50], [129.67, 35.37], [129.56, 35.25], site('korea-strait-1950')]),
    },
    markers: {
      'busan-june': { at: P.busan, icon: 'anchor', color: S },
      'jinhae-june': { at: P.jinhae, icon: 'ship', color: S },
      'bangeojin-june': { at: P.bangeojin, icon: 'eye', color: S },
    } },
  'first-air-battles': { dir: '020',
    routes: {
      // the two places are Futrell's, in their order, and the line between them is straight
      'northern-yaks-1950-gimpo': route('Five North Korean Yaks sweep over Seoul toward Gimpo, 27 June 1950', N, [P.seoul, P.gimpo]),
    },
    markers: {
      'gimpo-june': { at: P.gimpo, icon: 'plane', color: S },
      'suwon-june': { at: P.suwon, icon: 'plane', color: S },
      'seoul-june': { at: P.seoul, icon: 'landmark', color: S },
    } },
  'the-war-goes-north': { dir: '030', routes: {},
    markers: {
      'pyongyang-june': { at: P.pyongyang, icon: 'bomb', color: N },
      'suwon-29-june': { at: P.suwon, icon: 'plane', color: S },
      'seoul-29-june': { at: P.seoul, icon: 'landmark', color: N },
      'north-korean-coast': { at: P.blockade, icon: 'ship' },
    } },
  'torpedo-boats-off-jumunjin': { dir: '040',
    routes: {
      // a reconstruction from Field's directions: north along the shore, the turn toward the ships at the card, and
      // away to the open sea; the lengths are inferred
      'northern-torpedo-boat-1950-jumunjin': route('One torpedo boat turns toward the ships and escapes out to sea, 2 July 1950', N,
        [P.jumunjin, [128.85, 37.90], [128.84, 37.94], [128.825, 37.975], [128.84, 38.00], [128.90, 37.995], [129.00, 38.02],
          [129.20, 38.07], [129.50, 38.10]]),
    },
    markers: {
      jumunjin: { at: P.jumunjin, icon: 'anchor', color: N },
      'samcheok-july': { at: P.samcheok, icon: 'flag', color: N },
    } },
};

// the plan's zones, then those the patches add, then each zone's stage in its place
const zonesOf = id => {
  const list = [...maps[id].zones];
  for (const zone of patches[id]?.zones || []) if (!list.includes(zone)) list.push(zone);
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) || z);
};
const same = (a, b, what) => { if (a.join() !== b.join()) throw new Error(`${what}: the plan has ${a}, the script ${b}`); };
// routes travelled at the same time stand in a list of their own and count as one leg
const listed = (ids, together = []) => ids.flatMap(id => {
  const group = together.find(g => g.includes(id));
  return !group ? [id] : group[0] === id ? [`[${group.join(', ')}]`] : [];
}).join(', ');

const entry = (id, d, own, images) => {
  const image = (images || []).find(i => i.on === `marker ${id}`);
  return `${id}:\n  lnglat: [${d.at.join(', ')}]\n  icon: ${d.icon}\n` + (d.color ? `  color: ${d.color}\n` : '') +
    (image ? `  image: ${image.name}\n` : '') + `  label: ${q(own.name)}\n  note: ${q(own.note)}\n` +
    (own.rank ? `  rank: ${own.rank}\n` : '');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The First Week"\n');
for (const p of plan) {
  const page = pages[p.id], map = maps[p.id], ids = Object.keys(page.routes);
  same(p.markers, Object.keys(page.markers), p.id);
  same((map.routes || []).map(r => r.id), ids, p.id);
  const dir = path.join(SEC, `${page.dir}-${p.id}`);
  fs.mkdirSync(ids.length ? path.join(dir, 'routes') : dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: ${p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when}\nbbox: [${map.bbox.join(', ')}]\n` +
    `zones: [${zonesOf(p.id).join(', ')}]\nroutes: [${listed(ids, page.together)}]\nmarkers: [${p.markers.join(', ')}]\n`;
  if (p.battles?.length) y += `battle: ${p.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + p.markers.map(id => entry(id, page.markers[id], map.markers[id], texts[p.id].images)).join(''));
  for (const [id, f] of Object.entries(page.routes)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify(f) + '\n');
  }
}
console.log('section 010: wrote', plan.length, 'pages');
