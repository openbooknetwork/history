// Writes the page files, routes and markers of section 020, autumn-offensives. Run from the repo root:
//   node content/korea-hills-and-talks-1951-1952/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is .plan/020-autumn-offensives/{pages,map,text,battles}.yaml; .plan/stages.yaml swaps a zone for its
// stage, and .plan/zone-patches.yaml, where it is written, adds zones.
//
// The points. The hills stand where the zone generator (zones.mjs, AT) has them: the coordinates of their articles, held
// against the relief, or the peak of that height at the distance the histories give. map.yaml calls its own points
// approximate; they lie up to 3 km off for Maryang-san and Hills 355, 217 and 199, and up to 2 km for Heartbreak Ridge,
// which puts some of them on the wrong side of the front. The valley floors are read from the same relief.
//
// The routes. Every one is a reconstruction: the histories give its stations and no line between them. The comment over
// each says what the line follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/korea-hills-and-talks-1951-1952';
const PLAN = `${STORY}/.plan/020-autumn-offensives`;
const SEC = `${STORY}/pages/020-autumn-offensives`;
const SHARED = `${STORY}/shared/markers.yaml`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'));
const readIf = f => (fs.existsSync(f) ? read(f) : null) ?? {};

const P = {
  punchbowl: [128.14, 38.285], h602: [128.1842, 38.338], h673: [128.1945, 38.3496], h749: [128.1935, 38.3623],
  h751: [128.157, 38.3535], h812: [128.1718, 38.3722],
  // between Hills 980 and 1052, which stand for the western part of the ridge
  kanmubong: [128.149, 38.3688],
  h894: [128.0163, 38.2893], h931: [128.0153, 38.2998], h851: [128.0156, 38.3157], 
  // the top of 877 m, 2.3 miles east of Hill 931, where Hermes has it a little over two miles east. zones.mjs and the
  // phase pages have had it at [128.06, 38.31], on the slope of a higher top
  h868: [128.0568, 38.2945],
  h728: [127.9974, 38.2858], h636: [127.9631, 38.3262], h974: [127.9404, 38.338], h1220: [127.9215, 38.3571],
  // the floor of each valley at the latitude of the plan: the plan's own point for Mundeung-ri is a spur of 790 m
  mundeung: [127.975, 38.351], satae: [128.039, 38.32],
  cheorwon: [127.205, 38.252], h418: [127.0629, 38.2405], h272: [127.0224, 38.1925], h346: [127.0028, 38.1849],
  h222: [126.9966, 38.139], h287: [127.0286, 38.1995], h347: [127.0251, 38.2302],
  // a reconstruction: Villahermosa has the ridge run west from Hill 487, by Hill 460, an unnumbered peak midway, to Hill
  // 477. The relief shows three tops on that ridge, each a little under the height of a name. From east to west they are
  // taken for the three hills: 477 m at [127.1106, 38.2416] for Hill 487, 445 m for Hill 460 and 454 m for Hill 477.
  // zones.mjs has Hill 477 at [127.1099, 38.2442], by the top taken here for Hill 487
  h460: [127.0993, 38.2405], h477: [127.0845, 38.2391],
  h355: [126.9142, 38.1061], h317: [126.9208, 38.1342], h217: [126.9015, 38.1293], h199: [126.9489, 38.1228],
  h187: [126.8885, 38.0669],
  wolbisan: [128.3054, 38.6221], h351: [128.328, 38.5958], h350: [128.3061, 38.6326], h261: [128.3239, 38.6082],
  h148: [128.3528, 38.5835], kosong: [128.317, 38.667], kumsong: [127.6, 38.43],
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });
const hill = (lnglat, color, label, note, extra = {}) => ({ lnglat, icon: 'mountain', color, label, note, ...extra });
const UN = 'un-side', COM = 'communist-side';
// one id on two pages of different `when`: a label and no note, written once in shared/markers.yaml
const cheorwon = { lnglat: P.cheorwon, icon: 'house', color: UN, label: 'Cheorwon', shared: true };

