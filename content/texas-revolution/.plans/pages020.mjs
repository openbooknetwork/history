// Writes the page files, routes and markers of section 020, come-and-take-it. Run from the repo root:
//   node content/texas-revolution/.plans/pages020.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/texas-revolution/.plan/020-come-and-take-it/{pages,map}.yaml. The phase pages of
// bexar-1835 are the battle implementor's; the storming page is the section's last, so the numbers after it stay free.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/texas-revolution/pages/020-come-and-take-it';
const HEAD = '# Written by content/texas-revolution/.plans/pages020.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places: the points of the plan's markers (map.yaml), and the towns the routes pass.
const P = {
  bexar: [-98.494, 29.424], gonzales: [-97.448, 29.503], ford: [-97.455, 29.50], williams: [-97.5217, 29.4389],
  goliad: [-97.388, 28.668], laBahia: [-97.3817, 28.6467], matagorda: [-95.968, 28.691], victoria: [-97.004, 28.805],
  salado: [-98.42, 29.43],
  // the Cibolo where the road from Gonzales to Béxar crossed it, near Sutherland Springs: no source places the camp
  cibolo: [-98.05, 29.33],
  concepcion: [-98.4924, 29.3908], bend: [-98.4975, 29.39], espada: [-98.4566, 29.3178],
  lipantitlan: [-97.8175, 27.9647], sanPatricio: [-97.772, 27.958], sanFelipe: [-96.1047, 29.7944],
  plaza: [-98.4937, 29.4245], veramendi: [-98.4943, 29.4256], alamo: [-98.4861, 29.4260],
  grassFight: [-98.51, 29.41], oldMill: [-98.490, 29.437],
};
// The road from Matagorda inland keeps north of Tres Palacios, Carancahua and Lavaca bays, by the line of Edna, to
// Victoria: no source gives it, and a land march cannot cross the bays.
const MATAGORDA_TO_VICTORIA = [P.matagorda, [-96.0, 28.85], [-96.4, 28.98], [-96.65, 28.96], P.victoria];

const route = (name, color, coords, extra = {}) => ({ type: 'Feature',
  properties: { name, style: 'solid', arrows: true, color, ...extra },
  geometry: { type: 'LineString', coordinates: coords } });

