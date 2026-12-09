// Writes the page files and markers of section 070, the-line. Run from the repo root:
//   node content/ww1-west-1914-1915/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1914-1915/.plan/070-the-line/{pages,map}.yaml. The section has no routes, and
// its zones are the map keeper's (.plans/zones.mjs). The battle of Champagne has no phase pages, so the numbers
// run on with no gap.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-west-1914-1915';
const SEC = `${STORY}/pages/070-the-line`;
const HEAD = '# Written by content/ww1-west-1914-1915/.plans/pages070.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their articles.
const P = {
  nieuwpoort: [2.751, 51.13], noyon: [3.0, 49.581], briey: [5.939, 49.249],
  // where the French corner of Alsace meets Switzerland, at Pfetterhouse; no source names a point (reconstruction)
  pfetterhouse: [7.167, 47.502],
  givenchy: [2.762, 50.53], cuinchy: [2.746, 50.519],
  wytschaete: [2.881, 50.786],
  // "the small wood west of" Wytschaete: the Petit Bois of the British maps, about a kilometre west (reconstruction)
  petitBois: [2.866, 50.788],
  neuveChapelle: [2.779, 50.584], lorette: [2.7175, 50.4006],
  ploegsteertWood: [2.893, 50.733], frelinghien: [2.934, 50.711],
  // the destroyed village of Perthes-lès-Hurlus
  perthes: [4.58, 49.21], suippes: [4.534, 49.129], rethel: [4.368, 49.51],
};

const pages = [
  { dir: '010-sea-to-switzerland', id: 'sea-to-switzerland',
    title: 'From the Sea to Switzerland', date: 'Late November 1914', when: '1914-11-23',
    bbox: [0.8, 47.2, 8.4, 51.6],
    zones: ['occupied-1914-11-22', 'france-1914-11-22', 'belgium-1914-11-22', 'yser-inundation',
      'germany-1914-08-26', 'alsace-french-1914', 'netherlands-1914', 'switzerland-1914', 'great-britain-1914'],
    markers: {
      'nieuwpoort-line-end': { lnglat: P.nieuwpoort, icon: 'flag', color: 'belgian', label: 'Nieuwpoort',
        note: 'The line meets the North Sea, end of 1914' },
      'noyon-salient': { lnglat: P.noyon, icon: 'target', color: 'german', label: 'Noyon',
        note: 'Tip of the German salient, 55 miles from Paris, 1914' },
      'briey-basin': { lnglat: P.briey, icon: 'pickaxe', color: 'german', label: 'Briey',
        image: 'briey-iron-mine', note: 'French iron basin behind the German line, 1914' },
      'swiss-frontier': { lnglat: P.pfetterhouse, icon: 'flag', color: 'french', label: 'Swiss frontier',
        note: 'The line ends at the Swiss border, end of 1914' },
    } },
  { dir: '020-the-trench-line', id: 'the-trench-line',
    title: 'What a Trench Line Is', date: 'December 1914 – February 1915', when: '1914-12',
    bbox: [2.45, 50.42, 3.05, 50.82],
    zones: ['occupied-1914-11-22', 'france-1914-11-22', 'belgium-1914-11-22', 'yser-inundation',
      'germany-1914-08-26', 'netherlands-1914', 'great-britain-1914'],
    markers: {
      'givenchy-keeps': { lnglat: P.givenchy, icon: 'shield', color: 'british', label: 'Givenchy', rank: 2,
        note: 'The keeps stop a German attack, 25 January 1915' },
      'cuinchy-brickstacks': { lnglat: P.cuinchy, icon: 'brick-wall', color: 'british', label: 'Cuinchy', rank: 1,
        note: 'Brickstacks posts lost and retaken, Jan–Feb 1915' },
    } },
  { dir: '030-attacks-and-a-truce', id: 'attacks-and-a-truce',
    title: 'December Attacks and a Christmas Truce', date: '14–25 December 1914', when: '1914-12-14',
    bbox: [2.5, 50.32, 3.1, 50.86],
    zones: ['occupied-1914-11-22', 'france-1914-11-22', 'belgium-1914-11-22', 'yser-inundation',
      'germany-1914-08-26', 'netherlands-1914', 'great-britain-1914'],
    markers: {
      'wytschaete-1914-12': { lnglat: P.wytschaete, icon: 'crosshair', color: 'german', label: 'Wytschaete', rank: 2,
        note: 'British and French attack, 14 December 1914' },
      'petit-bois': { lnglat: P.petitBois, icon: 'trees', color: 'german', label: 'Petit Bois', rank: 1,
        note: "Royal Scots reach the wood's German trench, 14 Dec 1914" },
      'neuve-chapelle-1914-12': { lnglat: P.neuveChapelle, icon: 'crosshair', color: 'german', label: 'Neuve Chapelle',
        note: 'German trenches taken and given up, 18–19 Dec 1914' },
      'givenchy-mines': { lnglat: P.givenchy, icon: 'bomb', color: 'british', label: 'Givenchy',
        note: 'German mines and attack, 20 December 1914' },
      'lorette-1914-12': { lnglat: P.lorette, icon: 'church', color: 'german', label: 'Notre-Dame-de-Lorette',
        note: 'French Tenth Army gains a little ground, 17 Dec 1914' },
      'ploegsteert-wood': { lnglat: P.ploegsteertWood, icon: 'trees', color: 'british', label: 'Ploegsteert Wood', rank: 1,
        note: "Attack on the wood's edge, 18–19 December 1914" },
      'frelinghien': { lnglat: P.frelinghien, icon: 'handshake', color: 'german', label: 'Frelinghien',
        image: 'frelinghien-truce-memorial', note: 'A truce on Christmas Day 1914' },
    } },
  { dir: '040-first-champagne', id: 'first-champagne',
    title: 'The Winter Battle in Champagne', date: '20 December 1914 – March 1915', when: '1914-12-20',
    bbox: [3.6, 48.9, 5.3, 49.85], battle: 'first-champagne-1914',
    zones: ['occupied-1914-11-22', 'france-1914-11-22', 'belgium-1914-11-22', 'germany-1914-08-26'],
    markers: {
      'perthes-1914': { lnglat: P.perthes, icon: 'crosshair', color: 'french', label: 'Perthes',
        note: 'Centre of the French attacks, Dec 1914 – March 1915' },
      'suippes-1914': { lnglat: P.suippes, icon: 'flag', color: 'french', label: 'Suippes',
        note: 'The French Fourth Army attacks from here, Dec 1914' },
      'rethel-objective': { lnglat: P.rethel, icon: 'target', color: 'german', label: 'Rethel',
        note: 'French objective of the winter battle, never reached' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/070-the-line/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no text plan for ' + id);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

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

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Line"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: []\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
}
console.log('section 070: wrote', pages.length, 'pages');
