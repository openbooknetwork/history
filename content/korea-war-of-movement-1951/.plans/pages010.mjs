// Writes the page files, routes and markers of section 010, seoul-lost. Run from the repo root:
//   node content/korea-war-of-movement-1951/.plans/pages010.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/010-seoul-lost/{pages,map,text}.yaml. Titles, dates, frames, zones, sources, labels and notes
// are read from it; the places, the lines, the icons and the colours are set here. It takes the zones of
// .plan/zone-patches.yaml and the stages of .plan/stages.yaml where they are written.
//
// A marker that two pages show stands in shared/markers.yaml, between the two lines SHARED_FROM and SHARED_TO: the
// rest of that file belongs to the other sections and stays as it is.
//
// Every route but that of the North Korean V Corps is a reconstruction, for the reason map.yaml gives under `why`; the
// comment over each says what the line follows. A marker whose holder is `contested` has no family and no colour.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(path.resolve('package.json'))('js-yaml');

const STORY = 'content/korea-war-of-movement-1951';
const PLAN = `${STORY}/.plan/010-seoul-lost`;
const SEC = `${STORY}/pages/010-seoul-lost`;
const HEAD = `# Written by ${STORY}/.plans/pages010.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const load = f => fs.existsSync(f) ? yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

const P = {
  // as zones.mjs has them
  seoul: [126.980, 37.570], uijeongbu: [127.046, 37.738], chuncheon: [127.7298, 37.8811], kapyong: [127.5166, 37.8253],
  wonju: [127.9476, 37.3513], samcheok: [129.165, 37.450], hungnam: [127.620, 39.830], pyongyang: [125.750, 39.030],
  yeongpyeong: [127.2223, 38.0284], gorangpo: [126.8309, 37.9846], deokjeong: [127.0615, 37.8434], chilbong: [127.0984, 37.8665],
  goyang: [126.8922, 37.7053], samhaRi: [126.9255, 37.6802], byeokje: [126.9118, 37.7303], gimpo: [126.800, 37.560],
  yeongdeungpo: [126.9052, 37.5133], suwon: [127.010, 37.265], hoengseong: [127.9926, 37.4923], pyeongtaek: [127.090, 36.992],
  anseong: [127.280, 37.0078], hill247: [127.965, 37.313], busan: [129.075, 35.180], daegu: [128.597, 35.876],
  // as korea-pusan-perimeter has them: Masan, and the ports of Busan and Inchon
  masan: [128.568, 35.197], busanPort: [129.040, 35.115], inchonPort: [126.618, 37.474],
  // OpenStreetMap, today's sites. Seonam-ri is the village in Yangju, between Paju and Chilbong-san; Kunu-ri is the
  // station of Kaechon; Chongsong is Chongsong in Sakchu county, west of Changsong on the Yalu
  gimhae: [128.8895, 35.2279], jinju: [128.108, 35.1803], seonamRi: [127.0276, 37.8724], kunuRi: [125.887, 39.7026],
  pyoktong: [125.3303, 40.588], kanggye: [126.5937, 40.971], chongsong: [124.8438, 40.4163], suwonStation: [127.0002, 37.2655],
  // OpenStreetMap, today's sites too: Gwacheon is its city hall, Gunpo the railway station; the pass of Namtaeryeong and
  // Indeogwon are the stations of those names on the road through Gwacheon
  namtaeryeong: [126.9887, 37.4647], gwacheon: [126.9876, 37.4292], indeogwon: [126.9770, 37.4016], gunpo: [126.9485, 37.3537],
  // the railway bridge: Mossman has the two bridges of the engineers directly below the city, one a decked railway bridge
  hanBridges: [126.9525, 37.5205],
  // a guess by the plan's words: just north of the city of 1950, by the road to the camp of the British
  cemetery: [126.9468, 37.5871],
  // a guess by the plan's words: south of Goyang, by the road to Seoul
  bulmiji: [126.8960, 37.6720],
};

const S = 'south-korea', N = 'north-korea';
// `routes` groups the routes travelled at the same time: they are one leg.
const pages = {
  'mao-orders-the-crossing': { nnn: '010',
    routes: ['south-korean-i-corps-1950-samcheok', 'x-corps-1950-busan'],
    lines: {
      // at sea down the east coast, and in to the shore just north of the town
      'south-korean-i-corps-1950-samcheok': ['The South Korean I Corps sails from Hungnam to Samcheok, 17–20 December 1950',
        [[127.640, 39.800], [127.95, 39.55], [128.45, 39.10], [128.85, 38.50], [129.08, 38.00], [129.24, 37.62], [129.19, 37.47]]],
      // at sea too, farther out, and round the cape by Pohang to the port
      'x-corps-1950-busan': ['The US X Corps sails from Hungnam to Busan, 11–24 December 1950',
        [[127.650, 39.795], [128.10, 39.62], [128.80, 39.10], [129.35, 38.40], [129.72, 37.50], [129.85, 36.60], [129.78, 35.90], [129.45, 35.30], [129.14, 35.08], [129.06, 35.09]]],
    },
    markers: {
      hungnam: [P.hungnam, 'ship', S, 'hungnam-port-blown-up'], 'pyongyang-winter': [P.pyongyang, 'landmark', N],
      'samcheok-december': [P.samcheok, 'anchor', S], 'busan-december': [P.busanPort, 'anchor', S],
    } },
  'national-defence-corps': { nnn: '020',
    routes: ['defence-corps-1951-busan'],
    lines: {
      // one line for many columns: south by Suwon, Daejeon and Gimcheon to Daegu, the way of the main road and railway
      'defence-corps-1951-busan': ['Conscripts of the National Defence Corps walk from Seoul to Busan, winter of 1950 to 1951',
        [P.seoul, P.suwon, [127.15, 36.81], [127.43, 36.34], [127.78, 36.17], [128.11, 36.13], [128.40, 35.99], P.daegu, [128.74, 35.65], [128.75, 35.49], [128.93, 35.33], P.busan]],
    },
    markers: {
      'execution-hill': [P.cemetery, 'skull', S], 'daegu-december': [P.daegu, 'footprints', S], 'busan-conscripts': [P.busan, 'footprints', S],
      gimhae: [P.gimhae, 'tent', S], jinju: [P.jinju, 'tent', S], masan: [P.masan, 'tent', S],
    } },
  'new-years-eve-on-the-imjin': { nnn: '030',
    routes: [['chinese-39th-army-1950-imjin', 'chinese-38th-army-1950-chilbong-san', 'chinese-left-column-1950-kapyong']],
    lines: {
      // over the river and south-east through the gap between the two main roads
      'chinese-39th-army-1950-imjin': ['The Chinese 39th Army crosses the Imjin and comes to Seonam-ri, 31 December 1950 – 1 January 1951',
        [P.gorangpo, [126.855, 37.950], [126.905, 37.915], [126.970, 37.888], P.seonamRi]],
      // south-west through the hills east of Dongducheon
      'chinese-38th-army-1950-chilbong-san': ['The Chinese 38th Army comes to Chilbong-san, 31 December 1950 – 1 January 1951',
        [P.yeongpyeong, [127.185, 37.980], [127.135, 37.920], P.chilbong]],
      // south-east through the mountains, east of the road to Seoul
      'chinese-left-column-1950-kapyong': ['The Chinese 42nd and 66th Armies strike toward Kapyong, from 31 December 1950',
        [P.yeongpyeong, [127.310, 37.985], [127.390, 37.930], [127.460, 37.870], P.kapyong]],
    },
    markers: {
      gorangpo: [P.gorangpo, 'waves', N], deokjeong: [P.deokjeong, 'shield', S], 'uijeongbu-january': [P.uijeongbu, 'house', S],
      'chuncheon-january': [P.chuncheon, 'house', S],
    } },
  'camps-on-the-yalu': { nnn: '040',
    routes: ['prisoners-1950-kunu-ri-pyoktong', 'prisoners-1951-kanggye-chongsong'],
    lines: {
      // north by Unsan and over the hills to the Yalu
      'prisoners-1950-kunu-ri-pyoktong': ['Prisoners are marched from Kunu-ri to Pyoktong, winter of 1950 to 1951',
        [P.kunuRi, [125.84, 39.90], [125.90, 40.11], [125.72, 40.26], [125.52, 40.42], P.pyoktong]],
      // down the southern side of the Yalu valley
      'prisoners-1951-kanggye-chongsong': ['Prisoners are moved from Kanggye by Pyoktong to Chongsong, March 1951',
        [P.kanggye, [126.35, 40.91], [126.08, 40.82], [125.84, 40.74], [125.68, 40.57], [125.50, 40.55], P.pyoktong, [125.34, 40.48], [125.24, 40.425], [125.05, 40.38], P.chongsong]],
    },
    markers: {
      pyoktong: [P.pyoktong, 'tent', N, 'pyoktong-camp-5'], chongsong: [P.chongsong, 'tent', N], kanggye: [P.kanggye, 'tent', N],
    } },
  'british-rearguard': { nnn: '050',
    routes: ['chinese-50th-army-1951-goyang', 'british-29th-brigade-1951-seoul'],
    lines: {
      // down the main road from the north, through the town
      'chinese-50th-army-1951-goyang': ['The Chinese 50th Army comes past Goyang to Bulmiji, 3 January 1951',
        [P.byeokje, [126.902, 37.716], P.goyang, [126.890, 37.688], P.bulmiji]],
      // down the valley from Samha-ri to the main road, and down it into the city
      'british-29th-brigade-1951-seoul': ['The British 29th Brigade goes back to Seoul and the Han, night of 3 to 4 January 1951',
        [P.samhaRi, [126.915, 37.667], [126.906, 37.652], [126.918, 37.637], [126.935, 37.611], [126.947, 37.589], [126.960, 37.574], P.seoul]],
    },
    markers: {
      'goyang-january': [P.goyang, 'house', S], 'samha-ri': [P.samhaRi, 'flame'], bulmiji: [P.bulmiji, 'x'],
    } },
  'seoul-given-up': { nnn: '060',
    routes: ['refugees-1951-suwon'],
    lines: {
      // over the river below the city, then west of the main road, which was closed to them
      'refugees-1951-suwon': ['Refugees walk from Seoul over the Han to Suwon, 3–5 January 1951',
        [P.seoul, [126.966, 37.545], [126.950, 37.522], P.yeongdeungpo, [126.885, 37.460], [126.890, 37.390], [126.930, 37.320], P.suwonStation]],
    },
    markers: {
      'seoul-january': [P.seoul, 'landmark', S], 'han-bridges': [P.hanBridges, 'bomb', S, 'han-bridge-demolished'],
      yeongdeungpo: [P.yeongdeungpo, 'footprints', S], 'gimpo-january': [P.gimpo, 'plane', S],
      'inchon-january': [P.inchonPort, 'anchor', S, 'inchon-port-1951'], 'suwon-refugees': [P.suwonStation, 'train-front', S],
      'pyongyang-january': [P.pyongyang, 'flame', N, 'pyongyang-burned'],
    } },
  'wonju-and-hill-247': { nnn: '070',
    routes: ['north-korean-v-corps-1951-wonju', 'chinese-50th-army-1951-suwon'],
    lines: {
      // down the road from Hoengseong, through the town and on down the road south of it
      'north-korean-v-corps-1951-wonju': ['The North Korean V Corps comes by Wonju to Hill 247, 6–8 January 1951',
        [P.hoengseong, [127.980, 37.430], [127.955, 37.385], P.wonju, [127.954, 37.332], P.hill247]],
      // over the Han below the city, then east of the main road by Gwacheon to Gunpo, where the Chinese account on Sina has
      // the army fight on its way to Suwon; the line between these places follows today's road over Namtaeryeong
      'chinese-50th-army-1951-suwon': ['The Chinese 50th Army crosses the Han and comes to Suwon, 5–7 January 1951',
        [P.seoul, [126.966, 37.545], [126.950, 37.515], [126.980, 37.480], P.namtaeryeong, P.gwacheon, P.indeogwon, P.gunpo, [126.970, 37.325], P.suwon]],
    },
    markers: {
      'wonju-january': [P.wonju, 'train-front'], 'hill-247': [P.hill247, 'mountain'], 'hoengseong-january': [P.hoengseong, 'house', N],
      pyeongtaek: [P.pyeongtaek, 'shield', S], anseong: [P.anseong, 'shield', S], 'suwon-january': [P.suwon, 'house', N],
    } },
};
// The markers of two pages and more, with a label and no note.
const shared = { 'seoul-winter': [P.seoul, 'landmark', S] };

// The story's rules have a crime say who did it, which the plan's note leaves out.
const NOTES = {
  'execution-hill': 'South Korean guards shoot 39 prisoners, 15 December 1950',
};

// A label that would read as another name of names.md: "Han" alone is a person there, and "the Han" is the river.
const LABELS = { 'han-bridges': 'Bridges over the Han' };

const plan = load(`${PLAN}/pages.yaml`).filter(p => !p.phase_of);
const maps = load(`${PLAN}/map.yaml`), texts = load(`${PLAN}/text.yaml`).pages;
const battles = Object.fromEntries(load(`${PLAN}/battles.yaml`).map(b => [b.page, b.id]));
const patches = load(`${STORY}/.plan/zone-patches.yaml`), stages = load(`${STORY}/.plan/stages.yaml`);
const zonesOf = id => {
  const ids = [...maps[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!ids.includes(z)) ids.push(z);
  return ids.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const planned = id => {
  const all = Object.values(maps).map(m => m.markers?.[id]).filter(Boolean);
  if (!all.length) throw new Error('no marker ' + id + ' in map.yaml');
  return { name: LABELS[id] ?? all[0].name, note: NOTES[id] ?? all[0].note, rank: all.map(m => m.rank).find(Boolean) };
};
const marker = (id, [lnglat, icon, color, image]) => {
  const m = planned(id);
  return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n` + (color ? `  color: ${color}\n` : '') +
    (image ? `  image: ${image}\n` : '') + `  label: ${q(m.name)}\n` + (m.note ? `  note: ${q(m.note)}\n` : '') + (m.rank ? `  rank: ${m.rank}\n` : '');
};
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "Seoul Lost"\n');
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

const SHARED_FROM = '# section 010: written by .plans/pages010.mjs, never by hand\n', SHARED_TO = '# section 010: the end\n';
const sharedFile = `${STORY}/shared/markers.yaml`;
const block = SHARED_FROM + Object.entries(shared).map(([id, m]) => marker(id, m)).join('') + SHARED_TO;
const old = fs.existsSync(sharedFile) ? fs.readFileSync(sharedFile, 'utf8') : '';
const from = old.indexOf(SHARED_FROM), to = old.indexOf(SHARED_TO);
fs.writeFileSync(sharedFile, from < 0 ? (old && !old.endsWith('\n') ? old + '\n' : old) + block : old.slice(0, from) + block + old.slice(to + SHARED_TO.length));
console.log('section 010: wrote', plan.length, 'pages');
