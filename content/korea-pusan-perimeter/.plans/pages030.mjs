// Writes the page files, routes and markers of section 030, the-great-offensive. Run from the repo root:
//   node content/korea-pusan-perimeter/.plans/pages030.mjs
// Each file it writes in YAML opens with a comment naming this script: change a page here and run it again, never by
// hand. The titles, dates, boxes, zones, battles, labels, notes and sources are read from the plan (a marker's fourth field here is a note in the plan's place),
// .plan/030-the-great-offensive/. This script holds the places, the lines of the routes, the icons and the colours.
//
// What the lines rest on. Towns, villages, peaks and bridges stand at their sites of today in OpenStreetMap. A route that
// follows a road follows the road of today, from the same map, simplified: no source gives a road map of 1950. The
// comment over each route says what is inferred.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-pusan-perimeter';
const PLAN = `${STORY}/.plan/030-the-great-offensive`;
const SEC = `${STORY}/pages/030-the-great-offensive`;
const HEAD = '# Written by content/korea-pusan-perimeter/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);
const load = f => yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.JSON_SCHEMA });
const maybe = f => fs.existsSync(f) ? load(f) ?? {} : {};

const P = {
  busan: [129.075, 35.18], masan: [128.568, 35.197], miryang: [128.75, 35.49], samnangjin: [128.8368, 35.426],
  daegu: [128.597, 35.876], hayang: [128.8129, 35.9132], yeongcheon: [128.939, 35.973], gyeongju: [129.225, 35.856],
  angang: [129.228, 35.991], gigye: [129.2105, 36.072], pohang: [129.367, 36.035], airfield: [129.4206, 35.988],
  hill482: [129.3503, 35.9287], hill99: [129.353, 36.107], bihak: [129.227, 36.1527], bohyeon: [128.977, 36.1648],
  cheonpyeong: [128.5355, 36.093], dabuDong: [128.523, 36.045],
  jungamRi: [128.3396, 35.267], komamRi: [128.402, 35.272], sibidang: [128.366, 35.28], haman: [128.425, 35.235],
  chirwon: [128.522, 35.2956], jungRi: [128.519, 35.2497], namji: [128.4736, 35.388],
  // the Horseshoe: the deep curve of the Masan road four miles east of Komam-ri (030.46), measured from the village
  horseshoe: [128.4731, 35.2677],
  // the ferry of the low ground: the river north of the village Guhye-ri, Appleman's Kuhe-ri, which his chapter 24
  // gives the ferry road; north of Komam-ri and between the two battalions (030.38 to 030.40)
  ferry: [128.42, 35.3625],
  // the pass: a little more than a mile west of the town, on the straight way from Jungam-ri (030.54)
  hamanPass: [128.405, 35.238],
  // the hill of the radio station: no source names it. A hilltop beside old Changwon, 4.2 miles from Masan (030.50)
  radio: [128.5885, 35.2557],
  yeongsan: [128.523, 35.447], bend: [128.41, 35.45], changnyeong: [128.496, 35.53], jeokpo: [128.3613, 35.5289],
  upo: [128.4148, 35.553], bonchoRi: [128.4506, 35.5215],
};