const pages = [
  { dir: '010-kanmubong-ridge', id: 'kanmubong-ridge',
    routes: ['7th-marines-1951-hill-673', '1st-marines-1951-hill-749', '5th-marines-1951-hill-812'],
    routeFiles: {
      // from Hill 602 on Yoke Ridge up the floor of the valley west of Hill 673, and round to the hill from behind
      '7th-marines-1951-hill-673': route('The US 7th Marines go round Hill 673 by night, 11–12 September 1951', 'usa',
        [P.h602, [128.1876, 38.343], [128.1866, 38.349], [128.1865, 38.3535], [128.1905, 38.3538], P.h673]),
      // the ridge between the two hills
      '1st-marines-1951-hill-749': route('The US 1st Marines fight for Hill 749, 13–16 September 1951', 'usa',
        [P.h673, [128.1955, 38.356], P.h749]),
      // from Hill 751 over to the low ground between Hills 680 and 673, up it to the main ridge, and west along the ridge
      // to Hill 812, as Montross has the 2nd Battalion go on 16 and 17 September
      '5th-marines-1951-hill-812': route('The US 5th Marines attack Hill 812, 16–17 September 1951', 'usa',
        [P.h751, [128.1645, 38.3622], [128.1735, 38.3597], [128.179, 38.3568], [128.1845, 38.358], [128.1843, 38.3625],
          [128.185, 38.3672], [128.181, 38.3685], [128.177, 38.3695], P.h812]),
    },
    markers: {
      'punchbowl-september': { lnglat: P.punchbowl, icon: 'map-pin', color: UN, label: 'The Punchbowl',
        note: 'US marines hold its northern rim, 11 September 1951' },
      'kanmubong-ridge': hill(P.kanmubong, COM, 'Kanmubong Ridge', 'Its western hills stay North Korean, 20 September 1951'),
      'hill-673': hill(P.h673, COM, 'Hill 673', 'Taken from behind, 12 September 1951'),
      'hill-749': hill(P.h749, COM, 'Hill 749', 'Four days from bunker to bunker, September 1951'),
      'hill-812': hill(P.h812, COM, 'Hill 812', 'Taken 17 September 1951, held on 20 September'),
    } },
  // 030 to 050 are the phase pages of Heartbreak Ridge
  { dir: '020-heartbreak-ridge', id: 'heartbreak-ridge', routes: [],
    markers: {
      'hill-894': hill(P.h894, COM, 'Hill 894', 'The southern peak, held by North Koreans'),
      'hill-931': hill(P.h931, COM, 'Hill 931', 'The highest peak of the ridge'),
      'hill-851': hill(P.h851, COM, 'Hill 851', 'The northern peak of the ridge'),
      'hill-868': hill(P.h868, UN, 'Hill 868', 'The French battalion stands here, 13 September 1951'),
      'mundeung-ri': { lnglat: P.mundeung, icon: 'house', color: COM, label: 'Mundeung-ri',
        note: 'The valley behind the ridge feeds its defenders' },
      'satae-ri': { lnglat: P.satae, icon: 'house', color: COM, label: 'Satae-ri',
        note: 'The attack is to come from this valley' },
    } },
  { dir: '060-operation-commando', id: 'operation-commando',
    // three columns of one attack
    routes: [['5th-cavalry-1951-hill-346', '7th-cavalry-1951-hill-347', '15th-infantry-1951-hill-477']],
    routeFiles: {
      // north from Hill 222, west of Hill 272
      '5th-cavalry-1951-hill-346': route('The US 5th Cavalry fights its way from Hill 222 to Hill 346, 3–18 October 1951', 'usa',
        [P.h222, [126.998, 38.155], [127.005, 38.172], P.h346]),
      // Hermes has Hill 347 attacked from the south and southeast
      '7th-cavalry-1951-hill-347': route('The US 7th Cavalry goes on from Hill 287 to Hill 347, 7 October 1951', 'usa',
        [P.h287, [127.034, 38.212], [127.033, 38.223], P.h347]),
      // west along the ridge the relief shows between the two hills: the regiment came from Hill 487, at its eastern end
      '15th-infantry-1951-hill-477': route('The US 15th Infantry attacks by Hill 460 to Hill 477, 3–5 October 1951', 'usa',
        [P.h460, [127.0969, 38.2402], [127.092, 38.241], [127.0875, 38.2395], P.h477]),
    },
    markers: {
      'cheorwon-october': cheorwon,
      'hill-418': hill(P.h418, COM, 'Hill 418', 'Found empty, 5 October 1951'),
      'hill-272': hill(P.h272, COM, 'Hill 272', 'Found empty, 13 October 1951'),
      'hill-346': hill(P.h346, COM, 'Hill 346', 'Taken 18 October 1951, after two weeks', { rank: 2 }),
      'hill-477': hill(P.h477, COM, 'Hill 477', 'Taken 5 October 1951, after five failed assaults'),
    } },
  // 080 to 100 are the phase pages of Maryang-san. The frame runs 2 km further north than the plan's: the hill's article
  // has it at 38.1342, close under the plan's upper edge.
  { dir: '070-maryang-san', id: 'maryang-san', bbox: [126.83, 37.98, 127.0, 38.16], routes: [],
    markers: {
      'hill-355-october': hill(P.h355, COM, 'Hill 355', 'The first great goal of the British troops'),
      'maryang-san-october': hill(P.h317, COM, 'Maryang-san', 'Hill 317, which looks over the land to its south'),
      'hill-217-october': hill(P.h217, COM, 'Hill 217', 'Goal of the Royal Northumberland Fusiliers'),
      // the plan has it contested, as it falls on the day of the page: the map shows the morning, when it is Chinese
      'hill-199': hill(P.h199, COM, 'Hill 199', 'The first goal of the Australians, 3 October 1951'),
      'hill-187-october': hill(P.h187, COM, 'Hill 187', 'Goal of the Canadians'),
    } },
  { dir: '110-tanks-in-the-valley', id: 'tanks-in-the-valley',
    // the infantry and the tanks go forward in the same days
    routes: [['38th-regiment-1951-hill-1220', '72nd-tank-battalion-1951-mundeung-ri'], 'french-battalion-1951-hill-851'],
    routeFiles: {
      // the hills in the order Hermes gives
      '38th-regiment-1951-hill-1220': route('The US 38th Regiment goes from Hill 728 to Hill 1220, 6–15 October 1951', 'usa',
        [P.h728, [127.983, 38.308], P.h636, P.h974, P.h1220]),
      // the floor of the valley, read from the relief
      '72nd-tank-battalion-1951-mundeung-ri': route('The US 72nd Tank Battalion drives up the valley to Mundeung-ri, 10 October 1951', 'usa',
        [[127.9866, 38.265], [127.989, 38.273], [127.988, 38.285], [127.9825, 38.297], [127.9835, 38.308],
          [127.9865, 38.3175], [127.9822, 38.325], [127.977, 38.335], P.mundeung]),
      // the crest between the two peaks
      'french-battalion-1951-hill-851': route('The French battalion fights along the crest to Hill 851, 11–13 October 1951', 'france',
        [P.h931, [128.0165, 38.308], P.h851]),
    },
    markers: {
      'hill-931-october': hill(P.h931, UN, 'Hill 931', 'American since 6 October 1951'),
      'hill-851-october': hill(P.h851, COM, 'Hill 851', 'Stormed by French troops, 13 October 1951'),
      'mundeung-ri-october': { lnglat: P.mundeung, icon: 'house', color: COM, label: 'Mundeung-ri',
        note: 'Tanks drive through, 10 October 1951' },
      'hill-1220': hill(P.h1220, COM, 'Hill 1220', 'The last hill falls, 15 October 1951'),
    } },
  { dir: '120-wolbisan', id: 'wolbisan', routes: ['south-korean-cavalry-1951-wolbisan'],
    routeFiles: {
      // the hills in the article's order; Hill 261, reached with Hill 350, lies between it and Hill 351
      'south-korean-cavalry-1951-wolbisan': route('The South Korean 1st Cavalry Regiment goes by Hills 351 and 350 to Wolbisan, 10–15 October 1951', 'south-korea',
        [P.h148, P.h351, P.h261, P.h350, P.wolbisan]),
    },
    markers: {
      'wolbisan-october': hill(P.wolbisan, COM, 'Wolbisan', 'Taken hand to hand, 15 October 1951'),
      // contested in the plan: North Korean at the opening of the day, as the zone shows
      'hill-351-october': hill(P.h351, COM, 'Hill 351', 'Taken as a foothold, 10 October 1951'),
      kosong: { lnglat: P.kosong, icon: 'house', color: COM, label: 'Kosong',
        note: 'In North Korean hands, October 1951' },
    } },
  { dir: '130-toward-kumsong', id: 'toward-kumsong',
    // three divisions side by side: each from the zone's edge on 13 October to the line four miles south of the town
    routes: [['south-korean-2nd-division-1951-kumsong', 'us-24th-division-1951-kumsong', 'south-korean-6th-division-1951-kumsong']],
    routeFiles: {
      'south-korean-2nd-division-1951-kumsong': route('The South Korean 2nd Division goes forward southwest of Kumsong, 13–17 October 1951', 'south-korea',
        [[127.53, 38.32], [127.537, 38.342], [127.55, 38.364]]),
      'us-24th-division-1951-kumsong': route('The US 24th Division goes forward toward Kumsong, 13–17 October 1951', 'usa',
        [[127.605, 38.3075], [127.607, 38.34], [127.605, 38.372]]),
      'south-korean-6th-division-1951-kumsong': route('The South Korean 6th Division goes forward southeast of Kumsong, 13–17 October 1951', 'south-korea',
        [[127.675, 38.296], [127.672, 38.33], [127.662, 38.364]]),
    },
    markers: {
      'kumsong-october': { lnglat: P.kumsong, icon: 'house', color: COM, label: 'Kumsong',
        note: 'Three divisions go toward it from 13 October 1951' },
      'cheorwon-october': cheorwon,
    } },
];

