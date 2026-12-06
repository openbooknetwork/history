// Writes the three phase pages of the battle of Krbava Field, 9 September 1493: page.yaml, markers.yaml. Change
// them here and run it again: `node content/ottoman-bayezid-ii/.plans/krbava-field-1493.mjs` from the repo root.
//
// The plan is .plan/030-the-quiet-years/battles/krbava-field-1493.yaml. The field is the plain of Krbava near
// Udbina, running north-west to south-east between wooded slopes; the Krbava stream runs down it to the north-west
// (Kužić). The ban's army faces north-west, up the field toward the raiders, who come out on its north-west edge;
// the fight moves from south-east to north-west over about a mile (Kužić). So the Croatian right wing, Berislavić,
// stands on the north-east side and the left wing, the Frankopans, on the south-west side, nearest the stream,
// toward which Bernardin's foot flees. The stream is drawn from the ground file beside the plan.
//
// Reconstructions, which no text speaks of: the horse in front of the foot in each group; the reserve behind the
// centre; the way of the hidden horse along the south-west slope; the places of the strung-out foot in the ambush;
// berislavic-foot in the ring of the last phase; the way Bernardin pulls back. The widths of every unit are
// unknown and chosen to read on the map (the plan's front is `unknown`); no text gives them.
//
// Frame: origin at the centre of the ban's line, u up the field to the north-west (bearing 300, the line of the
// stream), w north-east. The ban's army faces u (face 0), the Ottomans face back down it (face 180).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { frame, planWriter } from '@openbooknetwork/harita/plans';

const STORY = fileURLToPath(new URL('..', import.meta.url));
const writePlan = planWriter(STORY);
const SECTION = 'pages/030-the-quiet-years';

const f = frame([15.8015, 44.5455], 300), P = f.p, CRO = f.face(0), OTT = f.face(180);

const unit = (side, type, u, w, width, depth, facing, id, name, extra = {}) => ({ side, type, at: P(u, w), width, depth, facing, id, name, ...extra });
const arrow = (side, pts, width, id, name, style) => ({ side, path: f.path(pts), width, id, name, ...(style ? { style } : {}) });
const mark = (u, w, label, note, color, icon = 'user') => ({ lnglat: P(u, w), icon, color, label, note });

// --- the ground, the same on every phase: the Krbava stream, from the ground file ---
const ground = JSON.parse(fs.readFileSync(path.join(STORY, '.plan/030-the-quiet-years/battles/krbava-field-1493-ground.geojson'), 'utf8'));
const stream = ground.features.find(x => x.properties.name === 'Krbava').geometry.coordinates;
const water = [{ path: stream, width: 40, id: 'krbava-stream', name: 'The Krbava stream' }];

// Names of the units, shared by the phases.
const N = {
  hidden: 'Ottoman horse sent round in hiding, perhaps 3,000',
  mehmed: 'Horse of the sultan’s household under Mehmed Bey; with İsmail Bey’s, 2,000',
  akinci: 'Akıncıs, light raiding horse, sent forward to draw the Croats',
  pasha: 'Ottoman main body under Hadım Yakub Pasha: the horse of Bosnia and of Anatolia; the whole army about 8,000',
  ismail: 'Horse of the sultan’s household under İsmail Bey; with Mehmed Bey’s, 2,000',
  berHorse: 'Horse of the right under Franjo Berislavić, with the Zrinskis and the Blagajs, about 600',
  berFoot: 'Slavonian foot of Franjo Berislavić, about 2,000',
  cetHorse: 'Horse of the centre under Ivan Frankopan of Cetin, about 800',
  cetFoot: 'Foot of the centre under Ivan Frankopan of Cetin; with the foot of the left, about 5,000',
  reserve: 'The ban’s reserve under Emerik Derenčin: about 2,000 hired foot',
  frHorse: 'Horse of the left under Bernardin and Nikola Frankopan, about 600',
  frFoot: 'Foot of the left under Bernardin and Nikola Frankopan; with the foot of the centre, about 5,000',
};

