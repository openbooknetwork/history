// Writes the page files, routes and markers of section 060, islands-and-night-skies. Run from the repo root:
//   node content/korea-air-and-sea/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/korea-air-and-sea/.plan/060-islands-and-night-skies/{pages,map}.yaml. Every route is a
// reconstruction: the sources give its stations and no course, and the comment over each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/korea-air-and-sea';
const PLAN = STORY + '/.plan';
const SEC = STORY + '/pages/060-islands-and-night-skies';
const HEAD = `# Written by ${STORY}/.plans/pages060.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);

// Places. Those the zone generator has (zones.mjs, T) have its points, which its zones are tested with. The others
// are OpenStreetMap's, and Sunchon is that of the Wikipedia article on the air battle, where the battle card stands.
const P = {
  taehwado: [124.6029, 39.4441], kado: [124.6445, 39.5544], hwangtodo: [127.532, 39.1691], wonsan: [127.443, 39.153],
  pyongyang: [125.75, 39.03], gimpo: [126.791, 37.558], chodo: [124.833, 38.5331], taechon: [125.4943, 39.9215],
  pakchon: [125.59, 39.73], kwaksan: [125.08, 39.69], chongju: [125.2101, 39.6929], haeju: [125.715, 38.04],
  songjin: [129.1995, 40.6743], yangdo: [129.521, 40.7592], eastyangdo: [129.5373, 40.7515],
  sunchon: [125.933, 39.417],
  yongampo: [124.3745, 39.9321], antung: [124.39, 40.1358], kunuri: [125.8888, 39.7035], sinanju: [125.6063, 39.5963],
  taegwan: [125.1905, 40.2104], kusong: [125.2521, 39.9792],
};

const route = (name, color, coordinates) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates } });

const SOUTH_DEC = ['north-korea-1950', 'south-korea-1951-12-01'];
const PYONGYANG = { lnglat: P.pyongyang, icon: 'landmark', color: 'north-korea', label: 'Pyongyang' };

const pages = [
  { dir: '010-the-fall-of-taehwa-do', id: 'the-fall-of-taehwa-do',
    title: 'The Fall of Taehwa-do', date: '6 November – 1 December 1951', when: '1951-11-30',
    bbox: [124.2, 38.4, 127.8, 40.1], battle: 'taehwa-do-1951',
    zones: ['north-korea-1950', 'south-korea-1951-11-30'],
    routes: ['chinese-bombers-1951-taehwa-do', 'chinese-50th-army-1951-taehwa-do'],
    routeFiles: {
      // only the two places are given: straight from Yongampo, which the Chinese account has them pass over, to the
      // island; the airfield they left is not named, so the line starts at the town
      'chinese-bombers-1951-taehwa-do': route('Chinese Tu-2 bombers fly by Yongampo to Taehwa-do, 30 November 1951', 'china',
        [P.yongampo, P.taehwado]),
      // from the south shore of Ka-do, whose beach no source names, between T'an-do and Sohwa-do to the north shore
      'chinese-50th-army-1951-taehwa-do': route('Chinese troops sail from Ka-do to Taehwa-do, night of 30 November 1951', 'china',
        [[124.646, 39.546], [124.648, 39.50], [124.638, 39.465], [124.616, 39.4505]]),
    },
    markers: {
      'taehwa-do': { lnglat: P.taehwado, icon: 'shield', label: 'Taehwa-do', rank: 3,
        note: 'Chinese troops land and take it, night of 30 November 1951' },
      'ka-do': { lnglat: P.kado, icon: 'target', color: 'north-korea', label: 'Ka-do', rank: 2,
        note: 'Chinese guns here fire for the landing, 30 November 1951' },
      'yongampo-november': { lnglat: P.yongampo, icon: 'plane', color: 'north-korea', label: 'Yongampo',
        note: 'Sabres attack the bombers off this coast, 30 November 1951' },
      'hwangto-do-november': { lnglat: P.hwangtodo, icon: 'flame', color: 'south-korea', label: 'Hwangto-do', rank: 2,
        note: 'North Koreans raid it by night, 28 to 29 November 1951' },
      'wonsan-november': { lnglat: P.wonsan, icon: 'anchor', color: 'north-korea', label: 'Wonsan', rank: 1 },
    } },
  { dir: '020-the-meteors-over-sunchon', id: 'the-meteors-over-sunchon',
    title: 'The Meteors over Sunchon', date: '1 December 1951', when: '1951-12-01',
    bbox: [124.9, 37.4, 127.3, 39.8], battle: 'sunchon-meteors-1951',
    zones: SOUTH_DEC,
    routes: ['77-squadron-1951-sunchon'],
    routeFiles: {
      // only the two ends are given: straight from the airfield to the town
      '77-squadron-1951-sunchon': route('Australian Meteors of 77 Squadron fly from Gimpo to Sunchon, 1 December 1951', 'britain',
        [P.gimpo, P.sunchon]),
    },
    markers: {
      'sunchon-december': { lnglat: P.sunchon, icon: 'plane', color: 'north-korea', label: 'Sunchon', rank: 2,
        note: 'MiG-15s shoot down three Meteors, 1 December 1951' },
      'pyongyang-winter': PYONGYANG,
      'gimpo-december-1951': { lnglat: P.gimpo, icon: 'plane', color: 'south-korea', label: 'Gimpo',
        note: 'The airfield of 77 Squadron and its Meteors' },
    } },
  { dir: '030-the-death-of-george-davis', id: 'the-death-of-george-davis',
    title: 'The Death of George Davis', date: '23 December 1951 – 10 February 1952', when: '1952-02-10',
    bbox: [124.2, 38.4, 126.4, 40.4], battle: 'davis-killed-1952',
    zones: SOUTH_DEC,
    // the two Chinese regiments fly at the same time
    routes: [['chinese-10th-regiment-1952-taegwan-dong', 'chinese-12th-regiment-1952-kusong'], 'george-davis-1952-pakchon'],
    routeFiles: {
      // only the two ends are given: straight from Antung
      'chinese-10th-regiment-1952-taegwan-dong': route('The Chinese 10th Regiment flies from Antung to Taegwan-dong, 10 February 1952', 'china',
        [P.antung, P.taegwan]),
      // the three places are the Chinese account's, joined by straight lines
      'chinese-12th-regiment-1952-kusong': route('The Chinese 12th Regiment flies from Antung by Kusong to Taechon, 10 February 1952', 'china',
        [P.antung, P.kusong, P.taechon]),
      // only the two ends are given, the attack he covered and the county of the wreck
      'george-davis-1952-pakchon': route('George Davis flies from Kunu-ri to where he is shot down near Pakchon, 10 February 1952', 'usa',
        [P.kunuri, P.pakchon]),
    },
    markers: {
      'kunu-ri-february': { lnglat: P.kunuri, icon: 'train-front', color: 'north-korea', label: 'Kunu-ri',
        note: 'Sabres cover an attack on the railway, 10 February 1952' },
      'pakchon-february': { lnglat: P.pakchon, icon: 'map-pin', color: 'north-korea', label: 'Pakchon', rank: 2,
        note: 'The Chinese find the wreck in this county, February 1952' },
      'taechon-february': { lnglat: P.taechon, icon: 'target', color: 'north-korea', label: 'Taechon',
        note: "Zhang Jihui's group fights overhead, 10 February 1952" },
      'antung-february-1952': { lnglat: P.antung, icon: 'plane', color: 'china', label: 'Antung',
        note: '36 Chinese MiG-15s take off, 10 February 1952' },
      'pyongyang-winter': PYONGYANG,
      'cho-do': { lnglat: P.chodo, icon: 'shield', color: 'south-korea', label: 'Cho-do',
        note: 'Held by the United Nations side through the winter' },
    } },
  { dir: '040-the-raid-on-yang-do', id: 'the-raid-on-yang-do',
    title: 'The Raid on Yang-do', date: '20 February 1952', when: '1952-02-20',
    bbox: [129.1, 40.6, 129.75, 40.88], battle: 'yang-do-1952',
    zones: SOUTH_DEC,
    // the two groups of sampans cross at the same time, and the three ships come down together
    routes: [['north-koreans-1952-yang-do', 'north-koreans-1952-east-yang-do'], ['taupo-1952-yang-do', 'endicott-and-shelton-1952-yang-do']],
    routeFiles: {
      // from the nearest stretch of the mainland coast, some two miles off, straight over the strait
      'north-koreans-1952-yang-do': route('North Koreans sail in sampans to Yang-do, 20 February 1952', 'north-korea',
        [[129.509, 40.7905], [129.5195, 40.7625]]),
      // from the same stretch of the coast, east of the first group so the two stand apart
      'north-koreans-1952-east-yang-do': route('North Koreans sail in sampans to East Yang-do, 20 February 1952', 'north-korea',
        [[129.522, 40.7965], [129.536, 40.776], [129.5375, 40.7545]]),
      // no source gives a position to the north: from the edge of the frame along the coast into the strait
      'taupo-1952-yang-do': route('The New Zealand frigate Taupo sails into the strait off Yang-do, 20 February 1952', 'britain',
        [[129.745, 40.845], [129.69, 40.812], [129.61, 40.793], [129.548, 40.785]]),
      // the same, farther out so the two lines stand apart
      'endicott-and-shelton-1952-yang-do': route('The American ships Endicott and Shelton sail into the strait off Yang-do, 20 February 1952', 'usa',
        [[129.748, 40.83], [129.69, 40.795], [129.61, 40.775], [129.55, 40.771]]),
    },
    markers: {
      'yang-do': { lnglat: P.yangdo, icon: 'shield', label: 'Yang-do', rank: 2,
        note: 'The garrison beats the landing, 20 February 1952' },
      'east-yang-do': { lnglat: P.eastyangdo, icon: 'shield', label: 'East Yang-do', rank: 1,
        note: 'Attacked too; the raiders leave by daylight' },
      'songjin-february': { lnglat: P.songjin, icon: 'anchor', color: 'north-korea', label: 'Songjin' },
    } },
  { dir: '050-night-fighters-over-kwaksan', id: 'night-fighters-over-kwaksan',
    title: 'Night Fighters over Kwaksan', date: '25 March – 10 June 1952', when: '1952-06-10',
    bbox: [124.5, 37.8, 126.6, 40.0], battle: 'kwaksan-1952',
    zones: SOUTH_DEC, routes: [], routeFiles: {},
    markers: {
      'kwaksan': { lnglat: P.kwaksan, icon: 'train-front', color: 'north-korea', label: 'Kwaksan', rank: 3,
        note: 'Two B-29s are lost to night fighters, 10 June 1952' },
      'chongju-march': { lnglat: P.chongju, icon: 'bomb', color: 'north-korea', label: 'Chongju', rank: 2,
        note: 'West end of the stretch bombed on 25 and 26 March 1952' },
      'sinanju-march': { lnglat: P.sinanju, icon: 'train-front', color: 'north-korea', label: 'Sinanju',
        note: 'East end of the stretch, mended by 31 March 1952' },
      'haeju-may': { lnglat: P.haeju, icon: 'flame', color: 'north-korea', label: 'Haeju',
        note: 'Partisans raid the coast near here, 19 May 1952' },
    } },
];

// The records the task stage-zones makes, `<id>: {json}` a line; the script runs the same with neither.
const records = name => {
  const file = path.join(PLAN, name);
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').map(l => l.match(/^"?([^":#]+)"?: (\{.*\})\s*$/)).filter(Boolean)
    .map(m => [m[1], JSON.parse(m[2])]);
};
const patches = Object.fromEntries(records('zone-patches.yaml'));
const stages = records('stages.yaml');
// The page's zones: map.yaml's, then those added by rule, then each stage in its zone's place.
const zonesOf = p => [...new Set([...p.zones, ...(patches[p.id]?.zones ?? [])])].map(zone =>
  stages.find(([, s]) => s.zone === zone && s.pages.includes(p.id))?.[0] ?? zone);

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(PLAN + '/060-islands-and-night-skies/text.yaml', 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z0-9][a-z0-9-]*:\n/);
  const m = (next < 0 ? rest : rest.slice(0, next + 2)).match(/\n    sources:\n((?:      - .*\n)+)/);
  if (at < 0 || !m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Islands and Night Skies"\n');
// A marker two pages of the section show is written once, in the section's own lines of shared/markers.yaml. The other
// sections' lines there are left as they stand.
const counts = {}, shared = new Map();
for (const p of pages) for (const [id, m] of Object.entries(p.markers)) {
  counts[id] = (counts[id] ?? 0) + 1;
  if (counts[id] === 2) shared.set(id, m);
}
const OPEN = `# section 060: written by ${STORY}/.plans/pages060.mjs\n`, CLOSE = '# section 060: the end\n';
const SHARED = STORY + '/shared/markers.yaml';
const block = OPEN + [...shared].map(([id, m]) => yamlMarker(id, m)).join('') + CLOSE;
const before = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const from = before.indexOf(OPEN), to = before.indexOf(CLOSE);
fs.writeFileSync(SHARED, from < 0 ? before + (before && !before.endsWith('\n') ? '\n' : '') + block
  : before.slice(0, from) + block + before.slice(to + CLOSE.length));
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(p))}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\nbattle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const own = Object.entries(p.markers).filter(([id]) => !shared.has(id));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + own.map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    const { type, properties, geometry } = f;
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'),
      JSON.stringify({ type, properties: { id, ...properties }, geometry }) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