const pages = {
  'one-attack-on-every-road': {
    dir: '010',
    // the two groups of 31 August draw together, then the three of 2 September (030.3)
    routes: [['northern-plan-1950-masan', 'northern-plan-1950-miryang'],
      ['northern-plan-1950-daegu', 'northern-plan-1950-yeongcheon', 'northern-plan-1950-gyeongju']],
    lines: {
      // the northern road to Masan by Komam-ri; the start at Jungam-ri is inferred from the front
      'northern-plan-1950-masan': ['Northern plan: the 6th and 7th Divisions to Masan', 'north-korea',
        [P.jungamRi, [128.366, 35.2765], P.komamRi, [128.4424, 35.271], P.horseshoe, [128.512, 35.2523], [128.5645, 35.2327], P.masan], 'dashed'],
      // from the river in the middle of the bend by Yeongsan; the start is inferred
      'northern-plan-1950-miryang': ['Northern plan: four divisions by Yeongsan to Miryang', 'north-korea',
        [[128.376, 35.444], P.bend, P.yeongsan, [128.645, 35.462], P.miryang], 'dashed'],
      // down the valley road, on which the 13th stood in August
      'northern-plan-1950-daegu': ['Northern plan: the 3rd, 13th and 1st Divisions to Daegu', 'north-korea',
        [P.cheonpyeong, P.dabuDong, [128.553, 35.985], [128.565, 35.93], P.daegu], 'dashed'],
      // from the mountains by Jacheon to the town and down the road to Hayang; the start is inferred from the front
      'northern-plan-1950-yeongcheon': ['Northern plan: the 8th and 15th Divisions to Yeongcheon', 'north-korea',
        [P.bohyeon, [128.9175, 36.117], [128.9, 36.052], P.yeongcheon, [128.88, 35.94], P.hayang], 'dashed'],
      // from Bihak mountain, where the 12th was sent on 17 August, by the two towns
      'northern-plan-1950-gyeongju': ['Northern plan: the 12th and 5th Divisions by Gyeongju', 'north-korea',
        [P.bihak, P.gigye, [129.2314, 36.04], P.angang, [129.2366, 35.92], P.gyeongju], 'dashed'],
    },
    markers: {
      'masan-plan': [P.masan, 'target', 'south-korea'], 'miryang-plan': [P.miryang, 'target', 'south-korea'],
      'daegu-plan': [P.daegu, 'target', 'south-korea'], 'yeongcheon-plan': [P.yeongcheon, 'target', 'south-korea'],
      'gyeongju-plan': [P.gyeongju, 'target', 'south-korea'], 'busan-plan': [P.busan, 'anchor', 'south-korea'],
    },
  },
  'the-way-to-gyeongju': {
    dir: '020',
    routes: [['twelfth-division-1950-gyeongju', 'fifth-division-1950-pohang'], 'twenty-first-infantry-1950-gyeongju', 'task-force-davidson-1950-hill-482'],
    lines: {
      // over the hills to Angang and down the valley road, east of Hill 300 (129.216, 35.925); it turns east there,
      // three miles or more short of Gyeongju, over the hills to Hill 482: the bend and the line east are inferred
      'twelfth-division-1950-gyeongju': ['The northern 12th Division by Angang to Hill 482, 27 August – September 1950', 'north-korea',
        [P.gigye, [129.2314, 36.04], [129.2271, 36.0256], P.angang, [129.2385, 35.955], [129.238, 35.922], [129.2713, 35.91], [129.315, 35.918], P.hill482]],
      // down the coast road into the town and to the north bank of the river, where Field has it on 7 September
      'fifth-division-1950-pohang': ['The northern 5th Division takes Pohang, 6 September 1950', 'north-korea',
        [P.hill99, [129.3721, 36.0678], [129.3736, 36.0525], P.pohang, [129.3715, 36.0125]]],
      // no source gives its road from Daegu: it enters from the west by the road of Ahwa and Geoncheon
      'twenty-first-infantry-1950-gyeongju': ['The American 21st Infantry comes over from Daegu, 27 August 1950', 'usa',
        [[129.051, 35.891], [129.0865, 35.8725], [129.1032, 35.848], [129.1391, 35.82], [129.1849, 35.8175], [129.1989, 35.8373], [129.2172, 35.8409], P.gyeongju]],
      // round by the south, inferred along the valleys of today's roads, to a mile south of the airfield; then west
      'task-force-davidson-1950-hill-482': ['Task Force Davidson goes round by the south to Hill 482, 10–12 September 1950', 'usa',
        [P.gyeongju, [129.2437, 35.8396], [129.2893, 35.846], [129.345, 35.856], [129.4028, 35.8666], [129.401, 35.89], [129.4035, 35.935], [129.418, 35.9725], [129.385, 35.952], P.hill482]],
    },
    markers: {
      'gigye-september': [P.gigye, 'swords', 'north-korea'], 'angang-september': [P.angang, 'swords', 'south-korea'],
      'pohang-september': [P.pohang, 'anchor', 'south-korea'], 'gyeongju-september': [P.gyeongju, 'flag', 'south-korea', 'General Coulter refuses to give it up, 4 September 1950'],
      'yeonil-airfield-september': [P.airfield, 'plane', 'south-korea'], 'hill-482': [P.hill482, 'mountain', 'south-korea'],
    },
  },
  'across-the-nam': {
    dir: '030',
    routes: [['seventh-division-1950-nam', 'thirteenth-regiment-1950-sibidang'], ['murch-1950-nam', 'third-battalion-27th-1950-komam-ri']],
    lines: {
      // over the river at the ferry, then east through the hills behind the 2nd Battalion of the 35th Infantry to the
      // high ground just south of Chirwon; the line through the hills is inferred
      'seventh-division-1950-nam': ['The northern 7th Division crosses the Nam, 31 August – 1 September 1950', 'north-korea',
        [[128.41, 35.373], P.ferry, [128.4345, 35.352], [128.462, 35.346], [128.488, 35.33], [128.51, 35.307], [128.5205, 35.287]]],
      // by the Masan road, inferred from the tanks that moved on it
      'thirteenth-regiment-1950-sibidang': ['The northern 13th Regiment attacks Sibidang mountain, 31 August 1950', 'north-korea',
        [P.jungamRi, [128.3496, 35.263], [128.3555, 35.272], P.sibidang]],
      // north-west along the road of today to the ferry, and to the hills over the river east of it
      'murch-1950-nam': ['The American 2nd Battalion, 27th Infantry, attacks to the Nam, 2–3 September 1950', 'usa',
        [P.jungRi, [128.5086, 35.26], [128.501, 35.285], [128.487, 35.3075], [128.4766, 35.3128], [128.4518, 35.3326], [128.437, 35.3585]]],
      // over the hills by the Masan road, west of the Horseshoe
      'third-battalion-27th-1950-komam-ri': ['The American 3rd Battalion, 27th Infantry, attacks to Komam-ri, 3–4 September 1950', 'usa',
        [P.horseshoe, [128.451, 35.273], [128.4231, 35.2794], P.komamRi]],
    },
    markers: {
      'nam-crossing': [P.ferry, 'waves', 'south-korea'], 'sibidang-mountain': [P.sibidang, 'mountain', 'south-korea'],
      'komam-ri-september': [P.komamRi, 'swords', 'south-korea'], 'namji-bridge': [P.namji, 'shield', 'south-korea'],
      chirwon: [P.chirwon, 'flag', 'south-korea'], 'changwon-radio-station': [P.radio, 'radio-tower', 'south-korea'],
    },
  },
  'the-pass-at-haman': {
    dir: '040',
    routes: ['sixth-division-1950-haman', 'check-1950-haman'],
    lines: {
      // by the road through the pass into the town
      'sixth-division-1950-haman': ['The northern 6th Division breaks through to Haman, 31 August – 1 September 1950', 'north-korea',
        [P.jungamRi, [128.351, 35.258], [128.37, 35.249], [128.388, 35.2425], P.hamanPass, P.haman]],
      // from Masan by the Masan road and the hills to two miles east of the town, then west through it to the ridge
      'check-1950-haman': ["Gilbert Check's American battalion attacks through Haman, 1–2 September 1950", 'usa',
        [P.masan, [128.5705, 35.2155], [128.5436, 35.2377], [128.512, 35.2523], [128.486, 35.2635], [128.4675, 35.258], [128.459, 35.24], P.haman, [128.4065, 35.2365]], 'solid', { offset: 5 }],
    },
    markers: {
      'haman-september': [P.haman, 'flame', 'south-korea'], 'haman-pass': [P.hamanPass, 'mountain', 'south-korea'],
      'masan-september': [P.masan, 'flag', 'south-korea'],
    },
  },
  'the-division-cut-in-two': {
    dir: '050',
    routes: [['second-division-1950-upo', 'second-division-1950-boncho-ri'], 'hutchin-1950-boncho-ri'],
    lines: {
      // the northern way: over the river west of the lake, north round it and down into the town from the north-west;
      // the crossing and the last stretch are inferred
      'second-division-1950-upo': ['The northern 2nd Division by the north of lake Upo, from 31 August 1950', 'north-korea',
        [[128.349, 35.573], [128.3813, 35.5695], [128.4035, 35.575], [128.43, 35.576], [128.4586, 35.556], [128.4785, 35.543], P.changnyeong]],
      // the main road below the lake from the crossing at Jeokpo, into the town from the south-west
      'second-division-1950-boncho-ri': ['The northern 2nd Division by Jeokpo and Boncho-ri, from 31 August 1950', 'north-korea',
        [[128.3565, 35.527], P.jeokpo, [128.3739, 35.5202], [128.41, 35.5075], [128.4176, 35.5135], P.bonchoRi, [128.476, 35.522], P.changnyeong]],
      // from just north of the lake round its east end; its road is not given
      'hutchin-1950-boncho-ri': ['The American 1st Battalion, 23rd Infantry, joins the ring, from 4 September 1950', 'usa',
        [[128.415, 35.5665], [128.433, 35.565], [128.447, 35.548], P.bonchoRi]],
    },
    markers: {
      'changnyeong-crossing': [P.jeokpo, 'waves', 'north-korea'], 'upo-lake': [P.upo, 'shield', 'south-korea'],
      'ring-of-the-23rd': [P.bonchoRi, 'shield', 'south-korea'], 'changnyeong-september': [P.changnyeong, 'swords', 'south-korea'],
    },
  },
  // the battle has phase pages, 070 to 090: this map shows the ground before the crossing
  'the-road-to-miryang': {
    dir: '060', routes: [], lines: {},
    markers: {
      'nakdong-bulge-september': [P.bend, 'eye', 'south-korea'], 'yeongsan-september': [P.yeongsan, 'users', 'south-korea'],
      'miryang-september': [P.miryang, 'target', 'south-korea'], samnangjin: [P.samnangjin, 'train-front', 'south-korea'],
    },
  },
};

