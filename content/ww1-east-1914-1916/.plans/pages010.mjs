// Writes the page files and markers of section 010, the-first-battles. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/010-the-first-battles/{pages,map,text}.yaml. The plan gives
// the section no route: the moves are the battle cards'. No page has phases, so the folders run without gaps.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-east-1914-1916';
const SEC = `${STORY}/pages/010-the-first-battles`;
const PLAN = `${STORY}/.plan/010-the-first-battles`;
const HEAD = '# Written by content/ww1-east-1914-1916/.plans/pages010.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places by the coordinates of their Wikipedia articles (fetched 18 December 2026), except where said.
const P = {
  stalluponen: [22.573, 54.631],   // Nesterov; the article of the battle gives the same point
  goldap: [22.309, 54.316],        // Gołdap
  gumbinnen: [22.2, 54.583],       // Gusev
  insterburg: [21.812, 54.635],    // Chernyakhovsk
  konigsberg: [20.453, 54.7],      // Kaliningrad
  masurianLakes: [22.0, 54.0],     // Masurian Lake District
  angerburg: [21.75, 54.217],      // Węgorzewo
  vistula: [18.952, 54.362],       // the Vistula: the article's point, at its mouth
  krasnik: [22.217, 50.917],       // Kraśnik
  polichna: [22.334, 50.821],      // Polichna
  tanew: [22.258, 50.493],         // the Tanew: the article's point, at its mouth on the San
  lublin: [22.567, 51.25],         // Lublin
  komarow: [23.483, 50.633],       // Komarów-Osada
  zamosc: [23.253, 50.717],        // Zamość
  tomaszow: [23.417, 50.45],       // Tomaszów Lubelski
  krasnystaw: [23.167, 51.0],      // Krasnystaw
  // The two Lipas: the articles' points lie at their mouths on the Dniester, far south of the battle, so the marker
  // stands on each river's course in OpenStreetMap, at the latitude of the fighting east of Lemberg.
  gnilaLipa: [24.584, 49.6],
  zlotaLipa: [24.935, 49.501],
  lemberg: [24.032, 49.843],       // Lviv
  tarnopol: [25.6, 49.567],        // Ternopil
};

// A marker that two pages of different `when` show has a label and no note: one id has one note.
const M = {
  stalluponen: { lnglat: P.stalluponen, icon: 'map-pin', color: 'germany', label: 'Stallupönen', rank: 2 },
  gumbinnen: { lnglat: P.gumbinnen, icon: 'map-pin', color: 'germany', label: 'Gumbinnen', rank: 2 },
  insterburg: { lnglat: P.insterburg, icon: 'map-pin', color: 'germany', label: 'Insterburg' },
  konigsberg: { lnglat: P.konigsberg, icon: 'castle', color: 'germany', label: 'Königsberg' },
  lublin: { lnglat: P.lublin, icon: 'map-pin', color: 'russia', label: 'Lublin' },
};

