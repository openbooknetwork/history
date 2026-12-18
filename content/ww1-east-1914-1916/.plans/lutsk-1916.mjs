// Writes the two phase pages of the battle of Lutsk, 4–8 June 1916: page.yaml and markers.yaml of
// 030-lutsk-the-breakthrough and 040-lutsk-the-fall-of-lutsk in pages/080-the-brusilov-offensive. Change them here
// and run it again: `node content/ww1-east-1914-1916/.plans/lutsk-1916.mjs` from the repo root.
//
// The plan is .plan/080-the-brusilov-offensive/battles/lutsk-1916.yaml. Each unit takes the id the plan gives it.
// Olyka stands where Wikipedia's article puts it (50.7167 N, 25.8167 E, read December 2026); Lutsk and Kovel are the
// shared markers of pages080.mjs. The Styr is drawn from battles/lutsk-1916-ground.geojson.
//
// Reconstructions, which no text tells: the front line runs north and south about a kilometre west of Olyka, and the
// three Austro-Hungarian lines behind it stand about 1.6 km apart, the third some three versts behind the first,
// where the XL Corps stops (080.19). Which corps stands north of Olyka is not given: the XL Corps is drawn north,
// the VIII Corps south. The last line before Lutsk, carried on 7 June, is drawn a few kilometres east of the town.
// The VIII Corps' advance on Lutsk is the plan's reconstruction. Every width and depth is unknown and chosen to read
// on the map; no text gives one.
//
// Frame: origin at Olyka, u due north along the front, w east. The Russians face west (270), towards Lutsk; the
// Austro-Hungarians face east (90), towards Olyka.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/080-the-brusilov-offensive';
const GROUND = path.join(STORY, '.plan/080-the-brusilov-offensive/battles/lutsk-1916-ground.geojson');

const OLYKA = [25.8167, 50.7167];
const f = frame(OLYKA, 0), P = f.p, RU = f.face(270), AH = f.face(90);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground: the Styr, the same on every phase ---
const styr = JSON.parse(fs.readFileSync(GROUND, 'utf8')).features.map(x => x.geometry.coordinates);
const water = styr.map(p => ({ path: p, width: 250, id: 'styr', name: 'The Styr' }));

// --- the lines by Olyka ---
const line = (w, id, name, side = 'austria-hungary') => ({ side, path: f.path([[-14000, w], [-5000, w + 150], [5000, w - 150], [14000, w]]), width: 140, style: 'trench', id, name });
const russianTrench = line(-750, 'russian-trenches', 'Russian trenches, sapped forward close to the Austro-Hungarian line', 'russia');
const firstLine = line(-1000, 'first-line', 'Austro-Hungarian first line');
const secondLine = line(-2600, 'second-line', 'Austro-Hungarian second line');
const thirdLine = line(-4200, 'third-line', 'Austro-Hungarian third line');

