// Writes the page files, routes and markers of section 030, the-invasion-of-serbia. Run from the repo root:
//   node content/ww1-south-1914-1918/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-south-1914-1918/.plan/030-the-invasion-of-serbia/{pages,map,text}.yaml. The
// sources give each route's stations and no road: the comment over each route says what the line between follows.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-south-1914-1918';
const SEC = `${STORY}/pages/030-the-invasion-of-serbia`;
const HEAD = '# Written by content/ww1-south-1914-1918/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their English Wikipedia articles (read 20 December 2026), [lng, lat].
const P = {
  sofia: [23.33, 42.7], temesvar: [21.23, 45.7597], salonika: [22.9356, 40.6403], athens: [23.7281, 37.9842],
  belgradeFortress: [20.4503, 44.8233], semlin: [20.4, 44.85], smederevo: [20.9333, 44.6667],
  pirot: [22.6, 43.1667], belaPalanka: [22.3167, 43.2167], niskaBanja: [22.0061, 43.2933], nis: [21.8958, 43.3208],
  zajecar: [22.3, 43.9167], negotin: [22.5306, 44.2292],
  vranje: [21.9, 42.55], bujanovac: [21.7667, 42.4667], presevo: [21.6478, 42.3089], kumanovo: [21.7181, 42.1358],
  skopje: [21.4317, 41.9961], veles: [21.7933, 41.72],
  plava: [13.5867, 46.0422], gorizia: [13.6167, 45.9333], sabotino: [13.6348, 45.9884], sanMichele: [13.5469, 45.8858],
  polykastro: [22.5667, 41.0], gevgelija: [22.4994, 41.1456], negotino: [22.1, 41.4833], krivolak: [22.1208, 41.5272],
  vozarci: [21.9244, 41.429], gradsko: [21.9333, 41.5667], strumica: [22.6389, 41.4389],
  // Karahojali has no article: Falls puts it on the high ground at the centre of the French bridgehead east of the
  // Vardar at Krivolak. A reconstruction, a few kilometres east of Krivolak.
  karahojali: [22.16, 41.52],
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-bulgaria-joins', id: 'bulgaria-joins',
    title: 'Bulgaria Joins the Central Powers', date: '6 September – 5 October 1915',
    when: '{ from: 1915-09-06, to: 1915-10-05 }',
    bbox: [19.5, 37.6, 25.0, 46.2],
    zones: ['austria-hungary-1914', 'serbia-1914', 'montenegro-1914', 'bulgaria-1914', 'greece-1914', 'italy-1914'],
    routes: [], routeFiles: {},
    markers: {
      sofia: { lnglat: P.sofia, icon: 'landmark', color: 'bulgaria', label: 'Sofia', rank: 2,
        note: 'Bulgaria joins the Central Powers, 6 September 1915' },
      temesvar: { lnglat: P.temesvar, icon: 'tent', color: 'austria-hungary', label: 'Temesvár', rank: 1,
        note: "Mackensen's headquarters, from 20 September 1915" },
      salonika: { lnglat: P.salonika, icon: 'ship', color: 'greece', label: 'Salonika', rank: 2,
        image: 'allied-landing-salonika-1915',
        note: 'First French and British troops land, 5 October 1915' },
      athens: { lnglat: P.athens, icon: 'landmark', color: 'greece', label: 'Athens', rank: 1,
        note: 'Venizelos leaves office, 5 October 1915' },
    } },
  { dir: '020-fall-of-belgrade', id: 'fall-of-belgrade',
    title: 'Belgrade', date: '5 – 16 October 1915', when: '{ from: 1915-10-05, to: 1915-10-16 }',
    bbox: [19.9, 44.4, 21.6, 45.1], battle: 'belgrade-1915',
    zones: ['austria-hungary-1914', 'serbia-1914'],
    routes: ['third-army-semlin-belgrade-1915'],
    routeFiles: {
      // from Semlin across the mouth of the Sava to the citadel of Belgrade: the two banks are the source's, the
      // line between them no source's
      'third-army-semlin-belgrade-1915': route(
        'The Austro-Hungarian Third Army crosses the Sava from Semlin to Belgrade, October 1915', 'austria-hungary',
        [P.semlin, [20.425, 44.836], P.belgradeFortress]),
    },
    markers: {
      'belgrade-citadel': { lnglat: P.belgradeFortress, icon: 'castle', color: 'austria-hungary', label: 'Belgrade',
        rank: 1, note: 'Taken by the Central Powers, 9 to 11 October 1915' },
      zemun: { lnglat: P.semlin, icon: 'flag', color: 'austria-hungary', label: 'Semlin',
        note: 'The Third Army crosses the Sava, October 1915' },
      smederevo: { lnglat: P.smederevo, icon: 'flag', color: 'germany', label: 'Smederevo',
        note: 'The German Eleventh Army crosses the Danube, October 1915' },
    } },
  { dir: '030-the-morava', id: 'the-morava',
    title: 'The Morava', date: '14 October – 9 November 1915', when: '{ from: 1915-10-14, to: 1915-11-09 }',
    bbox: [21.3, 42.8, 23.3, 44.4], battle: 'morava-1915',
    zones: ['serbia-1914', 'bulgaria-1914', 'austria-hungary-1914'],
    routes: ['bulgarian-first-army-1915'],
    routeFiles: {
      // Pirot to Niš down the valley of the Nišava, by Bela Palanka and Niška Banja: the two towns are the sources',
      // the valley road is no source's
      'bulgarian-first-army-1915': route('The Bulgarian First Army marches from Pirot to Niš, October – November 1915',
        'bulgaria', [P.pirot, P.belaPalanka, P.niskaBanja, P.nis]),
    },
    markers: {
      pirot: { lnglat: P.pirot, icon: 'castle', color: 'bulgaria', label: 'Pirot',
        note: 'Taken by the Bulgarian First Army, 26 October 1915' },
      zajecar: { lnglat: P.zajecar, icon: 'flag', color: 'bulgaria', label: 'Zaječar',
        note: 'Taken by the Bulgarian First Army, 26 October 1915' },
      negotin: { lnglat: P.negotin, icon: 'flag', color: 'bulgaria', label: 'Negotin',
        note: 'Bulgarian units take the town, 25 October 1915' },
      nis: { lnglat: P.nis, icon: 'landmark', color: 'bulgaria', label: 'Niš', rank: 1, image: 'nis-1915',
        note: 'Taken by the Bulgarian First Army, 5 November 1915' },
    } },
  { dir: '040-ovce-pole', id: 'ovce-pole',
    title: 'Ovče Pole', date: '14 October – 15 November 1915', when: '{ from: 1915-10-14, to: 1915-11-15 }',
    bbox: [20.9, 41.4, 23.0, 42.9], battle: 'ovce-pole-1915',
    zones: ['serbia-1914', 'bulgaria-1914', 'greece-1914'],
    routes: ['bulgarian-second-army-1915'],
    routeFiles: {
      // Vranje to Kumanovo along the railway south by Bujanovac and Preševo, then west to Skopje: the three towns
      // are the sources', the way between them no source's
      'bulgarian-second-army-1915': route('The Bulgarian Second Army marches from Vranje to Skopje, October 1915',
        'bulgaria', [P.vranje, P.bujanovac, P.presevo, P.kumanovo, P.skopje]),
    },
    markers: {
      vranje: { lnglat: P.vranje, icon: 'train-front', color: 'bulgaria', label: 'Vranje',
        note: 'The Bulgarians cut the railway to Salonika, October 1915' },
      kumanovo: { lnglat: P.kumanovo, icon: 'flag', color: 'bulgaria', label: 'Kumanovo',
        note: 'Taken by the Bulgarian Second Army, October 1915' },
      skopje: { lnglat: P.skopje, icon: 'landmark', color: 'bulgaria', label: 'Skopje', rank: 1, image: 'skopje-1915',
        note: 'Taken by the Bulgarian Second Army, 22 October 1915' },
      veles: { lnglat: P.veles, icon: 'flag', color: 'bulgaria', label: 'Veles',
        note: 'The Bulgarians reach the Vardar, October 1915' },
    } },
  { dir: '050-third-isonzo', id: 'third-isonzo',
    title: 'The Third Battle of the Isonzo', date: '18 October – 4 November 1915',
    when: '{ from: 1915-10-18, to: 1915-11-04 }',
    bbox: [13.25, 45.75, 13.9, 46.15], battle: 'third-isonzo-1915',
    zones: ['italy-1914', 'austria-hungary-1914'],
    routes: [], routeFiles: {},
    markers: {
      plava: { lnglat: P.plava, icon: 'flag', color: 'italy', label: 'Plava',
        note: 'The Italians attack below the Bainsizza, October 1915' },
      gorizia: { lnglat: P.gorizia, icon: 'landmark', color: 'austria-hungary', label: 'Gorizia', rank: 1,
        note: 'The main Italian target, not taken in 1915' },
      sabotino: { lnglat: P.sabotino, icon: 'mountain', color: 'austria-hungary', label: 'Monte Sabotino',
        image: 'monte-sabotino-view', note: 'Held briefly by the Italians, then lost, autumn 1915' },
      'san-michele': { lnglat: P.sanMichele, icon: 'mountain', color: 'austria-hungary', label: 'Monte San Michele',
        note: 'The Italian Third Army comes up to it, autumn 1915' },
    } },
  { dir: '060-krivolak', id: 'krivolak',
    title: 'Krivolak', date: '21 October – 22 November 1915', when: '{ from: 1915-10-21, to: 1915-11-22 }',
    bbox: [21.5, 40.5, 23.1, 41.9], battle: 'krivolak-1915',
    zones: ['serbia-1914', 'bulgaria-1914', 'greece-1914'],
    routes: ['french-vardar-1915'],
    routeFiles: {
      // Salonika up the valley of the Vardar by Polykastro, Gevgelija and Negotino to Krivolak, as the railway runs:
      // the two ends are the sources', the towns between them no source's
      'french-vardar-1915': route('The French of the Army of the Orient march up the Vardar to Krivolak, October 1915',
        'france', [P.salonika, P.polykastro, P.gevgelija, P.negotino, P.krivolak]),
    },
    markers: {
      krivolak: { lnglat: P.krivolak, icon: 'flag', color: 'france', label: 'Krivolak', rank: 1,
        note: 'The French reach Krivolak, late October 1915' },
      karahojali: { lnglat: P.karahojali, icon: 'shield', color: 'france', label: 'Karahojali',
        note: 'French bridgehead beats off an attack, 3 November 1915' },
      vozarci: { lnglat: P.vozarci, icon: 'shield', color: 'bulgaria', label: 'Vozarci',
        note: 'French bridgehead lost to the Bulgarians, 20 November 1915' },
      gradsko: { lnglat: P.gradsko, icon: 'train-front', color: 'bulgaria', label: 'Gradsko',
        note: 'Taken by the French 5 November, lost again, November 1915' },
      strumica: { lnglat: P.strumica, icon: 'flag', color: 'bulgaria', label: 'Strumica',
        note: 'The Bulgarian 14th Regiment sets out, 21 October 1915' },
    } },
];

const plan = fs.readFileSync(`${STORY}/.plan/030-the-invasion-of-serbia/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  if (at < 0) throw new Error('no page ' + id + ' in text.yaml');
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (!m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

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

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Invasion of Serbia"\n');
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${p.when}\nbbox: [${p.bbox.join(', ')}]\n` +
    `zones: ${list(p.zones)}\nroutes: ${list(p.routes)}\nmarkers: ${list(Object.keys(p.markers))}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  const file = path.join(dir, 'page.yaml');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + planSources(p.id).map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