const SOURCES = {
  kuzic: "Krešimir Kužić, 'Bitka na Krbavskom polju', 2014",
  kekez: 'Hrvoje Kekez, Review of Croatian History 14, 2018',
  hammer: 'Hammer-Purgstall, Geschichte des osmanischen Reiches, vol. II',
  iorga: 'Nicolae Iorga, Geschichte des osmanischen Reiches, vol. II',
};
const q = s => JSON.stringify(s);
function page(dir, title, sources) {
  const file = path.join(STORY, SECTION, dir, 'page.yaml');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [
    '# Written by content/ottoman-bayezid-ii/.plans/krbava-field-1493.mjs. Change it there and run it again.',
    `title: ${q(title)}`, 'date: "9 September 1493"', 'when: 1493-09-09', 'zones: []', 'routes: []', 'sources:',
    ...sources.map(s => `  - ${q(SOURCES[s])}`), '',
  ].join('\n'));
  return `${SECTION}/${dir}`;
}

// Each phase is framed tight to its own fight, so that the units stand apart on a phone.
// --- 1. the feint: the akıncıs draw the Croatian horse up the field, away from its foot ---
writePlan(page('021-krbava-the-feint', 'Krbava Field: the feint', ['kuzic', 'iorga', 'hammer']), {
  bbox: f.box([[-850, -1850], [2750, 1200]], 0),
  emblem: {
    water,
    units: [
      unit('ottomans', 'cavalry', -600, -900, 550, 170, CRO, 'hidden-horse', N.hidden),
      unit('ottomans', 'cavalry', 2250, -850, 400, 160, OTT, 'mehmed-bey-horse', N.mehmed),
      unit('ottomans', 'cavalry', 1700, 150, 400, 150, OTT, 'akinci-screen', N.akinci),
      unit('ottomans', 'cavalry', 2300, 0, 800, 220, OTT, 'pasha-main', N.pasha),
      unit('ottomans', 'cavalry', 2250, 850, 400, 160, OTT, 'ismail-bey-horse', N.ismail),
      unit('croatia', 'cavalry', 1250, 650, 300, 150, CRO, 'berislavic-horse', N.berHorse),
      unit('croatia', 'infantry', 0, 650, 480, 160, CRO, 'berislavic-foot', N.berFoot),
      unit('croatia', 'cavalry', 1300, 0, 350, 150, CRO, 'cetin-horse', N.cetHorse),
      unit('croatia', 'infantry', 350, 0, 450, 170, CRO, 'cetin-foot', N.cetFoot),
      unit('croatia', 'infantry', -400, 0, 400, 160, CRO, 'ban-reserve', N.reserve),
      unit('croatia', 'cavalry', 1200, -650, 300, 150, CRO, 'frankopan-horse', N.frHorse),
      unit('croatia', 'infantry', 400, -650, 450, 170, CRO, 'frankopan-foot', N.frFoot),
    ],
    arrows: [
      arrow('ottomans', [[1700, -1650], [900, -1800], [0, -1750], [-500, -1200]], 90, 'hidden-horse-round', 'The hidden horse goes round the ban’s army and waits behind its left'),
      arrow('ottomans', [[850, 250], [1300, 400], [1600, 250]], 80, 'akinci-flight', 'The akıncıs strike the Croatian front and flee back as planned', 'dashed'),
      arrow('croatia', [[250, 700], [700, 800], [1100, 720]], 80, 'croatian-horse-pursuit', 'Most of the Croatian horse rides after the akıncıs in broken order'),
      arrow('croatia', [[100, -650], [220, -600], [300, -650]], 60, 'left-foot-follows', 'The foot of the left tries to follow the horse'),
    ],
  },
  markers: {
    'krbava-the-feint-yakub': mark(2650, 450, 'Hadım Yakub Pasha', 'The main body, still unseen', 'ottomans'),
    'krbava-the-feint-berislavic': mark(1250, 1050, 'Berislavić', 'His horse leads the chase', 'croatia'),
    'krbava-the-feint-cetin': mark(950, 300, 'Ivan Frankopan of Cetin', 'His horse follows', 'croatia'),
    'krbava-the-feint-frankopans': mark(1200, -1050, 'Bernardin and Nikola', 'Their horse follows', 'croatia'),
    'krbava-the-feint-derencin': mark(-650, 350, 'Emerik Derenčin', 'The ban, with his reserve', 'croatia'),
  },
});

