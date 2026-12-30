// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

/* sw.js soxta Cache API bilan: kalit to'liq manzil, brauzerdagidek; Response haqiqiy (node) */
const O = 'https://sayt.uz', abs = q => new URL(typeof q === 'string' ? q : q.url, O).href;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const COURSE = { stages: [{ lessons: [{ id: '0a' }, { id: 1 }, { id: 6 }] }, {}] };
const code = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const NOW = code.match(/const CACHE='(eng-v\d+)'/)[1];

function worker(stores = {}, src = code) {
  const all = new Map(Object.entries(stores).map(([n, o]) => [n, new Map(Object.entries(o).map(([k, v]) => [abs(k), v]))])), on = {}, w = { all, net: {}, online: true };
  const open = async n => {
    if (!all.has(n)) all.set(n, new Map());
    const m = all.get(n);
    return { put: async (q, r) => { m.set(abs(q), r); }, match: async q => m.get(abs(q))?.clone(), delete: async q => m.delete(abs(q)), keys: async () => [...m.keys()].map(url => ({ url })),
      add: async q => { const r = await fetch(q); if (!r.ok) throw new TypeError('add'); m.set(abs(q), r); } };
  };
  const fetch = async q => { if (!w.online) throw new TypeError('oflayn'); const r = w.net[new URL(abs(q)).pathname]; return r ? r() : new Response('ok'); };
  const caches = { open, keys: async () => [...all.keys()], delete: async n => all.delete(n), match: async q => { for (const m of all.values()) if (m.has(abs(q))) return m.get(abs(q)).clone(); } };
  const self = { addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {}, location: { origin: O } }, clients = { claim: async () => { w.claimed = true; } };
  class Req { constructor(u) { this.url = abs(u); } }
  new Function('self', 'clients', 'caches', 'fetch', 'Request', src)(self, clients, caches, fetch, Req);
  const fire = async (t, e = {}) => { let p; on[t]({ ...e, waitUntil: x => { p = x; }, respondWith: x => { p = x; } }); const v = await p; await new Promise(r => setTimeout(r)); return v; };
  w.update = async () => { await fire('install'); await fire('activate'); };
  w.get = url => fire('fetch', { request: { method: 'GET', url: abs(url), destination: '' } });
  w.keys = n => [...(all.get(n)?.keys() || [])].map(k => k.replace(O, '')).sort();
  return w;
}
const at = n => `/data/ru/lesson-${n}.json`;

