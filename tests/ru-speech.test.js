/* RuSpeech: soxta speechSynthesis / SpeechRecognition / MediaRecorder bilan */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const SRC = readFileSync('js/ru/ru-speech.js', 'utf8');
const RU = { name: 'Google русский', voiceURI: 'g-ru', lang: 'ru-RU', localService: false };
const ESPEAK = { name: 'Russian eSpeak', voiceURI: 'e-ru', lang: 'ru', localService: true };
const EN = { name: 'Google US English', voiceURI: 'g-en', lang: 'en-US', localService: false };
const CHROME = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130 Safari/537.36';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36';

let S, said, voices, synth, srs, tracks, recs, off;
const ADD = [window, document].map(t => [t, t.addEventListener.bind(t)]);
const set = (o, k, value) => Object.defineProperty(o, k, { value, configurable: true, writable: true });

class FakeSR {
  constructor() { srs.push(this) }
  start() { this.started = true }
  stop() { this.stopped = true }
  abort() { this.aborted = true; this.onend?.() }
  hear(...list) { this.onresult?.({ results: list.map(t => Object.assign([{ transcript: t }], { isFinal: true })) }) }
}
class FakeMR {
  static isTypeSupported() { return true }
  constructor(stream, o) { this.state = 'inactive'; this.mimeType = o.mimeType; recs.push(this) }
  start() { this.state = 'recording' }
  stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['x']) }); this.onstop() }
}

/* Har test yangi modul: eskisining hodisalari olib tashlanadi */
function load(o = {}) {
  off.forEach(f => f()); off = [];
  for (const [t, add] of ADD) t.addEventListener = (n, f) => { add(n, f); off.push(() => t.removeEventListener(n, f)) };
  voices = o.voices || [EN, RU];
  set(navigator, 'userAgent', o.ua || CHROME);
  set(navigator, 'onLine', o.online !== false);
  set(navigator, 'permissions', o.permissions);
  set(navigator, 'mediaDevices', o.media === null ? undefined : {
    getUserMedia: o.gum || vi.fn(async () => { const t = { stop: vi.fn() }; tracks.push(t); return { getTracks: () => [t] } }),
    enumerateDevices: async () => o.devices || [],
  });
  set(window, 'speechSynthesis', o.synth === null ? undefined : synth);
  set(window, 'SpeechRecognition', undefined);
  set(window, 'webkitSpeechRecognition', o.sr === null ? undefined : FakeSR);
  set(window, 'MediaRecorder', o.mr === null ? undefined : FakeMR);
  (0, eval)(SRC);
  S = window.RuSpeech;
}
const lastU = () => said[said.length - 1];
const finishU = u => { u.onstart?.(); synth.speaking = false; u.onend?.() };
const hide = v => { set(document, 'hidden', v); document.dispatchEvent(new Event('visibilitychange')) };

beforeEach(() => {
  vi.useFakeTimers();
  said = []; srs = []; tracks = []; recs = []; off = [];
  synth = Object.assign(new EventTarget(), {
    speaking: false, pending: false, paused: false, resume: vi.fn(),
    getVoices: () => voices, cancel: vi.fn(() => { synth.speaking = false }),
    speak: u => { said.push(u); synth.speaking = true },
  });
  set(window, 'SpeechSynthesisUtterance', function (t) { this.text = t });
  let n = 0;
  URL.createObjectURL = vi.fn(() => 'blob:' + ++n);
  URL.revokeObjectURL = vi.fn();
  set(document, 'hidden', false);
  load();
});
afterEach(() => { off.forEach(f => f()); vi.restoreAllMocks(); vi.useRealTimers() });

