// Writes the page files and markers of section 070, power-dams-and-the-end. Run from the repo root:
//   node content/korea-air-and-sea/.plans/pages070.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-air-and-sea/.plan/070-power-dams-and-the-end/{pages,map}.yaml. It gives no routes.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/korea-air-and-sea';
const PLAN = STORY + '/.plan';
const SECTION = '070-power-dams-and-the-end';
const SEC = `${STORY}/pages/${SECTION}`;
const HEAD = `# Written by ${STORY}/.plans/pages070.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places. Those the zone generator has (zones.mjs, T) have its points, which its zones are tested with. Antung is its
// Wikipedia article's, and Sakchu, Chunggangjin (Chunggang-up) and Aoji are OpenStreetMap's. Aoji is its Haksong: the
// Korean article on the Undok coalfield has the old Aoji-ri renamed so in 1981.
const P = {
  suiho: [124.963, 40.462], antung: [124.3943, 40.1211], pyongyang: [125.75, 39.03], sakchu: [125.0471, 40.3873],
  aoji: [130.3951, 42.5199], hoeryong: [129.7542, 42.4343], chunggangjin: [126.8728, 41.7774],
  sinanju: [125.6063, 39.5963],
  wonsan: [127.443, 39.153], yodo: [127.6257, 39.23], sindo: [127.5229, 39.222], hwangtodo: [127.532, 39.1691],
  hodo: [127.555, 39.315], kalma: [127.49, 39.19],
  // Reconstructions.
  // The plants: the power stations OpenStreetMap has today under each reservoir, one for each group. That of Chosin is
  // its Changjin No. 1; that of Pujon has no name there; that of Kyosen stands at Hochon, in the mountains east of Pujon.
  chosin: [127.2939, 40.2189], pujon: [127.5902, 40.2543], kyosen: [128.6074, 40.6814],
  // The plant near Sinuiju: four miles from the Yalu, on the landward side of the town; no source gives the direction
  lightMetals: [124.445, 40.073],
  // Namsan-ni: on the Korean bank just below the Suiho dam; the source has 1,300 feet from the river, near the dam
  namsanni: [124.945, 40.452],
  // Toksan: the dam OpenStreetMap calls Gyeonryong, some 29 km north of Pyongyang in the valley that runs down by
  // Sunan, as the US Air Force history describes the dam and its flood; no source read gives the two names as one
  toksan: [125.6914, 39.2878],
  // Chasan: the village of that name (Jasan-ri)
  chasan: [125.913, 39.3519],
  // Kuwonga: north of Pyongyang and on the way to Chasan, whose railway it was to cut. The point is the Rimwon dam of
  // OpenStreetMap, a dam in that country; no source says that it is the one
  kuwonga: [125.8359, 39.1888],
  // MiG Alley: the middle of the zone mig-alley-1951, its centroid
  alley: [125.3636, 40.1345],
};

const DEC51 = ['north-korea-1950', 'south-korea-1951-12-01'], JUL53 = ['north-korea-1950', 'south-korea-1953-07-27'];
const NK = 'north-korea';
const m = (lnglat, icon, color, label, note, extra = {}) => ({ lnglat, icon, color, label, note, ...extra });

const pages = [
  { dir: '010-the-power-plants', id: 'the-power-plants',
    title: 'The Power Plants', date: '23 – 27 June 1952', when: '{ from: 1952-06-23, to: 1952-06-27 }',
    bbox: [124.1, 39.5, 129.1, 41.6], zones: DEC51,
    markers: {
      'suiho': m(P.suiho, 'zap', NK, 'Suiho', 'Power plant bombed from 16.00 on 23 June 1952', { rank: 1, image: 'suiho-dam-under-attack' }),
      'chosin-plants': m(P.chosin, 'zap', NK, 'Chosin', 'Marine aircraft bomb the plants, 23 June 1952'),
      'pujon-plants': m(P.pujon, 'zap', NK, 'Pujon', 'Navy and air force bomb the plants, 23 June 1952'),
      'kyosen-plants': m(P.kyosen, 'zap', NK, 'Kyosen', 'Carrier aircraft bomb the plants, 23 June 1952'),
      // the plan gives it no holder
      'antung-june-1952': m(P.antung, 'plane', null, 'Antung', 'About 250 MiGs near here stay away, 23 June 1952'),
    } },
  { dir: '020-pyongyang-july', id: 'pyongyang-july',
    title: 'Three Raids on Pyongyang', date: '11 – 12 July 1952', when: '{ from: 1952-07-11, to: 1952-07-12 }',
    bbox: [124.2, 38.6, 127.0, 40.8], zones: DEC51,
    markers: {
      'pyongyang-july-1952': m(P.pyongyang, 'bomb', NK, 'Pyongyang', 'Three raids by day, B-29s by night, 11 July 1952', { rank: 1, image: 'pyongyang-bombed-1952' }),
      'sakchu': m(P.sakchu, 'plane', NK, 'Sakchu', 'MiGs fight a raid on the academy, 4 July 1952'),
    } },
  { dir: '030-the-toksan-dam', id: 'the-toksan-dam',
    title: 'The Dam at Toksan', date: '13 – 14 May 1953', when: '{ from: 1953-05-13, to: 1953-05-14 }',
    bbox: [124.1, 38.8, 130.7, 42.8], zones: DEC51,
    markers: {
      'toksan-dam': m(P.toksan, 'waves', NK, 'Toksan dam', 'Bombed on 13 May 1953, breaks in the night', { rank: 3, image: 'toksan-dam-breached' }),
      'sinuiju-light-metals': m(P.lightMetals, 'factory', NK, 'Sinuiju', 'B-29s destroy a metals plant near here, 30 July 1952'),
      'pyongyang-august-1952': m(P.pyongyang, 'bomb', NK, 'Pyongyang', 'Attacked in three waves, 29 August 1952', { rank: 2 }),
      'aoji': m(P.aoji, 'factory', NK, 'Aoji', 'Carrier aircraft destroy the oil plant, 1 September 1952'),
      'suiho-september': m(P.suiho, 'zap', NK, 'Suiho', 'B-29s bomb the plant, night of 12 September 1952', { rank: 2 }),
      'namsan-ni': m(P.namsanni, 'factory', NK, 'Namsan-ni', 'B-29s destroy the plant, night of 30 September 1952', { rank: 1 }),
      'chongchon-bridges-1953': m(P.sinanju, 'train-front', NK, 'Chongchon', 'Railway bridges bombed, 10 to 15 January 1953'),
    } },
  { dir: '040-wonsan-the-last-day', id: 'wonsan-the-last-day',
    title: 'The Siege of Wonsan Ends', date: '27 July – 1 August 1953', when: '{ from: 1953-07-27, to: 1953-08-01 }',
    bbox: [127.38, 39.08, 127.72, 39.32], zones: JUL53, battle: 'wonsan-siege-ends-1953',
    markers: {
      'wonsan-july-1953': m(P.wonsan, 'anchor', NK, 'Wonsan', 'Ships fire on the town until 21.59, 27 July 1953', { rank: 2 }),
      'yo-do-july-1953': m(P.yodo, 'shield', 'south-korea', 'Yo-do', 'The last island to be left, after 27 July 1953', { rank: 1, image: 'yo-do-island-wonsan' }),
      // contested in the plan: given up on this very day, so no side's colour
      'sin-do-july-1953': m(P.sindo, 'flag', null, 'Sin-do', 'Given up on the day of the truce, 27 July 1953'),
      'hwangto-do-july-1953': m(P.hwangtodo, 'flag', null, 'Hwangto-do', 'Given up on the day of the truce, 27 July 1953'),
      'hodo-peninsula-july-1953': m(P.hodo, 'target', NK, 'Hodo peninsula', 'Guns here fire on three destroyers, 7 July 1953'),
      'kalma-peninsula-july-1953': m(P.kalma, 'target', NK, 'Kalma peninsula', 'Guns here fire on Yo-do in the last months, 1953'),
    } },
  { dir: '050-towns-in-ruins', id: 'towns-in-ruins',
    title: 'The Towns in Ruins', date: 'May – July 1953', when: '1953-07-27',
    bbox: [125.1, 38.75, 126.7, 39.85], zones: JUL53,
    markers: {
      'chasan-dam': m(P.chasan, 'waves', NK, 'Chasan dam', 'Bombed on 15 and 16 May 1953, and breaks', { rank: 1 }),
      'kuwonga-dam': m(P.kuwonga, 'waves', NK, 'Kuwonga dam', 'Bombed on 21 and 29 May 1953, does not break'),
      'pyongyang-july-1953': m(P.pyongyang, 'landmark', NK, 'Pyongyang', 'In ruins at the armistice, 27 July 1953', { rank: 2, image: 'pyongyang-in-ruins-1953' }),
    } },
  { dir: '060-two-counts', id: 'two-counts',
    title: 'Two Counts of One Air War', date: '27 July 1953', when: '1953-07-27',
    bbox: [124.0, 39.3, 130.6, 42.9], zones: [...JUL53, 'mig-alley-1951'],
    markers: {
      'hoeryong-november': m(P.hoeryong, 'bomb', NK, 'Hoeryong', 'Town struck; jets meet MiGs at sea, 18 November 1952'),
      'mig-alley-1953': m(P.alley, 'plane', NK, 'MiG Alley', 'Sabres claim 16 MiGs in one day, 30 June 1953'),
      'transport-shot-down': m(P.chunggangjin, 'plane', NK, 'Chunggangjin', 'Soviet transport shot down near here, 27 July 1953'),
    } },
];

// The zones of a page: the plan's, then those the task stage-zones adds to it, each in the stage that names the page.
// Each line of its two files is a key and one JSON value.
const entries = file => !fs.existsSync(file) ? [] : fs.readFileSync(file, 'utf8').split('\n')
  .filter(l => l && !l.startsWith('#'))
  .map(l => { const at = l.indexOf(': {'); return [l.slice(0, at).replace(/"/g, ''), JSON.parse(l.slice(at + 2))]; });
const patches = Object.fromEntries(entries(PLAN + '/zone-patches.yaml')), stages = entries(PLAN + '/stages.yaml');
const zonesOf = p => [...new Set([...p.zones, ...(patches[p.id]?.zones ?? [])])].map(zone =>
  stages.find(([, s]) => s.zone === zone && s.pages.includes(p.id))?.[0] ?? zone);

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${PLAN}/${SECTION}/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z0-9][a-z0-9-]*:\n/);
  const found = (next < 0 ? rest : rest.slice(0, next + 2)).match(/\n    sources:\n((?:      - .*\n)+)/);
  if (at < 0 || !found) throw new Error('no sources for ' + id);
  return found[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, k) => {
  let s = `${id}:\n  lnglat: ${list(k.lnglat)}\n  icon: ${k.icon}\n`;
  if (k.color) s += `  color: ${k.color}\n`;
  if (k.image) s += `  image: ${k.image}\n`;
  s += `  label: ${q(k.label)}\n  note: ${q(k.note)}\n`;
  if (k.rank) s += `  rank: ${k.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Power, Dams and the End"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(p.bbox)}\n` +
    `zones: ${list(zonesOf(p))}\nroutes: []\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + Object.entries(p.markers).map(([id, k]) => yamlMarker(id, k)).join(''));
}
console.log('section 070: wrote', pages.length, 'pages');
