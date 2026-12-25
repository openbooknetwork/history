// Writes the three phase pages of the battle of Jutland, 1916: page.yaml and markers.yaml. Change them here and run it
// again: `node content/ww1-sea-and-colonies-1914-1918/.plans/jutland-1916.mjs` from the repo root.
//
// The plan is .plan/040-jutland/battles/jutland-1916.yaml: it gives each unit its place and each move its claim. The
// points it takes from the ships' own signals fix each frame, and the places between them follow from courses, bearings
// and distances in Corbett, Naval Operations, vol. 3. Distances here are sea miles: u runs north, w east.
//
// The blocks stand on page 1 as at about 4.35 p.m., before Beatty turns north (the Galatea and the Elbing as at 2.20);
// on page 2 as at about 6.30 p.m., with the second meeting in arrows; on page 3 as at about 10 p.m. Every place is
// "about". The length and width of the lines are unknown: the ships are drawn far larger than they were.
//
// A phone gives the plan about 260 pixels, and a hull is a quarter as wide as it is long, so a ship shows there only
// from about 11 pixels of the column up: that is why long lines stand in two or three files here.
//
// Reconstructions: on page 2 Burney as the rear of the line, Beatty at its head, Evan-Thomas behind it, and the arrow
// of Jellicoe's way south, drawn outside the battlecruisers to clear them; on page 3 Beatty's place and course, and
// the old van and Hipper behind Scheer. Hipper's turn north on page 1 has no arrow. Open sea: no water, no coast.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const SECTION = 'pages/040-jutland';
const writePlan = planWriter(STORY);
const GB = 'britain', DE = 'germany', NM = 1852;
const round = v => Math.round(v * 1e4) / 1e4;

// The tools of one page, on a frame whose origin is a point the plan gives.
const sea = origin => {
  const f = frame(origin, 0);
  const at = (u, w) => f.p(u * NM, w * NM).map(round);
  return {
    // `length` runs along the course: `rows` ships one behind the other, in as many columns as `count` needs
    unit: (side, u, w, length, facing, id, name, count, rows = count, width = 1.05) => ({ side, type: 'ships', at: at(u, w),
      width: Math.round(width * NM), depth: Math.round(length * NM), facing, count, rows, id, name }),
    arrow: (side, pts, id, name, style, width) => ({ side, path: pts.map(([u, w]) => at(u, w)), width, id, name, ...(style ? { style } : {}) }),
    mark: (u, w, icon, color, label, note, rank) => ({ lnglat: at(u, w), icon, color, label, note, rank }),
    clash: (u, w, size) => ({ at: at(u, w), size }),
    box: (s, west, n, e) => [...at(s, west), ...at(n, e)],
  };
};

