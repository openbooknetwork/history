// Writes the page files, routes and markers of section 040, riga and the islands. Run from the repo root:
//   node content/ww1-east-1917-1918/.plans/pages040.mjs
// Each file it writes opens with a comment naming this script: change a page here and run it again, never by hand.
// The plan is content/ww1-east-1917-1918/.plan/040-riga-and-the-islands/{pages,map,text}.yaml. Marker places are the
// plan's "about N E". The phase pages of riga-1917 (020, 030) are the battle implementor's.
// A marker two pages show (`shared: true`) goes into this section's block of shared/markers.yaml: ids are story-wide.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const SEC = 'content/ww1-east-1917-1918/pages/040-riga-and-the-islands';
const PLAN = 'content/ww1-east-1917-1918/.plan/040-riga-and-the-islands';
const HEAD = '# Written by content/ww1-east-1917-1918/.plans/pages040.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Village places: OpenStreetMap, by the Estonian or Latvian name of today.
const P = {
  mitau: [23.72, 56.65], eckau: [24.199, 56.598], baldone: [24.394, 56.74], uxkullWestBank: [24.46, 56.812],
  pidula: [22.157, 58.423], sauvere: [22.329, 58.385], karmel: [22.565, 58.348],
  hasik: [22.645, 58.42], tagafer: [22.87, 58.51], saikla: [23.008, 58.533], orissar: [23.077, 58.558],
  kielkond: [22.038, 58.363], wikki: [22.092, 58.342], menustNorth: [22.271, 58.321], tehumardi: [22.24, 58.192], sworbe: [22.10, 58.00],
  johannis: [22.907, 58.607], taaliku: [22.948, 58.593], masick: [23.045, 58.567],
  arensburg: [22.49, 58.25], levala: [23.045, 58.514], moonVillage: [23.232, 58.604],
};

