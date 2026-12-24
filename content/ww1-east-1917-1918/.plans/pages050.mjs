// Writes the page files, routes and markers of section 050, the-armistice. Run from the repo root:
//   node content/ww1-east-1917-1918/.plans/pages050.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The titles, dates, frames, zones, labels, notes, ranks, images and sources come from the plan,
// content/ww1-east-1917-1918/.plan/050-the-armistice/{pages,map,text}.yaml. The zones are the map keeper's (zones.mjs):
// this script lists them and draws none. The section has no battle, so no gap is left in the numbers for phase pages.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-east-1917-1918';
const PLAN = `${STORY}/.plan/050-the-armistice`;
const SEC = `${STORY}/pages/050-the-armistice`;
const HEAD = '# Written by content/ww1-east-1917-1918/.plans/pages050.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);
const list = a => `[${a.join(', ')}]`;
const read = f => yamlLoad(fs.readFileSync(`${PLAN}/${f}.yaml`, 'utf8'));
const day = d => (d instanceof Date ? d.toISOString().slice(0, 10) : d);
const plan = read('pages'), map = read('map'), text = read('text');

// Places: the coordinates of each place's English Wikipedia article (fetched 24 December 2026), rounded to 0.001.
// Soly has no article there: its point is that of the agrotown in Belarus on Wikidata, Q2366073.
const P = {
  petrograd: [30.309, 59.938], mogilev: [30.35, 53.917], dvinsk: [26.536, 55.875], kovel: [24.717, 51.217],
  soly: [26.182, 54.516], brest: [23.657, 52.135], focsani: [27.18, 45.7], iasi: [27.589, 47.162],
  marasesti: [27.23, 45.88], bucharest: [26.104, 44.433], riga: [24.106, 56.949], warsaw: [21.011, 52.23],
  vilna: [25.28, 54.687], kiev: [30.523, 50.45], chelm: [23.478, 51.132], vienna: [16.373, 48.208],
  luga: [29.817, 58.733], pskov: [28.333, 57.817], ostrov: [28.35, 57.35], pytalovo: [27.917, 57.067],
  rezhitsa: [27.343, 56.513], turmont: [26.461, 55.694], ignalino: [26.167, 55.35], sventsiany: [26.0, 55.167],
  lida: [25.296, 53.896], volkovysk: [24.467, 53.167],
};

// The icon of each marker, and the family of the state that holds the place on the page's day. Brest-Litovsk, Kovel,
// Soly, Focșani and the occupied capitals lie behind the German front. Kiev is the Bolsheviks' from 8 February. Chełm
// is occupied land that the treaty names, and the plan does not say by which of the Central Powers.
const M = {
  'petrograd-november-1917': [P.petrograd, 'flag', 'russia'],
  'mogilev-stavka-1917': [P.mogilev, 'skull', 'russia'],
  'dvinsk-envoys': [P.dvinsk, 'footprints', 'russia'],
  'kovel-ceasefire': [P.kovel, 'handshake', 'germany'],
  'soly-ceasefire': [P.soly, 'handshake', 'germany'],
  'brest-litovsk-ceasefire': [P.brest, 'scroll-text', 'germany'],
  'focsani-truce': [P.focsani, 'scroll-text', 'germany'],
  'iasi-crown-council': [P.iasi, 'crown', 'romania'],
  'marasesti-envoys': [P.marasesti, 'footprints', 'romania'],
  'bucharest-occupied-1917': [P.bucharest, 'landmark', 'germany'],
  'brest-litovsk-armistice': [P.brest, 'scroll-text', 'germany'],
  'petrograd-talks': [P.petrograd, 'landmark', 'russia'],
  'riga-occupied-1917': [P.riga, 'flag', 'germany'],
  'warsaw-occupied-1917': [P.warsaw, 'flag', 'germany'],
  'vilna-occupied-1917': [P.vilna, 'flag', 'germany'],
  'brest-litovsk-ukraine-peace': [P.brest, 'scroll-text', 'germany'],
  'kiev-february-1918': [P.kiev, 'landmark', 'russia'],
  'cholm-1918': [P.chelm, 'map-pin', 'central-powers-occupied'],
  'vienna-1918': [P.vienna, 'landmark', 'austria-hungary'],
};

const R = {
  // A reconstruction (map.yaml): the sources give Dvinsk, the railway to Vilna and Brest-Litovsk. The line follows the
  // railway in its general direction, by towns on it: Luga, Pskov, Ostrov, Pytalovo and Rezhitsa to Dvinsk, Turmont,
  // Ignalino and Sventsiany to Vilna, then Lida and Volkovysk to Brest-Litovsk.
  'delegation-1917-brest-litovsk': {
    name: 'The Russian delegation travels to Brest-Litovsk, December 1917',
    coords: [P.petrograd, P.luga, P.pskov, P.ostrov, P.pytalovo, P.rezhitsa, P.dvinsk, P.turmont, P.ignalino,
      P.sventsiany, P.vilna, P.lida, P.volkovysk, P.brest],
  },
};

// A note of the plan that is over the 60 characters, in fewer words.
const NOTE = { 'kovel-ceasefire': 'Ceasefire with the Russian Special Army, 1 December 1917' };

const marker = (id, m, image) => {
  const note = NOTE[id] ?? m.note;
  if (!M[id]) throw new Error(`${id}: no place`);
  if (m.name.length > 30 || note.length > 60) throw new Error(`${id}: label or note too long`);
  const [lnglat, icon, color] = M[id];
  return `${id}:\n  lnglat: ${list(lnglat)}\n  icon: ${icon}\n  color: ${color}\n` +
    (image ? `  image: ${image}\n` : '') + `  label: ${q(m.name)}\n  note: ${q(note)}\n` +
    (m.rank ? `  rank: ${m.rank}\n` : '');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "The Armistice"\n');
plan.forEach((p, i) => {
  const m = map[p.id], t = text.pages[p.id];
  const dir = path.join(SEC, `${String((i + 1) * 10).padStart(3, '0')}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'page.yaml');
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  const when = p.until ? `{ from: ${day(p.when)}, to: ${day(p.until)} }` : day(p.when);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\nwhen: ${when}\nbbox: ${list(m.bbox)}\n` +
    `zones: ${list(m.zones)}\nroutes: ${list(m.routes.map(r => r.id))}\nmarkers: ${list(p.markers)}\n` +
    (kept ? kept[0] : 'sources:\n' + t.sources.map(s => `  - ${q(s)}\n`).join('')));
  const images = Object.fromEntries((t.images ?? []).filter(x => x.on?.startsWith('marker '))
    .map(x => [x.on.slice(7), x.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + p.markers.map(id => marker(id, m.markers[id], images[id])).join(''));
  for (const r of m.routes) {
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', `${r.id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: r.id, name: R[r.id].name, style: 'solid', arrows: true, color: r.family },
      geometry: { type: 'LineString', coordinates: R[r.id].coords } }) + '\n');
  }
});
console.log('section 050: wrote', plan.length, 'pages');