const plan = read(`${PLAN}/pages.yaml`), mapPlan = read(`${PLAN}/map.yaml`), text = read(`${PLAN}/text.yaml`);
const battles = read(`${PLAN}/battles.yaml`);
const textOf = id => text[id] ?? text.pages?.[id];
const stages = readIf(`${STORY}/.plan/stages.yaml`), patches = readIf(`${STORY}/.plan/zone-patches.yaml`);
const zonesOf = id => {
  const zones = [...mapPlan[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.keys(stages).find(s => stages[s].zone === z && stages[s].pages.includes(id)) ?? z);
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n  color: ${m.color}\n  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Autumn Offensives"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id), mp = mapPlan[p.id], ids = Object.keys(p.markers);
  if (ids.join() !== pp.markers.join()) throw new Error(`${p.id}: markers differ from the plan`);
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30 || (m.note ?? '').length > 60) throw new Error(`${id}: label or note too long`);
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const when = pp.when instanceof Date ? pp.when.toISOString().slice(0, 10) : pp.when;
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${when}\nbbox: [${(p.bbox ?? mp.bbox).join(', ')}]\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(p.routes)}\nmarkers: ${list(ids)}\n`;
  const battle = battles.find(b => b.page === p.id);
  if (battle) y += `battle: ${battle.id}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).filter(([, m]) => !m.shared).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles ?? {})) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
// This section's block of shared/markers.yaml, written in place: the other sections' blocks stay as they are.
const block = '# --- 020 autumn-offensives ---\n' + yamlMarker('cheorwon-october', cheorwon) + '# --- end 020 ---\n';
const old = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
const mine = /# --- 020 autumn-offensives ---\n[\s\S]*?# --- end 020 ---\n/;
fs.writeFileSync(SHARED, mine.test(old) ? old.replace(mine, block) : old + (old && !old.endsWith('\n') ? '\n' : '') + block);
console.log('section 020: wrote', pages.length, 'pages');
