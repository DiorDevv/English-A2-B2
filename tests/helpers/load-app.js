/* Haqiqiy sahifani (index.html, login.html, register.html) va u chaqiradigan js/ fayllarni jsdom
   ichida, brauzerdagidek umumiy global muhitda ishga tushiradi. Faqat chegaralar soxta:
   tarmoq (fakeServer), vaqt (app.advance) va localStorage'ning sahifalararo ko'chishi (app.reopen). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const START_TIME = Date.parse('2026-01-15T09:00:00Z');
const KEEPALIVE_LIMIT = 64 * 1024; // brauzer bundan katta keepalive tanasini rad etadi

const clone = v => JSON.parse(JSON.stringify(v));
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const scriptCache = new Map();
const compile = file => {
  if (!scriptCache.has(file)) scriptCache.set(file, new vm.Script(read(file), { filename: path.join(ROOT, file) }));
  return scriptCache.get(file);
};

/* Navbatdagi promise zanjirlari tugaguncha kutadi (haqiqiy vaqt o'tmaydi) */
export async function settle() {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setImmediate(resolve));
}

const openApps = new Set();
export function closeAll() { [...openApps].forEach(app => app.close()); }

/* Sahifa taymerlari uchun qo'lda suriladigan soat */
function createClock() {
  let now = START_TIME, seq = 0;
  const timers = new Map();
  const add = every => (fn, ms = 0, ...args) => {
    const delay = Math.max(Number(ms) || 0, every ? 1 : 0);
    timers.set(++seq, { at: now + delay, every: every ? delay : 0, run: () => typeof fn === 'function' && fn(...args) });
    return seq;
  };
  return {
    now: () => now,
    setTimeout: add(false),
    setInterval: add(true),
    clear: id => { timers.delete(id); },
    clearAll: () => timers.clear(),
    async advance(ms) {
      const end = now + ms;
      await settle();
      for (;;) {
        const next = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
        if (!next) break;
        const [id, timer] = next;
        now = Math.max(now, timer.at);
        if (timer.every) timer.at = now + timer.every; else timers.delete(id);
        timer.run();
        await settle();
      }
      now = end;
    },
  };
}