// --- 2. the ambush: the hidden horse strikes the left from behind, the main body the horse in the middle ---
writePlan(page('022-krbava-the-ambush', 'Krbava Field: the ambush', ['kuzic']), {
  bbox: f.box([[-850, -1500], [2000, 2150]], 0),
  emblem: {
    water,
    units: [
      unit('ottomans', 'cavalry', 300, -650, 550, 170, CRO, 'hidden-horse', N.hidden),
      unit('ottomans', 'cavalry', 1500, -1000, 400, 160, OTT, 'mehmed-bey-horse', N.mehmed),
      unit('ottomans', 'cavalry', 1750, 1350, 350, 150, f.face(135), 'akinci-screen', N.akinci + '; they open out for the main body'),
      unit('ottomans', 'cavalry', 1200, 0, 800, 220, OTT, 'pasha-main', N.pasha),
      unit('ottomans', 'cavalry', 1500, 950, 400, 160, OTT, 'ismail-bey-horse', N.ismail),
      unit('croatia', 'cavalry', 800, 1700, 250, 150, f.face(30), 'berislavic-horse', 'Franjo Berislavić leaves the field by the wooded slope'),
      unit('croatia', 'infantry', 0, 650, 480, 160, CRO, 'berislavic-foot', N.berFoot + ', left without horse'),
      unit('croatia', 'cavalry', 900, 50, 350, 150, CRO, 'cetin-horse', N.cetHorse + ': many fall to the first lance blow'),
      unit('croatia', 'infantry', 450, 0, 450, 170, CRO, 'cetin-foot', N.cetFoot),
      unit('croatia', 'infantry', -400, 0, 400, 160, CRO, 'ban-reserve', N.reserve),
      unit('croatia', 'cavalry', -350, -450, 200, 150, f.face(150), 'frankopan-horse', 'Bernardin Frankopan with the few survivors of his band'),
      unit('croatia', 'infantry', 0, -1180, 340, 150, f.face(210), 'frankopan-foot', 'Foot of the left under Bernardin and Nikola Frankopan, destroyed as it flees'),
    ],
    arrows: [
      arrow('ottomans', [[-600, -900], [-250, -800], [150, -700]], 100, 'hidden-horse-strike', 'On the trumpet the hidden horse strikes the left wing from behind'),
      arrow('ottomans', [[1950, -150], [1600, -200], [1320, -100]], 110, 'pasha-charge', 'The main body charges the Croatian horse in the middle of the field and rides on into the foot'),
      arrow('ottomans', [[1800, 450], [1780, 850], [1760, 1180]], 70, 'akinci-open', 'The akıncıs open out', 'dashed'),
      arrow('croatia', [[1150, 850], [1050, 1350], [880, 1600]], 70, 'berislavic-escape', 'Berislavić gets away up the wooded slope', 'dashed'),
      arrow('croatia', [[350, -800], [220, -980], [100, -1080]], 70, 'left-foot-flight', 'The foot of the left flees toward the Krbava stream', 'dashed'),
    ],
    clashes: [{ at: P(1035, 25), size: 200 }, { at: P(400, -650), size: 180 }],
  },
  markers: {
    'krbava-the-ambush-yakub': mark(1600, -450, 'Hadım Yakub Pasha', 'Orders the attack by trumpet', 'ottomans'),
    'krbava-the-ambush-bernardin': mark(-700, -450, 'Bernardin Frankopan', 'Pulls back with a few men', 'croatia'),
    'krbava-the-ambush-berislavic': mark(650, 2000, 'Berislavić', 'Leaves the field', 'croatia'),
    'krbava-the-ambush-cetin': mark(650, 420, 'Ivan Frankopan of Cetin', 'His horse is beaten', 'croatia'),
  },
});

