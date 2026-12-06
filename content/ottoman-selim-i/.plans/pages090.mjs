// Writes the page files, routes and markers of section 090, marj-dabiq. Run from the repo root:
//   node content/ottoman-selim-i/.plans/pages090.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ottoman-selim-i/.plan/090-marj-dabiq/{pages,map}.yaml. Every route is a
// reconstruction: the sources give the stations and no road, and the comment over each says what the line follows.
// The phase pages of Marj Dabiq (040, 050, 060) are the battle implementor's: this script leaves their numbers free.
// A marker or route that two pages of the section show is written once, to shared/markers.yaml or shared/routes/;
// shared/markers.yaml is merged, so the markers of other sections stay as they are.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ottoman-selim-i';
const SEC = `${STORY}/pages/090-marj-dabiq`;
const HEAD = '# Written by content/ottoman-selim-i/.plans/pages090.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, [lon, lat], at the town or its old centre.
const P = {
  cairo: [31.235, 30.044], bilbeis: [31.56, 30.42], salihiyya: [31.97, 30.78], qantara: [32.32, 30.85],
  birAbd: [33.0, 31.02], arish: [33.80, 31.11], rafah: [34.25, 31.29], gaza: [34.466, 31.504],
  ramla: [34.87, 31.93], jenin: [35.30, 32.46], baysan: [35.50, 32.50], irbid: [35.85, 32.55], deraa: [36.10, 32.62],
  sanamayn: [36.18, 33.07], kiswe: [36.24, 33.36], damascus: [36.292, 33.513],
  qutayfa: [36.60, 33.74], nabk: [36.72, 34.02], qara: [36.74, 34.15], hasya: [36.75, 34.40],
  homs: [36.72, 34.73], rastan: [36.73, 34.92], hama: [36.75, 35.13], maarra: [36.67, 35.65], saraqib: [36.80, 35.86],
  khanTuman: [37.05, 36.10], aleppo: [37.16, 36.20],
  quwayq1: [37.17, 36.32], quwayq2: [37.22, 36.43], kilis: [37.12, 36.72],
  // the village of Dabiq: Emecen puts the field about 38 km north of Aleppo by the Quwayq (claim 090.16); the card
  // stands on the plain beside it
  dabiq: [37.267, 36.533],
  istanbul: [28.975, 41.012], uskudar: [29.02, 41.023], gebze: [29.43, 40.80], izmit: [29.92, 40.77],
  sapanca: [30.27, 40.69], geyve: [30.29, 40.51], bilecik: [29.98, 40.14], eskisehir: [30.52, 39.78],
  bolvadin: [31.05, 38.71], aksehir: [31.42, 38.36], ilgin: [31.91, 38.28], konya: [32.49, 37.87],
  sultanhani: [33.55, 38.25], aksaray: [34.03, 38.37], incesu: [35.18, 38.62], kayseri: [35.48, 38.72],
  sariz: [36.50, 38.48], elbistan: [37.20, 38.20], akcadag: [37.97, 38.34], malatya: [38.36, 38.40],
  dogansehir: [37.88, 38.09], golbasi: [37.64, 37.78], pazarcik: [37.30, 37.49], ayntab: [37.38, 37.06],
  tripoli: [35.84, 34.436], beirut: [35.50, 33.89], safed: [35.496, 32.965], jerusalem: [35.23, 31.777],
  // the Chouf, the Ma'n country: no source gives a seat for 1516 (map.yaml, mount-lebanon)
  chouf: [35.62, 33.68],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// The old post road of Syria, north from Cairo to Aleppo: along the edge of the Delta and the coast of Sinai to
// Gaza, inland by Ramla, Jenin and Baysan across the Jordan to the Hauran and Damascus, and north by the Bekaa's
// eastern road, Homs and Hama to Aleppo. Only the stations of each route are the sources'.
const SOUTH = [P.cairo, P.bilbeis, P.salihiyya, P.qantara, P.birAbd, P.arish, P.rafah, P.gaza, P.ramla, P.jenin,
  P.baysan, P.irbid, P.deraa, P.sanamayn, P.kiswe, P.damascus];
const NORTH = [P.damascus, P.qutayfa, P.nabk, P.qara, P.hasya, P.homs, P.rastan, P.hama, P.maarra, P.saraqib,
  P.khanTuman, P.aleppo];
const QUWAYQ = [P.aleppo, P.quwayq1, P.quwayq2, P.dabiq];
const back = a => [...a].reverse();

// Routes and markers two pages show, written once to shared/.
const sharedRoutes = {
  // Aleppo north up the Quwayq to the plain of Dabiq; Ibn Iyas and Muir give the start and the camp (claim 090.15)
  'ghawri-1516-dabiq': route('ghawri-1516-dabiq', "Qansuh al-Ghawri leads the Mamluk army from Aleppo to Marj Dabiq, 19 August 1516",
    'mamluks', QUWAYQ),
};
const sharedMarkers = {
  'aleppo-1516-08': { lnglat: P.aleppo, icon: 'flag', color: 'mamluks', label: 'Aleppo',
    note: 'Al-Ghawri leads his army out north, 19 August 1516' },
  dabiq: { lnglat: P.dabiq, icon: 'tent', color: 'mamluks', label: 'Marj Dabiq',
    note: 'The Mamluk camp and the field of 24 August 1516' },
  'aleppo-1516-selim': { lnglat: P.aleppo, icon: 'key', color: 'ottomans', label: 'Aleppo', image: 'aleppo-citadel',
    note: 'Selim enters, 28 August 1516, and stays 17 days' },
  'damascus-1516-09': { lnglat: P.damascus, icon: 'tent', color: 'ottomans', label: 'Damascus',
    image: 'damascus-sixteenth-century', note: 'Selim camps outside from 27 September 1516' },
};

const pages = [
  { dir: '010-al-ghawri-at-aleppo', id: 'al-ghawri-at-aleppo',
    zones: ['ottomans-1516', 'mamluks-1481', 'safavids-1516', 'dulkadir-1481', 'ramazan-1481', 'kurdish-beys-1516',
      'sharifate-1481', 'venice-1503', 'knights-1481'],
    routes: ['ghawri-1516-north'],
    routeFiles: {
      // Cairo to Aleppo by the stations Ibn Iyas names, Gaza, Damascus, Homs and Hama, on the post road above
      'ghawri-1516-north': route('ghawri-1516-north', 'Qansuh al-Ghawri marches from Cairo by Gaza and Damascus to Aleppo, May – July 1516',
        'mamluks', [...SOUTH, ...NORTH.slice(1)]),
    },
    markers: {
      'cairo-1516-05': { lnglat: P.cairo, icon: 'crown', color: 'mamluks', label: 'Cairo',
        note: 'Al-Ghawri marches out for Syria, May 1516' },
      'gaza-1516-06': { lnglat: P.gaza, icon: 'flag', color: 'mamluks', label: 'Gaza',
        note: 'Its governor meets al-Ghawri on the march, June 1516' },
      'damascus-1516-06': { lnglat: P.damascus, icon: 'flag', color: 'mamluks', label: 'Damascus',
        note: 'Al-Ghawri enters the city in state, June 1516' },
      'aleppo-1516-07': { lnglat: P.aleppo, icon: 'castle', color: 'mamluks', label: 'Aleppo',
        image: 'qansuh-al-ghawri-portrait', note: 'Al-Ghawri enters the city, 11 July 1516' },
    } },
  { dir: '020-selim-turns-south', id: 'selim-turns-south',
    zones: ['ottomans-1516', 'mamluks-1481', 'safavids-1516', 'dulkadir-1481', 'ramazan-1481', 'kurdish-beys-1516',
      'venice-1503', 'knights-1481'],
    routes: ['selim-1516-south', 'ghawri-1516-dabiq'],
    routeFiles: {
      // across the Bosporus to Üsküdar, round the Gulf of İzmit, up the Sakarya by Geyve to Bilecik and Eskişehir,
      // south by Bolvadin, Akşehir and Ilgın to Konya, east by Aksaray to Kayseri, over the hills by Sarız to
      // Elbistan, east by Akçadağ to Malatya, and back south-west by Gölbaşı and Pazarcık to Gaziantep; the
      // stations are Emecen's and Hammer's, the roads no source's
      'selim-1516-south': route('selim-1516-south', 'Selim marches from Istanbul by Konya, Elbistan and Malatya to Gaziantep, June – August 1516',
        'ottomans', [P.istanbul, P.uskudar, P.gebze, P.izmit, P.sapanca, P.geyve, P.bilecik, P.eskisehir, P.bolvadin,
          P.aksehir, P.ilgin, P.konya, P.sultanhani, P.aksaray, P.incesu, P.kayseri, P.sariz, P.elbistan, P.akcadag,
          P.malatya, P.dogansehir, P.golbasi, P.pazarcik, P.ayntab]),
    },
    markers: {
      'istanbul-1516': { lnglat: P.istanbul, icon: 'crown', color: 'ottomans', label: 'Istanbul',
        note: 'Selim marches out for the east, 5 June 1516' },
      'konya-1516': { lnglat: P.konya, icon: 'tent', color: 'ottomans', label: 'Konya',
        note: 'Selim camps on the plain, 1 July 1516' },
      'elbistan-1516-07': { lnglat: P.elbistan, icon: 'users', color: 'dulkadir', label: 'Elbistan',
        note: 'Selim joins Hadım Sinan Pasha, 23 July 1516' },
      'malatya-1516': { lnglat: P.malatya, icon: 'flag', color: 'mamluks', label: 'Malatya',
        image: 'selim-army-on-the-march-1516', note: 'Selim marches on the Mamluks, 6 August 1516' },
      'ayntab-1516': { lnglat: P.ayntab, icon: 'key', color: 'mamluks', label: 'Gaziantep',
        note: 'Its governor gives Selim the keys, 18 August 1516' },
    } },
  { dir: '030-marj-dabiq', id: 'marj-dabiq', battle: 'marj-dabiq-1516',
    zones: ['ottomans-1516', 'mamluks-1481', 'dulkadir-1481', 'ramazan-1481', 'safavids-1516'],
    routes: ['selim-1516-dabiq', 'ghawri-1516-dabiq'],
    routeFiles: {
      // Gaziantep south by Kilis to the plain, the shortest road; Emecen gives the camp at Antep and the field
      'selim-1516-dabiq': route('selim-1516-dabiq', 'Selim marches from Gaziantep to Marj Dabiq, 20 – 24 August 1516',
        'ottomans', [P.ayntab, P.kilis, P.dabiq]),
    },
    // the places of the page before, with ids of this page's own for the battle day (cloud ruling, decisions.md)
    markers: {
      'dabiq-1516-battle': { lnglat: P.dabiq, icon: 'tent', color: 'mamluks', label: 'Marj Dabiq', image: 'dabiq-plain',
        note: 'The armies meet on the plain, 24 August 1516' },
      'aleppo-1516-battle': { lnglat: P.aleppo, icon: 'flag', color: 'mamluks', label: 'Aleppo',
        note: 'The Mamluk base behind the field, 24 August 1516' },
    } },
  { dir: '070-aleppo-opens-its-gates', id: 'aleppo-opens-its-gates',
    zones: ['ottomans-1516b', 'mamluks-1516', 'dulkadir-1481', 'ramazan-1481', 'venice-1503', 'safavids-1516b'],
    routes: ['mamluks-1516-flight', 'selim-1516-aleppo'],
    routeFiles: {
      // from the field down the Quwayq to Aleppo, turned away there, and on south by Hama and Homs to Damascus on the
      // post road; Ibn Iyas and Muir give the field, Aleppo and Damascus
      'mamluks-1516-flight': route('mamluks-1516-flight', 'The beaten Mamluks flee from Marj Dabiq past Aleppo to Damascus, August 1516',
        'mamluks', [...back(QUWAYQ), ...back(NORTH).slice(1)]),
      // from the field down the Quwayq to Aleppo, beside the Mamluks' flight
      'selim-1516-aleppo': route('selim-1516-aleppo', 'Selim marches from Marj Dabiq to Aleppo, August 1516',
        'ottomans', back(QUWAYQ), { offset: 5 }),
    },
    markers: {
      'dabiq-1516-flight': { lnglat: P.dabiq, icon: 'tent', color: 'mamluks', label: 'Marj Dabiq',
        note: 'The beaten Mamluks flee the field, 24 August 1516' },
    } },
  { dir: '080-damascus', id: 'damascus',
    zones: ['ottomans-1516c', 'mamluks-1516b', 'ramazan-1481', 'venice-1503'],
    routes: ['selim-1516-damascus'],
    routeFiles: {
      // south from Aleppo on the post road by Hama and Homs to Damascus; Hammer and Emecen name the towns
      'selim-1516-damascus': route('selim-1516-damascus', 'Selim marches from Aleppo by Hama and Homs to Damascus, September 1516',
        'ottomans', back(NORTH)),
    },
    markers: {
      'aleppo-1516-09': { lnglat: P.aleppo, icon: 'key', color: 'ottomans', label: 'Aleppo',
        note: 'Selim leaves for Damascus, mid-September 1516' },
      hama: { lnglat: P.hama, icon: 'key', color: 'ottomans', label: 'Hama',
        note: 'Gives itself up to Selim, September 1516' },
      homs: { lnglat: P.homs, icon: 'key', color: 'ottomans', label: 'Homs',
        note: 'Gives itself up to Selim, September 1516' },
    } },
  { dir: '090-the-coast-and-the-emirs', id: 'the-coast-and-the-emirs',
    zones: ['ottomans-1516c', 'mamluks-1516b', 'venice-1503', 'ramazan-1481'],
    routes: [],
    routeFiles: {},
    markers: {
      'damascus-1516-emirs': { lnglat: P.damascus, icon: 'tent', color: 'ottomans', label: 'Damascus',
        note: 'Emirs come in to Selim; he leaves 15 December 1516' },
      tripoli: { lnglat: P.tripoli, icon: 'castle', color: 'ottomans', label: 'Tripoli', image: 'tripoli-citadel',
        note: 'Its citadel and province pass to Selim, autumn 1516' },
      beirut: { lnglat: P.beirut, icon: 'anchor', color: 'ottomans', label: 'Beirut',
        note: 'Passes under Ottoman rule, 1516' },
      safed: { lnglat: P.safed, icon: 'castle', color: 'ottomans', label: 'Safed',
        note: 'Its citadel and province pass to Selim, autumn 1516' },
      jerusalem: { lnglat: P.jerusalem, icon: 'landmark', color: 'ottomans', label: 'Jerusalem',
        note: 'Selim names its governor, autumn 1516' },
      'gaza-1516-vanguard': { lnglat: P.gaza, icon: 'flag', color: 'ottomans', label: 'Gaza',
        note: "The goal of Selim's vanguard, December 1516" },
      'mount-lebanon': { lnglat: P.chouf, icon: 'mountain', color: 'druze', label: 'Mount Lebanon',
        note: 'The Druze emirs come in to Selim, autumn 1516' },
    } },
];

// The plan: title, date, when and markers of each page from pages.yaml, bbox from map.yaml. The plan's files are
// plain YAML of a few shapes; JSON.parse reads the quoted scalars.
const planDir = `${STORY}/.plan/090-marj-dabiq`;
const pagesYaml = fs.readFileSync(`${planDir}/pages.yaml`, 'utf8');
const mapYaml = fs.readFileSync(`${planDir}/map.yaml`, 'utf8');
const block = (text, re) => { const at = text.search(re); if (at < 0) return ''; const rest = text.slice(at);
  const next = rest.slice(1).search(/\n(- id: |[a-z][a-z-]*:\n)/); return next < 0 ? rest : rest.slice(0, next + 1); };
const field = (b, k) => { const m = b.match(new RegExp(`\\n  ${k}: (.*)`)); if (!m) throw new Error('no ' + k);
  const v = m[1].trim(); return v.startsWith('"') ? JSON.parse(v) : v; };
const plan = id => {
  const b = '\n' + block(pagesYaml, new RegExp(`(^|\\n)- id: ${id}\\n`)).replace(/^\n?- id: /, '  id: ');
  const markers = field(b, 'markers').replace(/[[\]]/g, '').split(',').map(s => s.trim()).filter(Boolean);
  const rests = (b.match(/\n  rests_on: (\[[^\]]*\])/) || [])[1];
  const m = block(mapYaml, new RegExp(`(^|\\n)${id}:\\n`));
  const bbox = JSON.parse(m.match(/\n  bbox: (\[[^\]]*\])/)[1]);
  return { title: field(b, 'title'), date: field(b, 'date'), when: field(b, 'when'), markers, bbox,
    rests: rests ? JSON.parse(rests.replace(/\s+/g, ' ')) : [] };
};

