export const WEATHER = { hot: 'Hot', mild: 'Mild', cold: 'Cold', rain: 'Rain likely' };
export const ACTIVITIES = { swim: 'Beach or swimming', hike: 'Hiking', gym: 'Gym or running', work: 'Work', formal: 'Dressing up', camp: 'Camping', snow: 'Snow sports' };
export const TRANSPORT = { plane: 'Plane', train: 'Train or bus', car: 'Car', ship: 'Ferry or cruise' };
export const LAUNDRY = { 0: 'No laundry', 3: 'Every 3 days', 5: 'Every 5 days', 7: 'Once a week' };
export const SECTIONS = ['Do before you go', 'Do on the day you leave', 'Documents and money', 'Clothes', 'Shoes and outerwear', 'Toiletries and health', 'Electronics', 'Activity gear', 'Other'];
export const LIMITS = { nights: 365, qty: 999, name: 120, added: 200, hash: 60000 };
export const defaultTrip = () => ({ name: '', nights: 5, weather: ['mild'], activities: [], transport: 'plane', abroad: false, laundry: 0 });
export const emptyState = () => ({ trip: defaultTrip(), edits: {}, removed: [], added: [], ticked: [] });

// Days of clothes to carry. With laundry you need enough to reach wash day, plus something to wear while it dries.
export function outfits(nights, laundry) {
  const days = nights + 1;
  return laundry > 0 ? Math.min(days, laundry + 1) : days;
}