export async function loadApp({ page = 'index.html', hash = '', storage = {}, server }) {
  const html = read(page);
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
    .map(([, attrs, code]) => ({ src: (attrs.match(/src="\/?([^"?]+)/) || [])[1], code }));
  const errors = [], warnings = []; // warnings: console.warn matnlari
  let navigations = 0; // jsdom sahifa almashtira olmaydi: location'ga yozish va reload shu yerda sanaladi
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', e => {
    if (/navigation/.test(e.message)) navigations++;
    else errors.push(e.detail?.stack || e.message);
  });
  virtualConsole.on('warn', (...a) => { warnings.push(a.map(String).join(' ')); });
  const dom = new JSDOM(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''), {
    url: 'http://localhost/' + (page === 'index.html' ? '' : page) + hash, runScripts: 'outside-only', virtualConsole,
  });
  const w = dom.window, clock = createClock(), calls = [];
  let online = true, hidden = false, closed = false;

  Object.assign(w, {
    setTimeout: clock.setTimeout, setInterval: clock.setInterval, clearTimeout: clock.clear, clearInterval: clock.clear,
    requestAnimationFrame: fn => clock.setTimeout(() => fn(clock.now()), 0),
    matchMedia: () => ({ matches: true, addEventListener() {} }),
    scrollTo() {},
  });
  w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => {}, set: () => true });
  Object.defineProperty(w.navigator, 'onLine', { get: () => online });
  Object.defineProperty(w.document, 'hidden', { get: () => hidden });
  Object.defineProperty(w.document, 'visibilityState', { get: () => (hidden ? 'hidden' : 'visible') });

  const send = async (call, size) => {
    calls.push(call);
    if (!online || (call.keepalive && size > KEEPALIVE_LIMIT)) throw new TypeError('Failed to fetch');
    const { status = 200, body = {} } = await server(call);
    const text = JSON.stringify(body);
    return { ok: status >= 200 && status < 300, status, text: async () => text, json: async () => JSON.parse(text) };
  };
  w.fetch = async (url, opts = {}) => {
    const { pathname } = new URL(url, 'http://localhost');
    if (pathname.startsWith('/data/')) return { ok: true, status: 200, json: async () => JSON.parse(read(pathname.slice(1))) };
    return send({
      method: opts.method || 'GET', path: pathname.replace('/api/v1', ''), auth: opts.headers?.Authorization || null,
      keepalive: !!opts.keepalive, body: opts.body ? JSON.parse(opts.body) : undefined,
    }, Buffer.byteLength(opts.body || ''));
  };
  // Haqiqiy beacon Authorization sarlavhasini yubora olmaydi, shuning uchun server uni 401 bilan rad etadi
  w.navigator.sendBeacon = url => {
    send({ method: 'POST', path: new URL(url, 'http://localhost').pathname.replace('/api/v1', ''), auth: null, keepalive: true }, 0).catch(() => {});
    return true;
  };

  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  const context = dom.getInternalVMContext();
  const run = code => new vm.Script(code, { filename: 'test-code.js' }).runInContext(context);
  w.__now = clock.now;
  run('Date=class extends Date{constructor(...a){if(a.length)super(...a);else super(__now())}static now(){return __now()}}');
  for (const s of scripts) s.src ? compile(s.src).runInContext(context) : run(s.code);

  const fire = (target, type, init) => target.dispatchEvent(Object.assign(new w.Event(type), init));
  const app = {
    window: w, document: w.document, run, calls, errors, warnings,
    advance: clock.advance,
    get navigations() { return navigations; },
    /* /progress ga ketgan so'rovlar */
    posts: () => calls.filter(c => c.path === '/progress' && c.method === 'POST'),
    gets: () => calls.filter(c => c.path === '/progress' && c.method === 'GET'),
    get: k => w.localStorage.getItem(k),
    getJson: k => JSON.parse(w.localStorage.getItem(k)),
    keys: () => Object.keys(w.localStorage).sort(),
    async click(el) { w.__clicked = el; run(`(function(){${el.getAttribute('onclick')}}).call(__clicked)`); await settle(); },
    async setOnline(v) { online = v; fire(w, v ? 'online' : 'offline'); await settle(); },
    /* Boshqa ilovaga o'tish yoki tabni yashirish */
    async hide() { hidden = true; fire(w.document, 'visibilitychange'); await settle(); },
    /* Tabni yopish: brauzer hodisalari shu tartibda keladi */
    async closeTab() {
      fire(w, 'beforeunload'); fire(w, 'pagehide');
      hidden = true; fire(w.document, 'visibilitychange');
      await settle();
    },
    /* Boshqa tab umumiy localStorage'ga yozdi */
    async otherTabWrites(entries) {
      for (const [key, value] of Object.entries(entries)) {
        const oldValue = w.localStorage.getItem(key), newValue = typeof value === 'string' ? value : JSON.stringify(value);
        w.localStorage.setItem(key, newValue);
        fire(w, 'storage', { key, oldValue, newValue });
      }
      await settle();
    },
    /* Shu brauzerda keyingi sahifa: localStorage saqlanadi, qolgan hammasi yangidan */
    reopen(opts = {}) {
      const next = { ...w.localStorage };
      app.close();
      return loadApp({ page, hash, server, ...opts, storage: next });
    },
    close() {
      if (closed) return;
      closed = true; openApps.delete(app); clock.clearAll(); w.close();
    },
  };
  openApps.add(app);
  await settle();
  return app;
}

/* ── Soxta server ──
   /progress qoidalari progress-contract.js dagi jadvalga mos: shu jadval haqiqiy backend router'ida ham
   sinaladi (backend/tests/progress.test.js), shuning uchun ikkalasi bir-biridan uzoqlashmaydi. */