const route = (name, color, coords) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-riga', id: 'riga', battle: 'riga-1917',
    routeFiles: {
      // Hoffmann gives Mitau and the crossing, no road: the line follows the towns of Eckau and Baldone, behind the
      // front, and stops on the west bank
      'german-eighth-army-1917-to-uxkull': route('Divisions of the German Eighth Army move from Mitau to the Dvina opposite Uxküll',
        'germany', [P.mitau, [23.95, 56.60], P.eckau, P.baldone, P.uxkullWestBank]),
    },
    markers: {
      // no colour: Russian on this page, in German hands on the next that shows it
      'riga-sept-1917': { lnglat: [24.11, 56.95], icon: 'landmark', label: 'Riga', shared: true },
      'uexkull-sept-1917': { lnglat: [24.50, 56.83], icon: 'crosshair', color: 'russia', label: 'Uxküll',
        note: 'Where Hutier plans to cross the Dvina, 1 September 1917' },
      'dvina-sept-1917': { lnglat: [24.27, 56.87], icon: 'waves', label: 'the Dvina',
        note: 'Parts the armies above Riga, 1 September 1917' },
      'jugla': { lnglat: [24.42, 56.91], icon: 'waves', label: 'the Jugla',
        note: 'A small river between Uxküll and Riga' },
      'mitau-sept-1917': { lnglat: [23.72, 56.65], icon: 'flag', color: 'germany', label: 'Mitau',
        note: 'German divisions gather near here, late August 1917' },
    } },
  // 020 and 030: the phase pages of riga-1917
  { dir: '040-kornilov-marches', id: 'kornilov-marches', routeFiles: {},
    markers: {
      'mogilev-sept-1917': { lnglat: [30.33, 53.90], icon: 'star', color: 'russia', label: 'Mogilev',
        note: 'Kornilov is arrested at the Stavka, mid-September 1917' },
      'luga-sept-1917': { lnglat: [29.85, 58.74], icon: 'train-front', color: 'russia', label: 'Luga',
        note: 'Krymov is met here and taken to Petrograd, September 1917' },
      'pavlovsk-sept-1917': { lnglat: [30.44, 59.68], icon: 'flag', color: 'russia', label: 'Pavlovsk',
        note: "The head of Krymov's march stops near here, September 1917" },
      'petrograd-sept-1917': { lnglat: [30.31, 59.94], icon: 'landmark', color: 'russia', label: 'Petrograd',
        note: "Kornilov sends troops against the Soviet, September 1917" },
      'riga-sept-1917': null,
    } },
  { dir: '050-osel-landing', id: 'osel-landing', battle: 'albion-1917',
    // the three German columns march in the same days
    routes: '[[winterfeld-1917-to-orissar, german-65th-brigade-1917-to-orissar, german-131st-regiment-1917-to-sworbe], russian-garrison-1917-to-orissar]',
    routeFiles: {
      // Tschischwitz: ashore south-west of Pamerort, then along the coast by St. Johannis and Masick
      'winterfeld-1917-to-orissar': route("Winterfeld's German cyclists ride from Pamerort to Orissar, 12 October 1917",
        'germany', [[22.50, 58.575], [22.62, 58.565], [22.76, 58.575], P.johannis, P.taaliku, P.masick, P.orissar]),
      // Tschischwitz: Piddul, Sauvere, Karmel, Hasik, Tagafer, Saikla
      'german-65th-brigade-1917-to-orissar': route('The German 65th Brigade marches from Tagga Bay to Orissar, 12–14 October 1917',
        'germany', [[22.10, 58.455], P.pidula, P.sauvere, P.karmel, P.hasik, P.tagafer, P.saikla, P.orissar]),
      // Tschischwitz: Kielkond, Wikki, the barricade 2 km north of Menust, Menust; then Tehumardi at the neck, and
      // south on Sworbe. Between Wikki and Menust the line follows the Arensburg road, where the regiment camped
      'german-131st-regiment-1917-to-sworbe': route('The German 131st Regiment marches from Tagga Bay to Sworbe, 12–16 October 1917',
        'germany', [[22.04, 58.455], [22.035, 58.43], [22.045, 58.395], P.kielkond, P.wikki, [22.187, 58.340], [22.255, 58.334],
          P.menustNorth, P.tehumardi, [22.23, 58.145], [22.21, 58.10],
          [22.14, 58.05], P.sworbe]),
      // the direct way by the south, which Tschischwitz names as the garrison's southern road; it ends before Orissar
      'russian-garrison-1917-to-orissar': route('The Russian garrison goes from Arensburg towards Orissar, 12–15 October 1917',
        'russia', [P.arensburg, [22.62, 58.31], [22.80, 58.41], [22.95, 58.49], P.levala, [23.055, 58.54]]),
    },
    markers: {
      // no colour: Russian on this page, in German hands on the next
      'osel-1917': { lnglat: [22.65, 58.42], icon: 'map-pin', label: 'Ösel', shared: true },
      'tagga-bay': { lnglat: [22.06, 58.46], icon: 'anchor', color: 'germany', label: 'Tagga Bay',
        note: 'The Germans land at dawn, 12 October 1917' },
      'orissar': { lnglat: [23.08, 58.56], icon: 'crosshair', color: 'russia', label: 'Orissar',
        note: 'The Germans shut the causeway to Moon, 14 October 1917' },
      'arensburg': { lnglat: [22.49, 58.25], icon: 'castle', color: 'russia', label: 'Arensburg',
        note: 'The Germans enter without a fight, 14 October 1917' },
      'sworbe': { lnglat: [22.10, 58.00], icon: 'flag', color: 'russia', label: 'Sworbe',
        note: 'The last Russians on Ösel give up, 16 October 1917' },
      'moon-1917': { lnglat: [23.24, 58.60], icon: 'map-pin', color: 'russia', label: 'Moon', shared: true },
    } },
  { dir: '060-moon-sound', id: 'moon-sound', battle: 'moon-sound-1917',
    routeFiles: {
      // Tschischwitz: through the Irben Strait, then north-east to the southern entrance; clear of the island of Runö
      'behncke-1917-to-moon-sound': route("Behncke's German battleships sail to Moon Sound, 16–17 October 1917",
        'germany', [[21.75, 57.77], [22.10, 57.82], [22.60, 57.89], [23.00, 58.03], [23.30, 58.19], [23.41, 58.30], [23.44, 58.42]]),
      // over the causeway to the village of Moon; the first companies crossed by boat beside it
      'german-138th-regiment-1917-to-moon': route('The German 138th Regiment crosses from Orissar to Moon, 17–18 October 1917',
        'germany', [P.orissar, [23.13, 58.55], [23.18, 58.565], P.moonVillage]),
      // Tschischwitz: embarks south-west of Pamerort and lands on the south end of Dagö
      'german-17th-regiment-1917-to-dago': route('Ships take the German 17th Regiment from Pamerort to Dagö, 19 October 1917',
        'germany', [[22.465, 58.60], [22.46, 58.64], [22.52, 58.70]]),
      // Tschischwitz: north by the dredged channel to the waters off Worms
      'bakhirev-1917-leaves-moon-sound': route("Bakhirev's Russian squadron sails north to Worms, 17–19 October 1917",
        'russia', [[23.47, 58.50], [23.495, 58.56], [23.48, 58.62], [23.44, 58.68], [23.34, 58.73], [23.29, 58.79], [23.24, 58.88], [23.14, 58.94]]),
    },
    markers: {
      'moon-sound': { lnglat: [23.42, 58.72], icon: 'waves', label: 'Moon Sound',
        note: "Bakhirev's squadron leaves by the north, 19 October 1917" },
      'moon-1917': null,
      'osel-1917': null,
      'dago-1917': { lnglat: [22.63, 58.90], icon: 'map-pin', color: 'russia', label: 'Dagö',
        note: 'The last of the three islands to fall, 20 October 1917' },
      'gulf-of-riga': { lnglat: [23.30, 57.90], icon: 'waves', label: 'the Gulf of Riga',
        note: "Behncke's ships come in from the west, 16 October 1917" },
      'werder': { lnglat: [23.51, 58.57], icon: 'shield', color: 'russia', label: 'Werder',
        note: 'A Russian battery guards Moon Sound, 17 October 1917' },
    } },
];

