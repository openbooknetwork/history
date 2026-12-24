// Writes the page files, routes and markers of section 090, the-last-year. Run from the repo root:
//   node content/ww1-ottoman-1914-1918/.plans/pages090.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The titles, dates, frames, zones, battles, labels, notes, ranks, images and sources come from the plan,
// content/ww1-ottoman-1914-1918/.plan/090-the-last-year/{pages,map,battles,text}.yaml. The zones are the map keeper's
// (zones.mjs): this script lists the ones map.yaml gives and draws none. Every battle has a card alone, so no gap is
// left in the numbers for phase pages.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const STORY = 'content/ww1-ottoman-1914-1918';
const PLAN = `${STORY}/.plan/090-the-last-year`;
const SEC = `${STORY}/pages/090-the-last-year`;
const HEAD = `# Written by ${STORY}/.plans/pages090.mjs. Change it there and run it again.\n`;
const q = s => JSON.stringify(s);
const list = a => `[${a.map(x => (Array.isArray(x) ? list(x) : x)).join(', ')}]`;
const read = f => yamlLoad(fs.readFileSync(`${PLAN}/${f}.yaml`, 'utf8'));
const day = d => (d instanceof Date ? d.toISOString().slice(0, 10) : d);
const plan = read('pages'), map = read('map'), text = read('text'), battles = read('battles');

// The places of the plan's markers, as map.yaml gives them. The Fat-ha gorge is the exception: the plan's 43.40 E is
// some 14 km west of the Tigris, and the gorge is the river's, so the point is the river's at 35.05 N, from
// .plan/ground/tigris.geojson.
const P = {
  jericho: [35.46, 31.86], hijla: [35.55, 31.82], nimrin: [35.62, 31.9], salt: [35.73, 32.04], amman: [35.93, 31.95],
  erzincan: [39.49, 39.75], erzurum: [41.28, 39.91], kars: [43.1, 40.6], alexandropol: [43.85, 40.79],
  sardarabad: [43.95, 40.09], yerevan: [44.51, 40.18],
  ganja: [46.36, 40.68], goychay: [47.74, 40.65], kurdamir: [48.16, 40.34], baku: [49.85, 40.38],
  enzeli: [49.46, 37.47],
  tabsor: [34.87, 32.19], nablus: [35.26, 32.22], afule: [35.29, 32.61], nazareth: [35.3, 32.7], beisan: [35.5, 32.5],
  quneitra: [35.82, 33.13], deraa: [36.1, 32.62], damascus: [36.3, 33.51], homs: [36.72, 34.73], hama: [36.75, 35.13],
  aleppo: [37.16, 36.2],
  fatha: [43.56, 35.05], huwaish: [43.25, 35.57], sharqat: [43.24, 35.47], mosul: [43.13, 36.34],
  mudros: [25.27, 39.87], constantinople: [28.97, 41.01],
  // Stations and places on the way that have no marker: the coordinates of their English Wikipedia articles, fetched
  // 24 December 2026. Ghoraniye is the crossing of the later Allenby Bridge.
  ghoraniye: [35.541, 31.874], naur: [35.829, 31.867], ainEsSir: [35.817, 31.95], suweileh: [35.83, 32.03],
  mamahatun: [40.384, 39.779], ashkale: [40.695, 39.921], pasinler: [41.676, 39.98], horasan: [42.171, 40.04],
  sarikamish: [42.573, 40.338], talin: [43.874, 40.383],
  yevlakh: [47.15, 40.617], hajiqabul: [48.936, 40.043], sangachal: [49.458, 40.169], lokbatan: [49.73, 40.327], qobu: [49.713, 40.405],
  khojasan: [49.772, 40.412],
  wadiAra: [35.054, 32.494], megiddo: [35.184, 32.585], einHarod: [35.391, 32.56], zarqa: [36.1, 32.083],
  mafraq: [36.205, 32.34], tiberias: [35.533, 32.794], benatYakub: [35.629, 33.014], katana: [36.083, 33.433],
  mejamie: [35.565, 32.625], irbid: [35.85, 32.55], remte: [36.015, 32.559], sanamein: [36.184, 33.071],
  kiswe: [36.233, 33.35], ezra: [36.247, 32.857], riyaq: [35.988, 33.851], baalbek: [36.207, 34.006],
  khanShaykhun: [36.651, 35.439], maarat: [36.672, 35.639], tikrit: [43.68, 34.61],
};

