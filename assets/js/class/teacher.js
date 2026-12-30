/* The admin panel. The locks in Firebase decide who is the teacher, so this page is useless to anybody else. */
import { F, db, h, $, show, low, okMail, denied, say, card, start, LEVELS } from './core.js';
let S, Q, L, G, tab = 'students', find = '', note = '';
const day = t => { if (!t) return ''; const d = t.toDate(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const end = v => v ? F.Timestamp.fromDate(new Date(+v.slice(0, 4), v.slice(5, 7) - 1, +v.slice(8, 10), 23, 59, 59)) : null;
const over = s => s.until && s.until.toDate() <= new Date();
const all = () => L.reduce((a, l) => a + l.goals, 0);
const ticks = m => { const p = G.get(m), ids = new Set(L.flatMap(l => Array.from({ length: l.goals }, (_, i) => l.id + '-' + i))); return p ? Object.entries(p.done || {}).filter(([k, v]) => v && ids.has(k)).length : 0; };
const tell = t => { note = t; const n = $('#note'); if (n) n.textContent = t; };
const act = f => async () => { try { await f(); } catch (e) { tell(denied(e) ? 'Firebase said no. Log out, log in again and try once more.' : say(e)); await load(); return; } draw(); };
const list = async n => (await F.getDocs(F.collection(db, n))).docs;
async function load() {
  const [s, q, l, g] = await Promise.all(['students', 'requests', 'lessons', 'progress'].map(list));
  S = s.map(d => ({ mail: d.id, ...d.data() })).sort((a, b) => (a.name || a.mail).localeCompare(b.name || b.mail)); L = l.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.order - b.order);
  G = new Map(g.map(d => [d.id, d.data()])); Q = q.map(d => ({ id: d.id, ...d.data() })).filter(r => !S.some(x => x.mail === r.email)); draw();
}
const change = (s, v) => act(async () => { await F.updateDoc(F.doc(db, 'students', s.mail), v); Object.assign(s, v); })();
async function give(mail, name, until, levels, req) {
  const d = { name: name.trim().slice(0, 60), active: true, until, levels, added: F.serverTimestamp() }, b = F.writeBatch(db);
  b.set(F.doc(db, 'students', mail), d); if (req) b.delete(F.doc(db, 'requests', req)); await b.commit();
  S.push({ mail, ...d }); Q = Q.filter(r => r.email !== mail); tell((d.name || mail) + ' has access now.');
}
const boxes = (chosen, change) => h('fieldset', { class: 'levels' }, h('legend', {}, 'Levels'), LEVELS.map(v => { const c = h('input', { type: 'checkbox', value: v, onchange: change }); c.checked = chosen.includes(v); return h('label', {}, c, v); }));
const read = f => [...f.querySelectorAll('.levels input:checked')].map(x => x.value);
function invite(s) { return 'Hello' + (s.name ? ' ' + s.name : '') + '! Your workbook is ready. Open ' + location.origin + '/learn and log in with this email: ' + s.mail + '. If you do not use Google, choose “Create an account” first. See you in the live class!'; }

function people() {
  const mail = h('input', { type: 'email', id: 'm', required: true, autocomplete: 'off' }), name = h('input', { type: 'text', id: 'n', maxlength: '60', autocomplete: 'off' }), until = h('input', { type: 'date', id: 'u' });
  const f = h('form', { class: 'add', onsubmit: ev => { ev.preventDefault(); const m = low(mail.value), lv = read(f); if (!okMail(m)) return tell('Please check the email address.'); if (S.some(x => x.mail === m)) return tell('This student is already on your list.'); if (!lv.length) return tell('Choose one level or more.'); act(() => give(m, name.value, end(until.value), lv, (Q.find(r => r.email === m) || {}).id))(); } },
    h('div', {}, h('label', { for: 'n' }, 'Name'), name), h('div', {}, h('label', { for: 'm' }, 'Email'), mail), h('div', {}, h('label', { for: 'u' }, 'Last day (empty means no end)'), until), boxes(['Basic'], null), h('button', { class: 'btn main', type: 'submit' }, 'Give access'));
  const rows = h('div', { class: 'people' }), fill = () => rows.replaceChildren(...(S.filter(s => (s.name + ' ' + s.mail).toLowerCase().includes(find)).map(person)), ...(S.length ? [] : [h('p', {}, 'No students yet. Add your first student above.')]));
  const search = h('input', { type: 'search', id: 's', oninput: () => { find = low(search.value); fill(); } }); search.value = find; fill();
  return [Q.length ? h('section', { class: 'asks' }, h('h2', {}, 'Waiting for you (' + Q.length + ')'), Q.map(r => h('div', { class: 'ask' }, h('p', {}, h('b', {}, r.name || 'No name'), h('br'), r.email), h('p', { class: 'row' }, h('button', { class: 'btn main', type: 'button', onclick: act(() => give(r.email, r.name || '', null, ['Basic'], r.id)) }, 'Give Basic access'), h('button', { class: 'btn', type: 'button', onclick: act(async () => { await F.deleteDoc(F.doc(db, 'requests', r.id)); Q = Q.filter(x => x !== r); tell('The request is gone. No access was given.'); }) }, 'Say no'))))) : null,
    h('section', {}, h('h2', {}, 'Add a student'), f), h('section', {}, h('h2', {}, 'My students (' + S.length + ')'), S.length > 5 ? h('p', {}, h('label', { for: 's' }, 'Find a student'), search) : null, rows)];
}
function person(s) {
  const p = G.get(s.mail), on = h('input', { type: 'checkbox', role: 'switch', onchange: () => change(s, { active: on.checked }).then(() => tell((s.name || s.mail) + (s.active ? ' has access.' : ' has no access now.'))) }), un = h('input', { type: 'date', id: 'u-' + s.mail, onchange: () => change(s, { until: end(un.value) }) }); on.checked = s.active; un.value = day(s.until);
  const lv = boxes(s.levels || [], () => { const v = read(lv); if (!v.length) { tell('A student needs one level. To stop access, use the switch.'); return draw(); } change(s, { levels: v }); });
  const n = ticks(s.mail), ans = p ? Object.entries(p.answers || {}).filter(([, v]) => v) : [];
  return h('article', { class: 'person' }, h('header', {}, h('div', {}, h('h3', {}, s.name || s.mail), h('p', {}, s.mail)), h('label', { class: 'switch' }, on, h('span', {}, !s.active ? 'Access is off' : over(s) ? 'Access has ended' : 'Access is on'))),
    h('div', { class: 'cols' }, h('div', {}, h('label', { for: 'u-' + s.mail }, 'Last day'), un), lv, h('div', {}, h('p', {}, h('b', {}, n + ' of ' + all() + ' goals')), h('progress', { max: String(all() || 1), value: String(n), 'aria-label': 'Goals done' }), h('p', {}, p && p.updated ? 'Last work: ' + p.updated.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not started yet'))),
    h('p', { class: 'row' }, ans.length ? h('button', { class: 'btn', type: 'button', onclick: () => answers(s, p) }, 'Read the answers (' + ans.length + ')') : null,
      h('button', { class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(invite(s)); tell('The message is copied. Paste it in WhatsApp or an email.'); } catch (e) { tell(invite(s)); } } }, 'Copy an invitation'),
      h('button', { class: 'btn', type: 'button', onclick: () => { if (confirm('Remove ' + (s.name || s.mail) + ' and delete all their answers? You cannot undo this. To stop access and keep the answers, use the switch.')) act(async () => { const b = F.writeBatch(db); b.delete(F.doc(db, 'students', s.mail)); b.delete(F.doc(db, 'progress', s.mail)); await b.commit(); S = S.filter(x => x !== s); G.delete(s.mail); tell((s.name || s.mail) + ' is removed.'); })(); } }, 'Remove')));
}
function answers(s, p) {
  const name = k => { const [id, w] = [k.slice(0, k.lastIndexOf('-')), k.slice(k.lastIndexOf('-') + 1)], n = +w.slice(1) + 1; return [L.findIndex(l => l.id === id), w === 'p' ? 'Project' : w[0] === 'd' ? 'Notes for day ' + n : 'Quiz question ' + n]; };
  const A = Object.entries(p.answers).filter(([, v]) => v).map(([k, v]) => [...name(k), String(v), k]).sort((a, b) => a[0] - b[0] || (a[3] < b[3] ? -1 : 1));
  show(h('p', {}, h('button', { class: 'link', type: 'button', onclick: draw }, '← All students')), h('header', { class: 'top' }, h('h1', {}, 'Answers from ' + (s.name || s.mail))),
    [...new Set(A.map(a => a[0]))].map(i => h('section', {}, h('h2', {}, L[i] ? L[i].label + ': ' + L[i].title : 'Old lesson'), A.filter(a => a[0] === i).map(a => h('div', { class: 'said' }, h('h3', {}, a[1]), h('p', {}, a[2])))))); scrollTo(0, 0);
}
const act2 = f => async () => { try { await f(); } catch (e) { tell(denied(e) ? 'Firebase said no. Log out, log in again and try once more.' : say(e)); } };
async function classNotes(l) {
  const ref = F.doc(db, 'pages', l.id), s = await F.getDoc(ref); let kept = (s.exists() && s.data().extra) || '';
  const box = h('textarea', { id: 'extra', rows: '14', maxlength: '8000' }), msg = h('p', { class: 'msg', role: 'status' }); box.value = kept;
  const leave = ev => { if (box.isConnected && box.value !== kept) ev.preventDefault(); }; addEventListener('beforeunload', leave);
  const back = () => { if (box.value !== kept && !confirm('Your new notes are not saved. Leave this page?')) return; removeEventListener('beforeunload', leave); note = ''; draw(); };
  show(h('p', {}, h('button', { class: 'link', type: 'button', onclick: back }, '← Workbook')), h('header', { class: 'top' }, h('h1', {}, 'Class notes'), h('p', {}, l.label + ': ' + l.title)),
    h('p', {}, 'Write what your students need from the live class. They see it at the top of this lesson when the lesson is open.'),
    h('ul', {}, h('li', {}, 'Start a line with “- ” to make a point.'), h('li', {}, 'Start a line with “> ” for a text that students can copy.'), h('li', {}, 'Paste a web address, and it becomes a link.')),
    h('form', { onsubmit: async ev => { ev.preventDefault(); const v = box.value; msg.textContent = 'Saving…'; try { await F.setDoc(ref, { extra: v.trim() }, { merge: true }); kept = v; msg.textContent = v.trim() ? 'Saved. Students see it when they open the lesson again.' : 'Saved. This lesson has no class notes now.'; } catch (e) { msg.textContent = 'Not saved. ' + say(e); } } },
      h('label', { for: 'extra' }, 'Your notes'), box, h('p', { class: 'row' }, h('button', { class: 'btn main', type: 'submit' }, 'Save'), h('a', { class: 'btn', href: '/learn#' + l.id, target: '_blank' }, 'See this lesson'))), msg); scrollTo(0, 0);
}
function book() {
  const file = h('input', { type: 'file', id: 'file', accept: '.json,application/json', onchange: async () => { const x = file.files[0]; if (!x) return; act(() => upload(x))(); } });
  const set = (ls, v) => act(async () => { const b = F.writeBatch(db); ls.forEach(l => b.update(F.doc(db, 'lessons', l.id), { open: v })); await b.commit(); ls.forEach(l => { l.open = v; }); tell(ls.length === 1 ? ls[0].label + (v ? ' is open.' : ' is closed.') : v ? 'All lessons in this level are open.' : 'All lessons in this level are closed.'); });
  return [h('section', {}, h('h2', {}, 'Open and close lessons'), h('p', {}, L.length ? 'Open a lesson after you teach it live. Students see it only if their level is on.' : 'The workbook is empty. Upload the file student-workbook.json below.'),
    LEVELS.map(v => { const ls = L.filter(l => l.level === v); return ls.length ? h('div', { class: 'level' }, h('header', { class: 'row' }, h('h3', {}, v), h('button', { class: 'link', type: 'button', onclick: set(ls, true) }, 'Open all'), h('button', { class: 'link', type: 'button', onclick: set(ls, false) }, 'Close all')), h('ul', { class: 'list' }, ls.map(l => { const c = h('input', { type: 'checkbox', role: 'switch', onchange: () => set([l], c.checked)() }); c.checked = l.open; return h('li', { class: 'both' }, h('label', { class: 'switch wide' }, c, h('b', {}, l.label), h('span', {}, l.title), h('small', {}, l.open ? 'Open' : 'Closed')), h('button', { class: 'link', type: 'button', 'aria-label': 'Class notes for ' + l.label, onclick: act2(() => classNotes(l)) }, 'Class notes')); }))) : null; })),
    h('section', {}, h('h2', {}, 'Upload the workbook'), h('p', {}, 'Choose student-workbook.json from the folder “Student Login Setup” on your computer. Open lessons stay open, and your class notes stay too. New lessons start closed.'), h('label', { for: 'file' }, 'Workbook file'), file)];
}
const text = (v, n) => { if (typeof v !== 'string' || v.length > n) throw 0; return v; }, pairs = v => v.slice(0, 80).map(x => ({ a: text(x.a, 1000), b: text(x.b, 4000) }));
const many = v => (v || []).slice(0, 60).map(x => text(x, 2000));
async function upload(x) {
  let D; try { const o = JSON.parse(await x.text()); if (o.type !== 'student-workbook' || !Array.isArray(o.lessons) || !o.lessons.length || o.lessons.length > 200) throw 0;
    D = o.lessons.map((l, i) => { if (!/^[A-Za-z0-9]{1,12}$/.test(l.id) || !LEVELS.includes(l.level)) throw 0; return { id: l.id, meta: { order: i, label: text(l.label, 40), title: text(l.title, 200), level: l.level, goals: l.goals.length }, page: { title: text(l.title, 200), promise: text(l.promise, 2000), idea: text(l.idea, 2000), goals: l.goals.map(g => text(g, 400)), notes: (l.notes || []).slice(0, 30).map(n => ({ title: text(n.title, 200), lines: many(n.lines), pics: (n.pics || []).slice(0, 8).map(p => { if (!/^[A-Za-z0-9]{1,24}$/.test(p.name)) throw 0; return { name: p.name, cap: text(p.cap, 300) }; }) })), words: pairs(l.words), days: l.days.map(d => ({ title: text(d.title, 300), time: text(d.time, 60), steps: d.steps.map(s => text(s, 2000)), help: many(d.help), result: text(d.result, 1000) })), prompt: text(l.prompt, 6000), project: text(l.project, 200), task: text(l.task, 4000), quiz: pairs(l.quiz) } }; });
  } catch (e) { return tell('This is not the workbook file. Nothing was changed.'); }
  const b = F.writeBatch(db); D.forEach(d => { const old = L.find(l => l.id === d.id); b.set(F.doc(db, 'lessons', d.id), { ...d.meta, open: old ? old.open : false }); b.set(F.doc(db, 'pages', d.id), d.page, { merge: true }); }); // merge keeps your class notes
  await b.commit();
  await load(); tell(D.length + ' lessons are uploaded.');
}
function draw() {
  const t = (id, name) => h('button', { type: 'button', 'aria-pressed': String(tab === id), onclick: () => { tab = id; note = ''; draw(); } }, name);
  show(h('header', { class: 'top' }, h('h1', {}, 'Admin panel'), h('p', {}, (n => n + (n === 1 ? ' student' : ' students'))(S.filter(s => s.active && !over(s)).length) + ' with access, ' + L.filter(l => l.open).length + ' of ' + L.length + ' lessons open.')),
    h('nav', { class: 'tabs', 'aria-label': 'Admin panel' }, t('students', 'Students'), t('book', 'Workbook'), h('a', { href: '/learn' }, 'See the student page')), h('p', { id: 'note', class: 'msg', role: 'status' }, note), tab === 'students' ? people() : book());
}
start('Teacher login', 'This page is only for the teacher.', async u => { try { await load(); } catch (e) { if (!denied(e)) throw e; show(card('This page is for the teacher', h('p', {}, 'You are logged in as ', h('b', {}, u.email), '. This account cannot open the admin panel.'), h('a', { class: 'btn main', href: '/learn' }, 'Go to the student page'))); } });