describe('o\'qib berish', () => {
  it('ruscha ovoz tanlanadi, sifatlisi ustun, urg\'u belgisi o\'qilmaydi', () => {
    load({ voices: [EN, ESPEAK, RU] });
    S.say('Я живу́ в Ташке́нте, мой ёж.');
    expect(lastU()).toMatchObject({ text: 'Я живу в Ташкенте, мой ёж.', voice: RU, lang: 'ru-RU', rate: 0.9 });
    S.stop();
    S.say('й'.normalize('NFD') + 'од', { slow: true });
    vi.advanceTimersByTime(100);
    expect(lastU()).toMatchObject({ text: 'йод', rate: 0.6 });
  });

  it('internetsiz faqat qurilmadagi ovoz; Android "ru_RU" ham ruscha', () => {
    load({ voices: [RU, ESPEAK], online: false });
    S.say('Да'); expect(lastU().voice).toBe(ESPEAK);
    load({ voices: [RU], online: false }); expect(S.canSpeak()).toBe(false);
    load({ voices: [{ name: 'ru', lang: 'ru_RU' }] }); expect(S.canSpeak()).toBe(true);
  });

  it('ovozlar kech kelsa kutadi va obunachiga aytadi', () => {
    load({ voices: [] });
    const seen = vi.fn(); S.on(seen);
    expect(S.canSpeak()).toBe(false);
    S.say('Привет');
    vi.advanceTimersByTime(300); expect(said).toHaveLength(0);
    voices = [RU]; synth.dispatchEvent(new Event('voiceschanged'));
    expect(seen).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(300); expect(said).toHaveLength(1);
  });

  it('ruscha ovoz yo\'q: onend bir marta, yo\'riqnoma bor', () => {
    load({ voices: [EN] });
    const end = vi.fn(); S.say('Да', { onend: end });
    vi.advanceTimersByTime(5000);
    expect(end.mock.calls).toEqual([[{ ok: false, reason: 'novoice' }]]);
    expect(S.voiceHelp()).toContain('Linux');
    load({ synth: null }); expect(S.canSpeak()).toBe(false);
    S.say('Да', { onend: end }); expect(end).toHaveBeenCalledTimes(2);
  });

  it.each([[ANDROID, 'Android:'], ['(Windows NT 10.0) Chrome/130', 'Windows:'], ['(iPhone; CPU) Safari', 'iPhone:']])('yo\'riqnoma: %s', (ua, t) => {
    load({ ua, voices: [EN] }); expect(S.voiceHelp()).toContain(t);
    load({ ua }); expect(S.voiceHelp()).toBe('');
  });

  it('uzun matn bo\'laklarga bo\'linadi, so\'z yo\'qolmaydi, onend oxirida', () => {
    const long = 'Я живу в большом городе, '.repeat(20) + 'и работаю в школе. Мой дом там.';
    const end = vi.fn(); S.say(long, { slow: true, onend: end });
    while (!end.mock.calls.length && said.length < 50) finishU(lastU());
    expect(said.every(u => u.text.length <= 90)).toBe(true);
    expect(said.map(u => u.text).join(' ')).toBe(long);
    expect(end.mock.calls).toEqual([[{ ok: true, reason: 'end' }]]);
  });

  it('ketma-ket bosish: faqat oxirgisi o\'qiladi, eskilarining onend\'i keladi', () => {
    const a = vi.fn(), b = vi.fn(), c = vi.fn();
    S.say('Раз', { onend: a });
    S.say('Два', { onend: b }); S.say('Три', { onend: c });
    vi.advanceTimersByTime(100);
    expect(said.map(u => u.text)).toEqual(['Раз', 'Три']);
    expect(a).toHaveBeenCalledWith({ ok: false, reason: 'stop' });
    expect(b).toHaveBeenCalledTimes(1); expect(c).not.toHaveBeenCalled();
    said[0].onend(); expect(a).toHaveBeenCalledTimes(1);
  });

  it('jim qolgan yoki xato bergan ovoz o\'rniga boshqasi, u ham bo\'lmasa canSpeak false', () => {
    load({ voices: [RU, ESPEAK] });
    const end = vi.fn(); S.say('Да', { onend: end });
    vi.advanceTimersByTime(6100); expect(lastU().voice).toBe(ESPEAK);
    lastU().onerror({ error: 'synthesis-failed' });
    vi.advanceTimersByTime(100);
    expect(end).toHaveBeenCalledWith({ ok: false, reason: 'error' });
    expect(S.canSpeak()).toBe(false);
  });

  it('onend kelmasa ham tugaydi; sahifa yashirilsa to\'xtaydi', () => {
    const end = vi.fn(); S.say('Да', { onend: end });
    lastU().onstart(); vi.advanceTimersByTime(5000); expect(end).not.toHaveBeenCalled();
    synth.speaking = false; vi.advanceTimersByTime(2100);
    expect(end).toHaveBeenCalledWith({ ok: true, reason: 'end' });
    const e2 = vi.fn(); S.say('Нет', { onend: e2 }); hide(true);
    expect(e2).toHaveBeenCalledWith({ ok: false, reason: 'stop' });
    expect(synth.cancel).toHaveBeenCalled();
  });
});