// The icon of each marker, and the family that holds the place once the event of its note is over. Es Salt was given up
// again with the raid. Mudros harbour is Greek land.
const M = {
  'jericho-1918': [P.jericho, 'tent', 'britain'],
  'jordan-crossing': [P.hijla, 'waves', 'britain'],
  'shunet-nimrin': [P.nimrin, 'shield', 'ottoman'],
  'es-salt': [P.salt, 'flag', 'ottoman'],
  amman: [P.amman, 'train-front', 'ottoman'],
  'erzincan-1918': [P.erzincan, 'flag', 'ottoman'],
  'erzurum-1918': [P.erzurum, 'castle', 'ottoman'],
  'kars-1918': [P.kars, 'castle', 'ottoman'],
  alexandropol: [P.alexandropol, 'train-front', 'ottoman'],
  sardarabad: [P.sardarabad, 'shield', 'armenia'],
  yerevan: [P.yerevan, 'landmark', 'armenia'],
  ganja: [P.ganja, 'user', 'ottoman'],
  goychay: [P.goychay, 'flag', 'ottoman'],
  kurdamir: [P.kurdamir, 'train-front', 'ottoman'],
  baku: [P.baku, 'flag', 'ottoman'],
  enzeli: [P.enzeli, 'anchor', 'persia'],
  tabsor: [P.tabsor, 'flag', 'britain'],
  nablus: [P.nablus, 'flag', 'ottoman'],
  'el-afule': [P.afule, 'train-front', 'britain'],
  nazareth: [P.nazareth, 'flag', 'britain'],
  beisan: [P.beisan, 'flag', 'britain'],
  'amman-taken': [P.amman, 'flag', 'britain'],
  kuneitra: [P.quneitra, 'flag', 'britain'],
  deraa: [P.deraa, 'train-front', 'sharifate'],
  damascus: [P.damascus, 'landmark', 'britain'],
  homs: [P.homs, 'flag', 'britain'],
  hama: [P.hama, 'flag', 'britain'],
  aleppo: [P.aleppo, 'castle', 'britain'],
  'fat-ha': [P.fatha, 'mountain', 'britain'],
  huwaish: [P.huwaish, 'shield', 'britain'],
  sharqat: [P.sharqat, 'flag', 'britain'],
  mosul: [P.mosul, 'landmark', 'ottoman'],
  mudros: [P.mudros, 'anchor', 'greece'],
  'constantinople-1918': [P.constantinople, 'landmark', 'ottoman'],
  'aleppo-armistice': [P.aleppo, 'castle', 'britain'],
  'mosul-armistice': [P.mosul, 'landmark', 'ottoman'],
  'baku-armistice': [P.baku, 'flag', 'ottoman'],
};

