// Writes the three phase pages of the battle of Warsaw, 13–25 August 1920: page.yaml and markers.yaml. Change them
// here and run it again: `node content/ww1-peace-1918-1923/.plans/warsaw-1920.mjs` from the repo root.
//
// The plan is .plan/050-warsaw/battles/warsaw-1920.yaml. Each block stands where the plan has its phase open, and the
// arrows are what it does from there. The rivers are read from the plan's ground file and thinned to the frame.
//
// Places, [lng, lat], from the coordinates of each place's English Wikipedia article, fetched 29 December 2026; Warsaw,
// Modlin and Brest-Litovsk are those of pages050.mjs.
//
// Reconstructions, which no text speaks of: the width and depth of every unit and river, all unknown and chosen to
// read on the map; the exact place of each block between the places the claims name; the courses of the arrows; the
// Soviet unit at Ossów; the Soviet divisions that leave Radzymin on 15 August, drawn as one arrow; and the armies that
// reach each part of the lines of 17 and 20 August.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/050-warsaw';

const P = {
  warsaw: [21.01, 52.23], radzymin: [21.1833, 52.4167], ossow: [21.2167, 52.3], modlin: [20.68, 52.43],
  nasielsk: [20.8125, 52.5867], plock: [19.7, 52.55], wloclawek: [19.0681, 52.6592],
  wlodawa: [23.55, 51.55], brest: [23.69, 52.1], lomza: [22.0731, 53.1764],
};

// A marker whose note would cover a block or an arrow has its label alone: the text tells its event.
const unit = (side, type, at, width, depth, facing, id, name) => ({ side, type, at, width, depth, facing, id, name });
const pl = (...a) => unit('poland', 'infantry', ...a);
const so = (...a) => unit('soviet', 'infantry', ...a);
const arrow = (side, path, width, id, name, style) => ({ side, path, width, id, name, ...(style ? { style } : {}) });
const mark = (lnglat, label, note, color, icon = 'map-pin') => ({ lnglat, icon, color, label, ...(note ? { note } : {}) });

// --- the rivers: the long courses of the ground file, thinned to `tol` degrees ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/050-warsaw/battles/warsaw-1920-ground.geojson'), 'utf8'));
const RIVERS = [[/^Wisła/, 'vistula', 'The Vistula', 1], [/^Nar/, 'narew', 'The Narew', 0.6], [/^Bug/, 'bug', 'The Bug', 0.6],
  [/^Wkra/, 'wkra', 'The Wkra', 0.45], [/^Wieprz/, 'wieprz', 'The Wieprz', 0.45]];
function thin(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1e-9;
  let far = 0, k = 0;
  pts.forEach((p, i) => {
    const d = Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len;
    if (d > far) [far, k] = [d, i];
  });
  return far <= tol ? [a, b] : [...thin(pts.slice(0, k + 1), tol).slice(0, -1), ...thin(pts.slice(k), tol)];
}
function rivers([w, s, e, n], width, tol, ids) {
  // a tall or a wide screen shows land well outside the bbox, so the rivers run on past it
  const near = ([x, y]) => x > w - 1 && x < e + 1 && y > s - 1 && y < n + 1;
  const out = [];
  for (const f of ground.features) {
    const river = RIVERS.find(([re, id]) => ids.includes(id) && re.test(f.properties.name));
    if (!river || f.geometry.type !== 'LineString' || !(f.properties.km >= 20)) continue;
    const pts = f.geometry.coordinates, first = pts.findIndex(near), last = pts.findLastIndex(near);
    if (last - first < 1) continue;
    out.push({ path: thin(pts.slice(first, last + 1), tol), width: Math.round(width * river[3]), id: river[1], name: river[2] });
  }
  return out;
}

