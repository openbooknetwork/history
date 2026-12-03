// Writes the page files, routes and markers of section 060, yashima-and-dan-no-ura. Run from the repo root:
//   node content/genpei-war/.plans/pages060.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/genpei-war/.plan/060-yashima-and-dan-no-ura/{pages,map}.yaml. The pages number 010, 020
// and 030: 021 to 023 are left to the battle implementor for the phases of Dan-no-ura.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/genpei-war/pages/060-yashima-and-dan-no-ura';
const HEAD = '# Written by content/genpei-war/.plans/pages060.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of today's places that names.yaml gives for them.
const P = {
  watanabe: [135.515, 34.69],     // Watanabe ferry, on the Ōkawa in Chūō ward, Osaka
  katsuura: [134.585, 34.02],     // the mouth of the Katsuura river, by Komatsushima
  osakaPass: [134.37, 34.2],      // the Ōsaka pass on the Awa and Sanuki border, above Hiketa
  mure: [134.155, 34.335],
  yashima: [134.11, 34.36],       // the plateau, an island in 1185
  shido: [134.18, 34.33],
  hikoshima: [130.895, 33.955],
  oshima: [132.25, 33.93],        // Suō-Ōshima
  danNoUra: [130.962, 33.965],
  kanmon: [130.93, 33.945],       // the straits off Moji and Akamagaseki, west of the narrows at Dan-no-ura
  bungo: [131.45, 33.2],          // near the middle of the province; no source gives a camp
  akamagaseki: [130.947, 33.959], // Akama shrine
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-across-to-yashima', id: 'across-to-yashima',
    title: 'Across to Yashima', date: 'March 1185', when: '1185-03',
    bbox: [130.6, 33.5, 135.8, 35.0], battle: 'yashima-1185',
    zones: ['taira-1184', 'kamakura-1184'],
    routes: ['yoshitsune-1185-yashima', 'kajiwara-1185-yashima', 'taira-1185-flight-west'],
    routeFiles: {
      // The stations are the Heike's. Down the Ōkawa to the bay, south through Osaka Bay and the Yura strait
      // between Awaji and Tomogashima, and across the Kii channel to Katsuura: no source gives the sea track. Then
      // the night march north over the Tokushima plain and the Ōsaka pass, and west along the Sanuki shore by Mure
      // to Yashima.
      'yoshitsune-1185-yashima': route('Minamoto no Yoshitsune crosses from Watanabe to Awa and marches on Yashima, March 1185',
        'minamoto', [P.watanabe, [135.47, 34.68], [135.4, 34.6], [135.15, 34.45], [135.0, 34.29], [134.85, 34.17],
          [134.7, 34.07], [134.62, 34.03], P.katsuura,
          [134.56, 34.08], [134.5, 34.15], P.osakaPass, [134.39, 34.23], [134.3, 34.255], [134.22, 34.29],
          [134.18, 34.315], P.mure, [134.125, 34.35]]),
      // Brinkley gives the main fleet's start at Watanabe and its coming off Yashima after the Taira had gone; the
      // track through the Akashi strait and the Harima Sea, south of Shōdoshima, is inferred.
      'kajiwara-1185-yashima': route("The Minamoto main fleet sails from Watanabe to Yashima, March 1185", 'minamoto',
        [P.watanabe, [135.44, 34.66], [135.25, 34.63], [135.02, 34.615], [134.95, 34.615], [134.86, 34.55], [134.6, 34.45],
          [134.3, 34.41], [134.15, 34.405]], { offset: 4 }),
      // Shido Bay is the Heike's and Brinkley's, Hikoshima Murdoch's. The track west from Shido down the Inland
      // Sea, by the Bisan narrows, the Hiuchi Sea, the Kurushima strait, the Iyo and Suō seas and the straits of
      // Shimonoseki, is inferred.
      'taira-1185-flight-west': route('The Taira fleet sails from Yashima by Shido Bay west to Hikoshima, March 1185', 'taira',
        [[134.17, 34.365], [134.195, 34.342], [134.2, 34.38], [134.1, 34.405], [134.0, 34.41], [133.9, 34.4],
          [133.75, 34.36], [133.55, 34.28], [133.3, 34.2], [133.1, 34.11], [133.05, 34.105], [133.01, 34.11], [133.0, 34.125], [132.985, 34.145],
          [132.9, 34.15], [132.85, 34.08], [132.6, 33.92], [132.35, 33.76], [132.1, 33.73], [131.85, 33.8], [131.5, 33.88],
          [131.2, 33.9], [131.06, 33.93], [131.03, 33.97], [130.98, 33.968], [130.957, 33.956], [130.945, 33.94],
          [130.935, 33.925], [130.92, 33.912], [130.905, 33.915]]),
    },
    markers: {
      watanabe: { lnglat: P.watanabe, icon: 'anchor', color: 'minamoto', label: 'Watanabe',
        note: 'The Minamoto fleet gathers for Yashima, March 1185' },
      'awa-landing': { lnglat: P.katsuura, icon: 'flag', color: 'taira', label: 'Landing in Awa',
        note: 'Minamoto no Yoshitsune lands from the storm, March 1185' },
      mure: { lnglat: P.mure, icon: 'flame', color: 'taira', label: 'Mure',
        note: "Minamoto no Yoshitsune's men fire the houses, March 1185" },
      'yashima-1185': { lnglat: P.yashima, icon: 'flame', color: 'taira', label: 'Yashima', rank: 2,
        image: 'yashima-plateau', note: 'The Taira palace burns as they take to sea, March 1185' },
      'shido-bay': { lnglat: P.shido, icon: 'sailboat', color: 'taira', label: 'Shido Bay',
        note: 'The Taira are attacked again and sail west, March 1185' },
      hikoshima: { lnglat: P.hikoshima, icon: 'anchor', color: 'taira', label: 'Hikoshima',
        note: "Taira no Tomomori's base in the straits, spring 1185" },
    } },
  { dir: '020-the-fleets-meet', id: 'the-fleets-meet',
    title: 'The Fleets Meet at Dan-no-ura', date: 'April 1185', when: '1185-04',
    bbox: [130.5, 33.0, 132.5, 34.3], battle: 'dan-no-ura-1185',
    zones: ['taira-1184', 'kamakura-1184'],
    routes: ['minamoto-1185-dan-no-ura', 'tomomori-1185-dan-no-ura'],
    routeFiles: {
      // Brinkley gives the gathering off Ōshima, Murdoch the advance on the Taira; the track west along the coast of
      // Suō and Nagato into the straits is inferred.
      'minamoto-1185-dan-no-ura': route('The Minamoto fleet sails from Ōshima to Dan-no-ura, April 1185', 'minamoto',
        [[132.19, 33.87], [132.17, 33.83], [132.12, 33.76], [132.0, 33.76], [131.8, 33.84], [131.5, 33.9],
          [131.25, 33.91], [131.1, 33.925], [131.04, 33.955], [131.0, 33.97], [130.975, 33.965]]),
      // Murdoch and Brinkley: Tomomori comes up from Hikoshima to the main fleet, through the straits.
      'tomomori-1185-dan-no-ura': route("Taira no Tomomori's fleet sails from Hikoshima to Dan-no-ura, April 1185", 'taira',
        [[130.905, 33.915], [130.925, 33.913], [130.937, 33.93], [130.946, 33.945], [130.957, 33.958]]),
    },
    markers: {
      'oshima-suo': { lnglat: P.oshima, icon: 'anchor', color: 'minamoto', label: 'Ōshima',
        note: "Minamoto no Yoshitsune's whole fleet gathers, 22 April 1185" },
      'hikoshima-tomomori': { lnglat: P.hikoshima, icon: 'anchor', color: 'taira', label: 'Hikoshima',
        note: "Taira no Tomomori sails up to join the fleet, April 1185" },
      'dan-no-ura': { lnglat: P.danNoUra, icon: 'waves', color: 'taira', label: 'Dan-no-ura', rank: 2,
        note: 'The last battle of the war, 25 April 1185' },
      'kanmon-straits': { lnglat: P.kanmon, icon: 'ship', label: 'Straits of Shimonoseki',
        image: 'kanmon-straits-narrows', note: 'The narrow sea where the fleets fought, 25 April 1185' },
      bungo: { lnglat: P.bungo, icon: 'flag', color: 'minamoto', label: 'Bungo',
        note: "Minamoto no Noriyori's army holds the province, spring 1185" },
    } },
  { dir: '030-the-sea-takes-the-emperor', id: 'the-sea-takes-the-emperor',
    title: 'The Emperor in the Sea', date: '25 April 1185', when: '1185-04-25',
    bbox: [130.8, 33.88, 131.08, 34.03],
    zones: ['kamakura-1185'],
    routes: [],
    routeFiles: {},
    markers: {
      'dan-no-ura-antoku': { lnglat: P.danNoUra, icon: 'waves', color: 'minamoto', label: 'Dan-no-ura', rank: 2,
        note: 'The child emperor Antoku is drowned, 25 April 1185' },
      akamagaseki: { lnglat: P.akamagaseki, icon: 'landmark', color: 'minamoto', label: 'Akamagaseki',
        image: 'akama-shrine', note: 'Minamoto no Yoshitsune reports the rout at noon, April 1185' },
      'kanmon-sword': { lnglat: P.kanmon, icon: 'ship', label: 'Straits of Shimonoseki',
        note: 'The sword of the regalia is lost in the sea, 25 April 1185' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync('content/genpei-war/.plan/060-yashima-and-dan-no-ura/text.yaml', 'utf8');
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

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30) throw new Error(`label of ${id} is ${m.label.length} characters`);
  if (m.note.length > 60) throw new Error(`note of ${id} is ${m.note.length} characters`);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Yashima and Dan-no-ura"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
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
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 060: wrote', pages.length, 'pages');
