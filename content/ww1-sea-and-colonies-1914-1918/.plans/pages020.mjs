// Writes the page files, routes and markers of section 020, the-cruisers-hunted. Run from the repo root:
//   node content/ww1-sea-and-colonies-1914-1918/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. Titles, dates, frames, zones, sources and marker notes are the plan's, .plan/020-the-cruisers-hunted/
// {pages,map,text,battles}.yaml; a zone that stages.yaml cuts for a page is listed as that stage. The stations of every
// route are the sources'; the comment over each route says what the line between them follows.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const STORY = 'content/ww1-sea-and-colonies-1914-1918';
const PLAN = `${STORY}/.plan/020-the-cruisers-hunted`;
const SEC = `${STORY}/pages/020-the-cruisers-hunted`;
const HEAD = `# Written by ${STORY}/.plans/pages020.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const read = f => yaml.load(fs.readFileSync(f, 'utf8'));

// Places: the coordinates of their Wikipedia articles, but for those with a comment.
const P = {
  penang: [100.3292, 5.4144], madras: [80.275, 13.0825], felidu: [73.5469, 3.4719], diegoGarcia: [72.4111, -7.3133],
  tsingtao: [120.3827, 36.0669], lungkow: [120.491, 37.657], kiaochau: [120.0334, 36.2647], pingdu: [119.9884, 36.7769],
  // no source gives it: Corbett (vol. 1, p. 385) has it on the German right, the sea side, overlooking the whole place
  prinzHeinrichBerg: [120.46, 36.11],
  // the shore about fifteen miles north-east of the defences (Corbett, vol. 1, p. 385), on Natural Earth's coast
  laoshanBay: [120.665, 36.28],
  papeete: [-149.5696, -17.535], easterIsland: [-109.35, -27.12], masAfuera: [-80.7833, -33.7511],
  valparaiso: [-71.6197, -33.0461], coronel: [-73.2167, -37.0167],
  toryIsland: [-8.2168, 55.2626], dover: [1.5, 51], farne: [-1.628, 55.622], kirkwall: [-2.96, 58.981],
  // the south point of the cape on Natural Earth's coast: no file read gives the lighthouse's coordinate
  lindesnes: [7.03, 57.99],
  tanga: [39.0992, -5.0742], moshi: [37.3404, -3.3349], mombasa: [39.6667, -4.05], jassin: [39.1847, -4.6814],
  same: [37.7833, -4.0667], mombo: [38.2833, -4.8833], korogwe: [38.4503, -5.1558],
  directionIsland: [96.8819, -12.0878], northKeeling: [96.8167, -11.8333],
  // about 55 sea miles north of the islands (Corbett, vol. 1, p. 381); the longitude is the plan's inference
  convoy: [97.2, -11.17],
  stanley: [-57.8506, -51.695], picton: [-66.95, -55.03], capeHorn: [-67.2892, -55.98],
  scarborough: [-0.4, 54.2825], whitby: [-0.6156, 54.4867], hartlepool: [-1.21, 54.69], yarmouth: [1.7331, 52.6078],
  doggerBank: [2.7667, 54.7167],
};

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

// `m(place, icon, family)`: the family is the state that holds the place, or whose ships are there
const m = (lnglat, icon, color) => ({ lnglat, icon, color });

const pages = [
  { dir: '010-the-emden-at-penang', id: 'the-emden-at-penang', routes: ['emden-1914-penang'],
    routeFiles: {
      // south-east round Ceylon, up to Colombo, west past Cape Comorin to about 150 miles east of Minikoi, where the
      // Foyle was taken on 27 September, then south to the Maldives and down their east side to Diego Garcia; back north
      // on their west side to the waters between Minikoi and Ceylon, then a point 200 miles south of Dondra Head, Nankowry in
      // the Nicobars and Penang (Corbett, vol. 1, pp. 332 to 338). The courses are inferred.
      'emden-1914-penang': route('The cruiser Emden sails from Madras to Diego Garcia and Penang, 22 Sept – 28 Oct 1914', 'germany',
        [[80.5, 13.05], [82.6, 9.5], [82.2, 6.2], [80.3, 4.9], [79.4, 6.7], [77.4, 7.2], [75.6, 8.2], [74.1, 4.2], [73.85, 3.4], [74, 0], [73.3, -4],
          [72.55, -7.15], [71.6, -5], [71.9, 0], [72.2, 4], [72.6, 7.7], [75, 7.3], [76.8, 6.4], [78, 5.4], [80.6, 2.6],
          [87, 4.6], [93.2, 7.75], [96, 6.9], [98.5, 5.95], [100.2, 5.45]]),
    },
    markers: { penang: m(P.penang, 'anchor', 'britain'), madras: m(P.madras, 'flame', 'britain'),
      maldives: m(P.felidu, 'ship', 'britain'), 'diego-garcia': m(P.diegoGarcia, 'ship', 'britain') } },
  { dir: '020-the-fall-of-tsingtao', id: 'the-fall-of-tsingtao',
    routes: ['japanese-army-1914-lungkow', 'japanese-army-1914-laoshan-bay'],
    routeFiles: {
      // south over the peninsula by Pingdu to the railway at Kiao-chau, then round the head of the bay; Corbett gives
      // the landing north of the town and Kiao-chau, and no road
      'japanese-army-1914-lungkow': route('The Japanese march from Lungkow to Tsingtao, from 2 September 1914', 'japan',
        [P.lungkow, [120.25, 37.25], P.pingdu, [119.98, 36.45], P.kiaochau, [120.2, 36.3], [120.36, 36.29], [120.4, 36.17], P.tsingtao]),
      // round the north foot of the Laoshan mountains to the hill, then along the coast to the town
      'japanese-army-1914-laoshan-bay': route('The Japanese march from Laoshan Bay to Tsingtao, from 18 September 1914', 'japan',
        [P.laoshanBay, [120.58, 36.28], [120.5, 36.21], P.prinzHeinrichBerg, P.tsingtao]),
    },
    markers: { tsingtao: m(P.tsingtao, 'castle', 'germany'), 'prinz-heinrich-berg': m(P.prinzHeinrichBerg, 'mountain', 'japan'),
      lungkow: m(P.lungkow, 'flag', 'neutral'), 'laoshan-bay': m(P.laoshanBay, 'flag', 'neutral') } },
  { dir: '030-coronel', id: 'coronel', routes: ['spee-1914-coronel'],
    routeFiles: {
      // north-east to the Marquesas, south-east to Easter Island, by Más Afuera to fifty miles west of Valparaíso, and
      // down the coast to the battle's place off Coronel; only the stations are Corbett's
      'spee-1914-coronel': route("Maximilian von Spee's squadron sails from Papeete to Coronel, 22 Sept – 1 Nov 1914", 'germany',
        [[-149.62, -17.45], [-149.4, -16.2], [-148.6, -14.6], [-141, -10.7], [-137.5, -11.2], [-122, -20.3], [-109.5, -26.97], [-109.15, -27.02], [-95, -31.8], [-81, -33.6],
          [-72.65, -33.05], [-73.1, -35.2], [-73.7, -36.8]]),
    },
    markers: { papeete: m(P.papeete, 'flame', 'france'), 'easter-island': m(P.easterIsland, 'anchor', 'neutral'),
      'mas-afuera': m(P.masAfuera, 'anchor', 'neutral'), valparaiso: m(P.valparaiso, 'anchor', 'neutral'),
      coronel: m(P.coronel, 'anchor', 'neutral') } },
  { dir: '040-the-north-sea-closed', id: 'the-north-sea-closed', routes: ['neutral-ships-1914-north-sea'],
    routeFiles: {
      // the three stations are the Admiralty's; between them the line keeps off the English coast, then runs straight
      'neutral-ships-1914-north-sea': route('Neutral ships follow the set route to Norway, from 5 November 1914', 'neutral',
        [P.dover, [1.62, 51.25], [1.95, 51.75], [2.05, 52.6], [1.6, 53.1], [0.6, 53.6], [0.2, 54.2], [-0.9, 55], [-1.5, 55.62], [7, 57.96]]),
    },
    markers: { 'tory-island': m(P.toryIsland, 'ship', 'britain'), 'strait-of-dover': m(P.dover, 'waves', 'britain'),
      'farne-islands': m(P.farne, 'map-pin', 'britain'), lindesnes: m(P.lindesnes, 'map-pin', 'neutral'),
      kirkwall: m(P.kirkwall, 'anchor', 'britain') } },
  { dir: '050-the-landing-at-tanga', id: 'the-landing-at-tanga', routes: ['lettow-vorbeck-1914-tanga', 'aitken-1914-tanga'],
    routeFiles: {
      // the Usambara Railway, by the towns on it: Same, Mombo and Korogwe
      'lettow-vorbeck-1914-tanga': route("Paul von Lettow-Vorbeck's companies go by rail from Moshi to Tanga, Nov 1914", 'germany',
        [P.moshi, P.same, P.mombo, P.korogwe, [38.78, -5.15], P.tanga]),
      // down the coast, west of Pemba, into Tanga bay; no source read gives the course
      'aitken-1914-tanga': route("Arthur Aitken's force sails from Mombasa to Tanga, 1–2 November 1914", 'britain',
        [[39.70, -4.07], [39.72, -4.2], [39.6, -4.5], [39.4, -4.8], [39.26, -4.98], [39.12, -5.04]]),
    },
    markers: { tanga: m(P.tanga, 'anchor', 'germany'), moshi: m(P.moshi, 'train-front', 'germany'),
      mombasa: m(P.mombasa, 'anchor', 'britain'), jassin: m(P.jassin, 'flag', 'germany') } },
  { dir: '060-the-end-of-the-emden', id: 'the-end-of-the-emden', routes: ['emden-1914-cocos'],
    routeFiles: {
      // the two ends are Corbett's, with the reef on the south shore; his turns to the east are left out
      'emden-1914-cocos': route('The cruiser Emden sails out to fight and runs onto the reef, 9 November 1914', 'germany',
        [[96.885, -12.07], [96.895, -11.96], [96.86, -11.88], [96.82, -11.845]]),
    },
    markers: { 'direction-island': m(P.directionIsland, 'radio-tower', 'britain'),
      'north-keeling-island': m(P.northKeeling, 'ship', 'britain'), 'troop-convoy-1914': m(P.convoy, 'ship', 'britain') } },
  { dir: '070-the-falkland-islands', id: 'the-falkland-islands', routes: ['spee-1914-falklands'],
    routeFiles: {
      // round the Horn, back north-west to Picton Island at the mouth of the Beagle Channel, then south of Staten Island
      // and up to Port Stanley from the south; the days and places are Corbett's, the course is inferred
      'spee-1914-falklands': route("Maximilian von Spee's squadron rounds Cape Horn for the Falklands, 1–8 December 1914", 'germany',
        [[-71.4, -56.1], [-69, -56.35], [-67.29, -56.15], [-66, -55.75], [-66.15, -55.18], [-66.72, -55.1], [-66.1, -55.08],
          [-64.3, -55.1], [-61.5, -54.1], [-58.7, -52.6], [-57.7, -51.8]]),
    },
    markers: { 'port-stanley': m(P.stanley, 'anchor', 'britain'), 'picton-island': m(P.picton, 'anchor', 'neutral'),
      'cape-horn': m(P.capeHorn, 'waves', 'neutral') } },
  { dir: '080-the-raid-on-the-english-coast', id: 'the-raid-on-the-english-coast',
    // the three German forces were at sea in the same night
    // the route names are short on purpose: on a laptop a taller legend covers the marker of Yarmouth
    routes: [['hipper-1914-scarborough', 'hipper-1914-hartlepool', 'ingenohl-1914-dogger-bank'], 'warrender-1914-dogger-bank'],
    routeFiles: {
      // Hipper's one force: two lines close beside each other, north of the fleet behind them. Both come in opposite
      // Whitby by the gap between the minefields, 54° 20' to 54° 40' N out to 0° 20' E (Corbett, vol. 2, pp. 35 and 36),
      // and part inside it, where the Hartlepool group turns more to the north (p. 32)
      'hipper-1914-scarborough': route("Franz von Hipper's two ships sail to Scarborough and Whitby", 'germany',
        [[8.15, 53.62], [8, 53.85], [7.7, 54.3], [6, 54.98], [3, 55.12], [1, 54.75], [0.1, 54.48], [-0.33, 54.3], [-0.42, 54.42], [-0.58, 54.51]]),
      'hipper-1914-hartlepool': route("Franz von Hipper's other three ships sail to Hartlepool", 'germany',
        [[8.15, 53.62], [8, 53.85], [8.05, 54.12], [7.8, 54.36], [6.05, 55.06], [3, 55.2], [0.97, 54.83], [0.33, 54.63], [0.1, 54.56], [-1.15, 54.7]]),
      // from the meeting place Scheer gives, 54° 30' N and 7° 42' E, west-north-west; its van met the destroyers at
      // 54° 55' N and 2° 10' E, so the fleet behind it is drawn as far as the bank's east side
      'ingenohl-1914-dogger-bank': route("Friedrich von Ingenohl sails out", 'germany',
        [[8.15, 53.62], [7.95, 53.83], [7.7, 54.5], [5, 54.75], [3.05, 54.9]]),
      // from Scapa Flow to the meeting place Corbett gives, 54° 10' N and about 3° E, by 7.30 a.m.; its screen met the
      // German one at 5.15 a.m. off the west side of the bank
      'warrender-1914-dogger-bank': route("George Warrender sails south", 'britain',
        [[-3.07, 58.77], [-3.05, 58.71], [-2.5, 58.55], [-0.6, 57.2], [1.6, 55.5], [2.05, 54.9], [3, 54.17]]),
    },
    markers: { scarborough: m(P.scarborough, 'flame', 'britain'), whitby: m(P.whitby, 'flame', 'britain'),
      hartlepool: m(P.hartlepool, 'flame', 'britain'), yarmouth: m(P.yarmouth, 'flame', 'britain'),
      'dogger-bank': m(P.doggerBank, 'waves', 'britain') } },
];

const plan = read(path.join(PLAN, 'pages.yaml')), mapPlan = read(path.join(PLAN, 'map.yaml'));
const text = read(path.join(PLAN, 'text.yaml')).pages, stages = read(`${STORY}/.plan/stages.yaml`);
const list = a => '[' + a.map(x => Array.isArray(x) ? list(x) : x).join(', ') + ']';
const stageOf = (zone, page) => Object.entries(stages).find(([, s]) => s.zone === zone && s.pages.includes(page))?.[0] ?? zone;
const same = (what, a, b) => { if ([...a].join() !== [...b].join()) throw new Error(`${what} differ from the plan`); };

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + 'title: "The Cruisers Hunted, October – December 1914"\n');
for (const p of pages) {
  const pp = plan.find(x => x.id === p.id), mp = mapPlan[p.id], ids = Object.keys(p.markers);
  same(`${p.id}: markers`, ids, pp.markers);
  same(`${p.id}: routes`, p.routes.flat().sort(), mp.routes.map(r => r.id).sort());
  const dir = path.join(SEC, p.dir), battle = pp.battles[0]?.id;
  fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
  let y = HEAD + `title: ${q(pp.title)}\ndate: ${q(pp.date)}\n` +
    `when: ${pp.until ? `{ from: ${pp.when}, to: ${pp.until} }` : pp.when}\nbbox: ${list(mp.bbox)}\n` +
    `zones: ${list(mp.zones.map(z => stageOf(z, p.id)))}\nroutes: ${list(p.routes)}\nmarkers: ${list(ids)}\n`;
  if (battle) y += `battle: ${battle}\n`;
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const file = path.join(dir, 'page.yaml');
  const kept = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').match(/^sources:\n(?:  - .*\n)+/m);
  y += kept ? kept[0] : 'sources:\n' + text[p.id].sources.map(s => `  - ${q(s)}\n`).join('');
  fs.writeFileSync(file, y);
  const images = Object.fromEntries((text[p.id].images ?? []).filter(i => i.on?.startsWith('marker ')).map(i => [i.on.slice(7), i.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'), HEAD + ids.map(id => {
    const { lnglat, icon, color } = p.markers[id], { name, note, rank } = mp.markers[id];
    if (name.length > 30 || note.length > 60) throw new Error(`${id}: label or note too long`);
    return `${id}:\n  lnglat: ${list(lnglat)}\n  icon: ${icon}\n  color: ${color}\n` +
      (images[id] ? `  image: ${images[id]}\n` : '') + `  label: ${q(name)}\n  note: ${q(note)}\n` + (rank ? `  rank: ${rank}\n` : '');
  }).join(''));
  for (const [id, f] of Object.entries(p.routeFiles)) {
    f.properties = { id, ...f.properties };
    fs.writeFileSync(path.join(dir, 'routes', id + '.geojson'), JSON.stringify(f) + '\n');
  }
}
console.log('section 020: wrote', pages.length, 'pages');