const pages = [
  {
    dir: '010-come-and-take-it', title: 'Come and Take It', date: '2 October 1835', when: '1835-10-02',
    bbox: [-98.7, 29.15, -97.2, 29.75], zones: ['mexico-1821', 'texas-1835'],
    routes: {
      // reconstruction: the stations are sourced (020.2, 020.7, 020.12), the road is not; straight between them.
      'castaneda-1835-gonzales': route("Francisco de Castañeda's troops ride to Gonzales and back to Béxar, 1835",
        'mexico', [P.bexar, P.ford, P.williams, P.bexar]),
      // sourced: across the ford at seven in the evening of 1 October, then up to the camp (Yoakum, Bennet).
      'moore-1835-gonzales': route("John Henry Moore's Texians cross the Guadalupe to the Mexican camp, 1 October 1835",
        'texas', [P.gonzales, P.ford, P.williams]),
    },
    markers: {
      'castaneda-camp': { lnglat: P.williams, icon: 'tent', color: 'mexico', label: "Williams's place",
        note: "Castañeda's camp, attacked at dawn on 2 October 1835", rank: 1 },
      'guadalupe-crossing': { lnglat: P.ford, icon: 'waves', color: 'texas', label: 'Guadalupe ford',
        note: 'Texians hold the ferry, then cross on 1 October 1835', rank: 2 },
      'bexar-ugartechea': { lnglat: P.bexar, icon: 'landmark', color: 'mexico', label: 'Béxar',
        note: 'Ugartechea sends troops for the cannon, September 1835', rank: 1 },
    },
    battle: 'gonzales-1835',
    sources: [
      "M. S. Bennet, \"The Battle of Gonzales, the 'Lexington' of the Texas Revolution\", Quarterly of the Texas State Historical Association 2 (1899).",
      'H. Yoakum, History of Texas, vol. 1 (1855), ch. XXII.',
      'G. L. Rives, The United States and Mexico, 1821-1848, vol. 1 (1913), ch. XI.',
      'V. Filisola, Memorias para la historia de la guerra de Tejas, vol. 2 (1849), cap. VII.',
    ],
  },
  {
    dir: '020-goliad-and-the-march-on-bexar', title: 'Goliad and the March on Béxar', date: 'October 1835',
    when: '1835-10-10', bbox: [-98.7, 28.3, -95.8, 29.9], zones: ['mexico-1821', 'texas-1835'],
    routes: {
      // reconstruction: Bancroft gives Matagorda, Goliad on 2 October and Béxar on the 9th (020.15), no road.
      'cos-1835-bexar': route('Martín Perfecto de Cos marches from Matagorda by Goliad to Béxar, October 1835',
        'mexico', [...MATAGORDA_TO_VICTORIA, P.goliad, [-97.8, 28.95], [-98.2, 29.25], P.bexar]),
      // reconstruction: volunteers of Matagorda and the Caney (020.16); by Victoria, whose Tejanos join (020.18).
      // It runs beside Cos's road, offset so that both show.
      'collinsworth-1835-goliad': route("George Collinsworth's volunteers march on Goliad, October 1835", 'texas',
        [...MATAGORDA_TO_VICTORIA, P.laBahia], { offset: 5 }),
      // sourced: from Gonzales on 12 October, the Cibolo five days later, then the Salado (Barker, p. 248).
      'austin-1835-bexar': route("Stephen F. Austin's army marches from Gonzales to Salado Creek, October 1835",
        'texas', [P.gonzales, P.cibolo, P.salado]),
    },
    markers: {
      'presidio-la-bahia': { lnglat: P.laBahia, icon: 'castle', color: 'texas', image: 'presidio-la-bahia',
        label: 'Presidio La Bahía', note: 'Volunteers storm the presidio, night of 9–10 October 1835' },
      'salado-creek': { lnglat: P.salado, icon: 'tent', color: 'texas', label: 'Salado Creek',
        note: 'The army camps here, east of Béxar, October 1835' },
      'gonzales-army': { lnglat: P.gonzales, icon: 'flag', color: 'texas', label: 'Gonzales',
        note: 'Volunteers elect Stephen F. Austin to command, October 1835' },
      'cos-enters-bexar': { lnglat: P.bexar, icon: 'castle', color: 'mexico', label: 'Béxar',
        note: 'Cos enters with about 500 men, October 1835' },
    },
    sources: [
      'H. Yoakum, History of Texas, vol. 1 (1855), ch. XXII.',
      'V. Filisola, Memorias para la historia de la guerra de Tejas, vol. 2 (1849), cap. VII.',
      'E. C. Barker, "The Texan Revolutionary Army", Quarterly of the Texas State Historical Association 9 (1906).',
      'E. C. Barker, The Life of Stephen F. Austin (1925), ch. XVI.',
      'H. H. Bancroft, History of the North Mexican States and Texas, vol. 2 (1889), ch. VIII.',
    ],
  },
  {
    dir: '030-concepcion', title: 'Concepción', date: '28 October 1835', when: '1835-10-28',
    bbox: [-98.56, 29.30, -98.43, 29.45], zones: ['mexico-1821', 'texas-1835'],
    routes: {
      // sourced: up the river from the camp at Espada to Concepción and the bend 500 yards from it (Yoakum); the
      // line follows the river by Missions San Juan and San José.
      'bowie-fannin-1835-concepcion': route('James Bowie and James W. Fannin ride up the river, 27 October 1835',
        'texas', [P.espada, [-98.462, 29.335], [-98.478, 29.36], [-98.488, 29.38], P.concepcion, P.bend]),
      // reconstruction: out of Béxar (020.27, 020.28), down the river to the prairie before the bend; no road given.
      'ugartechea-1835-concepcion': route("Cos's troops march out of Béxar on the camp, 28 October 1835", 'mexico',
        [P.bexar, [-98.497, 29.41], [-98.4995, 29.398], P.bend]),
    },
    markers: {
      'mission-concepcion': { lnglat: P.concepcion, icon: 'church', color: 'texas', image: 'mission-concepcion-church',
        label: 'Mission Concepción', note: 'Bowie and Fannin camp beside it, 27 October 1835', rank: 2 },
      'river-bend-camp': { lnglat: P.bend, icon: 'tent', color: 'texas', label: 'the river bend',
        note: 'Texian camp, attacked in fog at dawn, 28 October 1835', rank: 1 },
      'mission-espada': { lnglat: P.espada, icon: 'church', color: 'texas', label: 'Mission Espada',
        note: "Austin's camp; Bowie and Fannin set out, 27 October 1835" },
    },
    battle: 'concepcion-1835',
    sources: [
      'H. Yoakum, History of Texas, vol. 1 (1855), ch. XXII.',
      'V. Filisola, Memorias para la historia de la guerra de Tejas, vol. 2 (1849), cap. VII.',
      'H. H. Bancroft, History of the North Mexican States and Texas, vol. 2 (1889), ch. IX.',
    ],
  },
  {
    dir: '040-the-consultation', title: 'The Consultation', date: 'November 1835', when: '1835-11-03',
    bbox: [-98.4, 27.6, -95.7, 30.1], zones: ['mexico-1821', 'texas-1835'],
    routes: {
      // reconstruction: from Goliad to the fort "above San Patricio" (020.36, 020.38); by San Patricio after
      // Groneman, in Wikipedia.
      'westover-1835-lipantitlan': route("Ira Westover's Texians march on Fort Lipantitlán, November 1835", 'texas',
        [P.goliad, P.sanPatricio, P.lipantitlan]),
    },
    markers: {
      lipantitlan: { lnglat: P.lipantitlan, icon: 'castle', color: 'texas', label: 'Fort Lipantitlán',
        note: 'Texians take the small fort, 3 November 1835', rank: 2 },
      'san-patricio': { lnglat: P.sanPatricio, icon: 'house', color: 'mexico', label: 'San Patricio',
        note: 'Irish and Mexican settlement below the fort, 1835', rank: 1 },
      'san-felipe-consultation': { lnglat: P.sanFelipe, icon: 'landmark', color: 'texas', image: 'san-felipe-de-austin',
        label: 'San Felipe', note: 'The Consultation sets up a government, November 1835' },
    },
    sources: [
      'H. Yoakum, History of Texas, vol. 2 (1855), ch. I.',
      'E. C. Barker, The Life of Stephen F. Austin (1925), ch. XVI.',
      'G. L. Rives, The United States and Mexico, 1821-1848, vol. 1 (1913), ch. XII.',
    ],
  },
  {
    dir: '050-the-storming-of-bexar', title: 'The Storming of Béxar', date: 'November – December 1835',
    when: '1835-11-26', bbox: [-98.535, 29.395, -98.475, 29.445], zones: ['mexico-1821', 'texas-1835'],
    routes: {},
    markers: {
      'main-plaza': { lnglat: P.plaza, icon: 'shield', color: 'mexico', image: 'bexar-main-plaza-1830s',
        label: 'Main plaza', note: "Cos's troops hold it behind breastworks, December 1835", rank: 2 },
      alamo: { lnglat: P.alamo, icon: 'castle', color: 'mexico', label: 'the Alamo',
        note: "Walled mission across the river, held by Cos's men, 1835" },
      'veramendi-house': { lnglat: P.veramendi, icon: 'house', color: 'mexico', label: 'Veramendi house',
        note: "Cos's men hold the streets around it, November 1835", rank: 1 },
      'grass-fight': { lnglat: P.grassFight, icon: 'zap', color: 'texas', label: 'Grass Fight',
        note: "Bowie's horsemen strike a pack train, 26 November 1835" },
      'old-mill': { lnglat: P.oldMill, icon: 'tent', color: 'texas', label: 'the Old Mill',
        note: 'The Texian camp north of the town, December 1835' },
    },
    battle: 'bexar-1835',
    sources: [
      'H. Yoakum, History of Texas, vol. 2 (1855), ch. I.',
      'H. H. Bancroft, History of the North Mexican States and Texas, vol. 2 (1889), ch. IX.',
      'G. P. Garrison, Texas: A Contest of Civilizations (1903), ch. XVII.',
      'J. J. Sánchez Navarro, La guerra de Tejas: memorias de un soldado, 1960 edition.',
    ],
  },
];

