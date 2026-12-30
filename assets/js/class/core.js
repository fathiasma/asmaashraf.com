/* Shared by the student page and the admin panel: sign in, small helpers, saving. */
import config from './config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import * as A from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-lite.js';
export { F };
export const ready = Boolean(config.apiKey && config.projectId);
export const LEVELS = ['Basic', 'Intermediate', 'Advanced', 'Go deeper'];
export let auth, db;
if (ready) {
  const app = initializeApp(config);
  auth = A.getAuth(app); db = F.getFirestore(app);
  if (config.emulator) { A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
}
/* Everything on screen is made here, as text. Nothing typed by a person can become code. */
export function h(tag, props, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'class') n.className = v;
    else if (k in n && typeof v !== 'string') n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat(Infinity).filter(x => x != null && x !== false)); return n;
}
export const $ = s => document.querySelector(s);
export const show = (...kids) => { const m = $('#app'); m.replaceChildren(...kids.flat(Infinity).filter(Boolean)); m.setAttribute('aria-busy', 'false'); };
export const low = s => String(s || '').trim().toLowerCase();
export const okMail = s => /^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/.test(s);
export const denied = e => e && (e.code === 'permission-denied' || e.code === 'firestore/permission-denied');
const WORDS = {
  'auth/invalid-credential': 'The email or the password is not right.', 'auth/wrong-password': 'The email or the password is not right.', 'auth/user-not-found': 'The email or the password is not right.',
  'auth/email-already-in-use': 'This email already has an account. Choose “Log in”, or “I forgot my password”.', 'auth/weak-password': 'Please use a longer password, with 8 letters or more.',
  'auth/password-does-not-meet-requirements': 'Please use a longer password, with 8 letters or more.', 'auth/invalid-email': 'Please check the email address.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
  'auth/popup-closed-by-user': 'The Google window was closed. Try again when you are ready.', 'auth/cancelled-popup-request': 'The Google window was closed. Try again when you are ready.', 'auth/popup-blocked': 'Your browser stopped the Google window. Allow pop-ups for this site and try again.',
  'auth/unauthorized-domain': 'This website address is not on the list in Firebase yet.', 'auth/operation-not-allowed': 'This way to log in is not switched on in Firebase yet.', 'auth/network-request-failed': 'There is no internet connection. Try again in a moment.', 'unavailable': 'There is no internet connection. Try again in a moment.'
};
export const say = e => WORDS[e && e.code] || 'Something went wrong. Please try again.';
export const dot = () => { const s = 'http://www.w3.org/2000/svg', v = document.createElementNS(s, 'svg'); v.setAttribute('viewBox', '0 0 100 100'); v.setAttribute('class', 'dot'); v.setAttribute('aria-hidden', 'true');
  for (const [t, a] of [['circle', { cx: 50, cy: 50, r: 44, fill: '#FFC83D', stroke: '#0b1410', 'stroke-width': 3 }], ['circle', { cx: 36, cy: 44, r: 5, fill: '#0b1410' }], ['circle', { cx: 64, cy: 44, r: 5, fill: '#0b1410' }], ['path', { d: 'M34 60q16 15 32 0', fill: 'none', stroke: '#0b1410', 'stroke-width': 4, 'stroke-linecap': 'round' }]]) { const n = document.createElementNS(s, t); for (const k in a) n.setAttribute(k, a[k]); v.append(n); } return v; };
export const card = (title, ...kids) => h('section', { class: 'gate' }, dot(), h('h1', {}, title), ...kids);
export const logout = () => A.signOut(auth);

function form(title, lead) {
  let fresh = false;
  const msg = h('p', { class: 'msg', role: 'status' }), mail = h('input', { type: 'email', id: 'mail', autocomplete: 'email', required: true }), pass = h('input', { type: 'password', id: 'pass', autocomplete: 'current-password', required: true });
  const go = h('button', { class: 'btn main', type: 'submit' }, 'Log in'), swap = h('button', { class: 'link', type: 'button' }, 'I am new here. Create an account');
  const run = async f => { msg.textContent = ''; go.disabled = true; try { await f(); } catch (e) { msg.textContent = say(e); } go.disabled = false; };
  swap.onclick = () => { fresh = !fresh; go.textContent = fresh ? 'Create my account' : 'Log in'; swap.textContent = fresh ? 'I have an account. Log in' : 'I am new here. Create an account'; pass.autocomplete = fresh ? 'new-password' : 'current-password'; pass.minLength = fresh ? 8 : 0; msg.textContent = fresh ? 'Use the email address that you gave your teacher.' : ''; mail.focus(); };
  return card(title, h('p', {}, lead),
    h('button', { class: 'btn', type: 'button', onclick: () => run(() => A.signInWithPopup(auth, new A.GoogleAuthProvider())) }, 'Continue with Google'),
    h('p', { class: 'or' }, 'or use your email'),
    h('form', { onsubmit: ev => { ev.preventDefault(); run(async () => { if (fresh) { const c = await A.createUserWithEmailAndPassword(auth, mail.value.trim(), pass.value); await A.sendEmailVerification(c.user); } else await A.signInWithEmailAndPassword(auth, mail.value.trim(), pass.value); }); } },
      h('label', { for: 'mail' }, 'Email'), mail, h('label', { for: 'pass' }, 'Password'), pass, go), msg,
    h('p', {}, swap), h('p', {}, h('button', { class: 'link', type: 'button', onclick: () => { if (!okMail(mail.value.trim())) { msg.textContent = 'Write your email first. Then click here again.'; mail.focus(); return; } run(async () => { await A.sendPasswordResetEmail(auth, mail.value.trim()); msg.textContent = 'If this email has an account, a link is on its way. Look in your spam folder too.'; }); } }, 'I forgot my password')));
}
function verify(user, again) {
  const msg = h('p', { class: 'msg', role: 'status' });
  return card('Check your email', h('p', {}, 'We sent a link to ', h('b', {}, user.email), '. Click it, then come back here. Look in your spam folder too.'),
    h('button', { class: 'btn main', type: 'button', onclick: async () => { try { await user.reload(); if (!user.emailVerified) { msg.textContent = 'Not yet. Open the email and click the link first.'; return; } await user.getIdToken(true); again(user); } catch (e) { msg.textContent = say(e); } } }, 'I clicked the link'), msg,
    h('p', {}, h('button', { class: 'link', type: 'button', onclick: async () => { try { await A.sendEmailVerification(user); msg.textContent = 'We sent a new email.'; } catch (e) { msg.textContent = say(e); } } }, 'Send the email again')),
    h('p', {}, h('button', { class: 'link', type: 'button', onclick: logout }, 'Use another email')));
}
export const oops = (e, again) => show(card('That did not work', h('p', {}, say(e)), h('button', { class: 'btn main', type: 'button', onclick: again }, 'Try again')));
export function start(title, lead, inside) {
  if (!ready) return show(card('Opening soon', h('p', {}, 'The student login is not ready yet. Please come back later.'), h('p', {}, h('a', { href: '/classes' }, 'See the classes'))));
  const enter = async user => { $('#out').hidden = !user; if (!user) return show(form(title, lead)); if (!user.emailVerified) return show(verify(user, enter)); try { await inside(user); } catch (e) { oops(e, () => enter(user)); } };
  $('#out').onclick = logout; A.onAuthStateChanged(auth, enter);
}
