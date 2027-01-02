// Writes the page files, routes and markers of section 020, ridgway-turns-the-army. Run from the repo root:
//   node content/korea-war-of-movement-1951/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/020-ridgway-turns-the-army/{pages,map,text,battles}.yaml. Titles, dates, frames, zones,
// sources, labels, images and most notes are read from it; the places, the lines, the icons and the colours are set
// here. It takes the zones of .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they are written.
//
// A marker that two pages show stands in shared/markers.yaml, between the two lines SHARED_FROM and SHARED_TO: the
// rest of that file belongs to the other sections and stays as it is.
//
// Every route but that of Support Force 21 is a reconstruction, for the reason map.yaml gives under `why`; the comment
// over each says what the line follows. "Mossman" is Ebb and Flow, the US Army history.
//
// The places are those of OpenStreetMap, today's, unless the comment beside one says otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-war-of-movement-1951';
const PLAN = `${STORY}/.plan/020-ridgway-turns-the-army`;
const SEC = `${STORY}/pages/020-ridgway-turns-the-army`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

const P = {
  yeongwol: [128.466, 37.1873],
  // the town of 1951, today's Danseong: the town moved up the river in 1985, when the Chungju dam was built
  danyang: [128.3237, 36.937],
  // Sanseong-ri in Bomun, Yecheon
  sansung: [128.5889, 36.6613],
  // the village of Sang-ri in Yeongchun, where the truth commission has the cave: the cave itself is on no map read
  gokgyegul: [128.4825, 37.0888],
  andong: [128.7331, 36.5662], ganghwa: [126.4835, 37.7482],
  osan: [127.0775, 37.1499], suwon: [127.0168, 37.2776], yeoju: [127.637, 37.2983], gwanak: [126.9642, 37.4451],
  gimpo: [126.7942, 37.559], inchon: [126.6219, 37.4738], seoul: [126.9784, 37.5668], yangpyeong: [127.4886, 37.4914],
  yangji: [127.2824, 37.2385],
  // the article on the battle
  tunnels: [127.672, 37.443],
  chipyong: [127.6342, 37.4735], juam: [127.6775, 37.3986], goksu: [127.6151, 37.421],
  // Baemi-san, 395 m, just over a mile south of the town: the peak that fits the height of Hill 397 and its place
  hill397: [127.6419, 37.4569],
  sancheong: [127.9027, 35.4135], hamyang: [127.7199, 35.5144], sinwon: [127.9283, 35.566],
  // the graves of the people of Sinwon
  baksan: [127.928, 35.5564],
  hoengseong: [127.9918, 37.4897], changbong: [127.9393, 37.5775], hakdam: [127.9486, 37.5325], hongcheon: [127.8843, 37.6894],
  wonju: [127.9468, 37.3495],
  // a bend of the river north-west of Wonju; Mossman gives the river and the side of the town alone
  seom: [127.9024, 37.4261],
};

