import { WEATHER, ACTIVITIES, TRANSPORT, LAUNDRY, SECTIONS, LIMITS, emptyState, buildList, outfits, cleanState, cleanNights, cleanQty, encodeShare, decodeShare } from './core.js';
const $ = (id) => document.getElementById(id);
const el = (t, text, cls) => { const e = document.createElement(t); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const KEY = 'wikition-list';
let st = emptyState();
const load = () => { try { const s = localStorage.getItem(KEY); return s ? cleanState(JSON.parse(s)) : null; } catch { return null; } };
const say = (t) => { $('msg').textContent = t; };
// A list opened from a link is only saved over your own once you change it.
const dropHash = () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); };
function save() { dropHash(); $('mine').hidden = true; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { say("This browser won't save your list. Copy the link to keep it."); } }

const options = (sel, map) => sel.append(...Object.entries(map).map(([v, t]) => { const o = el('option', t); o.value = v; return o; }));
options($('transport'), TRANSPORT); options($('laundry'), LAUNDRY); options($('newsec'), Object.fromEntries(SECTIONS.map((s) => [s, s]))); $('newsec').value = 'Other';
for (const [key, map] of [['weather', WEATHER], ['activities', ACTIVITIES]]) $(key).append(...Object.entries(map).map(([v, t]) => {
  const l = el('label', null, 'opt'), i = el('input'); i.type = 'checkbox'; i.value = v;
  i.onchange = () => { st.trip[key] = [...$(key).querySelectorAll('input:checked')].map((x) => x.value); changed(); };
  l.append(i, el('span', t)); return l;
}));

function form() {
  const t = st.trip; $('name').value = t.name; $('nights').value = t.nights; $('laundry').value = t.laundry; $('transport').value = t.transport; $('abroad').checked = t.abroad;
  for (const key of ['weather', 'activities']) for (const i of $(key).querySelectorAll('input')) i.checked = t[key].includes(i.value);
}
function progress() {
  const all = buildList(st).flatMap((s) => s.items), n = all.filter((i) => i.done).length;
  $('progress').textContent = `${n} of ${all.length} done`;
  $('lt').textContent = st.trip.name || 'Your list';
}
function advice() {
  const { nights, laundry } = st.trip, n = outfits(nights, laundry);
  say(n > 10 ? `Without a wash, ${nights} nights means carrying ${n} days of clothes. Choose a laundry option to cut that down.` : '');
}
function draw() {
  $('list').replaceChildren(...buildList(st).flatMap(({ section, items }) => {
    const ul = el('ul'), todo = section.startsWith('Do ');
    ul.append(...items.map((i) => {
      const li = el('li', null, (todo ? 'todo ' : '') + (i.done ? 'done' : '')), c = el('input'), mid = el('div'), name = el('textarea', i.name), rm = el('button', 'Remove', 'rm'), mine = i.id.startsWith('x');
      c.type = 'checkbox'; c.checked = i.done; c.setAttribute('aria-label', `Done: ${i.name}`);
      c.onchange = () => { st.ticked = c.checked ? [...st.ticked, i.id] : st.ticked.filter((x) => x !== i.id); li.classList.toggle('done', c.checked); save(); progress(); };
      name.rows = 1; name.maxLength = LIMITS.name; name.setAttribute('aria-label', 'Item name'); name.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); name.blur(); } };
      name.onchange = () => { const v = name.value.replace(/\s+/g, ' ').trim(); if (!v) { name.value = i.name; return; } name.value = i.name = v; if (mine) st.added.find((x) => x.id === i.id).name = v; else (st.edits[i.id] ??= {}).name = v; save(); };
      rm.type = 'button'; rm.setAttribute('aria-label', `Remove ${i.name}`);
      rm.onclick = () => { if (mine) st.added = st.added.filter((x) => x.id !== i.id); else st.removed.push(i.id); st.ticked = st.ticked.filter((x) => x !== i.id); const next = li.nextElementSibling || li.previousElementSibling; li.remove(); if (next) next.querySelector('.rm').focus(); else draw(); save(); progress(); };
      mid.append(name); if (i.why) mid.append(el('small', i.why));
      li.append(c);
      if (!todo) {
        const q = el('input', null, 'q'); q.inputMode = 'numeric'; q.value = i.qty; q.maxLength = 3; q.setAttribute('aria-label', `How many: ${i.name}`);
        q.onchange = () => { const v = cleanQty(q.value, i.qty); q.value = i.qty = v; if (mine) st.added.find((x) => x.id === i.id).qty = v; else (st.edits[i.id] ??= {}).qty = v; save(); }; li.append(q);
      }
      li.append(mid, rm); return li;
    }));
    return [el('h3', section), ul];
  }));
  for (const t of $('list').querySelectorAll('textarea')) if (!CSS.supports('field-sizing', 'content')) t.style.height = t.scrollHeight + 'px';
  progress();
}
function changed() { save(); draw(); advice(); }
$('name').oninput = () => { st.trip.name = $('name').value.trim(); save(); progress(); };
$('nights').oninput = () => { if ($('nights').value.trim() === '') return; st.trip.nights = cleanNights($('nights').value, st.trip.nights); changed(); };
$('nights').onchange = () => { $('nights').value = st.trip.nights; };
$('laundry').onchange = () => { st.trip.laundry = Number($('laundry').value); changed(); };
$('transport').onchange = () => { st.trip.transport = $('transport').value; changed(); };
$('abroad').onchange = () => { st.trip.abroad = $('abroad').checked; changed(); };
$('tag').onsubmit = (e) => e.preventDefault();
$('addform').onsubmit = (e) => {
  e.preventDefault(); const name = $('newname').value.replace(/\s+/g, ' ').trim(); if (!name) { $('newname').focus(); return; }
  if (st.added.length >= LIMITS.added) return say(`You can add up to ${LIMITS.added} items.`);
  st.added.push({ id: 'x' + Date.now().toString(36) + Math.floor(Math.random() * 1e5).toString(36), section: $('newsec').value, name, qty: 1 }); $('newname').value = ''; save(); draw(); say(`Added ${name}.`); $('newname').focus();
};
$('untick').onclick = () => { st.ticked = []; save(); draw(); };
$('reset').onclick = () => { if (!confirm('Undo your changes to items and remove the ones you added? Trip details stay.')) return; st = { ...emptyState(), trip: st.trip }; save(); draw(); advice(); };
$('print').onclick = () => print();
$('share').onclick = async () => {
  const code = encodeShare(st);
  if (code.length > LIMITS.hash) return say('This list is too long to share as a link. Print it instead.');
  const url = location.href.split('#')[0] + '#' + code;
  try { await navigator.clipboard.writeText(url); say('Link copied. It includes your items and edits, but not your ticks.'); } catch { history.replaceState(null, '', '#' + code); say('Copy the link from the address bar.'); }
};
function start(own) { st = own || emptyState(); form(); draw(); advice(); }
$('mine').onclick = () => { dropHash(); $('mine').hidden = true; start(load()); $('nights').focus(); };
function open() {
  const mine = load();
  if (location.hash.length > 1) {
    try { const s = decodeShare(location.hash); start(s); $('mine').hidden = !mine; say(mine ? 'This list came from a link. Changing it will replace your own saved list.' : 'This list came from a link.'); }
    catch (e) { start(mine); say(e.message); }
    return;
  }
  start(mine);
}
addEventListener('hashchange', () => { if (location.hash.length > 1) open(); });
open();
