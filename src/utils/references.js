import { REFERENCE_AREAS, REFERENCE_CATEGORIES } from '../data/osakaReferences.js';

export const referenceText = (value) => String(value || '').normalize('NFKC').toLowerCase().replace(/[\s・·／/\-－()（）]/g, '');
const itemText = (item) => `${item.title || ''} ${item.place || ''}`;
const travelOnly = (item) => item.category === '住宿' || /機場|空港|rapi:?t|飯店|ホテル|哈頓|退房|入住/i.test(item.title || '');

export function referenceMatchesItem(reference, item) {
  if (item.referenceId === reference.id) return true;
  const title = referenceText(itemText(item));
  // The Osaka and Osaka DX Pokémon Centers are separate stores.
  if (reference.id === 'pokemon-osaka' && title.includes('dx')) return false;
  return [reference.title, reference.local, ...(reference.aliases || [])]
    .some((alias) => title.includes(referenceText(alias)));
}

/** Derive recommendations from live trip data; proposals never claim to be scheduled. */
export function matchReference(reference, items, days) {
  const withinTrip = items.filter((item) => Number.isInteger(item.day) && item.day >= 0 && item.day < days);
  const scheduled = withinTrip.filter((item) => referenceMatchesItem(reference, item));
  const scheduledDays = [...new Set(scheduled.map((item) => item.day))].sort((a, b) => a - b);
  const area = REFERENCE_AREAS.find((area) => area.id === reference.area);
  const routeDays = [...new Set(withinTrip.filter((item) => !travelOnly(item) && area?.keywords.some((word) =>
    referenceText(itemText(item)).includes(referenceText(word)))).map((item) => item.day))];
  const matchedDays = [...new Set([...scheduledDays, ...routeDays])].sort((a, b) => a - b);
  const openDay = Array.from({ length: days }, (_, day) => day).find((day) => !withinTrip.some((item) => item.day === day));
  return { scheduled, scheduledDays, days: matchedDays.length ? matchedDays : openDay === undefined ? [] : [openDay],
    proposed: !matchedDays.length, day: scheduledDays[0] ?? matchedDays[0] ?? openDay ?? null };
}

export function referenceNote(reference) {
  const area = REFERENCE_AREAS.find((area) => area.id === reference.area);
  return [reference.highlight, `區域：${area?.label || ''}`, `推薦：${reference.pick}`, `停留估計：${reference.duration}`,
    `預算估計：${reference.budget}`, `行程搭配建議（依原訂 12/21–25 路線）：${reference.plan}`, `行前確認：${reference.caution}`].join('\n');
}

export function referencePreset(reference, day) {
  return { ...(day === null ? {} : { day }), title: reference.title, place: reference.local,
    category: REFERENCE_CATEGORIES.find((category) => category.id === reference.type).category,
    time: '', note: referenceNote(reference), links: [reference.source], referenceId: reference.id };
}

export function filterReferences(references, { type = 'all', area = 'all', day = 'all', query = '', savedOnly = false, savedIds = new Set() }, items, days) {
  const needle = referenceText(query.trim());
  return references.map((reference) => ({ ...reference, match: matchReference(reference, items, days) })).filter((reference) =>
    (type === 'all' || reference.type === type) && (area === 'all' || reference.area === area) &&
    (day === 'all' || reference.match.days.includes(Number(day))) && (!savedOnly || savedIds.has(reference.id)) &&
    (!needle || referenceText([reference.title, reference.local, reference.highlight, reference.pick, reference.plan,
      REFERENCE_AREAS.find((area) => area.id === reference.area)?.label].join(' ')).includes(needle)));
}