describe('nutqni tanish', () => {
  const cb = () => ({ onresult: vi.fn(), onend: vi.fn(), onerror: vi.fn() });

  it('ru-RU, oraliq natija; brauzer to\'xtab qolsa maxMs gacha davom etadi', () => {
    const c = cb(); S.listen({ ...c, maxMs: 5000 });
    expect(srs[0]).toMatchObject({ lang: 'ru-RU', interimResults: true, continuous: true });
    srs[0].onstart(); srs[0].hear('я живу'); vi.advanceTimersByTime(1000);
    srs[0].onend(); vi.advanceTimersByTime(200);
    expect(srs).toHaveLength(2);
    srs[1].onstart(); srs[1].hear('в Ташкенте');
    expect(c.onresult).toHaveBeenLastCalledWith('я живу в Ташкенте', true);
    vi.advanceTimersByTime(4000);
    expect(srs[1].stopped).toBe(true); srs[1].onend();
    expect(c.onend.mock.calls).toEqual([['я живу в Ташкенте', { reason: 'time' }]]);
    expect(c.onerror).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5000); expect(srs).toHaveLength(2);
  });

  it('no-speech: qayta ulanadi, oxirida "eshitilmadi"', () => {
    const c = cb(); S.listen({ ...c, maxMs: 3000 });
    srs[0].onstart(); vi.advanceTimersByTime(1000);
    srs[0].onerror({ error: 'no-speech' }); srs[0].onend();
    expect(c.onerror).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2500); srs[1].onend();
    expect(c.onerror.mock.calls[0][0]).toMatchObject({ code: 'silent', text: expect.stringContaining('eshitilmadi') });
    expect(c.onend).toHaveBeenCalledTimes(1);
  });

  it('stop(): oxirgi so\'zlar olinadi, brauzer jim tursa ham tugaydi', () => {
    const c = cb(), h = S.listen(c);
    srs[0].onstart(); h.stop(); srs[0].hear('да');
    vi.advanceTimersByTime(1600); h.stop();
    expect(c.onend.mock.calls).toEqual([['да', { reason: 'stop' }]]);
  });

  it('silence: jimlikdan keyin o\'zi tugaydi', () => {
    const c = cb(); S.listen({ ...c, silence: 1500 });
    srs[0].onstart(); srs[0].hear('да'); vi.advanceTimersByTime(1600);
    expect(srs[0].stopped).toBe(true); srs[0].onend();
    expect(c.onend).toHaveBeenCalledWith('да', { reason: 'silence' });
  });

  it('bir vaqtda bitta seans; say() mikrofonni yopadi', () => {
    const a = cb(), b = cb(); S.listen(a); S.listen(b);
    expect(srs[0].aborted).toBe(true);
    expect(a.onend).toHaveBeenCalledTimes(1);
    srs[1].hear('да'); expect(a.onresult).not.toHaveBeenCalled(); expect(b.onresult).toHaveBeenCalled();
    S.say('Да'); expect(srs[1].aborted).toBe(true); expect(b.onend).toHaveBeenCalledTimes(1);
  });

  it.each([['not-allowed', 'denied', false], ['audio-capture', 'nomic', false], ['service-not-allowed', 'noservice', false], ['network', 'network', true]])('%s xatosi', (error, code, can) => {
    const c = cb(); S.listen(c);
    srs[0].onerror({ error }); srs[0].onend();
    expect(c.onerror).toHaveBeenCalledTimes(1);
    expect(c.onerror.mock.calls[0][0].code).toBe(code);
    expect(c.onend).toHaveBeenCalledTimes(1);
    expect(S.canListen()).toBe(can);
    vi.advanceTimersByTime(20000); expect(srs).toHaveLength(1);
  });

  it('network ikki marta (Chromium, Brave): xizmat yo\'q deb olinadi', () => {
    for (let i = 0; i < 2; i++) { S.listen({}); srs[i].onerror({ error: 'network' }); srs[i].onend() }
    expect(S.canListen()).toBe(false); expect(S.micHelp()).toContain('xizmati');
  });

  it('ruxsat keyin berilsa canListen qaytadi; oyna shunchaki yopilsa o\'chmaydi', async () => {
    const p = { state: 'denied' };
    load({ permissions: { query: async () => p } });
    await vi.advanceTimersByTimeAsync(0);
    expect(S.canListen()).toBe(false);
    const seen = vi.fn(); S.on(seen); p.state = 'prompt'; p.onchange();
    expect(S.canListen()).toBe(true); expect(seen).toHaveBeenCalled();
    S.listen({}); srs[0].onerror({ error: 'not-allowed' }); srs[0].onend();
    expect(S.canListen()).toBe(true);
  });

  it('brauzer qo\'llamasa, internet yoki mikrofon bo\'lmasa', async () => {
    load({ sr: null }); const c = cb(); S.listen(c); vi.advanceTimersByTime(1);
    expect(S.canListen()).toBe(false); expect(c.onerror.mock.calls[0][0].code).toBe('unsupported'); expect(c.onend).toHaveBeenCalledTimes(1);
    load({ online: false }); expect(S.canListen()).toBe(false);
    load({ devices: [{ kind: 'audiooutput' }] }); await vi.advanceTimersByTimeAsync(0);
    expect(S.canListen()).toBe(false); expect(S.canRecord()).toBe(false);
  });

  it('Android: takror kelgan bo\'laklar qo\'shilib ketmaydi', () => {
    load({ ua: ANDROID }); const c = cb(); S.listen(c);
    expect(srs[0].continuous).toBe(false);
    srs[0].hear('я', 'я живу', 'я живу в Ташкенте');
    expect(c.onresult).toHaveBeenLastCalledWith('я живу в Ташкенте', true);
  });

  it('ochilib-yopilaversa cheksiz aylanmaydi', () => {
    const c = cb(); S.listen({ ...c, maxMs: 60000 });
    for (let i = 0; i < 10 && srs[i]; i++) { srs[i].onend(); vi.advanceTimersByTime(160) }
    expect(srs.length).toBeLessThan(6); expect(c.onerror.mock.calls[0][0].code).toBe('fail');
  });
});

