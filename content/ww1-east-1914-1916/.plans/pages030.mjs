// Writes the page files, routes and markers of section 030, poland-autumn-1914. Run from the repo root:
//   node content/ww1-east-1914-1916/.plans/pages030.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-east-1914-1916/.plan/030-poland-autumn-1914/{pages,map}.yaml. The comment over each
// route says what its line follows: the sources give the stations and no road.
import fs from 'node:fs';
import path from 'node:path';

const STORY = 'content/ww1-east-1914-1916';
const SEC = `${STORY}/pages/030-poland-autumn-1914`;
const HEAD = '# Written by content/ww1-east-1914-1916/.plans/pages030.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places by the coordinates of their English Wikipedia articles (Ivangorod as Dęblin, Thorn as Toruń, Neu Sandez as
// Nowy Sącz, Bartfeld as Bardejov, Cracow as Kraków), fetched 18 December 2026. The rivers and the mountains are
// placed where noted.
const P = {
  warsaw: [21.011, 52.23], ivangorod: [21.865, 51.563], opatow: [21.425, 50.805], sandomierz: [21.75, 50.683],
  lodz: [19.455, 51.777], przemysl: [22.767, 49.783], radom: [21.157, 51.404], czestochowa: [19.117, 50.8],
  thorn: [18.611, 53.022], wloclawek: [19.068, 52.659], brzeziny: [19.75, 51.8], lowicz: [19.933, 52.1],
  cracow: [19.937, 50.061], limanowa: [20.427, 49.701], lapanow: [20.3, 49.867], neuSandez: [20.697, 49.624],
  bartfeld: [21.276, 49.293], zakliczyn: [20.817, 49.85],
  // East Prussia: on the German line of the winter, the Angerapp and the lakes (030.34), some 4 km west of Angerburg
  // (Węgorzewo, 21.75 54.217 by its article), which lies on the line itself: so the marker stands on the German side
  // of the edge of russia-occupied-dec-1914 (zones.mjs, ANGERAPP)
  eastPrussia: [21.69, 54.205],
  // where the German advance came to a standstill, one day's march from the enceinte of Warsaw (030.7): some 22 km
  // south-west of the city, by Nadarzyn; no source gives the place
  warsawHalt: [20.78, 52.09],
  // the Bzura by Sochaczew, a point of its course in .plan/ground/bzura.geojson, where the line of 030.31 held it
  bzura: [20.231, 52.233],
  // the Rawka about Rawa, a point of the course the zone generator draws for it (zones.mjs, RAWKA): no server gave it
  rawka: [20.2, 51.9],
  // the Carpathian crest above the Uzhok pass, the north edge of Transcarpathia in .plan/ground/zakarpattia.geojson:
  // the article's own point lies in Romania, outside the page's frame
  carpathians: [22.561, 49.086],
};

