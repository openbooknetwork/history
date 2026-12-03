// Writes the page files, routes and markers of section 050, ichi-no-tani. Run from the repo root:
//   node content/genpei-war/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/genpei-war/.plan/050-ichi-no-tani/{pages,map}.yaml. The sources give the stations of
// each route and no road or sea course: the comment over each says what the line follows.
// The phase pages of Ichi-no-Tani (021 to 023) are the battle implementor's: this script leaves them alone.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/genpei-war/pages/050-ichi-no-tani';
const HEAD = '# Written by content/genpei-war/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, as the plan's markers give them, and the route stations of map.yaml.
const P = {
  kyoto: [135.768, 35.012], fukuhara: [135.170, 34.680], ichiNoTani: [135.108, 34.648],
  ikuta: [135.191, 34.696], yashima: [134.100, 34.360], mikusa: [135.030, 34.960],
  hiyodorigoe: [135.110, 34.663], fujito: [133.747, 34.555], kojima: [133.790, 34.520],
  koyano: [135.400, 34.785], murotsu: [134.513, 34.775],
};

const route = (id, name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// Yashima stands on all three pages and on the shore phase page, each time for another event, so each page has a marker id of its own with a
// note of its own event, as "Zones and markers from page to page" in agents/pages.md asks.
const yashima = (note, rank) => ({ lnglat: P.yashima, icon: 'anchor', color: 'taira', label: 'Yashima', note, rank });

const pages = [
  { dir: '010-back-to-fukuhara', id: 'back-to-fukuhara',
    title: 'Back to Fukuhara', date: 'Early 1184', when: '1184-03',
    bbox: [131.8, 32.9, 136.4, 35.5],
    zones: ['taira-1183', 'kamakura-early-1184'],
    routes: ['taira-1184-yashima-fukuhara'],
    routeFiles: {
      // sourced stations, the course not traced: out of Yashima, through the Naruto strait and up the open water
      // east of Awaji, as the plan has it, to the shore of Fukuhara
      'taira-1184-yashima-fukuhara': route('taira-1184-yashima-fukuhara',
        'The Taira sail from Yashima back to Fukuhara, early 1184', 'taira',
        [P.yashima, [134.095, 34.395], [134.20, 34.40], [134.40, 34.34], [134.60, 34.26], [134.66, 34.235],
          [134.73, 34.19],
          [134.88, 34.12], [135.02, 34.20], [135.10, 34.36], [135.14, 34.52], [135.16, 34.63], P.fukuhara]),
    },
    markers: {
      'fukuhara-1184': { lnglat: P.fukuhara, icon: 'landmark', color: 'taira', label: 'Fukuhara', rank: 3,
        note: 'The Taira fleet comes back to its old capital, early 1184' },
      'ichi-no-tani-fort': { lnglat: P.ichiNoTani, icon: 'castle', color: 'taira', label: 'Ichi-no-Tani', rank: 4,
        note: 'The Taira wall from the cliffs to the sea, early 1184' },
      'ikuta-wood-gate': { lnglat: P.ikuta, icon: 'shield', color: 'taira', label: 'Ikuta wood', rank: 2,
        note: 'The eastern gate of the Taira line, early 1184' },
      'yashima-1184': yashima("Antoku's court and the Taira fleet, early 1184", 5),
    } },
  { dir: '020-ichi-no-tani', id: 'ichi-no-tani',
    title: 'Ichi-no-Tani', date: '20 or 21 March 1184', when: '1184-03-20',
    bbox: [133.9, 34.2, 135.9, 35.2], battle: 'ichi-no-tani-1184',
    zones: ['taira-1183', 'kamakura-early-1184'],
    routes: ['noriyori-1184-kyoto-ikuta', 'yoshitsune-1184-kyoto-ichi-no-tani'],
    routeFiles: {
      // sourced stations: south-west from the capital by Yamazaki to the camp at Koyano, then the coast road by
      // Nishinomiya and Ashiya to the Ikuta wood
      'noriyori-1184-kyoto-ikuta': route('noriyori-1184-kyoto-ikuta',
        "Minamoto no Noriyori's army marches from Kyoto by Koyano to the Ikuta wood, March 1184", 'minamoto',
        [P.kyoto, [135.70, 34.93], [135.62, 34.87], [135.50, 34.81], P.koyano, [135.33, 34.75], [135.27, 34.74],
          [135.22, 34.72], P.ikuta]),
      // reconstruction: west by the Tanba road by Kameoka and Sasayama to Mikusa, then south through the hills.
      // The card's page shows the armies coming to the field, so the line stops in the hills north of the
      // Hiyodori-goe marker, as far as the page's text takes Yoshitsune; the descent is the cliff phase page's
      'yoshitsune-1184-kyoto-ichi-no-tani': route('yoshitsune-1184-kyoto-ichi-no-tani',
        'Minamoto no Yoshitsune rides from Kyoto by Mikusa round into the hills behind Ichi-no-Tani, March 1184',
        'minamoto',
        [P.kyoto, [135.58, 35.01], [135.40, 35.06], [135.22, 35.07], [135.10, 35.01], P.mikusa, [135.04, 34.86],
          [135.08, 34.76], [135.10, 34.70]]),
    },
    markers: {
      'kyoto-march-1184': { lnglat: P.kyoto, icon: 'flag', color: 'minamoto', label: 'Kyoto', rank: 2,
        note: 'The eastern army marches out, 19 March 1184' },
      'mikusa': { lnglat: P.mikusa, icon: 'swords', color: 'minamoto', label: 'Mikusa', rank: 1,
        note: 'Yoshitsune overruns a Taira outpost, March 1184' },
      'ikuta-wood': { lnglat: P.ikuta, icon: 'shield', color: 'taira', label: 'Ikuta wood', rank: 3,
        note: 'Noriyori attacks the eastern gate, 20 or 21 March 1184' },
      // the card's page shows nothing of how the battle ends: the fire is the cliff phase page's
      'ichi-no-tani': { lnglat: P.ichiNoTani, icon: 'castle', color: 'taira', label: 'Ichi-no-Tani', rank: 5,
        note: 'The western gate of the Taira line, March 1184' },
      'hiyodorigoe': { lnglat: P.hiyodorigoe, icon: 'mountain', color: 'minamoto', label: 'Hiyodori-goe', rank: 4,
        // no image here: the cliff ride (yoshitsune-cliff-ride) is the cliff phase page's, as the reader asked
        note: 'Mountain road behind Ichi-no-Tani, March 1184' },
      // the Taira base across the sea, as the text names it; the flight there is drawn on the shore phase page
      'yashima-base-1184': yashima('The Taira base across the sea, March 1184', 2),
    } },
  { dir: '030-the-road-west', id: 'the-road-west',
    title: 'The Road West', date: 'Autumn 1184', when: '1184-10',
    bbox: [131.0, 33.0, 136.2, 35.4], battle: 'fujito-1185',
    zones: ['taira-1184', 'kamakura-early-1184'],
    routes: ['noriyori-1184-kyoto-fujito', 'moritsuna-1185-fujito-kojima', 'taira-1185-kojima-yashima'],
    routeFiles: {
      // reconstruction: the coast road of the San'yōdō from the capital by Koyano, Suma, Akashi and Himeji to
      // Murotsu, then on by Bizen to the camp at Fujito
      'noriyori-1184-kyoto-fujito': route('noriyori-1184-kyoto-fujito',
        "Minamoto no Noriyori's army marches from Kyoto by Murotsu to Fujito, autumn 1184",
        'minamoto',
        [P.kyoto, [135.70, 34.93], [135.62, 34.87], [135.50, 34.81], P.koyano, [135.33, 34.75], [135.22, 34.72],
          [135.13, 34.67], [135.05, 34.665], [134.99, 34.66], [134.85, 34.73], [134.69, 34.83], [134.58, 34.80],
          P.murotsu, [134.40, 34.78], [134.20, 34.75], [134.05, 34.70], [133.92, 34.66], [133.82, 34.60],
          P.fujito]),
      // reconstruction: the ford is not placed, so the line crosses the channel straight from Fujito to Kojima
      'moritsuna-1185-fujito-kojima': route('moritsuna-1185-fujito-kojima',
        'Sasaki Moritsuna rides across the channel from Fujito to Kojima, autumn 1184', 'minamoto',
        [P.fujito, P.kojima]),
      // sourced ends, the course not traced: the channel north of Kojima is reclaimed land today, so the line
      // leaves from the island's south shore at Shimotsui and runs east across the Inland Sea, south of Naoshima,
      // to Yashima
      'taira-1185-kojima-yashima': route('taira-1185-kojima-yashima',
        'The Taira fleet draws back from Kojima to Yashima, autumn 1184', 'taira',
        [[133.80, 34.455], [133.85, 34.43], [133.95, 34.42], [134.03, 34.41], [134.095, 34.395], P.yashima]),
    },
    markers: {
      'kyoto-october-1184': { lnglat: P.kyoto, icon: 'flag', color: 'minamoto', label: 'Kyoto', rank: 2,
        note: 'Noriyori leads a new army west, autumn 1184' },
      'fujito': { lnglat: P.fujito, icon: 'tent', color: 'minamoto', label: 'Fujito', rank: 3,
        image: 'kojima-strait',
        note: "Noriyori's camp facing Kojima, autumn 1184" },
      'kojima': { lnglat: P.kojima, icon: 'flag', color: 'minamoto', label: 'Kojima', rank: 1,
        note: 'Moritsuna rides across and the army lands, autumn 1184' },
      'yashima-january-1185': yashima('The Taira fleet draws back here, autumn 1184', 2),
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/genpei-war/.plan/050-ichi-no-tani/text.yaml', 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no plan for ' + id);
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
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Ichi-no-Tani"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).filter(([, m]) => m).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
// This section once kept yashima-1184 in shared/markers.yaml: the entry it wrote there is taken out, as the marker
// now stands in the page's own markers.yaml.
const sharedFile = 'content/genpei-war/shared/markers.yaml';
if (fs.existsSync(sharedFile)) {
  const shared = fs.readFileSync(sharedFile, 'utf8');
  const kept = shared.replace(/^# pages050\.mjs\nyashima-1184:\n(?:  .*\n)*/m, '');
  // An empty file breaks the scripts that read it as YAML (points.mjs), so a file left with nothing goes.
  if (!kept.replace(/^#.*$/gm, '').trim()) fs.rmSync(sharedFile);
  else if (kept !== shared) fs.writeFileSync(sharedFile, kept);
}
console.log('section 050: wrote', pages.length, 'pages');