const SOURCES = {
  knox: 'Alfred Knox, With the Russian Army 1914-1917, vol. 2 (1921), ch. XIII',
  rauchensteiner: 'Manfried Rauchensteiner, The First World War and the End of the Habsburg Monarchy (2014), ch. 16',
  falkenhayn: 'Erich von Falkenhayn, General Headquarters 1914-1916 and its Critical Decisions (1919)',
  dowling: 'Timothy C. Dowling, "Eastern Front", 1914-1918-online',
  wiki: 'Wikipedia, "Brusilov offensive"',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-east-1914-1916/.plans/lutsk-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the breakthrough, 4–5 June: the bombardment, the assault, the reserves spent ---
{
  const id = 'lutsk-the-breakthrough';
  writePlan(page(`030-${id}`, 'Lutsk: the breakthrough', '4 – 5 June 1916', '1916-06-04', ['knox', 'rauchensteiner', 'falkenhayn', 'dowling', 'wiki']), {
    bbox: f.box([[-15000, -10000], [15000, 4500]], 0),
    emblem: {
      water,
      works: [russianTrench, firstLine, secondLine, thirdLine],
      units: [
        unit('russia', 'artillery', 0, 1800, 15000, 800, RU, 'eighth-army-artillery', 'Guns of the Russian Eighth Army, firing on chosen points for some hours on 4 June'),
        unit('russia', 'infantry', 4500, -3600, 7000, 1000, RU, 'xl-corps', 'Russian XL Corps, two divisions: three lines carried, three versts deep'),
        unit('russia', 'infantry', -4500, -1900, 7000, 1000, RU, 'viii-corps', 'Russian VIII Corps, two divisions: less ground gained, and held'),
        unit('austria-hungary', 'infantry', 5000, -5450, 9000, 1000, AH, 'fourth-army', 'Austro-Hungarian Fourth Army under Archduke Joseph Ferdinand, about 117,800 men, falling back'),
        unit('austria-hungary', 'infantry', -5000, -3100, 9000, 1000, AH, 'fourth-army', 'Austro-Hungarian Fourth Army under Archduke Joseph Ferdinand, about 117,800 men, falling back'),
        unit('austria-hungary', 'infantry', 0, -4500, 1600, 750, AH, 'fourth-army-reserves', 'Reserves of the Austro-Hungarian Fourth Army, thrown in and spent'),
      ],
      arrows: [
        arrow('russia', [[0, 1300], [0, -1100]], 700, 'eighth-army-bombardment', 'A short bombardment of chosen points, 4 June', 'fire'),
        arrow('russia', [[4500, -700], [4600, -2000], [4500, -3100]], 500, 'xl-corps-attack', 'The XL Corps storms three lines, early on 5 June'),
        arrow('russia', [[-4500, -700], [-4500, -1400]], 500, 'viii-corps-attack', 'The VIII Corps attacks beside the XL Corps'),
        arrow('austria-hungary', [[-2500, -9000], [-1500, -6500], [0, -4900]], 350, 'fourth-army-reserves-move', 'The army and corps reserves go in against the break'),
        arrow('austria-hungary', [[9600, -1200], [9800, -3000], [9600, -4800]], 350, 'fourth-army-retreat', 'The Fourth Army falls back from its first line to its second, then towards its third', 'dashed'),
      ],
      clashes: [{ at: P(4500, -4520), size: 900 }, { at: P(-4500, -2500), size: 900 }],
    },
    markers: {
      'olyka-1916': mark(0, 0, 'Olyka', 'The Russian attack goes in here', 'russia', 'map-pin'),
      [`${id}-kaledin`]: mark(0, 3100, 'Kaledin', 'Russian Eighth Army', 'russia'),
      [`${id}-joseph-ferdinand`]: mark(-3000, -7000, 'Joseph Ferdinand', 'Austro-Hungarian Fourth Army', 'austria-hungary'),
    },
    show: ['lutsk-1916'],
  });
}

// --- 2. the town falls, 6–8 June: the collapse, Lutsk taken, the German divisions sent to Kovel ---
{
  const id = 'lutsk-the-fall-of-lutsk';
  const lastLine = { side: 'austria-hungary', path: f.path([[-15000, -28800], [-4000, -29200], [8000, -29000]]), width: 250, style: 'trench', id: 'last-line', name: 'The last Austro-Hungarian line before Lutsk, carried on 7 June' };
  writePlan(page(`040-${id}`, 'Lutsk: the town falls', '6 – 8 June 1916', '1916-06-06', ['knox', 'rauchensteiner', 'falkenhayn', 'dowling', 'wiki']), {
    bbox: f.box([[-20000, -82000], [60000, 5000]], 0),
    emblem: {
      water,
      works: [lastLine],
      units: [
        unit('russia', 'infantry', -1000, -31000, 8000, 2000, RU, 'xl-corps', 'Russian XL Corps, at Lutsk on 7 June'),
        unit('russia', 'infantry', -11000, -30000, 8000, 2000, RU, 'viii-corps', 'Russian VIII Corps, beside the XL Corps'),
        unit('austria-hungary', 'infantry', -2000, -41000, 14000, 2500, AH, 'fourth-army', 'Austro-Hungarian Fourth Army, over the Styr, down to about 35,000 men'),
        unit('germany', 'infantry', 50000, -72000, 8000, 2500, f.face(135), 'german-divisions-kovel', 'Four or five German divisions, ordered on 8 June to gather near Kovel under Linsingen'),
      ],
      arrows: [
        arrow('russia', [[4500, -4000], [3500, -18000], [0, -29800]], 900, 'xl-corps-advance', 'The XL Corps advances on Lutsk, 6 and 7 June'),
        arrow('russia', [[-4500, -2500], [-7500, -16000], [-10500, -28800]], 900, 'viii-corps-advance', 'The VIII Corps advances beside it'),
        arrow('austria-hungary', [[9000, -8000], [8500, -26000], [2000, -39500]], 700, 'fourth-army-retreat', 'The Fourth Army breaks on 6 June and falls back over the Styr', 'dashed'),
      ],
    },
    markers: {
      [`${id}-kaledin`]: mark(-6000, -22000, 'Kaledin', 'Russian Eighth Army takes Lutsk', 'russia'),
      [`${id}-joseph-ferdinand`]: mark(-11000, -45000, 'Joseph Ferdinand', 'Relieved on 7 June', 'austria-hungary'),
      [`${id}-linsingen`]: mark(45000, -66000, 'Linsingen', 'German divisions gather near Kovel', 'germany'),
    },
    show: ['lutsk-1916', 'kovel-1916'],
  });
}

console.log('lutsk-1916: Olyka', JSON.stringify(P(0, 0)), 'Lutsk at u,w about', JSON.stringify([Math.round((50.75 - 50.7167) * 111200), Math.round((25.33 - 25.8167) * 111320 * Math.cos(50.73 * Math.PI / 180))]));