const route = (id, name, color, coords) => ({ type: 'Feature',
  properties: { id, name, style: 'solid', arrows: true, color },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  { dir: '010-the-vistula', id: 'the-vistula',
    title: 'On the Vistula', date: '29 September – 31 October 1914', when: '1914-09-29',
    bbox: [18.8, 49.5, 23.3, 52.6], battle: 'vistula-river-1914',
    zones: ['germany-1914', 'austria-hungary-sep-1914', 'russia-1914', 'russia-occupied-sep-1914'],
    routes: ['german-9th-army-advance-oct-1914', 'german-9th-army-retreat-oct-1914'],
    routeFiles: {
      // the line Opatów–Radom of Hindenburg, then north towards Warsaw by a road no source gives; it ends where the
      // attack halted, a day's march short of the city (030.7)
      'german-9th-army-advance-oct-1914': route('german-9th-army-advance-oct-1914',
        'The German Ninth Army advances by Opatów and Radom on Warsaw, October 1914', 'germany',
        [P.opatow, [21.30, 51.10], P.radom, [21.00, 51.75], [20.85, 51.98], P.warsawHalt]),
      // from the halt before Warsaw south-west by Łódź, where the Russians were back by 30 October, to Częstochowa
      'german-9th-army-retreat-oct-1914': route('german-9th-army-retreat-oct-1914',
        'The German Ninth Army falls back by Łódź towards Częstochowa, October 1914', 'germany',
        [P.warsawHalt, [20.45, 52.00], [20.00, 51.90], P.lodz, [19.30, 51.35], P.czestochowa]),
    },
    markers: {
      warsaw: { lnglat: P.warsaw, icon: 'landmark', color: 'russia', label: 'Warsaw', rank: 2 },
      ivangorod: { lnglat: P.ivangorod, icon: 'castle', color: 'russia', label: 'Ivangorod', rank: 2,
        image: 'vistula-1914-ivangorod-fortress',
        note: "Russians cross the Vistula; Dankl's attack fails, Oct 1914" },
      opatow: { lnglat: P.opatow, icon: 'flag', color: 'germany', label: 'Opatów', rank: 1,
        note: 'Germans cross the Opatów–Radom line, 6 October 1914' },
      sandomierz: { lnglat: P.sandomierz, icon: 'flag', color: 'austria-hungary', label: 'Sandomierz', rank: 1,
        note: 'Austro-Hungarian cavalry arrive, 6 October 1914' },
      lodz: { lnglat: P.lodz, icon: 'landmark', color: 'russia', label: 'Łódź', rank: 1 },
      'przemysl-oct': { lnglat: P.przemysl, icon: 'castle', color: 'austria-hungary', label: 'Przemyśl', rank: 2,
        note: 'Fortress relieved, second week of October 1914' },
    } },
  { dir: '020-lodz', id: 'lodz',
    title: 'Łódź', date: '1 November – 6 December 1914', when: '1914-11-01',
    bbox: [18.2, 51.3, 21.4, 53.3], battle: 'lodz-1914',
    zones: ['germany-dec-1914', 'austria-hungary-dec-1914', 'russia-1914', 'russia-occupied-dec-1914'],
    routes: ['german-9th-army-to-thorn-nov-1914', 'german-9th-army-attack-nov-1914', 'lowicz-force-nov-1914'],
    routeFiles: {
      // the railway between the two is not given: straight north from Częstochowa to Thorn
      'german-9th-army-to-thorn-nov-1914': route('german-9th-army-to-thorn-nov-1914',
        'The German Ninth Army goes by rail from Częstochowa to Thorn, November 1914', 'germany',
        [P.czestochowa, P.thorn]),
      // up the Vistula from Thorn to Włocławek, then south to the front before Łódź
      'german-9th-army-attack-nov-1914': route('german-9th-army-attack-nov-1914',
        'The German Ninth Army strikes by Włocławek towards Łódź, November 1914', 'germany',
        [P.thorn, [18.85, 52.85], P.wloclawek, [19.20, 52.30], [19.38, 52.00], P.lodz]),
      // south-west from Łowicz to Brzeziny, behind the German XXV Reserve Corps
      'lowicz-force-nov-1914': route('lowicz-force-nov-1914',
        'Russian columns march from Łowicz and retake Brzeziny, 22 November 1914', 'russia',
        [P.lowicz, [19.85, 51.95], P.brzeziny]),
    },
    markers: {
      thorn: { lnglat: P.thorn, icon: 'train-front', color: 'germany', label: 'Thorn', rank: 2,
        note: 'The German Ninth Army gathers by rail, early Nov 1914' },
      wloclawek: { lnglat: P.wloclawek, icon: 'swords', color: 'germany', label: 'Włocławek', rank: 2,
        note: 'Mackensen strikes the Russian First Army, 11 Nov 1914' },
      lodz: { lnglat: P.lodz, icon: 'landmark', color: 'russia', label: 'Łódź', rank: 1 },
      brzeziny: { lnglat: P.brzeziny, icon: 'flag', color: 'russia', label: 'Brzeziny', rank: 2,
        image: 'lodz-1914-brzeziny-winter',
        note: 'A German corps is cut off and breaks out, 22–25 Nov 1914' },
      lowicz: { lnglat: P.lowicz, icon: 'flag', color: 'russia', label: 'Łowicz', rank: 1,
        note: 'Russian columns set out for Brzeziny, November 1914' },
      warsaw: { lnglat: P.warsaw, icon: 'landmark', color: 'russia', label: 'Warsaw', rank: 2 },
    } },
  { dir: '030-limanowa', id: 'limanowa',
    title: 'Limanowa', date: '1 – 13 December 1914', when: '1914-12-01',
    bbox: [19.6, 49.1, 21.6, 50.3], battle: 'limanowa-1914',
    zones: ['germany-dec-1914', 'austria-hungary-dec-1914', 'russia-dec-1914', 'russia-occupied-dec-1914',
      'central-powers-occupied-dec-1914'],
    routes: ['szurmay-group-dec-1914', 'russian-retreat-limanowa-dec-1914'],
    routeFiles: {
      // from Bartfeld north-west over the Carpathians to Neu Sandez on the Dunajec; the road is no source's
      'szurmay-group-dec-1914': route('szurmay-group-dec-1914',
        'Austro-Hungarian troops come up from Bartfeld and retake Neu Sandez, December 1914', 'austria-hungary',
        [P.bartfeld, [21.10, 49.40], [20.90, 49.50], P.neuSandez]),
      // north-east from Limanowa, where the flank was struck, towards Zakliczyn on the Dunajec
      'russian-retreat-limanowa-dec-1914': route('russian-retreat-limanowa-dec-1914',
        'The Russian VIII Corps falls back towards Zakliczyn, December 1914', 'russia',
        [P.limanowa, [20.62, 49.78], P.zakliczyn]),
    },
    markers: {
      cracow: { lnglat: P.cracow, icon: 'landmark', color: 'austria-hungary', label: 'Cracow', rank: 2 },
      limanowa: { lnglat: P.limanowa, icon: 'swords', color: 'austria-hungary', label: 'Limanowa', rank: 1,
        image: 'limanowa-1914-war-cemetery',
        note: "Roth's group strikes the Russian flank, December 1914" },
      lapanow: { lnglat: P.lapanow, icon: 'flag', color: 'russia', label: 'Łapanów', rank: 1,
        note: 'Russian line before Cracow, December 1914' },
      'neu-sandez': { lnglat: P.neuSandez, icon: 'flag', color: 'austria-hungary', label: 'Neu Sandez', rank: 2,
        note: 'Szurmay retakes the town, about 12 December 1914' },
      bartfeld: { lnglat: P.bartfeld, icon: 'flag', color: 'austria-hungary', label: 'Bartfeld', rank: 1,
        note: 'An Austro-Hungarian corps comes up, December 1914' },
      zakliczyn: { lnglat: P.zakliczyn, icon: 'flag', color: 'russia', label: 'Zakliczyn', rank: 1,
        note: 'The Russians fall back towards it, December 1914' },
    } },
  { dir: '040-front-end-1914', id: 'front-end-1914',
    title: 'The front at the end of 1914', date: 'December 1914', when: '1914-12-14',
    bbox: [18.5, 48.5, 24.5, 55.0],
    zones: ['germany-dec-1914', 'austria-hungary-dec-1914', 'russia-dec-1914', 'romania-1914',
      'russia-occupied-dec-1914', 'central-powers-occupied-dec-1914'],
    routes: [],
    routeFiles: {},
    markers: {
      bzura: { lnglat: P.bzura, icon: 'waves', color: 'russia', label: 'the Bzura', rank: 2,
        note: 'Russian line west of Warsaw, December 1914' },
      rawka: { lnglat: P.rawka, icon: 'waves', color: 'russia', label: 'the Rawka', rank: 1,
        note: 'Russian line west of Warsaw, December 1914' },
      warsaw: { lnglat: P.warsaw, icon: 'landmark', color: 'russia', label: 'Warsaw', rank: 2 },
      carpathians: { lnglat: P.carpathians, icon: 'mountain', label: 'the Carpathians', rank: 1,
        note: 'Front in the mountains for the winter of 1914' },
      cracow: { lnglat: P.cracow, icon: 'landmark', color: 'austria-hungary', label: 'Cracow', rank: 1 },
      'east-prussia': { lnglat: P.eastPrussia, icon: 'flag', color: 'germany', label: 'East Prussia', rank: 1,
        note: 'Russians halt at the lakes and the Angerapp, winter 1914' },
      'przemysl-nov': { lnglat: P.przemysl, icon: 'castle', color: 'austria-hungary', label: 'Przemyśl', rank: 2,
        image: 'front-end-1914-przemysl-fortress',
        note: 'Besieged a second time, from November 1914' },
    } },
];

// The sources of each page are the plan's (text.yaml, each page's `sources`).
const plan = fs.readFileSync(`${STORY}/.plan/030-poland-autumn-1914/text.yaml`, 'utf8');
const planSources = id => {
  const at = plan.indexOf(`\n  ${id}:\n`);
  const rest = plan.slice(at + 1);
  const next = rest.slice(1).search(/\n  [a-z][a-z0-9-]*:\n/);
  const block = next < 0 ? rest : rest.slice(0, next + 1);
  const m = block.match(/\n    sources:\n((?:      - .*\n)+)/);
  if (at < 0 || !m) throw new Error('no sources for ' + id);
  return m[1].split('\n').filter(Boolean).map(l => JSON.parse(l.replace(/^ {6}- /, '')));
};

const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const yamlMarker = (id, m) => {
  if (m.label.length > 30 || (m.note && m.note.length > 60)) throw new Error('too long: ' + id);
  let s = `${id}:\n  lnglat: [${m.lnglat.join(', ')}]\n  icon: ${m.icon}\n`;
  if (m.color) s += `  color: ${m.color}\n`;
  if (m.image) s += `  image: ${m.image}\n`;
  s += `  label: ${q(m.label)}\n`;
  if (m.note) s += `  note: ${q(m.note)}\n`;
  if (m.rank) s += `  rank: ${m.rank}\n`;
  return s;
};

// A marker id that two pages or more show is defined once, in the story's shared/markers.yaml, with its label and no
// note, and the rank of its first page; the other markers stay in each page's markers.yaml. Other sections write the
// shared file too: a rerun replaces only this section's entries there and keeps the rest.
const seen = {};
for (const p of pages) for (const id of Object.keys(p.markers)) seen[id] = (seen[id] ?? 0) + 1;
const shared = Object.keys(seen).filter(id => seen[id] > 1);
const SHARED = `${STORY}/shared/markers.yaml`;
const sharedText = fs.existsSync(SHARED) ? fs.readFileSync(SHARED, 'utf8') : '';
// The file keeps its opening comment and the order of its entries: each of this section's ids is rewritten in its
// place, and a new one goes at the end, so that the generators of the sections agree on the file.
const head = (sharedText.match(/^(?:#.*\n|\s*\n)*/) ?? [''])[0] ||
  '# Markers that two pages or more show: one id, one definition, a label and no note.\n';
const blocks = sharedText.slice(head.length).split(/\n(?=[^\s#][^:]*:\s*$)/m).map(b => b.replace(/^\n+/, ''))
  .filter(b => /^[^\s#]/.test(b)).map(b => b.endsWith('\n') ? b : b + '\n');
const mineOf = id => yamlMarker(id, pages.find(p => p.markers[id]).markers[id]);
const idOf = b => b.slice(0, b.indexOf(':'));
const out = blocks.map(b => shared.includes(idOf(b)) ? mineOf(idOf(b)) : b);
for (const id of shared) if (!blocks.some(b => idOf(b) === id)) out.push(mineOf(id));
fs.mkdirSync(path.dirname(SHARED), { recursive: true });
fs.writeFileSync(SHARED, head + out.join(''));
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "Poland in the autumn of 1914"\n');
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
    HEAD + Object.entries(p.markers).filter(([id]) => !shared.includes(id)).map(([id, m]) => yamlMarker(id, m)).join(''));
  if (Object.keys(p.routeFiles).length) fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  for (const [id, f] of Object.entries(p.routeFiles)) {
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 030: wrote', pages.length, 'pages');