// The sources of each page: the works quoted by the claims it rests on, most quoted first, as sources.md cites them.
const sourcesMd = fs.readFileSync(`${STORY}/.plan/sources.md`, 'utf8');
const cite = {};
for (const line of sourcesMd.split('\n')) {
  const m = line.match(/^\| `([^`]+)` \| ([^|]+) \|/);
  if (m && !cite[m[1]]) cite[m[1]] = m[2].trim();
}
const research = fs.readFileSync(`${STORY}/.plan/research/090.yaml`, 'utf8');
const claimFiles = {};
for (const part of research.split(/\n  - id: /).slice(1)) {
  const id = JSON.parse(part.slice(0, part.indexOf('\n')));
  claimFiles[id] = [...part.matchAll(/\n      - file: (.*)/g)].map(m => m[1].trim());
}
const sourcesOf = rests => {
  const n = new Map();
  for (const c of rests) for (const f of claimFiles[c] || []) n.set(f, (n.get(f) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]).map(([f]) => cite[f] || f).map(s => s.endsWith('.') ? s : s + '.');
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Marj Dabiq and Syria"\n');
for (const p of pages) {
  const pl = plan(p.id);
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pl.title)}\ndate: ${q(pl.date)}\nwhen: ${pl.when}\nbbox: [${pl.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(pl.markers)}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + sourcesOf(pl.rests).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const own = Object.entries(p.markers);
  const mfile = path.join(dir, 'markers.yaml');
  if (own.length) fs.writeFileSync(mfile, HEAD + own.map(([id, m]) => yamlMarker(id, m)).join(''));
  else if (fs.existsSync(mfile)) fs.rmSync(mfile);
  const rdir = path.join(dir, 'routes');
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(rdir, { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) fs.writeFileSync(path.join(rdir, id + '.geojson'), JSON.stringify(f) + '\n');
}

// shared/: the routes as files of their own; the markers merged into markers.yaml by id, each entry of another
// section kept as it stands.
const sdir = `${STORY}/shared/routes`;
fs.mkdirSync(sdir, { recursive: true });
for (const [id, f] of Object.entries(sharedRoutes)) fs.writeFileSync(path.join(sdir, id + '.geojson'), JSON.stringify(f) + '\n');
const sfile = `${STORY}/shared/markers.yaml`;
const text = fs.existsSync(sfile) ? fs.readFileSync(sfile, 'utf8') : '';
const entries = [];
let head = '';
for (const chunk of text.split(/\n(?=[^\s#][^:\n]*:\s*\n)/)) {
  const m = chunk.match(/^([^\s#][^:\n]*):\s*\n/);
  if (m) entries.push([m[1].trim(), chunk.replace(/\n*$/, '\n')]);
  else if (chunk.trim()) head += chunk.replace(/\n*$/, '\n');
}
const merged = new Map(entries);
for (const [id, m] of Object.entries(sharedMarkers)) merged.set(id, yamlMarker(id, m));
fs.writeFileSync(sfile, (head || '# Markers that more than one page shows.\n') + [...merged.values()].join(''));
console.log('section 090: wrote', pages.length, 'pages');