// The routes: the stations are map.yaml's, and the comment over each says what the line between them follows. A bare
// point only bends a line towards the place its comment names.
const R = {
  // the Es Salt road, up from the river past Shunet Nimrin, then by Suweileh to Amman
  'shea-infantry-march-1918': ["The 60th Division marches by Es Salt to Amman, March 1918",
    [P.jericho, P.ghoraniye, P.nimrin, [35.68, 31.97], P.salt, P.suweileh, P.amman]],
  // reconstruction: from the river by Naur and Ain es Sir, the two tracks Falls names, straight between them
  'chaytor-mounted-march-1918': ["The Anzac Mounted Division rides by Naur to Amman, March 1918",
    [P.hijla, [35.66, 31.83], P.naur, P.ainEsSir, P.amman]],
  // reconstruction: the road by Mamahatun to Erzurum, the road and railway by Sarikamish to Kars and Alexandropol, and
  // the last stretch south by Talin, inferred from the troops who reached Sardarabad on 21 May
  'third-army-spring-1918': ["The Ottoman Third Army's advance, February – May 1918",
    [P.erzincan, P.mamahatun, P.ashkale, P.erzurum, P.pasinler, P.horasan, P.sarikamish, P.kars, P.alexandropol,
      P.talin, P.sardarabad]],
  // by the railway where it runs near the four places: Yevlakh, then Hajiqabul, Sangachal and Lokbatan. From there it
  // turns north to Kobi (Qobu) and comes into Baku from the west by Hacihasan (Khojasan), as Türkmen has it
  'army-of-islam-1918': ["The Army of Islam's march from Ganja to Baku, June – September 1918",
    [P.ganja, P.yevlakh, P.goychay, P.kurdamir, P.hajiqabul, [49.3, 40.03], [49.4, 40.12], P.sangachal, [49.55, 40.26],
      P.lokbatan, P.qobu, P.khojasan, P.baku]],
  // open water between the two ports, clear of the mouth of the Kura and into the bay of Baku from the south.
  // It starts and ends at the water's edge of each port, up to 3 km from the town's marker
  'dunsterforce-1918': ['Dunsterville sails from Enzeli to Baku, 16–17 August 1918',
    [[49.475, 37.5], [49.52, 37.6], [50.0, 38.6], [50.05, 39.6], [49.93, 40.2], [49.88, 40.34], [49.868, 40.356]]],
  // through the gap and up the plain to the Wadi Arah, the Musmus Pass and El Lejjun by Megiddo, then down the plain of
  // Jezreel to Beisan
  'fourth-cavalry-september-1918': ['The 4th Cavalry Division rides to El Afule and Beisan, 19–20 September 1918',
    [P.tabsor, [34.91, 32.31], [34.96, 32.44], P.wadiAra, [35.12, 32.54], P.megiddo, P.afule, P.einHarod, P.beisan]],
  // reconstruction: nearer the sea by Hudeira, over the hills past Jarak into the plain at Abu Shusheh, north-west of
  // Megiddo, and across it to Nazareth, as Allenby's despatch names the places
  'nazareth-raid-1918': ['The 5th Cavalry Division rides to Nazareth, 19–20 September 1918',
    [P.tabsor, [34.87, 32.32], [34.9, 32.46], [34.97, 32.53], [35.05, 32.57], [35.14, 32.62], P.nazareth]],
  // east and north-east to Kh. Ferweh, then down the Wadi el Fara as far as the gorge where the column was broken
  'seventh-army-retreat-1918': ['The Ottoman Seventh Army retreats by the Wadi el Fara, 21 September 1918',
    [P.nablus, [35.3, 32.22], [35.34, 32.25], [35.39, 32.23], [35.455, 32.17]]],
  // the Hejaz railway and the Pilgrim Route beside it, by Zarqa and Mafrak
  'fourth-army-retreat-1918': ['The Ottoman Fourth Army retreats from Amman to Deraa, September 1918',
    [P.amman, P.zarqa, P.mafraq, P.deraa]],
  // the Es Salt road by Suweileh
  'chaytor-september-1918': ["Chaytor's force advances from Es Salt to Amman, 23–25 September 1918",
    [P.salt, P.suweileh, P.amman]],
  // by Tiberias and the west shore of the lake to the bridge of Jisr Benat Yakub, then by Quneitra, Sasa and Katana
  'australians-to-damascus-1918': ['Cavalry rides from Nazareth by Quneitra to Damascus, September 1918',
    [P.nazareth, P.tiberias, [35.5, 32.85], [35.51, 32.92], [35.57, 32.98], P.benatYakub, P.quneitra, [35.98, 33.29],
      P.katana, P.damascus]],
  // over the Jordan near Jisr Mejamie, by Irbid and Er Remte to Deraa, then the Pilgrims' Road by Sanamein and Kiswe
  'fourth-cavalry-to-damascus-1918': ['The 4th Cavalry Division rides by Deraa to Damascus, September 1918',
    [P.beisan, P.mejamie, P.irbid, P.remte, P.deraa, [36.14, 32.84], P.sanamein, P.kiswe, P.damascus]],
  // on the right flank of the cavalry, so east of its line, by Ezra on the railway
  'feisal-to-damascus-1918': ["Feisal's Arab force goes from Deraa to Damascus, September 1918",
    [P.deraa, P.ezra, [36.31, 33.1], [36.35, 33.36], P.damascus]],
  // by Riyaq, Baalbek and Lebwe to Homs, then the road by Hama, Khan Shaykhun and Maarat to Aleppo
  'fifth-cavalry-to-aleppo-1918': ['The 5th Cavalry Division rides from Damascus to Aleppo, October 1918',
    [P.damascus, [36.09, 33.7], P.riyaq, P.baalbek, [36.36, 34.2], [36.55, 34.5], P.homs, P.hama, P.khanShaykhun,
      P.maarat, [36.82, 35.88], [37.03, 36.08], P.aleppo]],
  // the west bank of the Tigris all the way, a few km from the river's bends
  'seventeenth-division-october-1918': ['The 17th Division goes up the Tigris to Sharqat, 23–29 October 1918',
    [P.tikrit, [43.61, 34.7], [43.53, 34.78], [43.5, 34.87], [43.49, 34.96], [43.54, 35.04], [43.47, 35.1],
      [43.37, 35.18], [43.34, 35.24], [43.32, 35.3], [43.31, 35.34], [43.25, 35.39], P.sharqat]],
  // reconstruction, from Moberly IV: the northern end of the Ain Nukhaila pass, set where the way from Tikrit to Kirkuk
  // comes over the Jabal Hamrin; the Little Zab at Zarariya, set on the river between its mouth and the first goal 25
  // miles above it; the ground four miles from the Tigris, east-south-east of Huwaish; the ford opposite Hadraniya,
  // about 13 miles above Sharqat; then five miles south down the west bank
  'cassels-october-1918': ["Cassels's cavalry rides round to Huwaish, 24–26 October 1918",
    [[43.93, 34.95], [43.8, 35.17], [43.65, 35.382], [43.48, 35.48], [43.33, 35.54], [43.3, 35.62], [43.24, 35.645],
      [43.215, 35.61], P.huwaish]],
};