const SOURCES = {
  radzymin: 'Wikipedia, "Battle of Radzymin (1920)".',
  wiki: 'Wikipedia, "Battle of Warsaw (1920)".',
  war: 'Wikipedia, "Polish–Soviet War".',
  dabernon: "Viscount D'Abernon, The Eighteenth Decisive Battle of the World: Warsaw, 1920 (1931).",
  worrell: 'Harold H. Worrell, The Battle of Warsaw, 1920: Impact on Operational Thought (1994).',
  ipn: 'Mirosław Szumiło, "Battle of Warsaw, 1920", Institute of National Remembrance.',
  online: '"Polish-Soviet War 1920–1921", in 1914-1918-online. International Encyclopedia of the First World War.',
};
const q = s => JSON.stringify(s);
function page(dir, title, date, when, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ww1-peace-1918-1923/.plans/warsaw-1920.mjs. Change it there and run it again.',
    `title: ${q(title)}`, `date: ${q(date)}`, `when: ${when}`, 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// --- 1. Radzymin, 13–16 August: the line of the bridgehead on the afternoon of the 13th, and the fight for the town ---
const near = [20.95, 52.16, 21.5, 52.55];
writePlan(page('080-warsaw-radzymin', 'Radzymin Lost and Retaken', '13 – 16 August 1920', '1920-08-13',
  ['radzymin', 'dabernon', 'ipn', 'wiki']), {
  bbox: near,
  emblem: {
    water: rivers(near, 500, 0.004, ['vistula', 'narew', 'bug']),
    units: [
      pl([21.232, 52.402], 5500, 1500, 70, 'polish-11th-division', 'Polish 11th Division, in the north of the bridgehead'),
      pl([21.29, 52.286], 4500, 1500, 80, 'polish-8th-division', 'Polish 8th Division'),
      pl([21.262, 52.212], 8500, 1500, 115, 'polish-15th-division', 'Polish 15th Division, down to the Vistula'),
      pl([21.15, 52.335], 4500, 1500, 45, 'lithuanian-belarusian-division', 'Lithuanian-Belarusian Division, in reserve behind the line'),
      pl([21.045, 52.425], 4000, 1500, 60, 'polish-10th-division', 'Polish 10th Division, which comes in on 15 August'),
      so([21.262, 52.489], 4500, 1500, 225, 'soviet-27th-division', 'Soviet 27th Rifle Division'),
      so([21.325, 52.44], 4500, 1500, 250, 'soviet-21st-division', 'Soviet 21st Rifle Division'),
      so([21.415, 52.318], 9000, 1900, 265, 'soviet-16th-army', 'Soviet 16th Army, before Warsaw'),
    ],
    arrows: [
      arrow('soviet', [[21.25, 52.478], [21.222, 52.452], [21.197, 52.427]], 380, 'soviet-27th-attack', 'The Soviet 27th Division attacks Radzymin, 13 August'),
      arrow('soviet', [[21.308, 52.436], [21.25, 52.427], [21.203, 52.42]], 380, 'soviet-21st-attack', 'The Soviet 21st Division attacks Radzymin, 13 August'),
      arrow('poland', [[21.222, 52.377], [21.17, 52.371], [21.115, 52.376]], 330, 'polish-11th-retreat', 'The Polish 11th Division falls back to the old trenches, 13 August', 'dashed'),
      arrow('poland', [[21.145, 52.347], [21.148, 52.38], [21.17, 52.407]], 330, 'lithuanian-belarusian-14-august', 'The Lithuanian-Belarusian Division takes Radzymin back, 14 August'),
      arrow('soviet', [[21.18, 52.43], [21.15, 52.426], [21.11, 52.405]], 330, 'soviet-27th-return', 'The Soviet 27th Division takes Radzymin again and breaks the second line, 14 August'),
      arrow('soviet', [[21.395, 52.32], [21.3, 52.322], [21.232, 52.306]], 380, 'soviet-attack-ossow', 'The Soviet attack at Ossów, 14 August'),
      arrow('poland', [[21.06, 52.44], [21.12, 52.466], [21.2, 52.456]], 330, 'polish-10th-march', 'The Polish 10th Division goes round the town on the north, 15 August'),
      arrow('poland', [[21.172, 52.342], [21.2, 52.37], [21.191, 52.404]], 330, 'lithuanian-belarusian-15-august', 'The Lithuanian-Belarusian Division comes from the south, 15 August'),
      arrow('soviet', [[21.205, 52.411], [21.27, 52.398], [21.35, 52.402]], 330, 'soviet-withdrawal', 'The Soviets leave the town for the east, 15 August', 'dashed'),
    ],
    clashes: [{ at: [21.232, 52.306], size: 1200 }],
  },
  markers: {
    'warsaw-radzymin-warsaw': mark(P.warsaw, 'Warsaw', 'The capital, behind the bridgehead', 'poland', 'shield'),
    'warsaw-radzymin-town': mark(P.radzymin, 'Radzymin', '', 'poland', 'swords'),
    'warsaw-radzymin-ossow': mark(P.ossow, 'Ossów', 'Hard fighting, 14 August', 'poland'),
    'warsaw-radzymin-latinik': mark([21.12, 52.275], 'Franciszek Latinik', 'Commands the Polish 1st Army in the bridgehead', 'poland', 'user'),
  },
});

// --- 2. over the Wkra, 14–18 August: the 5th Army strikes, and the Soviet 4th Army in the west does not ---
const north = [18.95, 52.32, 21.2, 52.95];
writePlan(page('090-warsaw-the-wkra', 'Over the Wkra', '14 – 18 August 1920', '1920-08-14',
  ['dabernon', 'wiki', 'worrell', 'online']), {
  bbox: north,
  emblem: {
    water: rivers(north, 1500, 0.003, ['vistula', 'narew', 'bug', 'wkra']),
    units: [
      pl([20.545, 52.495], 12000, 4500, 45, 'polish-5th-army', 'Polish 5th Army under Władysław Sikorski'),
      so([20.72, 52.71], 12000, 4500, 215, 'soviet-15th-army', 'Soviet 15th Army'),
      so([20.95, 52.55], 11000, 4500, 250, 'soviet-3rd-army', 'Soviet 3rd Army'),
      so([19.27, 52.72], 7000, 3800, 250, 'soviet-4th-army', 'Soviet 4th Army, scattered between Włocławek and Płock'),
      so([19.47, 52.685], 7000, 3800, 230, 'soviet-4th-army', 'Soviet 4th Army, scattered between Włocławek and Płock'),
      so([19.68, 52.655], 7000, 3800, 210, 'soviet-4th-army', 'Soviet 4th Army, scattered between Włocławek and Płock'),
      unit('soviet', 'cavalry', [19.2, 52.84], 8000, 3800, 230, 'soviet-cavalry-corps', 'Soviet cavalry corps, on its way to the lower Vistula'),
    ],
    arrows: [
      arrow('poland', [[20.6, 52.525], [20.69, 52.575], [20.785, 52.586]], 1300, 'polish-5th-attack', 'The Polish 5th Army attacks over the Wkra, towards Nasielsk'),
      arrow('soviet', [[20.79, 52.735], [20.9, 52.755], [21.03, 52.74]], 1100, 'soviet-15th-retreat', 'The Soviet 15th Army is pushed slowly back', 'dashed'),
      arrow('soviet', [[20.99, 52.57], [21.04, 52.605], [21.1, 52.65]], 1100, 'soviet-3rd-retreat', 'The Soviet 3rd Army is pushed slowly back', 'dashed'),
      arrow('soviet', [[20.2, 52.8], [20.0, 52.775], [19.78, 52.715]], 1100, 'soviet-4th-march', 'The Soviet 4th Army has gone on to the west'),
      arrow('soviet', [[19.16, 52.81], [19.11, 52.76], [19.085, 52.69]], 1100, 'soviet-cavalry-march', 'The Soviet cavalry corps goes on towards the lower Vistula'),
    ],
    clashes: [{ at: [20.75, 52.62], size: 3500 }],
  },
  markers: {
    'warsaw-the-wkra-modlin': mark(P.modlin, 'Modlin', 'The fortress from which the 5th Army attacks', 'poland', 'castle'),
    'warsaw-the-wkra-nasielsk': mark(P.nasielsk, 'Nasielsk', 'Fight until 15 August', 'poland', 'swords'),
    'warsaw-the-wkra-plock': mark(P.plock, 'Płock', 'The Soviet 4th Army is scattered from here to Włocławek', 'soviet'),
    'warsaw-the-wkra-wloclawek': mark(P.wloclawek, 'Włocławek', 'On the lower Vistula', 'soviet'),
    'warsaw-the-wkra-sikorski': mark([20.42, 52.43], 'Władysław Sikorski', 'Commands the Polish 5th Army', 'poland', 'user'),
  },
});

// --- 3. the blow from the Wieprz, 16–25 August: from the dawn of the attack to the Soviet retreat ---
const wide = [19.0, 51.2, 23.95, 53.75];
writePlan(page('100-warsaw-the-wieprz', 'The Blow from the Wieprz', '16 – 25 August 1920', '1920-08-16',
  ['dabernon', 'worrell', 'ipn', 'online', 'wiki', 'war']), {
  bbox: wide,
  emblem: {
    water: rivers(wide, 2600, 0.02, ['vistula', 'narew', 'bug', 'wkra', 'wieprz']),
    units: [
      pl([22.08, 51.45], 20000, 8000, 5, 'polish-4th-army', 'Polish 4th Army under Leonard Skierski, led by Józef Piłsudski; about 22,000 rifles with the 3rd Army'),
      pl([22.5, 51.41], 17000, 8000, 15, 'polish-3rd-army', 'Polish 3rd Army under Zygmunt Zieliński, led by Józef Piłsudski; about 22,000 rifles with the 4th Army'),
      pl([21.25, 51.8], 26000, 7500, 60, 'polish-2nd-army', 'Polish 2nd Army on the Vistula, about 16,000 rifles'),
      pl([21.2, 52.32], 20000, 7500, 80, 'polish-1st-army', 'Polish 1st Army under Franciszek Latinik in the bridgehead, about 40,000 rifles and sabres'),
      pl([20.56, 52.51], 18000, 7500, 45, 'polish-5th-army', 'Polish 5th Army under Władysław Sikorski'),
      so([22.38, 51.77], 18000, 7500, 200, 'mozyr-group', 'Mozyr Group: the 57th Infantry Division, about 8,000 men, and other detachments'),
      so([21.52, 52.36], 22000, 7500, 260, 'soviet-16th-army', 'Soviet 16th Army, before Warsaw'),
      so([21.0, 52.63], 17000, 7500, 235, 'soviet-3rd-army', 'Soviet 3rd Army'),
      so([20.73, 52.8], 17000, 7500, 215, 'soviet-15th-army', 'Soviet 15th Army'),
      so([19.52, 52.7], 20000, 7500, 220, 'soviet-4th-army', 'Soviet 4th Army, between Włocławek and Płock'),
      unit('soviet', 'cavalry', [19.3, 52.86], 15000, 7500, 230, 'soviet-cavalry-corps', 'Soviet cavalry corps, with the 4th Army'),
    ],
    arrows: [
      arrow('poland', [[22.02, 51.5], [21.85, 51.8], [21.58, 52.05]], 3000, 'polish-4th-attack', 'The Polish 4th Army attacks north from the Wieprz, 16 and 17 August'),
      arrow('poland', [[22.55, 51.46], [22.95, 51.62], [23.42, 51.57]], 3000, 'polish-3rd-attack', 'The striking force reaches the line from Kołbiel to Włodawa, 17 August'),
      arrow('poland', [[22.1, 52.0], [22.4, 52.35], [22.55, 52.75]], 3000, 'polish-advance-north', 'The Poles go on north to the line of Ostrów and Bielsk, by 20 August'),
      arrow('poland', [[23.42, 51.66], [23.35, 51.9], [23.58, 52.07]], 3000, 'polish-advance-brest', 'The Poles go on to Brest-Litovsk, by 20 August'),
      arrow('poland', [[20.47, 52.59], [20.46, 52.87], [20.82, 53.0]], 3000, 'polish-advance-przasnysz', 'The Poles go north to Przasnysz, by 20 August'),
      arrow('soviet', [[21.62, 52.46], [21.95, 52.74], [22.5, 52.98]], 2600, 'soviet-16th-flight', 'The Soviet 16th Army breaks and flees', 'dashed'),
      arrow('soviet', [[21.1, 52.7], [21.5, 52.88], [22.0, 53.0]], 2600, 'soviet-3rd-retreat', 'The Soviet 3rd Army goes back east, after 18 August', 'dashed'),
      arrow('soviet', [[20.86, 52.88], [21.3, 53.07], [21.82, 53.14]], 2600, 'soviet-15th-retreat', 'The Soviet 15th Army goes back east, after 18 August', 'dashed'),
      arrow('soviet', [[19.66, 52.78], [20.3, 53.12], [21.0, 53.27], [21.4, 53.5]], 2600, 'soviet-4th-retreat', 'The Soviet 4th Army is driven back on 19 August, cut off, and goes over the border into East Prussia', 'dashed'),
    ],
    clashes: [{ at: [22.24, 51.66], size: 7000 }],
  },
  // Kołbiel has no marker: its icon would cover the block of the 2nd Army, and the arrow of the 4th Army ends there.
  markers: {
    'warsaw-the-wieprz-warsaw': mark(P.warsaw, 'Warsaw', '', 'poland', 'shield'),
    'warsaw-the-wieprz-pilsudski': mark([22.28, 51.29], 'Józef Piłsudski', 'Leads the striking force in person', 'poland', 'user'),
    'warsaw-the-wieprz-wlodawa': mark(P.wlodawa, 'Włodawa', 'Reached by the Poles, 17 August 1920', 'poland', 'flag'),
    'warsaw-the-wieprz-brest': mark(P.brest, 'Brest-Litovsk', 'In Polish hands, 20 August 1920', 'poland', 'flag'),
    'warsaw-the-wieprz-lomza': mark(P.lomza, 'Łomża', '', 'poland', 'flag'),
    'warsaw-the-wieprz-east-prussia': mark([20.85, 53.62], 'East Prussia', 'Soviet troops cross the border and are interned', 'germany', 'flag'),
  },
});

console.log('warsaw-1920: wrote three phase pages');