const USERS = {
  1: { id: 1, name: 'Aziza', email: 'a@test.uz', role: 'user' },
  2: { id: 2, name: 'Bobur', email: 'b@test.uz', role: 'user' },
  9: { id: 9, name: 'Admin', email: 'admin@test.uz', role: 'admin' },
};
export const user = id => clone(USERS[id]);
/* Kirib turgan user'ning localStorage'i */
export const session = (id, extra = {}) => ({ eng_token: `tok${id}`, eng_user: user(id), eng_owner: String(id), ...extra });

const isNil = v => v === undefined || v === null;
const isObj = v => typeof v === 'object' && !Array.isArray(v);

export function saveProgress(state, body) {
  const { done, stats, speakHistory, currentLesson, xp, achievements } = body;
  if (![done, speakHistory].every(v => isNil(v) || Array.isArray(v)) || ![stats, currentLesson].every(v => isNil(v) || isObj(v))) {
    return { status: 400, body: { error: 'Noto\'g\'ri qiymat' } };
  }
  const patch = {};
  if (!isNil(done)) patch.done = done;
  if (!isNil(stats)) patch.stats = stats;
  if (!isNil(speakHistory)) patch.speakHistory = speakHistory;
  if (currentLesson !== undefined) patch.currentLesson = currentLesson;
  if (Object.keys(patch).length) state.progress = { ...state.progress, ...clone(patch) };
  state.done = [...new Set([...state.done, ...(done || []).filter(id => Number.isInteger(id) && id >= 1 && id <= 22)])];
  if (typeof xp === 'number' && xp >= 0) state.xp = xp;
  state.achievements = [...new Set([...state.achievements, ...(achievements || [])])];
  return { status: 200, body: { saved: true } };
}

/* accounts: {1:{progress,done,xp,achievements,startLesson}}.
   server.intercept(call): javobni almashtiradi ({status,body}), 'network' = tarmoq xatosi, 'hang' = javob kelmaydi.
   server.holdGets(): GET /progress javobini ushlab turadi va qo'yib yuboruvchi funksiyani qaytaradi. */
export function fakeServer(accounts = {}) {
  const states = {};
  for (const id of Object.keys(USERS)) states[id] = { progress: null, done: [], xp: 0, achievements: [], startLesson: 1, ...clone(accounts[id] || {}) };
  let gate = null, logins = 0;
  const expired = new Set();
  const server = async call => {
    const forced = await server.intercept?.(call);
    if (forced === 'network') throw new TypeError('Failed to fetch');
    if (forced === 'hang') return new Promise(() => {});
    if (forced) return forced;
    if (call.path === '/auth/config') return { body: {} };
    if (['/auth/login', '/auth/register', '/auth/google', '/auth/telegram'].includes(call.path)) {
      const found = Object.values(USERS).find(u => u.email === call.body.email);
      return found ? { body: { token: `tok${found.id}.${++logins}`, user: clone(found) } } : { status: 401, body: { error: 'Email yoki parol noto\'g\'ri' } };
    }
    const token = call.auth?.replace('Bearer ', ''), id = token?.match(/^tok(\d+)/)?.[1];
    if (!id || expired.has(token)) return { status: 401, body: { error: 'Token yaroqsiz' } };
    const s = states[id];
    if (call.path === '/progress' && call.method === 'GET') {
      const body = clone(s);
      if (gate) await gate;
      return { body };
    }
    if (call.path === '/progress' && call.method === 'POST') return saveProgress(s, call.body);
    if (call.path === '/progress/current-lesson') {
      const { lessonId, lessonTitle } = call.body;
      return saveProgress(s, { currentLesson: lessonId ? { id: lessonId, title: lessonTitle } : null });
    }
    if (call.path === '/progress/update-start-lesson') {
      s.startLesson = call.body.startLesson;
      return { body: { saved: true, startLesson: s.startLesson } };
    }
    return { body: {} };
  };
  return Object.assign(server, {
    intercept: null,
    state: id => states[id],
    expire: token => expired.add(token),
    holdGets() {
      let release;
      gate = new Promise(resolve => { release = resolve; });
      return async () => { gate = null; release(); await settle(); };
    },
  });
}