export function generate(trip) {
  const { nights, transport, abroad, laundry } = trip, days = nights + 1, sets = outfits(nights, laundry);
  const w = new Set(trip.weather), a = new Set(trip.activities), out = [];
  const span = days === 1 ? '1 day' : `${days} days`, wash = sets < days ? `${span}, washing every ${laundry}` : span;
  const add = (section, id, name, qty = 1, why = '') => out.push({ id, section: SECTIONS[section], name, qty, why });

  if (abroad) {
    add(0, 'visa', 'Check visa and entry rules', 1, "Use the destination government's website and your own government's travel advice");
    add(0, 'passport-valid', 'Check how long your passport must stay valid', 1, 'Rules differ by country, so use the official source');
    add(0, 'vaccines', 'Check health and vaccine advice for the destination', 1, 'Official travel health site, or a doctor or pharmacist');
    add(0, 'roaming', 'Check phone roaming costs');
  }
  if (transport === 'plane') add(0, 'bags', 'Check bag size, liquid and battery rules', 1, "Use your airline's and airport's websites");
  if (transport === 'ship') add(0, 'boarding', 'Check boarding time and ID rules with the operator');
  if (transport === 'train') add(0, 'tickets-check', 'Check ticket and ID rules with the operator');
  if (transport === 'car') { add(0, 'car-check', 'Check tires, oil and lights'); if (abroad) add(0, 'car-abroad', 'Check license, insurance and equipment rules for driving there', 1, 'Official sources and your insurer'); }
  add(0, 'medicine-refill', 'Refill any regular medicine');
  if (nights >= 4) { add(0, 'mail', 'Arrange mail and deliveries'); add(0, 'plants', 'Arrange care for plants or pets'); }
  if (transport === 'plane') add(1, 'check-in', 'Check in and save your boarding pass');
  add(1, 'charge', 'Charge phone and other devices');
  if (nights) { add(1, 'fridge', 'Empty the trash and use up fresh food'); add(1, 'lock', 'Close windows, turn things off, lock up'); }

  add(2, 'id', abroad ? 'Passport' : 'ID');
  add(2, 'cards', 'Payment cards and some cash');
  add(2, 'bookings', 'Tickets and booking details', 1, 'Keep a copy you can open offline');
  if (abroad || a.has('snow')) add(2, 'insurance', 'Travel insurance details');
  if (transport === 'car') add(2, 'license', "Driver's license and car papers");

  const spare = days > 1 ? 1 : 0;
  add(3, 'underwear', 'Underwear', sets + spare, spare ? `${wash}, plus 1 spare` : wash);
  add(3, 'socks', 'Socks, pairs', sets + spare, spare ? `${wash}, plus 1 spare` : wash);
  const workDays = a.has('work') ? Math.min(sets, Math.max(1, Math.round(sets * 5 / 7))) : 0;
  if (sets - workDays > 0) add(3, 'tops', w.has('hot') ? 'T-shirts or light tops' : 'Tops', sets - workDays, workDays ? 'Non-work days' : wash);
  if (workDays) add(3, 'work-tops', 'Work shirts or tops', workDays, 'About 5 days in 7');
  const bottoms = Math.ceil(sets / 3);
  add(3, 'bottoms', w.has('hot') && !w.has('cold') ? 'Shorts, skirts or light trousers' : 'Trousers or skirts', bottoms, '1 for every 3 days of clothes');
  if (nights) add(3, 'sleep', 'Sleepwear', Math.ceil(sets / 7), sets > 7 ? '1 a week' : '');
  if (w.has('mild') || w.has('cold')) add(3, 'layer', 'Sweater or fleece', w.has('cold') && days > 2 ? 2 : 1);
  if (w.has('cold')) add(3, 'thermals', 'Thermal base layers', Math.ceil(sets / 3), '1 for every 3 days of clothes');
  if (a.has('gym')) add(3, 'gym-kit', 'Workout outfits', Math.ceil(sets / 2), 'Every other day');
  if (a.has('formal')) add(3, 'formal', 'Dressy outfit');
  if (a.has('swim')) add(3, 'swimwear', 'Swimwear', days > 3 ? 2 : 1, days > 3 ? 'One to wear while the other dries' : '');

  add(4, 'shoes', 'Comfortable walking shoes');
  if (w.has('cold')) { add(4, 'coat', 'Warm coat'); add(4, 'hat', 'Warm hat, gloves and scarf'); }
  else if (w.has('mild')) add(4, 'jacket', 'Light jacket');
  if (w.has('rain')) { add(4, 'rain', 'Waterproof jacket'); add(4, 'umbrella', 'Umbrella'); }
  if (a.has('formal') || a.has('work')) add(4, 'smart-shoes', 'Smart shoes');
  if (a.has('gym')) add(4, 'trainers', 'Running or gym shoes');
  if (a.has('swim')) add(4, 'sandals', 'Sandals or flip-flops');
  if (a.has('hike')) add(4, 'boots', 'Hiking boots or shoes');

  add(5, 'medicine', 'Regular medicine, days of supply', days + 2, `${span}, plus 2 in case of delays`);
  if (nights) { add(5, 'teeth', 'Toothbrush and toothpaste'); add(5, 'wash', 'Soap, shampoo and deodorant'); add(5, 'hair', 'Hairbrush and shaving things'); }
  if (w.has('hot') || a.has('swim') || a.has('hike') || a.has('snow')) add(5, 'sunscreen', 'Sunscreen');
  add(5, 'first-aid', 'Bandages and pain relief');
  if (sets < days) add(5, 'detergent', 'Laundry soap and a bag for dirty clothes');
  else if (nights) add(5, 'laundry-bag', 'Bag for dirty clothes');

  add(6, 'charger', 'Phone and charger');
  add(6, 'power-bank', 'Power bank', 1, transport === 'plane' ? "Check your airline's battery rules" : '');
  if (abroad) add(6, 'adapter', 'Plug adapter', 1, 'Check the plug type for your destination');
  if (a.has('work')) add(6, 'laptop', 'Laptop and charger');
  if (transport !== 'car') add(6, 'headphones', 'Headphones');

  if (w.has('hot') || a.has('swim')) add(7, 'sunglasses', 'Sunglasses and sun hat');
  if (a.has('swim')) add(7, 'towel', 'Beach or swim towel');
  if (a.has('hike') || a.has('camp')) { add(7, 'daypack', 'Daypack'); add(7, 'headlamp', 'Headlamp and spare batteries'); add(7, 'map', 'Offline map or paper map'); }
  if (a.has('camp')) { add(7, 'tent', 'Tent, poles and pegs'); add(7, 'sleeping', 'Sleeping bag and mat'); add(7, 'stove', 'Stove, fuel and cooking things', 1, transport === 'plane' ? "Fuel is restricted on flights, so ask your airline" : ''); }
  if (a.has('snow')) { add(7, 'snow-wear', 'Ski jacket and trousers'); add(7, 'snow-socks', 'Ski socks, pairs', Math.min(3, sets)); add(7, 'goggles', 'Goggles and helmet', 1, 'Or rent them there'); }
  add(8, 'bottle', 'Water bottle');
  if (transport === 'car') add(8, 'mount', 'Phone mount and car charger');
  if (transport !== 'car' && nights) add(8, 'pillow', 'Snacks and something to read');
  return out;
}