describe('sw.js: darslar keshi', () => {
  it("dars oldindan yuklanmaydi, ochilganda alohida keshga tushadi va oflayn qaytadi", async () => {
    const w = worker(); w.net['/data/ru/course.json'] = () => json(COURSE);
    await w.update();
    expect(w.claimed).toBe(true);
    expect(w.keys(NOW)).toContain('/data/ru/course.json');
    expect([...w.keys(NOW), ...w.keys('eng-darslar')].filter(k => k.includes('/ru/lesson-'))).toEqual([]);
    w.online = false; expect((await w.get(at(6))).status).toBe(503);
    w.online = true; w.net[at(6)] = () => json({ n: 1 }); await w.get(at(6));
    w.net[at(6)] = () => json({ n: 2 }); await w.get(at(6) + '?v=9'); // tarmoqdagisi ustun, nusxa bitta
    expect(w.keys('eng-darslar')).toEqual([at(6)]);
    expect(w.keys(NOW)).not.toContain(at(6));
    w.online = false; expect(await (await w.get(at(6))).json()).toEqual({ n: 2 });
  });

  it("yangilanishda ochilgan rus va ingliz darslari saqlanadi: eng yangi nusxasi, eski keshlar o'chadi", async () => {
    const w = worker({
      'eng-v9': { [at(1)]: json('v9'), [at(6)]: json('v9') },
      'eng-v34': { [at(1)]: json('v34'), '/data/lessons.json': json('ingliz'), '/js/api.js?v=34': json('js') },
      'eng-darslar': { [at('0a')]: json('yangi') }, 'boshqa': { '/x': json(1) },
    });
    w.all.get('eng-v34').set(abs(at('0a')), json('v34'));
    w.net['/data/ru/course.json'] = () => json(COURSE);
    await w.update();
    expect([...w.all.keys()].sort()).toEqual(['eng-darslar', NOW].sort());
    expect(w.keys('eng-darslar')).toEqual(['/data/lessons.json', at('0a'), at(1), at(6)]);
    w.online = false;
    const got = []; for (const u of [at('0a'), at(1), at(6), '/data/lessons.json']) got.push(await (await w.get(u)).json());
    expect(got).toEqual(['yangi', 'v34', 'v9', 'ingliz']);
    expect(w.keys(NOW)).not.toContain('/js/api.js?v=34');
  });

  it("o'rnatishda yuklanmay qolgan oy darslari eskisidan olinadi, yuklangani ustiga yozilmaydi", async () => {
    const w = worker({ 'eng-v34': { '/data/lessons-month-1.json': json('eski'), '/data/lessons-month-2.json': json('eski') } });
    w.net['/data/lessons-month-1.json'] = () => json('', 500); w.net['/data/lessons-month-2.json'] = () => json('yangi');
    await w.update(); w.online = false;
    expect([await (await w.get('/data/lessons-month-1.json')).json(), await (await w.get('/data/lessons-month-2.json')).json()]).toEqual(['eski', 'yangi']);
  });

  it("kursdan olib tashlangan dars o'chadi: yangilanishda va 404 da; course.json buzuq bo'lsa hech narsa o'chmaydi", async () => {
    const w = worker({ 'eng-darslar': { [at(99)]: json(1), [at(6)]: json(1) } });
    w.net['/data/ru/course.json'] = () => json(COURSE);
    await w.update(); expect(w.keys('eng-darslar')).toEqual([at(6)]);
    w.net[at(6)] = () => new Response('yo\'q', { status: 404 }); await w.get(at(6));
    expect(w.keys('eng-darslar')).toEqual([]);
    const b = worker({ 'eng-v34': { [at(99)]: json(1) } }); b.net['/data/ru/course.json'] = () => new Response('<html>');
    await b.update(); expect([b.keys('eng-darslar'), b.all.has('eng-v34'), b.claimed]).toEqual([[at(99)], false, true]);
  });

  it('yangi kurs darsi ("1.1") ham alohida keshga tushadi va yangilanishda saqlanadi', async () => {
    const w = worker({ 'eng-v35': { [at('1.1')]: json('eski') } });
    w.net['/data/ru/course.json'] = () => json({ stages: [{ lessons: [{ id: '1.1' }, { id: '1.2' }] }] });
    await w.update(); w.net[at('1.2')] = () => json('yangi'); await w.get(at('1.2'));
    expect(w.keys('eng-darslar')).toEqual([at('1.1'), at('1.2')]);
    w.online = false; expect([await (await w.get(at('1.1'))).json(), await (await w.get(at('1.2'))).json()]).toEqual(['eski', 'yangi']);
  });

  it("server xatosi va HTML javob saqlangan darsni buzmaydi; api va POST keshga tushmaydi", async () => {
    const w = worker({ 'eng-darslar': { [at(6)]: json('yaxshi') } });
    w.net[at(6)] = () => json('', 500); await w.get(at(6));
    w.net[at(6)] = () => new Response('<html>kirish', { headers: { 'content-type': 'text/html' } }); await w.get(at(6));
    w.online = false; expect(await (await w.get(at(6))).json()).toBe('yaxshi');
    w.online = true;
    expect(await w.get('/api/v1/ru/progress')).toBeUndefined();
    expect([...w.all.keys()]).toEqual(['eng-darslar']);
  });

  it("bump-version.sh almashtiradigan qator joyida, darslar keshi nomi o'zgarmaydi", () => {
    const next = code.replace(/const CACHE='eng-v[0-9]*'/, "const CACHE='eng-v999'"); // skriptdagi sed bilan bir xil
    expect(next.match(/^const CACHE='eng-v999';$/m)).toBeTruthy();
    expect(next).toContain("const DARS='eng-darslar';");
    expect(fs.readFileSync(new URL('../scripts/bump-version.sh', import.meta.url), 'utf8')).toContain("s/const CACHE='eng-v[0-9]*'/const CACHE='eng-v$NEW'/");
  });
});
