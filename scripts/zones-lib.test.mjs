// The countries of the zone library, scripts/zones-lib.mjs: they are the map engine's, with the ground it joins to
// a neighbour, so a generator has no reason to open the atlas and no name to know that the build would refuse.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';
import { noCountry } from '@openbooknetwork/harita/world';
import { draw } from './zones-lib.mjs';

const turf = createRequire(import.meta.url)('@turf/turf');
// The cosmodrome Kazakhstan leases to Russia, which Natural Earth draws as a country of its own: the one join of the
// engine today. No generator names it, so it is named here alone.
const PART = 'Baikonur', HOST = 'Kazakhstan', COSMODROME = [63.4, 46.0];
const EMPIRE = ['Russia', 'Kazakhstan', 'Uzbekistan'];
// the library reads the story and the packages from the folder it is run in: a book of one story, in a trial folder
const book = fs.mkdtempSync(path.join(os.tmpdir(), 'zones-lib-'));
fs.symlinkSync(path.resolve('node_modules'), path.join(book, 'node_modules'));
fs.writeFileSync(path.join(book, 'package.json'), '{}');
fs.mkdirSync(path.join(book, 'content', 'steppe', 'shared', 'zones'), { recursive: true });
fs.writeFileSync(path.join(book, 'content', 'steppe', 'story.yaml'), `countries: [${EMPIRE.join(', ')}, Mongolia]\n`);
process.chdir(book);
const trial = () => {
  const out = fs.mkdtempSync(path.join(book, 'out-'));
  return { out, z: draw('steppe', { out, manifest: path.join(out, 'ground.yaml') }) };
};
// the ground round the cosmodrome, as one line of the drawer's own
const BOX = [[58, 43], [70, 43], [70, 49], [58, 49], [58, 43.001]];
const steppe = z => z.region(z.est('a box round the cosmodrome, for a test', BOX));

test('a generator draws Russian ground from the names of the library, and the zone holds the cosmodrome', () => {
  const { out, z } = trial();
  assert.ok(EMPIRE.every(n => z.countries().includes(n)));
  assert.ok(!z.countries().includes(PART) && z.countries().length > 200);
  assert.deepEqual(z.countries(), [...z.countries()].sort());
  const land = z.inter(steppe(z), z.union(...EMPIRE.map(n => z.country(n))));
  const props = { family: 'russia', name: 'Russian Empire', clip: EMPIRE };
  z.zone('russia-1914', props, land, { inside: { cosmodrome: COSMODROME } });
  const manifest = z.write();
  assert.equal(manifest.zones['russia-1914'].inside.cosmodrome, 'ok');
  assert.equal(process.exitCode, undefined);
  const file = JSON.parse(fs.readFileSync(path.join(out, 'russia-1914.geojson'), 'utf8'));
  assert.deepEqual(file.properties.clip, EMPIRE);
  assert.ok(turf.booleanPointInPolygon(COSMODROME, file));
  // Kazakhstan alone holds it too, with no hole where the atlas draws one
  assert.ok(turf.booleanPointInPolygon(COSMODROME, z.country(HOST)));
});

test('a joined name is refused as a country and in a clip, with the country to write', () => {
  const { z } = trial(), told = noCountry(PART);
  assert.match(told, new RegExp(`"${HOST}"`));
  assert.throws(() => z.country(PART), { message: `country: ${told}` });
  assert.throws(() => z.border(PART, HOST), { message: `border: ${told}` });
  assert.throws(() => z.zone('steppe-1914', { family: 'russia', name: 'Steppe', clip: [HOST, PART] }, steppe(z)),
    { message: `zone steppe-1914: clip: ${told}` });
  assert.throws(() => z.country('Persia'), /"Persia" is not a country name in Natural Earth/);
});

test('a clip by a country that story.yaml does not list is refused with the line of the build', () => {
  const { z } = trial();
  assert.throws(() => z.zone('east-1914', { family: 'russia', name: 'East', clip: ['Russia', 'China'] }, steppe(z)),
    /^Error: zone east-1914: clip country "China" is not in the countries of content\/steppe\/story\.yaml$/);
  assert.throws(() => z.zone('odd', { family: 'russia', name: 'Odd', clip: 'Russia' }, steppe(z)), /clip is a list/);
});

test('the borders are those of the joined map: none between a joined name and its host', () => {
  const { z } = trial(), pairs = z.borders().map(p => p.join('|'));
  assert.ok(pairs.includes('Kazakhstan|Russia') && pairs.includes('Kazakhstan|Uzbekistan'));
  assert.ok(!pairs.some(p => p.split('|').includes(PART)));
  assert.deepEqual(pairs, [...pairs].sort());
  const runs = z.border('Russia', 'Kazakhstan');
  assert.ok(runs.length >= 1 && runs.every(r => r.length >= 2 && r.every(p => p.length === 2)));
  // a run goes to est as it is, and two countries that do not meet share none
  assert.equal(z.est('the border of today between Kazakhstan and Russia, for a test', runs[0]).points, runs[0]);
  assert.deepEqual(z.border('Russia', 'Uzbekistan'), []);
});