// Generated list with the person's own changes on top, grouped by section.
export function buildList(state) {
  const gone = new Set(state.removed), ticks = new Set(state.ticked);
  const items = [...generate(state.trip).filter((i) => !gone.has(i.id)).map((i) => {
    const e = state.edits[i.id] || {};
    return { ...i, name: e.name ?? i.name, qty: e.qty ?? i.qty, why: e.qty != null && e.qty !== i.qty ? `Suggested ${i.qty}` : i.why };
  }), ...state.added.map((i) => ({ ...i, why: '' }))].map((i) => ({ ...i, done: ticks.has(i.id) }));
  return SECTIONS.map((section) => ({ section, items: items.filter((i) => i.section === section) })).filter((s) => s.items.length);
}

const list = (v) => (Array.isArray(v) ? v : []);
const own = (map, v) => list(v).filter((k, i, all) => typeof k === 'string' && Object.hasOwn(map, k) && all.indexOf(k) === i);
const int = (v, min, max, fallback) => { const n = typeof v === 'number' || (typeof v === 'string' && v.trim()) ? Math.round(Number(v)) : NaN; return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback; };
export const cleanQty = (v, fallback = 1) => int(v, 1, LIMITS.qty, fallback);
export const cleanNights = (v, fallback = 5) => int(v, 0, LIMITS.nights, fallback);
const text = (v) => (typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim().slice(0, LIMITS.name);
const ids = (v) => list(v).filter((x) => typeof x === 'string' && x.length <= 40).slice(0, 500);

export function cleanState(s) {
  if (!s || typeof s !== 'object' || !s.trip || typeof s.trip !== 'object') throw new Error('That link or saved list could not be read.');
  const t = s.trip, edits = {};
  for (const [id, e] of Object.entries(s.edits && typeof s.edits === 'object' ? s.edits : {}).slice(0, 300)) {
    if (id.length > 40 || id === '__proto__' || !e || typeof e !== 'object') continue;
    const c = {}; if (text(e.name)) c.name = text(e.name); if (e.qty != null) { const q = cleanQty(e.qty, null); if (q) c.qty = q; }
    if (Object.keys(c).length) edits[id] = c;
  }
  const seen = new Set();
  const added = list(s.added).slice(0, LIMITS.added).flatMap((i) => {
    const name = text(i?.name), id = typeof i?.id === 'string' && /^x[\w-]{1,30}$/.test(i.id) ? i.id : null;
    if (!name || !id || seen.has(id)) return []; seen.add(id);
    return [{ id, section: SECTIONS.includes(i.section) ? i.section : 'Other', name, qty: cleanQty(i.qty) }];
  });
  return {
    trip: { name: text(t.name), nights: cleanNights(t.nights), weather: own(WEATHER, t.weather), activities: own(ACTIVITIES, t.activities), transport: typeof t.transport === 'string' && Object.hasOwn(TRANSPORT, t.transport) ? t.transport : 'plane', abroad: t.abroad === true, laundry: Object.hasOwn(LAUNDRY, t.laundry) ? Number(t.laundry) : 0 },
    edits, removed: ids(s.removed), added, ticked: ids(s.ticked),
  };
}

// Share links leave ticks out, so the other person starts with an open list.
export function encodeShare(state) {
  const bytes = new TextEncoder().encode(JSON.stringify({ ...state, ticked: undefined }));
  let bin = ''; for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeShare(hash) {
  const s = String(hash).replace(/^#/, '');
  if (!s || s.length > LIMITS.hash) throw new Error('That link could not be read.');
  let data;
  try { data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); } catch { throw new Error('That link is incomplete or damaged. Ask for it again.'); }
  return cleanState(data);
}