const planPages = load(`${PLAN}/pages.yaml`), map = load(`${PLAN}/map.yaml`);
const texts = load(`${PLAN}/text.yaml`), battles = load(`${PLAN}/battles.yaml`);
const find = (doc, id) => (doc.pages ?? doc)[id];
const battleOf = Object.fromEntries((Array.isArray(battles) ? battles : battles.battles).map(b => [b.page, b.id]));
const patches = maybe(`${STORY}/.plan/zone-patches.yaml`), stages = maybe(`${STORY}/.plan/stages.yaml`);

// The plan's zones, then those of zone-patches.yaml, then each zone's stage for this page in its place.
const zonesOf = id => {
  const list = [...map[id].zones];
  for (const z of (patches.pages ?? patches)[id]?.zones ?? []) if (!list.includes(z)) list.push(z);
  return list.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';

fs.mkdirSync(SEC, { recursive: true });
const title = 'The Great Offensive';
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: ${q(title)}\n`);
for (const p of planPages.pages ?? planPages) {
  if (p.phase_of) continue;
  const d = pages[p.id], m = map[p.id], t = find(texts, p.id);
  const dir = path.join(SEC, `${d.dir}-${p.id}`);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  const planned = (m.routes ?? []).map(r => r.id);
  if (d.routes.flat().sort().join() !== planned.sort().join()) throw new Error(`${p.id}: routes are not the plan's`);
  const when = p.until ? `{ from: ${p.when}, to: ${p.until} }` : p.when;
  let y = `${HEAD}title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: [${m.bbox.join(', ')}]\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(d.routes)}\nmarkers: ${list(p.markers)}\n`;
  if (battleOf[p.id]) y += `battle: ${battleOf[p.id]}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + t.sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const images = Object.fromEntries((t.images ?? []).filter(i => i.on?.startsWith('marker ')).map(i => [i.on.slice(7), i.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + p.markers.map(id => {
    const [lnglat, icon, color, note = m.markers[id].note] = d.markers[id], w = m.markers[id];
    return `${id}:\n  lnglat: [${lnglat.join(', ')}]\n  icon: ${icon}\n  color: ${color}\n` +
      (images[id] ? `  image: ${images[id]}\n` : '') + `  label: ${q(w.name)}\n  note: ${q(note)}\n` + (w.rank ? `  rank: ${w.rank}\n` : '');
  }).join(''));
  for (const [id, [name, color, coordinates, style = 'solid', extra = {}]] of Object.entries(d.lines)) {
    fs.writeFileSync(path.join(dir, 'routes', `${id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id, name, style, arrows: true, color, ...extra }, geometry: { type: 'LineString', coordinates } }) + '\n');
  }
  if (!planned.length) fs.rmdirSync(path.join(dir, 'routes'));
}
console.log('section 030: wrote', Object.keys(pages).length, 'pages');