const S = 'south-korea', N = 'north-korea';
// `routes` groups the routes travelled at the same time: they are one leg.
const pages = {
  'bombs-behind-the-front': { nnn: '010',
    routes: [['north-korean-2nd-division-1951-danyang', 'north-korean-10th-division-1951-andong']],
    lines: {
      // south through the gap west of Yeongwol, over the mountains; it stops a few kilometres north-east of the town
      'north-korean-2nd-division-1951-danyang': ['The North Korean 2nd Division comes within sight of Danyang, 16 January 1951',
        [[128.315, 37.255], [128.325, 37.170], [128.350, 37.085], [128.355, 37.025], [128.348, 36.980]]],
      // down the west side of the same gap, by the heights east of Route 29 and close east of Jecheon, to just below that
      // town, where it ran into American patrols on 9 January (Mossman); there it turns south-east for Andong, over the
      // way of the 2nd Division, between Danyang and the cave, and along the mountains; it stops about five miles north
      // of the town
      'north-korean-10th-division-1951-andong': ['The North Korean 10th Division comes within a few kilometres of Andong, 18 January 1951',
        [[128.245, 37.255], [128.250, 37.190], [128.258, 37.140], [128.285, 37.095], [128.375, 37.030], [128.465, 36.950], [128.545, 36.850], [128.635, 36.755], [128.690, 36.640]]],
    },
    markers: {
      'yeongwol-january': [P.yeongwol, 'shield', S], 'danyang-january': [P.danyang, 'landmark', S], 'sansung-dong': [P.sansung, 'flame', S],
      'gokgyegul-cave': [P.gokgyegul, 'bomb', S], 'andong-january': [P.andong, 'landmark', S], 'ganghwa-january': [P.ganghwa, 'skull', S],
    } },
  'ridgway-goes-north': { nnn: '020',
    routes: [['us-25th-division-1951-han', 'us-1st-cavalry-division-1951-yangji'], 'task-force-allen-1951-gimpo'],
    lines: {
      // up the Seoul road from Osan by Suwon, over Gwanak-san, and west of Yeongdeungpo to the south bank
      'us-25th-division-1951-han': ['The US 25th Division advances from Osan by Suwon to the Han, 25 January – 10 February 1951',
        [P.osan, [127.035, 37.205], P.suwon, [126.990, 37.345], [126.968, 37.395], P.gwanak, [126.925, 37.480], [126.885, 37.515], [126.870, 37.545]]],
      // north to Yangji-ri on the road that Mossman has an earlier probe take, and through the hills to just below the
      // Chinese bridgehead
      'us-1st-cavalry-division-1951-yangji': ['The US 1st Cavalry Division advances by Yangji-ri toward the Han, 25 January – 10 February 1951',
        [[127.325, 37.185], P.yangji, [127.285, 37.300], [127.290, 37.365], [127.300, 37.412]]],
      // from the road between the two towns due north to the airfield
      'task-force-allen-1951-gimpo': ['Task Force Allen, an American column, drives to Gimpo airfield, 10 February 1951',
        [[126.790, 37.487], [126.792, 37.525], P.gimpo]],
    },
    markers: {
      'suwon-thunderbolt': [P.suwon, 'plane', N], 'gimpo-february': [P.gimpo, 'plane', N], 'inchon-february': [P.inchon, 'anchor', N],
      'seoul-february': [P.seoul, 'landmark', N], 'yangpyeong-february': [P.yangpyeong, 'shield', N],
    } },
  'the-twin-tunnels': { nnn: '030',
    routes: ['us-23rd-infantry-1951-twin-tunnels', 'chinese-125th-division-1951-twin-tunnels'],
    lines: {
      // from the ground east of Yeoju up the valley road by Juam-ri
      'us-23rd-infantry-1951-twin-tunnels': ['The US 23rd Infantry and the French battalion go up to the Twin Tunnels, 31 January 1951',
        [[127.685, 37.318], [127.683, 37.360], P.juam, [127.675, 37.422], [127.672, 37.439]]],
      // from the hills to the north, the side of the first blow; it ends on the edge of the ring
      'chinese-125th-division-1951-twin-tunnels': ['The Chinese 125th Division attacks the ring at the Twin Tunnels, 1 February 1951',
        [[127.697, 37.525], [127.690, 37.490], [127.676, 37.453]]],
    },
    markers: { 'twin-tunnels': [P.tunnels, 'train-front', S], 'chipyong-ni-january': [P.chipyong, 'landmark', N] } },
  'the-villages-of-the-south': { nnn: '040', routes: [], lines: {},
    markers: {
      sancheong: [P.sancheong, 'skull', S], hamyang: [P.hamyang, 'skull', S], sinwon: [P.sinwon, 'house', S], 'baksan-valley': [P.baksan, 'skull', S],
    } },
  'disaster-at-hoengseong': { nnn: '050',
    routes: [['chinese-198th-division-1951-hoengseong', 'chinese-117th-division-1951-hoengseong'], 'support-force-21-1951-hoengseong'],
    lines: {
      // down Route 29, today's road over the pass of Sammachi, past Changbong-ri to about three miles below it
      'chinese-198th-division-1951-hoengseong': ['The Chinese 198th Division comes down the road behind the Americans at Changbong-ri, night of 11 February 1951',
        [P.hongcheon, [127.890, 37.660], [127.894, 37.633], [127.912, 37.602], P.changbong, [127.951, 37.555], P.hakdam]],
      // south-east over the hills from the start points near the Hongcheon to Chipyong-ni road, to the road between the
      // junction and the town
      'chinese-117th-division-1951-hoengseong': ['The Chinese 117th Division cuts the road north of Hoengseong, 11–12 February 1951',
        [[127.755, 37.600], [127.810, 37.565], [127.870, 37.535], [127.925, 37.518], [127.974, 37.508]]],
      // the same road, beside the Chinese line, and on to Wonju
      'support-force-21-1951-hoengseong': ['Support Force 21, an American column, fights its way back to Wonju, 12–13 February 1951',
        [P.changbong, [127.951, 37.555], P.hakdam, [127.966, 37.515], P.hoengseong, [127.982, 37.450], [127.965, 37.395], P.wonju], { offset: 5 }],
    },
    markers: {
      'hoengseong-february': [P.hoengseong, 'shield', S], 'changbong-ri': [P.changbong, 'target', S], 'hongcheon-february': [P.hongcheon, 'flag', N],
    } },
  'alone-at-chipyong-ni': { nnn: '060', routes: [], lines: {}, // 070 and 080 are the phase pages
    markers: {
      'hill-397': [P.hill397, 'mountain', N], 'goksu-ri': [P.goksu, 'signpost', N],
      // it changes hands this day: no family's colour
      'hoengseong-13-february': [P.hoengseong, 'landmark', null],
    } },
  'the-guns-before-wonju': { nnn: '090',
    routes: ['chinese-120th-division-1951-wonju'],
    lines: {
      // down the valley of the river from Hoengseong, over it, and to the hills short of the defences
      'chinese-120th-division-1951-wonju': ['The Chinese 120th Division comes on toward Wonju, 13–14 February 1951',
        [P.hoengseong, [127.963, 37.468], [127.930, 37.447], P.seom, [127.897, 37.397]]],
    },
    markers: { 'hoengseong-14-february': [P.hoengseong, 'landmark', N], 'seom-river': [P.seom, 'waves', null] } },
};
// The markers of two pages and more, with a label and no note.
const shared = {
  'yeoju-february': [P.yeoju, 'landmark', S], 'chipyong-ni-february': [P.chipyong, 'shield', S], 'wonju-february': [P.wonju, 'shield', S],
};