// The routes of each page in the order they were travelled. Those of an inner list were travelled at the same time.
const ORDER = {
  'across-the-jordan': [['shea-infantry-march-1918', 'chaytor-mounted-march-1918']],
  sardarabad: ['third-army-spring-1918'],
  baku: ['army-of-islam-1918', 'dunsterforce-1918'],
  megiddo: [['fourth-cavalry-september-1918', 'nazareth-raid-1918'], 'seventh-army-retreat-1918',
    'fourth-army-retreat-1918', 'chaytor-september-1918'],
  'damascus-and-aleppo': [
    ['australians-to-damascus-1918', 'fourth-cavalry-to-damascus-1918', 'feisal-to-damascus-1918'],
    'fifth-cavalry-to-aleppo-1918'],
  sharqat: [['seventeenth-division-october-1918', 'cassels-october-1918']],
  'the-armistice-of-mudros': [],
};

const marker = (id, m, image) => {
  if (!M[id]) throw new Error(`${id}: no place`);
  if (m.name.length > 30 || m.note.length > 60) throw new Error(`${id}: label or note too long`);
  const [lnglat, icon, color] = M[id];
  return `${id}:\n  lnglat: ${list(lnglat)}\n  icon: ${icon}\n  color: ${color}\n` +
    (image ? `  image: ${image}\n` : '') + `  label: ${q(m.name)}\n  note: ${q(m.note)}\n` +
    (m.rank ? `  rank: ${m.rank}\n` : '');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(`${SEC}/group.yaml`, HEAD + 'title: "The Last Year"\n');
plan.forEach((p, i) => {
  const m = map[p.id], t = text.pages[p.id], routes = m.routes ?? [], order = ORDER[p.id];
  if (order.flat().sort().join() !== routes.map(r => r.id).sort().join()) throw new Error(`${p.id}: routes differ`);
  const dir = path.join(SEC, `${String((i + 1) * 10).padStart(3, '0')}-${p.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'page.yaml');
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = old.match(/^sources:\n(?:  - .*\n)+/m);
  const battle = battles.find(b => b.page === p.id);
  fs.writeFileSync(file, HEAD + `title: ${q(p.title)}\ndate: ${q(p.date)}\n` +
    `when: { from: ${day(p.when)}, to: ${day(p.until)} }\nbbox: ${list(m.bbox)}\nzones: ${list(m.zones)}\n` +
    `routes: ${list(order)}\nmarkers: ${list(p.markers)}\n` + (battle ? `battle: ${battle.id}\n` : '') +
    (kept ? kept[0] : 'sources:\n' + t.sources.map(s => `  - ${q(s)}\n`).join('')));
  const images = Object.fromEntries((t.images ?? []).filter(x => x.on?.startsWith('marker '))
    .map(x => [x.on.slice(7), x.name]));
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + p.markers.map(id => marker(id, m.markers[id], images[id])).join(''));
  for (const r of routes) {
    const [name, coordinates] = R[r.id];
    fs.mkdirSync(path.join(dir, 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'routes', `${r.id}.geojson`), JSON.stringify({ type: 'Feature',
      properties: { id: r.id, name, style: 'solid', arrows: true, color: r.family },
      geometry: { type: 'LineString', coordinates } }) + '\n');
  }
});
console.log('section 090: wrote', plan.length, 'pages');