describe('o\'zini yozib eshitish', () => {
  it('stop(): url beradi, mikrofon yopiladi, eski yozuvlar bo\'shatiladi', async () => {
    const h = await S.record({});
    expect(h.url).toBeNull();
    expect(await h.stop()).toBe('blob:1'); expect(h.url).toBe('blob:1');
    expect(tracks[0].stop).toHaveBeenCalled();
    for (let i = 0; i < 3; i++) await (await S.record()).stop();
    expect(URL.revokeObjectURL.mock.calls).toEqual([['blob:1']]);
    S.free(); expect(URL.revokeObjectURL).toHaveBeenCalledTimes(4);
  });

  it('maxMs va sahifa yashirilishi yozuvni tugatadi', async () => {
    const h = await S.record({ maxMs: 1000 }); vi.advanceTimersByTime(1000);
    expect(await h.done).toBe('blob:1');
    const h2 = await S.record(); hide(true);
    expect(await h2.done).toBe('blob:2'); expect(tracks[1].stop).toHaveBeenCalled();
  });

  it('ruxsat kutilayotganda to\'xtatilsa mikrofon ochiq qolmaydi', async () => {
    const p = S.record(); S.stop(); const h = await p;
    expect(h.url).toBeNull(); expect(recs).toHaveLength(0); expect(tracks[0].stop).toHaveBeenCalled();
  });

  it('xatoda reject bo\'lmaydi', async () => {
    load({ gum: async () => { throw Object.assign(new Error(), { name: 'NotAllowedError' }) } });
    expect(await S.record()).toMatchObject({ url: null, error: { code: 'denied' } });
    load({ mr: null }); expect((await S.record()).error.code).toBe('norecord');
    load({ media: null }); const h = await S.record(); expect(await h.stop()).toBeNull();
  });

  it('kompyuterda tanish bilan birga, telefonda faqat bittasi', async () => {
    S.listen({}); expect((await S.record()).error).toBeNull(); expect(srs[0].aborted).toBeUndefined();
    S.stop();
    load({ ua: ANDROID }); S.listen({}); expect((await S.record()).error.code).toBe('shared');
    S.stop(); await S.record(); const onerror = vi.fn(); S.listen({ onerror }); vi.advanceTimersByTime(1);
    expect(onerror.mock.calls[0][0].code).toBe('shared');
  });
});