// Notes of the plan that do not name who acts: the note here says who.
const NOTES = {
  'gokgyegul-cave': 'American aircraft bomb civilians inside, 20 January 1951',
  'ganghwa-january': 'South Korean militia kill villagers, from 6 January 1951',
  'suwon-thunderbolt': 'The Americans take it with its airfield, 26 January 1951',
  'gimpo-february': 'The Americans enter it without a fight, 10 February 1951',
  // Mossman: "a South Korean patrol that moved across the ice"
  'seoul-february': 'A South Korean patrol is driven back, 10 February 1951',
  'twin-tunnels': 'Americans and French make a ring here, 31 January 1951',
  sancheong: 'South Korean soldiers kill 335 villagers, 7 February 1951',
  hamyang: 'South Korean soldiers kill 370 villagers, 7 February 1951',
  sinwon: 'South Korean soldiers kill 719 people, from 9 February 1951',
  'baksan-valley': 'Soldiers shoot 517 people of Sinwon, 11 or 12 February 1951',
  'hill-397': 'Looks down on Chipyong-ni from about 1.5 km to the south',
  'andong-january': 'North Koreans come within a few kilometres, 18 January 1951',
  // the text does not name Operation Roundup
  'hongcheon-february': "The goal of the US X Corps's attack of 5 February 1951",
  'seom-river': 'Chinese columns are seen from the air, 14 February 1951',
};

const plan = load(`${PLAN}/pages.yaml`).filter(p => !p.phase_of);
const maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const battles = Object.fromEntries(load(`${PLAN}/battles.yaml`).map(b => [b.page, b.id]));
const patches = load(`${STORY}/.plan/zone-patches.yaml`), stages = load(`${STORY}/.plan/stages.yaml`);
const zonesOf = id => {
  const ids = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!ids.includes(z)) ids.push(z);
  return ids.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const images = Object.fromEntries(Object.values(texts).flatMap(t => t.images ?? [])
  .filter(i => i.on?.startsWith('marker ')).map(i => [i.on.slice('marker '.length), i.name]));
const planned = id => {
  const all = Object.values(maps).map(m => m.markers?.[id]).filter(Boolean);
  if (!all.length) throw new Error('no marker ' + id + ' in map.yaml');
  return { name: all[0].name, note: NOTES[id] ?? all[0].note, rank: all.map(m => m.rank).find(Boolean) };
};
const marker = (id, [lnglat, icon, color]) => {
  const m = planned(id);
  return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') +
    (images[id] ? `  image: ${images[id]}\n` : '') + `  label: ${q(m.name)}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') +
    (m.rank ? `  rank: ${m.rank}\n` : '');
};
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "Ridgway Turns the Army"\n');
for (const p of plan) {
  const d = pages[p.id], dir = `${SEC}/${d.nnn}-${p.id}`, file = `${dir}/page.yaml`;
  fs.mkdirSync(dir, { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: ${list(maps[p.id].bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(d.routes)}\nmarkers: ${list(p.markers)}\n` +
    (battles[p.id] ? `battle: ${battles[p.id]}\n` : '') +
    (kept ? kept[0] : 'sources:\n' + texts[p.id].sources.map(s => `  - ${q(s)}\n`).join('')));
  fs.writeFileSync(`${dir}/markers.yaml`, HEAD + p.markers.filter(m => d.markers[m]).map(m => marker(m, d.markers[m])).join(''));
  for (const [id, [name, coordinates, extra = {}]] of Object.entries(d.lines)) {
    const color = maps[p.id].routes.find(r => r.id === id).family;
    fs.mkdirSync(`${dir}/routes`, { recursive: true });
    fs.writeFileSync(`${dir}/routes/${id}.geojson`, JSON.stringify({ type: 'Feature',
      properties: { name, style: 'solid', arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
}

const SHARED_FROM = '# section 020: written by .plans/pages020.mjs, never by hand\n', SHARED_TO = '# section 020: the end\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const block = SHARED_FROM + Object.entries(shared).map(([id, m]) => marker(id, m)).join('') + SHARED_TO;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const from = old.indexOf(SHARED_FROM), to = old.indexOf(SHARED_TO);
fs.writeFileSync(sharedFile, from < 0 ? (old && !old.endsWith('\n') ? old + '\n' : old) + block : old.slice(0, from) + block + old.slice(to + SHARED_TO.length));
console.log('section 020: wrote', plan.length, 'pages');
