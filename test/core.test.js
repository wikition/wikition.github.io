import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, buildList, outfits, defaultTrip, emptyState, cleanState, cleanNights, encodeShare, decodeShare, SECTIONS, ACTIVITIES, WEATHER, TRANSPORT, LAUNDRY } from '../core.js';
const items = (o) => Object.fromEntries(generate({ ...defaultTrip(), ...o }).map((i) => [i.id, i]));

test('clothes scale with days and stop at wash day', () => {
  assert.equal(outfits(5, 0), 6); assert.equal(outfits(20, 7), 8); assert.equal(outfits(2, 7), 3); assert.equal(outfits(0, 0), 1);
  assert.equal(items({ nights: 5 }).underwear.qty, 7); assert.equal(items({ nights: 20, laundry: 3 }).underwear.qty, 5);
  assert.equal(items({ nights: 5 }).bottoms.qty, 2);
});
test('a day trip has no overnight things', () => {
  const i = items({ nights: 0 });
  for (const k of ['sleep', 'teeth', 'laundry-bag', 'mail']) assert.equal(i[k], undefined);
  assert.equal(i.tops.qty, 1); assert.equal(i.underwear.qty, 1);
});
test('medicine always covers the trip plus two days, whatever the laundry', () => assert.equal(items({ nights: 13, laundry: 3 }).medicine.qty, 16));
test('work and other tops add up to the outfits needed', () => {
  for (let n = 0; n < 40; n++) { const i = items({ nights: n, activities: ['work'] }); assert.equal((i.tops?.qty || 0) + i['work-tops'].qty, n + 1); }
});
test('weather, activities and transport add the right things', () => {
  assert.ok(items({ weather: ['cold', 'rain'] }).coat && items({ weather: ['rain'] }).umbrella && !items({ weather: ['hot'] }).coat);
  assert.ok(items({ activities: ['camp'] }).tent); assert.ok(items({ transport: 'car' }).license);
  const abroad = items({ abroad: true }); assert.ok(abroad.visa && abroad.adapter && abroad.id.name === 'Passport');
  assert.equal(items({}).visa, undefined);
  assert.match(items({ transport: 'plane' }).bags.why, /airline/);
});
test('every combination gives unique ids, known sections and whole positive amounts', () => {
  for (const nights of [0, 1, 7, 365]) for (const transport of Object.keys(TRANSPORT)) for (const laundry of Object.keys(LAUNDRY).map(Number)) for (const abroad of [true, false]) {
    const g = generate({ nights, transport, laundry, abroad, weather: Object.keys(WEATHER), activities: Object.keys(ACTIVITIES) });
    assert.equal(new Set(g.map((i) => i.id)).size, g.length);
    for (const i of g) assert.ok(SECTIONS.includes(i.section) && Number.isInteger(i.qty) && i.qty > 0, i.id);
  }
});
test('edits, removals and additions survive a change of trip', () => {
  const s = { ...emptyState(), edits: { socks: { qty: 2 }, tops: { name: 'Band shirts' } }, removed: ['umbrella'], added: [{ id: 'x1', section: 'Other', name: 'Kite', qty: 1 }], ticked: ['x1'] };
  s.trip.weather = ['rain']; s.trip.nights = 9;
  const all = buildList(s).flatMap((x) => x.items), by = Object.fromEntries(all.map((i) => [i.id, i]));
  assert.equal(by.socks.qty, 2); assert.equal(by.socks.why, 'Suggested 11'); assert.equal(by.tops.name, 'Band shirts'); assert.equal(by.tops.qty, 10);
  assert.equal(by.umbrella, undefined); assert.equal(by.x1.done, true);
});
test('share link round trips without ticks, including other scripts', () => {
  const s = emptyState(); s.trip.name = 'Málaga 東京 🧳'; s.edits = { tops: { name: 'Ünder' } }; s.added = [{ id: 'xa', section: 'Clothes', name: '帽子', qty: 2 }]; s.ticked = ['id'];
  const h = encodeShare(s); assert.match(h, /^[\w-]+$/); assert.deepEqual(decodeShare('#' + h), { ...s, ticked: [] });
});
test('damaged and hostile links are refused or cleaned', () => {
  for (const bad of ['', '#', '#%%%', '#abc', '#' + btoa('null'), '#' + btoa('{}'), '#' + 'a'.repeat(70000)]) assert.throws(() => decodeShare(bad), Error, bad.slice(0, 9));
  const c = cleanState({ trip: { nights: 1e9, weather: ['hot', 'hot', 'toString', 5], activities: 'x', transport: 'constructor', laundry: 'valueOf', abroad: 'yes' }, edits: { a: { qty: -5 }, b: null }, added: [{ id: 'visa', name: 'no' }, { id: 'x1', name: 'ok', section: 'Nope', qty: 'z' }, { id: 'x1', name: 'dup' }], removed: [1, 'ok'] });
  assert.deepEqual(c.trip, { name: '', nights: 365, weather: ['hot'], activities: [], transport: 'plane', abroad: false, laundry: 0 });
  assert.deepEqual(c.edits, { a: { qty: 1 } }); assert.deepEqual(c.added, [{ id: 'x1', section: 'Other', name: 'ok', qty: 1 }]); assert.deepEqual(c.removed, ['ok']);
});
test('nights input is forgiving', () => { assert.equal(cleanNights('', 4), 4); assert.equal(cleanNights('abc', 4), 4); assert.equal(cleanNights('-3'), 0); assert.equal(cleanNights('2.6'), 3); });