// The order of the markers is the plan's (pages.yaml); the objects above keep it.
fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), HEAD + `title: ${q('Come and Take It')}\n`);
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  const ids = Object.keys(p.routes);
  const lines = [HEAD.trimEnd(), `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${p.when}`,
    `bbox: [${p.bbox.join(', ')}]`, `zones: [${p.zones.join(', ')}]`, `routes: [${ids.join(', ')}]`,
    `markers: [${Object.keys(p.markers).join(', ')}]`];
  if (p.battle) lines.push(`battle: ${p.battle}`);
  lines.push('sources:', ...p.sources.map(s => `  - ${q(s)}`));
  fs.writeFileSync(path.join(dir, 'page.yaml'), lines.join('\n') + '\n');

  const rdir = path.join(dir, 'routes');
  fs.rmSync(rdir, { recursive: true, force: true });
  if (ids.length) fs.mkdirSync(rdir);
  for (const id of ids) fs.writeFileSync(path.join(rdir, `${id}.geojson`), JSON.stringify(p.routes[id]) + '\n');

  const m = [HEAD.trimEnd()];
  for (const [id, k] of Object.entries(p.markers)) {
    m.push(`${id}:`, `  lnglat: [${k.lnglat.join(', ')}]`, `  icon: ${k.icon}`, `  color: ${k.color}`);
    if (k.image) m.push(`  image: ${k.image}`);
    m.push(`  label: ${q(k.label)}`, `  note: ${q(k.note)}`);
    if (k.rank) m.push(`  rank: ${k.rank}`);
  }
  fs.writeFileSync(path.join(dir, 'markers.yaml'), m.join('\n') + '\n');
}