const CORBETT = 'Corbett, Naval Operations, vol. 3, ch. ';
const SCHEER = "Scheer, Germany's High Sea Fleet in the World War, ch. X";
const EPKENHANS = 'Epkenhans, "Jutland, Battle of", 1914-1918-online';
const OSBORNE = 'Osborne, "Naval Warfare", 1914-1918-online';
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // A reviewer may fill the sources in page.yaml: a rerun keeps the lines already there.
  const kept = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(/^sources:\n((?:  - .*\n)+)/m);
  fs.writeFileSync(file, [
    '# Written by content/ww1-sea-and-colonies-1914-1918/.plans/jutland-1916.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, ...when, 'zones: []', 'routes: []', 'sources:',
    kept ? kept[1].trimEnd() : sources.map(s => `  - ${q(s)}`).join('\n'), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. the battlecruisers meet. Origin: Beatty as he sights Scheer, 4.40 p.m. ---
{
  const M = 'jutland-the-battlecruisers-meet', s = sea([5.86, 56.60]), W = 800;
  writePlan(page(`060-${M}`, 'Jutland: the Battlecruisers Meet', '31 May 1916, afternoon', ['when: 1916-05-31'],
    [CORBETT + 'XVII', SCHEER, OSBORNE]), {
    bbox: s.box(-17, -20.5, 13, 12.5),
    emblem: {
      units: [
        s.unit(GB, 10.6, -19.6, 1.6, 110, 'galatea', 'The light cruiser Galatea, with a second in company, at about 2:20 p.m.', 1),
        s.unit(DE, 9.4, -15.2, 1.6, 290, 'elbing', 'The light cruiser Elbing, on Hipper’s western wing, at about 2:20 p.m.', 1),
        s.unit(GB, 1.5, -1, 5, 146, 'beatty', 'Beatty’s battlecruisers: six at first, four after 4:26 p.m.', 4),
        s.unit(GB, -3.6, 2.6, 2.6, 140, 'goodenough', 'Goodenough’s four light cruisers, sent out ahead of Beatty', 4, 2, 2),
        s.unit(GB, 8.3, -10, 5, 135, 'evan-thomas', 'Evan-Thomas’s four fast battleships, far behind Beatty', 4),
        s.unit(DE, 2.5, 7, 6.2, 145, 'hipper', 'Hipper’s five battlecruisers', 5),
        s.unit(DE, -8.4, 7.4, 3.8, 340, 'scheer-van', 'The van of Scheer’s battle fleet: seven of his sixteen modern battleships', 7, 3, 3),
        s.unit(DE, -12.2, 8.8, 3.8, 340, 'scheer', 'Scheer with the other nine of his sixteen modern battleships', 9, 3, 3),
        s.unit(DE, -15.5, 10, 2.5, 340, 'old-battleships', 'Scheer’s six older battleships, at the rear', 6, 2, 3),
      ],
      arrows: [
        s.arrow(GB, [[14, -9], [10.5, -6.2], [7, -4.3], [4.3, -3]], 'beatty-south', 'Beatty runs south-east beside Hipper, 3:45 to 4:40 p.m.', undefined, W),
        s.arrow(DE, [[14, -0.8], [10, 2.6], [6, 4.7]], 'hipper-south', 'Hipper turns back to draw Beatty towards Scheer', undefined, W),
        s.arrow(DE, [[-6, 6.5], [-4.4, 5.9], [-2.6, 5.3]], 'scheer-north', 'Scheer’s battle fleet comes north', undefined, W),
        s.arrow(GB, [[-1.1, 0], [-1.2, -2.2], [1.4, -4.2], [5, -4.4], [9, -2.6], [13.4, -2.4]], 'beatty-north', 'Beatty turns back north towards Jellicoe, from 4:40 p.m.', undefined, W),
        s.arrow(GB, [[6, -8.1], [4.8, -9.6], [5.4, -11.8], [7.6, -13], [11.6, -13.1]], 'evan-thomas-north', 'Evan-Thomas turns north behind Beatty and covers him', undefined, W),
      ],
      clashes: [s.clash(10, -17.4, 1800)],
    },
    markers: {
      [`${M}-indefatigable`]: s.mark(12.8, -8, 'skull', GB, 'Indefatigable', 'Blows up soon after 4 p.m.', 2),
      [`${M}-queen-mary`]: s.mark(9.6, -4.6, 'skull', GB, 'Queen Mary', 'Blows up at 4:26 p.m.', 2),
      [`${M}-beatty`]: s.mark(-3, -4.3, 'user', GB, 'David Beatty', 'Six battlecruisers, then four', 3),
      [`${M}-evan-thomas`]: s.mark(2.8, -11.2, 'user', GB, 'Hugh Evan-Thomas', 'Four fast battleships', 1),
      [`${M}-hipper`]: s.mark(7, 9.8, 'user', DE, 'Franz von Hipper', 'Five battlecruisers', 3),
      [`${M}-scheer`]: s.mark(-10, 1.6, 'user', DE, 'Reinhard Scheer', 'The whole High Seas Fleet', 3),
    },
  });
}

// --- 2. the fleets meet. Origin: the middle of the British line at the deployment, 6.15 p.m. ---
{
  const M = 'jutland-the-fleets-meet', s = sea([5.95, 57.05]), W = 600;
  writePlan(page(`070-${M}`, 'Jutland: the Fleets Meet', '31 May 1916, evening', ['when: 1916-05-31'],
    [CORBETT + 'XVIII and XIX', SCHEER, EPKENHANS, OSBORNE]), {
    bbox: s.box(-15.2, -11, 6, 13),
    emblem: {
      units: [
        s.unit(GB, 1.6, -9.1, 2.1, 95, 'evan-thomas', 'Evan-Thomas’s fast battleships, behind the rear of the line: four, three after the Warspite falls out', 4, 2, 1.7),
        s.unit(GB, 1.3, -5.4, 4.2, 95, 'burney', 'Eight battleships under Burney, the rear of the line', 8, 4, 1.7),
        s.unit(GB, 0.6, -0.9, 4.2, 102, 'jellicoe', 'Jellicoe with eight battleships in the centre of the line', 8, 4, 1.7),
        s.unit(GB, -0.9, 3.4, 4.2, 115, 'jerram', 'Eight battleships under Jerram, the head of the line', 8, 4, 1.7),
        s.unit(GB, -3.1, 6.8, 2.1, 130, 'beatty', 'Beatty’s four battlecruisers, ahead of the line', 4, 2, 1.7),
        s.unit(GB, -5.5, 9.1, 2.1, 145, 'hood', 'Hood’s three battlecruisers, led by the Invincible', 3, 2, 1.7),
        s.unit(GB, -2.9, -1.9, 2.1, 200, 'defence', 'The armoured cruisers Defence and Warrior, under the fire of the German line', 2),
        s.unit(DE, -9.5, 4.4, 3.2, 110, 'hipper', 'Hipper’s five battlecruisers, four after the Lützow falls out', 5, 3, 1.7),
        s.unit(DE, -7.6, -0.8, 4.2, 50, 'scheer-van', 'The van of Scheer’s battle fleet: seven of his sixteen modern battleships', 7, 4, 1.7),
        s.unit(DE, -10.7, -4.5, 5.2, 50, 'scheer', 'Scheer with the other nine of his sixteen modern battleships', 9, 5, 1.7),
        s.unit(DE, -13.5, -7.8, 3.2, 50, 'old-battleships', 'Scheer’s six older battleships, at the rear', 6, 3, 1.7),
        s.unit(DE, -13.7, 6, 2.4, 75, 'german-torpedo-boats', 'German torpedo boats, attacking a little after 7 p.m.', 9, 3, 1.8),
      ],
      arrows: [
        s.arrow(GB, [[6.4, -7.4], [4.5, -5.4], [2.6, -3.2]], 'grand-fleet-comes', 'The Grand Fleet comes down from the north-west in six columns', undefined, 900),
        s.arrow(GB, [[0.2, 6.6], [-1.6, 9.8], [-5.5, 12.2], [-11.4, 12.6]], 'jellicoe-south', 'Jellicoe steers south-east, then south', undefined, W),
        s.arrow(DE, [[-14.6, -4], [-13.7, -0.8], [-11.8, 2]], 'scheer-returns', 'Scheer comes back east, about 7:10 p.m.', undefined, W),
        s.arrow(DE, [[-13.4, 7.7], [-12.9, 9.4], [-12.2, 11.4]], 'german-attack', 'The last four battlecruisers and the torpedo boats go at the British line, a little after 7 p.m.', undefined, W),
        s.arrow(DE, [[-6, -2.2], [-5.4, -5.6], [-5.5, -10]], 'scheer-turns', 'Scheer turns all his ships about at once and goes west, about 6:35 p.m., and turns west again at about 7:20', 'dashed', W),
      ],
    },
    markers: {
      [`${M}-jellicoe`]: s.mark(4.7, 0.4, 'user', GB, 'John Jellicoe', 'Forms one line at 6:15 p.m.', 3),
      [`${M}-jerram`]: s.mark(3.6, 6.4, 'user', GB, 'Martyn Jerram', 'Leads the line east', 1),
      [`${M}-defence`]: s.mark(-2.7, 1.2, 'skull', GB, 'Defence', 'Blows up at about 6:20 p.m.', 2),
      [`${M}-hood`]: s.mark(-5, 5.3, 'skull', GB, 'Horace Hood', 'Lost with the Invincible, 6:32 p.m.', 2),
      [`${M}-hipper`]: s.mark(-9.4, 9, 'user', DE, 'Franz von Hipper', 'His flagship is out of action', 2),
      [`${M}-scheer`]: s.mark(-8.1, -8.9, 'user', DE, 'Reinhard Scheer', 'Meets the whole Grand Fleet twice', 3),
    },
  });
}

// --- 3. the night. Origin: the British battle fleet at about 10 p.m., an hour's steaming south of the last fight.
// Horns Reef lies far beyond the crossing and the Pommern sank on the way there: both are out of the
// frame, since a frame that holds them leaves the ships too small to see. ---
{
  const M = 'jutland-the-night', s = sea([5.9, 56.33]), W = 1200;
  writePlan(page(`080-${M}`, 'Jutland: the Night', '31 May – 1 June 1916', ['when: { from: 1916-05-31, to: 1916-06-01 }'],
    [CORBETT + 'XX and XXI', SCHEER, EPKENHANS, OSBORNE]), {
    bbox: s.box(-13.5, -22, 29.5, 21),
    emblem: {
      units: [
        s.unit(GB, 0, 0, 7.4, 180, 'jellicoe', 'Jellicoe’s battle fleet, 24 battleships in close columns, steering south', 24, 4, 7),
        s.unit(GB, 5, 0, 1.9, 180, 'evan-thomas', 'Evan-Thomas’s three fast battleships, at the rear of the battle fleet', 3, 1, 4.2),
        s.unit(GB, 10.2, 0, 3, 180, 'british-destroyers', 'The British destroyers, about 9 km behind the battle fleet', 14, 2, 9),
        s.unit(GB, -5, -12.6, 5.6, 180, 'beatty', 'Beatty with six battlecruisers, to the west of the battle fleet', 6, 3, 2.8),
        s.unit(DE, 15.6, -9.7, 5.4, 140, 'scheer', 'Scheer with nine modern battleships, now in front', 9, 3, 3.6),
        s.unit(DE, 20.3, -13.7, 5.4, 140, 'scheer-van', 'Seven modern battleships, the old van, now second in the line', 7, 3, 3.6),
        s.unit(DE, 24.4, -17.1, 3.7, 140, 'old-battleships', 'The six older battleships, the Pommern among them', 6, 2, 3.6),
        s.unit(DE, 27.8, -19.9, 3.7, 140, 'hipper', 'Hipper’s four damaged battlecruisers, last in the line', 4, 2, 2.4),
      ],
      arrows: [
        s.arrow(DE, [[12.6, -6.8], [11, -1.5], [8, 5.5], [2, 12.5], [-5, 16.5], [-13, 20]], 'scheer-home', 'Scheer crosses behind the British and makes for Horns Reef, there by 3:30 a.m. on 1 June', undefined, W),
        s.arrow(GB, [[-4.6, 0], [-8.5, -0.1], [-13, -0.3]], 'jellicoe-south', 'Jellicoe holds on south to meet Scheer at daylight', undefined, W),
        s.arrow(GB, [[-8.6, -12.6], [-10.8, -12.7], [-13.4, -12.8]], 'beatty-south', 'Beatty steers south too', undefined, W),
      ],
      clashes: [s.clash(11.8, -4.4, 2400), s.clash(8.5, 4.6, 2400)],
    },
    markers: {
      [`${M}-jellicoe`]: s.mark(0, 8.6, 'user', GB, 'John Jellicoe', 'Steers south in the dark', 3),
      [`${M}-destroyers`]: s.mark(17.2, 4, 'swords', GB, 'British destroyers', 'Fight the German line from 11:30', 2),
      [`${M}-scheer`]: s.mark(21.8, -4.3, 'user', DE, 'Reinhard Scheer', 'Orders the shortest way home', 3),
    },
  });
}

console.log('jutland-1916: wrote 3 pages');
