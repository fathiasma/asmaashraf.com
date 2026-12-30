/* The student page: the workbook, ticks and answers. */
import { F, db, h, $, show, low, denied, say, card, start, oops, LEVELS } from './core.js';
let me, lessons, P, pages, teacher, asked;
const box = { done: {}, answers: {} };
let timer, busy = false;
const has = () => Object.keys(box.done).length + Object.keys(box.answers).length > 0;
const state = t => { const s = $('#saved'); if (s) s.textContent = t; };
async function save() {
  clearTimeout(timer); if (busy || teacher || !has()) return; busy = true; state('Saving…');
  const out = { done: { ...box.done }, answers: { ...box.answers } }, to = me.mail;
  try {
    await F.setDoc(F.doc(db, 'progress', to), { ...out, updated: F.serverTimestamp() }, { merge: true });
    for (const k of ['done', 'answers']) for (const x in out[k]) if (box[k][x] === out[k][x]) delete box[k][x];
    busy = false; if (has()) later(); else state('Saved');
  } catch (e) { busy = false; state(denied(e) ? 'Not saved. Your access has changed. Ask your teacher.' : 'Not saved yet. We try again in a moment.'); if (!denied(e)) timer = setTimeout(save, 8000); }
}
const later = () => { clearTimeout(timer); timer = setTimeout(save, 900); };
const put = (kind, key, v) => { P[kind][key] = v; if (teacher) return state('This is your preview. Nothing is saved.'); box[kind][key] = v; state('Saving…'); later(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
addEventListener('beforeunload', ev => { if (!teacher && has()) { save(); ev.preventDefault(); } });

const count = l => { let n = 0; for (let i = 0; i < l.goals; i++) if (P.done[l.id + '-' + i]) n++; return n; };
const mine = l => teacher || (l.open && me.levels.includes(l.level));

function home() {
  document.title = 'My workbook, Asma Ashraf';
  const open = lessons.filter(mine), next = open.find(l => count(l) < l.goals), have = open.reduce((a, l) => a + count(l), 0), all = open.reduce((a, l) => a + l.goals, 0);
  show(h('header', { class: 'top' }, h('h1', {}, me.name ? 'Hello, ' + me.name + '!' : 'Hello!'),
    h('p', {}, teacher ? 'You are the teacher, so you see every lesson. Your students see only what you open for them.' : !open.length ? 'Your workbook is ready. The first lesson opens after your live class.' : all && have === all ? 'You finished every open lesson. Well done!' : have + ' of ' + all + ' goals done in your open lessons.'),
    teacher ? h('a', { class: 'btn main', href: '/teacher' }, 'Open the admin panel') : next ? h('a', { class: 'btn main', href: '#' + next.id }, 'Continue: ' + next.label) : null),
    LEVELS.filter(v => lessons.some(l => l.level === v)).map(v => h('section', { class: 'level' }, h('h2', {}, v), h('ul', { class: 'list' }, lessons.filter(l => l.level === v).map(l => {
      const n = count(l), row = [h('b', {}, l.label), h('span', {}, l.title), h('small', {}, mine(l) ? (n === l.goals ? 'Finished' : n + ' of ' + l.goals + ' goals') : 'Locked')];
      return h('li', {}, mine(l) ? h('a', { href: '#' + l.id }, row) : h('div', { class: 'locked' }, row)); })))));
}
function area(key, label, rows) {
  const id = 'a-' + key, t = h('textarea', { id, rows: String(rows || 3), maxlength: '2000', oninput: () => put('answers', key, t.value) }); t.value = P.answers[key] || '';
  return h('div', { class: 'answer' }, h('label', { for: id }, label), t);
}
const copy = (text, name) => h('div', { class: 'prompt' }, h('p', {}, text), h('button', { class: 'btn', type: 'button', onclick: async ev => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Select the text and copy it'; } } }, name));
/* Short notes: "- " makes a point, "> " makes a text to copy, and a web address becomes a link. */
const links = t => t.split(/(https?:\/\/[^\s<>"“”]+[^\s<>"“”.,;:!?)])/).map((x, i) => i % 2 ? h('a', { href: x, target: '_blank', rel: 'noopener noreferrer' }, x) : x);
function lines(ls) {
  const out = []; let ul = null;
  for (const s of ls) {
    if (s.startsWith('- ')) { if (!ul) out.push(ul = h('ul')); ul.append(h('li', {}, links(s.slice(2)))); continue; }
    ul = null; out.push(s.startsWith('> ') ? copy(s.slice(2), 'Copy') : h('p', {}, links(s)));
  }
  return out;
}
const pic = p => h('figure', {}, h('img', { src: '/assets/img/class/' + p.name + '.svg', width: '320', height: '180', alt: '' }), h('figcaption', {}, p.cap));
async function lesson(id) {
  const l = lessons.find(x => x.id === id); if (!l || !mine(l)) { location.hash = ''; return home(); }
  let d = pages[id];
  if (!d) { try { const s = await F.getDoc(F.doc(db, 'pages', id)); if (!s.exists()) throw 0; d = pages[id] = s.data(); } catch (e) { return denied(e) ? show(card('This lesson is locked', h('p', {}, 'Your teacher has not opened it for you yet.'), h('a', { class: 'btn main', href: '#' }, 'Back to my workbook'))) : oops(e, () => lesson(id)); } }
  if (location.hash.slice(1) !== id) return;
  document.title = d.title + ', my workbook';
  const says = h('p', { class: 'msg', role: 'status' });
  const goals = h('ul', { class: 'goals' }, d.goals.map((g, i) => { const c = h('input', { type: 'checkbox', onchange: () => { put('done', id + '-' + i, c.checked); says.textContent = count(l) === l.goals ? 'You finished ' + l.label + '. Well done!' : ''; } }); c.checked = !!P.done[id + '-' + i]; return h('li', {}, h('label', {}, c, h('span', {}, g))); }));
  const i = lessons.indexOf(l), nx = lessons.slice(i + 1).find(mine);
  show(h('p', {}, h('a', { href: '#' }, '← My workbook')), h('header', { class: 'top' }, h('p', { class: 'where' }, l.label + ', ' + l.level), h('h1', {}, d.title), h('p', {}, d.promise)),
    d.idea ? h('p', { class: 'idea' }, d.idea) : null,
    d.extra ? h('section', { class: 'live' }, h('h2', {}, 'Notes from our live class'), lines(d.extra.split('\n').map(x => x.trim()).filter(Boolean))) : null,
    d.notes && d.notes.length ? h('section', { id: 'summary' }, h('h2', {}, 'Summary'), h('p', {}, 'Read this first. Then do the practice below.'), d.notes.map(n => h('article', { class: 'note' }, h('h3', {}, n.title), h('div', {}, lines(n.lines)), n.pics.length ? h('div', { class: 'pics' }, n.pics.map(pic)) : null))) : null,
    d.words.length ? h('section', {}, h('h2', {}, 'New words'), h('dl', {}, d.words.map(w => [h('dt', {}, w.a), h('dd', {}, w.b)]))) : null,
    d.days.length ? h('section', {}, h('h2', {}, 'Practice'), d.days.map((x, n) => h('article', { class: 'day' }, h('h3', {}, 'Day ' + (n + 1) + ': ' + x.title), h('p', { class: 'time' }, x.time), h('ol', {}, x.steps.map(s => h('li', {}, s))), x.help && x.help.length ? h('details', { class: 'help', open: true }, h('summary', {}, 'How to do it'), lines(x.help)) : null, h('p', {}, h('b', {}, 'At the end you have: '), x.result), area(id + '-d' + n, 'My notes for day ' + (n + 1))))) : null,
    d.prompt ? h('section', {}, h('h2', {}, 'Prompt to copy'), copy(d.prompt, 'Copy prompt')) : null,
    h('section', { class: 'project' }, h('h2', {}, 'Project: ' + d.project), h('p', {}, d.task), area(id + '-p', 'My project (write about it, or paste a link)', 4)),
    d.quiz.length ? h('section', {}, h('h2', {}, 'Quick quiz'), d.quiz.map((q, n) => h('div', { class: 'quiz' }, area(id + '-q' + n, q.a, 2), h('details', {}, h('summary', {}, 'Show the answer'), h('p', {}, q.b))))) : null,
    h('section', {}, h('h2', {}, 'I can do this now'), h('p', {}, 'Tick a goal when it is true.'), goals, says),
    h('p', { class: 'row' }, h('a', { class: 'btn', href: '#' }, 'My workbook'), nx ? h('a', { class: 'btn main', href: '#' + nx.id }, 'Next: ' + nx.label) : null),
    h('p', { class: 'for' }, 'Created by Asma Ashraf. This copy is for ' + me.mail + '. Please do not share it.'), h('p', { id: 'saved', class: 'saved', role: 'status' }));
  scrollTo(0, 0);
}
const route = () => { if (!lessons) return; const id = decodeURIComponent(location.hash.slice(1)); save(); id ? lesson(id) : (home(), scrollTo(0, 0)); };
addEventListener('hashchange', route);

function wait(user, s) {
  const msg = h('p', { class: 'msg', role: 'status' }), name = h('input', { type: 'text', id: 'nm', maxlength: '60', autocomplete: 'name' }); name.value = (user.displayName || '').slice(0, 60);
  const over = s && (!s.active || (s.until && s.until.toDate() <= new Date()));
  if (over) return show(card('Your access has ended', h('p', {}, 'Your answers are safe. Please talk to your teacher to open the workbook again.')));
  if (asked) return show(card('Your request is with your teacher', h('p', {}, 'You can open the workbook when your teacher says yes. You asked with ', h('b', {}, me.mail), '.'), h('button', { class: 'btn main', type: 'button', onclick: () => inside(user).catch(e => { msg.textContent = say(e); }) }, 'Look again'), msg));
  show(card('One more step', h('p', {}, 'You are logged in as ', h('b', {}, me.mail), '. Your teacher opens the workbook for each student.'),
    h('form', { onsubmit: async ev => { ev.preventDefault(); try { await F.setDoc(F.doc(db, 'requests', user.uid), { email: me.mail, name: name.value.trim(), at: F.serverTimestamp() }); asked = true; wait(user); } catch (e) { msg.textContent = say(e); } } },
      h('label', { for: 'nm' }, 'Your name'), name, h('button', { class: 'btn main', type: 'submit' }, 'Ask for access')), msg, h('p', {}, h('a', { href: '/classes' }, 'Not a student yet? See the classes'))));
}
async function inside(user) {
  lessons = null; pages = {}; teacher = false; asked = false; for (const k of ['done', 'answers']) box[k] = {};
  me = { mail: low(user.email), name: '', levels: [] };
  const s = await F.getDoc(F.doc(db, 'students', me.mail)), d = s.exists() ? s.data() : null;
  if (d) { me.name = d.name || ''; me.levels = d.levels || []; }
  let L; try { L = await F.getDocs(F.query(F.collection(db, 'lessons'), F.orderBy('order'))); } catch (e) { if (!denied(e)) throw e; if (!d) asked = (await F.getDoc(F.doc(db, 'requests', user.uid))).exists(); return wait(user, d); }
  P = { done: {}, answers: {} };
  let own = null; if (d && d.active) own = await F.getDoc(F.doc(db, 'progress', me.mail)); else teacher = true;
  if (own && own.exists()) { const o = own.data(); P = { done: { ...o.done }, answers: { ...o.answers } }; }
  lessons = L.docs.map(x => ({ id: x.id, ...x.data() })); route();
}
start('Student login', 'Log in to open your workbook.', async u => { try { await inside(u); } catch (e) { if (denied(e)) return wait(u); throw e; } });
