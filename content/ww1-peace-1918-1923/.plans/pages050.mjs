// Writes the page files, routes and markers of section 050, warsaw. Run from the repo root:
//   node content/ww1-peace-1918-1923/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, routes, battles and sources are read from the plan in .plan/050-warsaw/. The
// zones a rule adds (.plan/zone-patches.yaml) and the stages (.plan/stages.yaml) are read where they are written.
// The phase pages of Warsaw are the battle implementor's: the numbers after 070-warsaw are free for them.
// A marker that pages of different `when` show is defined once in the story, in this section's block of
// shared/markers.yaml, with its label and no note.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-peace-1918-1923';
const PLAN = `${STORY}/.plan/050-warsaw`;
const SEC = `${STORY}/pages/050-warsaw`;
const HEAD = `# Written by ${STORY}/.plans/pages050.mjs. Change it there and run it again.\n`;
const TITLE = 'Warsaw';
const q = s => JSON.stringify(s);
const read = file => fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8'), { schema: yaml.JSON_SCHEMA }) ?? {} : {};

// Places, by the coordinates of their articles, as the plan gives them.
const P = {
  beirut: [35.50, 33.89], damascus: [36.29, 33.51], jerusalem: [35.22, 31.78], baghdad: [44.37, 33.32],
  mosul: [43.13, 36.34], aleppo: [37.16, 36.20], maysalun: [36.06, 33.59],
  warsaw: [21.01, 52.23], kiev: [30.52, 50.45], modlin: [20.68, 52.43], minsk: [27.56, 53.90],
  vilna: [25.28, 54.69], grodno: [23.83, 53.68], brest: [23.69, 52.10],
  dnieper: [31.45, 49.775],   // on the river's line, .plan/ground/dnieper.geojson
  wieprz: [22.04, 51.572],    // on the river's line, .plan/ground/wieprz.geojson, east of Dęblin
  budapest: [19.05, 47.50], transylvania: [24.30, 46.50], slovakia: [19.50, 48.70], croatia: [16.60, 45.60],
  burgenland: [16.40, 47.50],
  rumaitha: [45.20, 31.53], hillah: [44.43, 32.48], kifl: [44.37, 32.22], kufa: [44.40, 32.03], najaf: [44.34, 32.00],
  rustumiyya: [44.38, 32.29], // the canal north of Kifl, where the card stands
  constantinople: [28.98, 41.01], dardanelles: [26.40, 40.20], thrace: [27.10, 41.40], smyrna: [27.14, 38.42],
  erzurum: [41.27, 39.90], kurds: [41.30, 37.80], ankara: [32.86, 39.93],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const baghdad = { lnglat: P.baghdad, icon: 'landmark', color: 'britain-mandates', label: 'Baghdad', shared: true };
const beirut = { lnglat: P.beirut, icon: 'anchor', color: 'france-occupied', label: 'Beirut', shared: true };

const pages = [
  { dir: '010-san-remo', id: 'san-remo', markers: {
    'beirut-1920': beirut,
    'damascus-1920': { lnglat: P.damascus, icon: 'crown', color: 'syria', label: 'Damascus',
      note: "The seat of Faisal's government, spring 1920" },
    'jerusalem-1920': { lnglat: P.jerusalem, icon: 'landmark', color: 'britain-mandates', label: 'Jerusalem',
      note: 'Palestine goes to Britain, April 1920' },
    'baghdad-1920': baghdad,
    'mosul-1920': { lnglat: P.mosul, icon: 'flag', color: 'britain-mandates', label: 'Mosul',
      note: 'In the British mandate, once meant for France, April 1920' },
  } },
  { dir: '020-kiev', id: 'kiev',
    routeFiles: {
      // reconstruction: the sources give the 3rd Army as the northernmost of the three (050.16), the start line in the
      // west of Volhynia and the entry into Kiev. One plain line from just inside poland-1920-01 to the city.
      'polish-3rd-army-1920-kiev': route('The Polish 3rd Army marches from Volhynia to Kiev, 25 April – 7 May 1920',
        'poland', [[27.20, 50.75], P.kiev]),
    },
    markers: {
      'warsaw-spring-1920': { lnglat: P.warsaw, icon: 'handshake', color: 'poland', label: 'Warsaw',
        note: 'Alliance with Petliura, 21 April 1920' },
      kiev: { lnglat: P.kiev, icon: 'flag', color: 'poland', label: 'Kiev',
        note: 'The Poles enter, 7 May 1920, and leave about 10 June' },
      dnieper: { lnglat: P.dnieper, icon: 'waves', color: 'soviet', label: 'the Dnieper',
        note: 'The Soviet armies go back behind the river, May 1920' },
    } },
  { dir: '030-trianon', id: 'trianon', markers: {
    'budapest-1920': { lnglat: P.budapest, icon: 'landmark', color: 'hungary', label: 'Budapest',
      note: 'Capital of a Hungary of about 93,000 sq km, June 1920' },
    'transylvania-1920': { lnglat: P.transylvania, icon: 'flag', color: 'romania', label: 'Transylvania',
      note: 'To Romania, with the land beside it, June 1920' },
    'slovakia-1920': { lnglat: P.slovakia, icon: 'flag', color: 'czechoslovakia', label: 'Slovakia',
      note: 'To Czechoslovakia, June 1920' },
    'croatia-1920': { lnglat: P.croatia, icon: 'flag', color: 'yugoslavia', label: 'Croatia',
      note: 'To Yugoslavia, with land in the south, June 1920' },
    'burgenland-1920': { lnglat: P.burgenland, icon: 'flag', color: 'austria', label: 'Burgenland',
      note: 'To Austria on paper, June 1920' },
  } },
  { dir: '040-the-iraqi-revolt', id: 'the-iraqi-revolt',
    routeFiles: {
      // by the railway, which the column followed (Haldane, chapter IX): Baghdad to Hillah, then Diwaniyah, where it
      // gathered its carts, and Rumaitha
      'coningham-1920-rumaitha': route('A British column goes from Baghdad by Hillah to relieve Rumaitha, July 1920',
        'britain', [P.baghdad, [44.35, 32.90], P.hillah, [44.67, 32.24], [44.92, 31.99], [45.07, 31.76], P.rumaitha]),
      // south from Hillah towards Kifl as far as the canal; drawn beside the march of October, which took this road too
      'manchester-column-1920-kifl': route('The Manchester column goes from Hillah to the Rustumiyya canal, 24 July 1920',
        'britain', [P.hillah, P.rustumiyya], { offset: 6 }),
      'british-column-1920-kufa': route('A British column goes from Hillah by Kifl to relieve Kufa, October 1920',
        'britain', [P.hillah, P.kifl, P.kufa]),
    },
    markers: {
      'baghdad-1920': baghdad,
      rumaitha: { lnglat: P.rumaitha, icon: 'shield', color: 'britain', label: 'Rumaitha',
        note: 'Garrison shut in, relieved on 20 July 1920' },
      hillah: { lnglat: P.hillah, icon: 'tent', color: 'britain', label: 'Hillah',
        note: 'Held by the British throughout, July – October 1920' },
      kifl: { lnglat: P.kifl, icon: 'flag', color: 'britain', label: 'Kifl',
        note: 'Taken back by the British, 14 October 1920' },
      kufa: { lnglat: P.kufa, icon: 'shield', color: 'britain', label: 'Kufa',
        note: 'Garrison relieved, 17 October 1920' },
      najaf: { lnglat: P.najaf, icon: 'flame', color: 'iraq-rebels', label: 'Najaf',
        note: 'The centre of the revolt, summer 1920' },
    } },
  { dir: '050-maysalun', id: 'maysalun',
    routeFiles: {
      // reconstruction: from Shtura in the Beqaa Valley (Lawson gives Shtura, claim 050.81 the valley) over the
      // Anti-Lebanon to Khan Maysalun and down to Damascus
      'goybet-1920-damascus': route('General Goybet marches from the Beqaa Valley by Maysalun to Damascus, July 1920',
        'france', [[35.85, 33.82], [35.95, 33.69], P.maysalun, [36.18, 33.54], P.damascus]),
    },
    markers: {
      'beirut-1920': beirut,
      maysalun: { lnglat: P.maysalun, icon: 'mountain', color: 'france', label: 'Maysalun',
        note: 'The French beat the Syrian force, 24 July 1920' },
      'damascus-july-1920': { lnglat: P.damascus, icon: 'flag', color: 'france', label: 'Damascus',
        note: 'The French enter, 25 July 1920' },
      'aleppo-1920': { lnglat: P.aleppo, icon: 'flag', color: 'france', label: 'Aleppo',
        note: 'Taken by a French force from the north, July 1920' },
    } },
  { dir: '060-sevres', id: 'sevres', markers: {
    'constantinople-1920': { lnglat: P.constantinople, icon: 'landmark', color: 'turkey', label: 'Constantinople',
      note: 'Stays Turkish by the treaty' },
    'straits-zone': { lnglat: P.dardanelles, icon: 'ship', color: 'allies-occupied', label: 'the Straits',
      note: 'Open to all ships, under international control' },
    'eastern-thrace-1920': { lnglat: P.thrace, icon: 'flag', color: 'greece', label: 'Eastern Thrace',
      note: 'To Greece, up to the lines of Chatalja' },
    'smyrna-1920': { lnglat: P.smyrna, icon: 'anchor', color: 'greece-occupied', label: 'Smyrna',
      note: 'Under Greek administration for five years' },
    // reconstruction: at Erzurum, the chief town of one of the four provinces the treaty names
    'armenia-sevres': { lnglat: P.erzurum, icon: 'flag', color: 'armenia', label: 'Armenia',
      note: 'Independent, with a border still to be drawn' },
    // reconstruction: inside the zone of the map design; the treaty names no centre
    'kurdistan-sevres': { lnglat: P.kurds, icon: 'mountain', color: 'kurdistan', label: 'the Kurds',
      note: 'Own government, independence perhaps later' },
    'ankara-1920': { lnglat: P.ankara, icon: 'landmark', color: 'turkey', label: 'Ankara',
      note: 'The Ankara government rejects the treaty' },
  } },
  { dir: '070-warsaw', id: 'warsaw',
    together: true,   // the two columns marched at the same time: one leg
    routeFiles: {
      // reconstruction: the Avuta (its course from OpenStreetMap), Vilna and Grodno are the sources' stations, and so is
      // the 4th Army over the Wkra (050.107). The road between is inferred, and keeps south of East Prussia.
      'soviet-north-1920-wkra': route('The Soviet Red Army comes from the Avuta by Vilna and Grodno to the Wkra, July – August 1920',
        'soviet', [[28.20, 55.38], P.vilna, P.grodno, [22.10, 53.20], [21.10, 52.97], [20.22, 52.87]]),
      // reconstruction: the Berezina near Borisov, Minsk and Brest-Litovsk, then west to the front. It stops at the
      // edge of soviet-1920-08, east of the bridgehead.
      'soviet-16th-army-1920-warsaw': route('The Soviet 16th Army comes from the Berezina by Minsk to Warsaw, July – August 1920',
        'soviet', [[28.50, 54.24], P.minsk, [26.00, 53.13], P.brest, [22.30, 52.17], [21.40, 52.22]]),
    },
    markers: {
      'warsaw-august-1920': { lnglat: P.warsaw, icon: 'shield', color: 'poland', label: 'Warsaw',
        note: 'The Polish 1st Army holds the bridgehead east of the city' },
      modlin: { lnglat: P.modlin, icon: 'castle', color: 'poland', label: 'Modlin',
        note: 'The Polish 5th Army stands here, 12 August 1920' },
      wieprz: { lnglat: P.wieprz, icon: 'waves', color: 'poland', label: 'the Wieprz',
        note: 'Piłsudski gathers his striking force behind the river' },
      'minsk-1920': { lnglat: P.minsk, icon: 'flag', color: 'soviet', label: 'Minsk',
        note: 'Taken by the Soviet Red Army, 11 July 1920' },
      'vilna-july-1920': { lnglat: P.vilna, icon: 'flag', color: 'soviet', label: 'Vilna',
        note: 'Taken by the Soviet Red Army, 14 July 1920' },
      'brest-litovsk-1920': { lnglat: P.brest, icon: 'flag', color: 'soviet', label: 'Brest-Litovsk',
        note: 'Taken by the Soviet Red Army, about 1 August 1920' },
    } },
];

const plan = read(`${PLAN}/pages.yaml`);
const mapPlan = read(`${PLAN}/map.yaml`);
const text = read(`${PLAN}/text.yaml`);
const battles = read(`${PLAN}/battles.yaml`);
const patches = read(`${STORY}/.plan/zone-patches.yaml`);
const stages = read(`${STORY}/.plan/stages.yaml`);
const textOf = id => text[id] ?? text.pages?.[id];

const zonesOf = id => {
  const zones = [...mapPlan[id].zones];
  for (const z of patches[id]?.zones ?? []) if (!zones.includes(z)) zones.push(z);
  return zones.map(z => Object.entries(stages).find(([, s]) => s.zone === z && s.pages.includes(id))?.[0] ?? z);
};

// The image and the rank of a marker are the plan's.
const imageOf = (page, id) => textOf(page).images?.find(i => i.on === `marker ${id}`)?.name;

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

const shared = {};
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + `title: ${q(TITLE)}\n`);
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id);
  const mp = mapPlan[p.id];
  const ids = Object.keys(p.markers);
  if (ids.join() !== pp.markers.join()) throw new Error(`${p.id}: markers differ from the plan`);
  const routes = mp.routes.map(r => r.id);
  if (routes.join() !== Object.keys(p.routeFiles ?? {}).join()) throw new Error(`${p.id}: routes differ from the plan`);
  const own = {};
  for (const [id, m] of Object.entries(p.markers)) {
    if (m.label.length > 30 || (m.note ?? '').length > 60) throw new Error(`${id}: label or note too long`);
    const full = { ...m, image: imageOf(p.id, id), rank: mp.markers[id].rank };
    if (m.shared) shared[id] = { ...shared[id], ...full }; else own[id] = full;
  }
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\nwhen: ${pp.when}\nbbox: ${list(mp.bbox)}\n` +
    `zones: ${list(zonesOf(p.id))}\nroutes: ${list(p.together ? [routes] : routes)}\nmarkers: ${list(ids)}\n`;
  const battle = battles.find(b => b.page === p.id);
  if (battle) y += `battle: ${battle.id}\n`;
  // The writer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + textOf(p.id).sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(own).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles ?? {})) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}

// This section's block of shared/markers.yaml, written in place: the other sections' blocks stay as they are.
const SHARED = `${STORY}/shared/markers.yaml`;
const block = '# --- 050 warsaw ---\n' + Object.entries(shared).map(([id, m]) => yamlMarker(id, m)).join('') +
  '# --- end 050 ---\n';
const re = /# --- 050 warsaw ---\n[\s\S]*?# --- end 050 ---\n/;
const now = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
fs.writeFileSync(SHARED, re.test(now) ? now.replace(re, block) : now + (now && !now.endsWith('\n') ? '\n' : '') + block);
console.log('section 050: wrote', pages.length, 'pages');
