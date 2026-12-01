import test from 'node:test';
import assert from 'node:assert/strict';
import { OSAKA_REFERENCES as places, REFERENCE_CATEGORIES } from '../src/data/osakaReferences.js';
import { matchReference, filterReferences, referenceMatchesItem, referencePreset } from '../src/utils/references.js';

const find = (id) => places.find((place) => place.id === id);
const itinerary = [
  { day: 0, category: '景點', title: 'Animate 大阪日本橋', time: '16:50' },
  { day: 1, category: '景點', title: '日本環球影城入園' },
  { day: 3, category: '景點', title: '大阪中之島美術館', time: '12:00' },
  { day: 3, category: '景點', title: '前往梅田夜景' },
  { day: 4, category: '交通', title: '南海 rapi:t 難波前往關西機場' },
  { day: 4, category: '住宿', title: '心齋橋飯店退房', place: '心齋橋' }
];

test('reference guide supplies ten complete unique places per category with direct source links', () => {
  assert.equal(new Set(places.map((place) => place.id)).size, 40);
  for (const type of REFERENCE_CATEGORIES) assert.equal(places.filter((place) => place.type === type.id).length, 10);
  for (const place of places) {
    for (const field of ['title', 'local', 'highlight', 'pick', 'budget', 'duration', 'plan', 'caution']) assert.ok(place[field], `${place.id}: ${field}`);
    assert.equal(new URL(place.source).protocol, 'https:');
  }
});

test('recommendations follow current itinerary edits and distinguish candidates from scheduled stops', () => {
  assert.deepEqual(matchReference(find('animate'), itinerary, 5).scheduledDays, [0]);
  assert.deepEqual(matchReference(find('nintendo'), itinerary, 5).days, [3]);
  const moved = itinerary.map((item) => item.title === '大阪中之島美術館' ? { ...item, day: 2 } : item);
  assert.deepEqual(matchReference(find('nmao'), moved, 5).days, [2]);
  assert.deepEqual(matchReference(find('nmao'), moved, 5).scheduledDays, []);
  const detour = matchReference(find('fujita'), itinerary, 5);
  assert.equal(detour.proposed, true);
  assert.deepEqual(detour.days, [2]);
  assert.deepEqual(matchReference(find('fujita'), itinerary.filter((item) => item.day < 2), 2).days, []);
});

test('USJ and airport days do not gain city shopping candidates from transfers or hotel names', () => {
  for (const day of ['1', '4']) assert.equal(filterReferences(places, { day }, itinerary, 5).length, 0);
  assert.ok(filterReferences(places, { day: '0', type: 'acgn' }, itinerary, 5).every((place) => place.area === 'nipponbashi'));
});

test('filters compose, DX stays distinct, and adding a recommendation retains source and map destination', () => {
  const result = filterReferences(places, { type: 'coffee', query: 'Ｍｅｌ', savedOnly: true, savedIds: new Set(['mel']) }, itinerary, 5);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'mel');
  assert.equal(referenceMatchesItem(find('pokemon-osaka'), { title: 'Pokémon Center OSAKA DX' }), false);
  assert.equal(referenceMatchesItem(find('pokemon-dx'), { title: 'Pokémon Center OSAKA DX' }), true);
  const preset = referencePreset(find('mel'), 2);
  assert.equal(preset.day, 2);
  assert.equal(preset.category, '餐廳');
  assert.equal(preset.place, find('mel').local);
  assert.deepEqual(preset.links, [find('mel').source]);
  assert.ok(preset.note.includes('預算估計'));
});