const read = f => yaml.load(fs.readFileSync(path.join(PLAN, f), 'utf8'));
const plan = read('pages.yaml'), map = read('map.yaml'), text = read('text.yaml');

const imageOf = (pageId, markerId) =>
  (text.pages[pageId].images || []).find(i => i.on === `marker ${markerId}`)?.name;
const list = a => '[' + a.join(', ') + ']';
const yamlMarker = (id, m) => {
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

const full = (p, id) => {
  const m = { ...p.markers[id], image: imageOf(p.id, id), rank: map[p.id].markers[id].rank };
  if (m.label.length > 30 || (m.note || '').length > 60) throw new Error('too long: ' + id);
  return m;
};
const shared = [];

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Riga and the Islands"\n');
for (const p of pages) {
  const pl = plan.find(x => x.id === p.id), mp = map[p.id];
  const markerIds = Object.keys(p.markers), routes = Object.keys(p.routeFiles);
  if (markerIds.join() !== pl.markers.join()) throw new Error('markers of ' + p.id + ' differ from the plan');
  if (routes.join() !== (mp.routes || []).map(r => r.id).join()) throw new Error('routes of ' + p.id + ' differ from the plan');
  const dir = path.join(SEC, p.dir), file = path.join(dir, 'page.yaml');
  fs.mkdirSync(dir, { recursive: true });
  let y = HEAD + `title: ${q(pl.title)}\ndate: ${q(pl.date)}\n` +
    `when: ${pl.until ? `{ from: ${pl.when}, to: ${pl.until} }` : pl.when}\n` +
    `bbox: [${mp.bbox.join(', ')}]\nzones: ${list(mp.zones)}\n`;
  if (routes.length) y += `routes: ${p.routes || list(routes)}\n`;
  y += `markers: ${list(markerIds)}\n`;
  if (p.battle) y += `battle: ${p.battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text.pages[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + markerIds.filter(id => p.markers[id] && !p.markers[id].shared).map(id => yamlMarker(id, full(p, id))).join(''));
  for (const id of markerIds) if (p.markers[id]?.shared) shared.push(yamlMarker(id, full(p, id)));
  if (routes.length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
// The section's block of shared/markers.yaml, between its two comment lines; the other sections' blocks stay.
const SHARED_FILE = 'content/ww1-east-1917-1918/shared/markers.yaml';
const open = '# --- section 040: written by content/ww1-east-1917-1918/.plans/pages040.mjs, change it there ---\n';
const close = '# --- end of section 040 ---\n';
const block = open + shared.join('') + close;
const old = fs.existsSync(SHARED_FILE) ? fs.readFileSync(SHARED_FILE, 'utf8') : '';
const a = old.indexOf(open), b = old.indexOf(close);
fs.writeFileSync(SHARED_FILE, a >= 0 && b > a ? old.slice(0, a) + block + old.slice(b + close.length) : old + block);
console.log('section 040: wrote', pages.length, 'pages');