const pages = [
  { id: 'stalluponen', dir: '010-stalluponen', bbox: [19.8, 53.4, 23.4, 55.2], zones: ['germany-1914', 'russia-1914'],
    markers: {
      stalluponen: M.stalluponen,
      goldap: { lnglat: P.goldap, icon: 'flag', color: 'germany', label: 'Goldap',
        note: "South end of François's line, 13 August 1914" },
      gumbinnen: M.gumbinnen,
      insterburg: M.insterburg,
      konigsberg: M.konigsberg,
      'masurian-lakes': { lnglat: P.masurianLakes, icon: 'waves', color: 'germany', label: 'the Masurian Lakes' },
    } },
  { id: 'gumbinnen', dir: '020-gumbinnen', bbox: [18.3, 53.2, 23.4, 55.2], zones: ['germany-1914', 'russia-1914'],
    markers: {
      // the plan ranks Gumbinnen 2 on this page: one id has one entry, so it has rank 2 on both pages
      gumbinnen: M.gumbinnen,
      stalluponen: M.stalluponen,
      insterburg: M.insterburg,
      angerburg: { lnglat: P.angerburg, icon: 'flag', color: 'germany', label: 'Angerburg',
        note: 'German XVII Corps falls back to this line, August 1914' },
      konigsberg: M.konigsberg,
      vistula: { lnglat: P.vistula, icon: 'waves', color: 'germany', label: 'the Vistula' },
    } },
  { id: 'krasnik', dir: '030-krasnik', bbox: [21.0, 50.1, 23.4, 51.6], zones: ['austria-hungary-1914', 'russia-1914'],
    markers: {
      krasnik: { lnglat: P.krasnik, icon: 'map-pin', color: 'russia', label: 'Kraśnik', rank: 2 },
      polichna: { lnglat: P.polichna, icon: 'flag', color: 'russia', label: 'Polichna',
        note: 'Austro-Hungarian V Corps takes the village, 23 August 1914' },
      tanew: { lnglat: P.tanew, icon: 'waves', label: 'the Tanew',
        note: 'The Austro-Hungarian army crosses, 22 – 23 August 1914' },
      lublin: M.lublin,
    } },
  { id: 'komarow', dir: '040-komarow', bbox: [22.2, 50.2, 24.5, 51.5], zones: ['austria-hungary-1914', 'russia-1914'],
    markers: {
      komarow: { lnglat: P.komarow, icon: 'map-pin', color: 'russia', label: 'Komarów', rank: 2 },
      zamosc: { lnglat: P.zamosc, icon: 'flag', color: 'russia', label: 'Zamość',
        note: "Auffenberg's army takes the town, 27 August 1914" },
      tomaszow: { lnglat: P.tomaszow, icon: 'flag', color: 'russia', label: 'Tomaszów',
        note: "Boroević's VI Corps sends its orders from here, August 1914" },
      krasnystaw: { lnglat: P.krasnystaw, icon: 'flag', color: 'russia', label: 'Krasnystaw',
        note: 'Russian XXV Corps driven back here, late August 1914' },
      lublin: M.lublin,
    } },
  { id: 'gnila-lipa', dir: '050-gnila-lipa', bbox: [23.5, 49.0, 26.0, 50.3],
    zones: ['austria-hungary-1914', 'russia-1914'],
    markers: {
      'gnila-lipa': { lnglat: P.gnilaLipa, icon: 'waves', color: 'austria-hungary', label: 'the Gnila Lipa', rank: 2 },
      'zlota-lipa': { lnglat: P.zlotaLipa, icon: 'waves', color: 'austria-hungary', label: 'the Zlota Lipa',
        note: "Brudermann's army beaten here, 26 – 27 August 1914" },
      'lemberg-falls-1914': { lnglat: P.lemberg, icon: 'castle', color: 'austria-hungary', label: 'Lemberg',
        note: 'Given up 2 September; Russians enter 3 September 1914', image: 'lemberg-1914' },
      tarnopol: { lnglat: P.tarnopol, icon: 'flag', color: 'austria-hungary', label: 'Tarnopol',
        note: 'Russian army crosses the frontier near here, 21 August 1914' },
    } },
];

const plan = yaml.load(fs.readFileSync(`${PLAN}/pages.yaml`, 'utf8'));
const text = yaml.load(fs.readFileSync(`${PLAN}/text.yaml`, 'utf8'));
const planned = Object.fromEntries(plan.map(p => [p.id, p]));

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

// A marker two pages show, M above, is defined once, in the story's shared/markers.yaml, in this section's block
// between the two comment lines below: the rest of that file is other sections' and is kept as it is.
const SHARED = `${STORY}/shared/markers.yaml`;
const BEGIN = '# --- 010 the-first-battles: written by content/ww1-east-1914-1916/.plans/pages010.mjs ---\n';
const END = '# --- end of 010 ---\n';
const block = BEGIN + Object.entries(M).map(([id, m]) => yamlMarker(id, m)).join('') + END;
let shared = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8')
  : '# Markers that pages of two sections or two dates show, by id. lnglat is [longitude, latitude].\n';
const at = shared.indexOf(BEGIN);
shared = at < 0 ? shared + block : shared.slice(0, at) + block + shared.slice(shared.indexOf(END, at) + END.length);
fs.writeFileSync(SHARED, shared);
const defined = new Set(Object.keys(M));
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The First Battles"\n');
for (const p of pages) {
  const pl = planned[p.id];
  const ids = Object.keys(p.markers);
  if (ids.join() !== pl.markers.join()) throw new Error(`markers of ${p.id} differ from the plan`);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pl.title)}\ndate: ${q(pl.date)}\nwhen: ${pl.when instanceof Date
    ? pl.when.toISOString().slice(0, 10) : pl.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(ids)}\nbattle: ${pl.battles[0].id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).filter(([id]) => !defined.has(id)).map(([id, m]) => yamlMarker(id, m)).join(''));
}
console.log('section 010: wrote', pages.length, 'pages');