// --- 3. the encirclement: the ring closes on the foot, the ban is taken or falls and the rest give themselves up ---
writePlan(page('023-krbava-the-encirclement', 'Krbava Field: the encirclement', ['kuzic', 'kekez', 'hammer', 'iorga']), {
  bbox: f.box([[350, -1450], [2350, 1450]], 0),
  emblem: {
    water,
    units: [
      unit('ottomans', 'cavalry', 500, 0, 700, 180, CRO, 'hidden-horse', N.hidden),
      unit('ottomans', 'cavalry', 1100, -950, 450, 170, f.face(90), 'mehmed-bey-horse', N.mehmed),
      unit('ottomans', 'cavalry', 2000, 0, 800, 220, OTT, 'pasha-main', N.pasha),
      unit('ottomans', 'cavalry', 1100, 1000, 450, 170, f.face(270), 'ismail-bey-horse', N.ismail),
      unit('croatia', 'infantry', 1500, 0, 400, 160, CRO, 'ban-reserve', 'What is left of the ban’s reserve, with Emerik Derenčin'),
      unit('croatia', 'infantry', 1050, -300, 380, 170, CRO, 'cetin-foot', 'Foot of the centre under Ivan Frankopan of Cetin, which fights hardest'),
      unit('croatia', 'infantry', 1050, 350, 340, 160, CRO, 'berislavic-foot', N.berFoot + ', caught in the ring'),
    ],
    arrows: [
      arrow('croatia', [[1590, 0], [1680, 0], [1780, 0]], 90, 'ban-push', 'The ban’s men put their weight on the Ottoman main body'),
      arrow('ottomans', [[650, -1350], [950, -1300], [1100, -700]], 90, 'mehmed-strike', 'Mehmed Bey’s horse strikes the rear and the flank again and again'),
      arrow('ottomans', [[650, 1400], [950, 1350], [1100, 750]], 90, 'ismail-strike', 'İsmail Bey’s horse strikes the other flank again and again'),
    ],
    clashes: [{ at: P(1790, 0), size: 180 }, { at: P(1050, -680), size: 160 }, { at: P(1050, 640), size: 160 }],
  },
  markers: {
    'krbava-the-encirclement-yakub': mark(2250, 550, 'Hadım Yakub Pasha', 'The ban’s men strike at him', 'ottomans'),
    'krbava-the-encirclement-mehmed': mark(750, -1250, 'Mehmed Bey', 'Strikes the rear and flank', 'ottomans'),
    'krbava-the-encirclement-ismail': mark(750, 1300, 'İsmail Bey', 'Strikes the other flank', 'ottomans'),
    'krbava-the-encirclement-derencin': mark(1550, 450, 'Emerik Derenčin', 'Taken; his army gives up', 'croatia'),
    'krbava-the-encirclement-cetin': mark(800, -400, 'Ivan Frankopan of Cetin', 'Fights to the end', 'croatia'),
  },
});

const local = ([lon, lat]) => {   // rough local [u, w] of a point, to check the stream against the field
  const [x0, y0] = P(0, 0), dx = (lon - x0) * 111320 * Math.cos(y0 * Math.PI / 180), dy = (lat - y0) * 110540;
  const b = 300 * Math.PI / 180;
  return [Math.round(dx * Math.sin(b) + dy * Math.cos(b)), Math.round(dx * Math.cos(b) - dy * Math.sin(b))];
};
console.log('krbava-field-1493: centre', JSON.stringify(P(0, 0)));
console.log('stream in u,w near the field:', JSON.stringify(stream.map(local).filter(([u]) => u > -1500 && u < 3400)));
