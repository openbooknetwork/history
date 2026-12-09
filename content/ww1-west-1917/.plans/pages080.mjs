// Writes the page files and markers of section 080, cambrai. Run from the repo root:
//   node content/ww1-west-1917/.plans/pages080.mjs
// Each page file it writes opens with a comment naming this script: change a page here and run it again, never by
// hand. The plan is content/ww1-west-1917/.plan/080-cambrai/{pages,map}.yaml. The three phase pages of Cambrai,
// 020 to 040, are the battle implementor's: this script leaves their numbers free. The plan gives no routes.
import fs from 'node:fs';
import path from 'node:path';

const SEC = 'content/ww1-west-1917/pages/080-cambrai';
const HEAD = '# Written by content/ww1-west-1917/.plans/pages080.mjs. Change it there and run it again.\n';
const q = s => JSON.stringify(s);

// Places, by the coordinates of their Wikipedia articles.
const P = {
  cambrai: [3.235, 50.177], havrincourt: [3.090, 50.113], banteux: [3.201, 50.062],
  flesquieres: [3.123, 50.122], masnieres: [3.210, 50.114], brestLitovsk: [23.688, 52.098],
  // the wood south-east of Bourlon village, on the ridge
  bourlonWood: [3.128, 50.170],
  // a reconstruction: LoCicero (080.50) puts Venison Trench 100 to 300 yards beyond the British line, north and
  // north-west of Passchendaele, and gives no coordinates. The plan's point, 1 km north of the church, falls inside
  // the British side of the zones the map keeper drew (belgian-passchendaele-1917), whose front runs about 2.2 km
  // north of the church; so the marker stands some 200 m beyond that front, inside german-december-1917.
  venisonTrench: [3.015, 50.924],
};

const SRC = {
  fasse: 'Alexander Fasse, Im Zeichen des "Tankdrachen". Die Kriegführung an der Westfront 1916-1918 (dissertation, Humboldt-Universität zu Berlin).',
  locicero: 'Michael S. LoCicero, A Moonlight Massacre: The Night Operation on the Passchendaele Ridge, 2nd December 1917, PhD thesis, University of Birmingham (2011).',
  beanChron: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), "Chronology for 1917".',
  bean22: 'C. E. W. Bean, Official History of Australia in the War of 1914-1918, vol. IV, The A.I.F. in France: 1917 (1933), ch. XXII, "Passchendaele II".',
  setzekorn: 'Eric B. Setzekorn, Joining the Great War, April 1917–April 1918, US Army Center of Military History (2017).',
  awm: 'Australian War Memorial, "Battle of Cambrai".',
  nam: 'National Army Museum, "1917: Year of stalemate".',
  wCambrai: 'Wikipedia, "Battle of Cambrai (1917)".',
  wHindenburg: 'Wikipedia, "Hindenburg Line".',
  wWestern: 'Wikipedia, "Western Front (World War I)".',
  wPassch2: 'Wikipedia, "Second Battle of Passchendaele".',
  wPetain: 'Wikipedia, "Philippe Pétain".',
};

const pages = [
  { dir: '010-cambrai',
    title: 'Cambrai', date: '20 November 1917', when: '1917-11-20',
    bbox: [2.95, 50.0, 3.35, 50.24], battle: 'cambrai-1917',
    zones: ['german-passchendaele-1917', 'french-ailette-1917', 'belgian-passchendaele-1917', 'britain-1917', 'neutral-1917'],
    routes: [],
    markers: {
      cambrai: { lnglat: P.cambrai, icon: 'castle', color: 'german', label: 'Cambrai',
        note: 'Town behind the German line, 20 November 1917' },
      havrincourt: { lnglat: P.havrincourt, icon: 'flag', color: 'german', label: 'Havrincourt',
        note: 'Left end of the British attack front, 20 November 1917' },
      banteux: { lnglat: P.banteux, icon: 'flag', color: 'german', label: 'Banteux',
        note: 'Right end of the British attack front, 20 November 1917' },
      flesquieres: { lnglat: P.flesquieres, icon: 'house', color: 'german', label: 'Flesquières',
        note: 'German-held village on its ridge, 20 November 1917' },
      'bourlon-wood': { lnglat: P.bourlonWood, icon: 'trees', color: 'german', label: 'Bourlon Wood',
        note: 'Wood on the ridge before Cambrai, 20 November 1917' },
      masnieres: { lnglat: P.masnieres, icon: 'waves', color: 'german', label: 'Masnières',
        note: 'Bridge over the Saint-Quentin Canal, 20 November 1917' },
    },
    sources: [SRC.fasse, SRC.locicero, SRC.beanChron, SRC.setzekorn, SRC.awm, SRC.nam, SRC.wCambrai,
      SRC.wHindenburg, SRC.wWestern] },
  { dir: '050-the-year-ends',
    title: 'The Year Ends', date: '1 – 31 December 1917', when: '1917-12-01',
    bbox: [2.0, 47.0, 24.2, 55.5],
    zones: ['german-december-1917', 'french-december-1917', 'belgian-passchendaele-1917', 'britain-1917', 'neutral-1917'],
    routes: [],
    markers: {
      'venison-trench': { lnglat: P.venisonTrench, icon: 'target', color: 'german', label: 'Venison Trench',
        note: 'The British night attack fails, 2 December 1917' },
      'brest-litovsk': { lnglat: P.brestLitovsk, icon: 'handshake', color: 'german', label: 'Brest-Litovsk',
        image: 'brest-litovsk-armistice-1917',
        note: 'Russia signs an armistice, 15 December 1917' },
    },
    sources: [SRC.locicero, SRC.wPassch2, SRC.beanChron, SRC.bean22, SRC.setzekorn, SRC.fasse, SRC.wWestern,
      SRC.wPetain] },
];

const yamlMarker = (id, m) => {
  const lines = [`${id}:`, `  lnglat: [${m.lnglat.join(', ')}]`, `  icon: ${m.icon}`, `  color: ${m.color}`];
  if (m.image) lines.push(`  image: ${m.image}`);
  lines.push(`  label: ${q(m.label)}`);
  if (m.note) lines.push(`  note: ${q(m.note)}`);
  if (m.rank) lines.push(`  rank: ${m.rank}`);
  return lines.join('\n');
};

fs.mkdirSync(SEC, { recursive: true });
fs.writeFileSync(path.join(SEC, 'group.yaml'), `${HEAD}title: "Cambrai"\n`);
for (const p of pages) {
  const dir = path.join(SEC, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  for (const m of Object.values(p.markers)) {
    if (m.label.length > 30) throw new Error(`label too long: ${m.label}`);
    if (m.note && m.note.length > 60) throw new Error(`note too long (${m.note.length}): ${m.note}`);
  }
  const lines = [HEAD.trimEnd(), `title: ${q(p.title)}`, `date: ${q(p.date)}`, `when: ${p.when}`,
    `bbox: [${p.bbox.join(', ')}]`, `zones: [${p.zones.join(', ')}]`, `routes: [${p.routes.join(', ')}]`,
    `markers: [${Object.keys(p.markers).join(', ')}]`];
  if (p.battle) lines.push(`battle: ${p.battle}`);
  lines.push('sources:', ...p.sources.map(s => `  - ${q(s)}`));
  fs.writeFileSync(path.join(dir, 'page.yaml'), lines.join('\n') + '\n');
  fs.writeFileSync(path.join(dir, 'markers.yaml'),
    HEAD + Object.entries(p.markers).map(([id, m]) => yamlMarker(id, m)).join('\n') + '\n');
}
console.log(`wrote ${pages.length} pages to ${SEC}`);
