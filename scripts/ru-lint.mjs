#!/usr/bin/env node
/* Rus tili darslari uchun tahririy hisobot (test emas: natija har doim 0, qarorni muharrir qiladi).
   node scripts/ru-lint.mjs          — saytdagi kursning hamma darsi
   node scripts/ru-lint.mjs 3 0b     — faqat shu darslar (oldingi darslar baribir hisobga olinadi)
   node scripts/ru-lint.mjs 1.1      — yangi kurs: faqat yangi darslar hisobga olinadi, eski kurs so'zlari emas
   a) ro'yxatda yo'q so'zlar  b) takror kiritilgan so'zlar  c) hali o'tilmagan grammatika
   d) har xil urg'u            e) to'g'ri javob o'rni taqsimoti */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = new URL('../', import.meta.url), DIR = process.env.RU_DATA ? pathToFileURL(process.env.RU_DATA + '/') : new URL('data/ru/', ROOT);
const box = { window: {} };
vm.runInNewContext(readFileSync(new URL('js/ru/ru-check.js', ROOT), 'utf8'), box);
const R = box.window.RuCheck;
const setOf = s => new Set(s.trim().split(/\s+/));

/* Dars tartibi course.json dan (hamma daraja ketma-ket). Unda hali yo'q darslar (yozilayotgan daraja) oxirida, raqami bo'yicha */
const isNew = id => /^\d\.\d$/.test(id), args = process.argv.slice(2).map(String), first = (() => { try { return JSON.parse(readFileSync(new URL('course.json', DIR), 'utf8')).stages[0].id; } catch { return ''; } })();
const NEW = args.length ? args.some(isNew) : first === '1', COURSE = NEW && existsSync(new URL('kurs-yangi.json', DIR)) ? 'kurs-yangi.json' : 'course.json';
const listed = (() => { try { return JSON.parse(readFileSync(new URL(COURSE, DIR), 'utf8')).stages.flatMap(s => s.lessons || []).map(l => String(l.id)); } catch (e) { console.log(`! ${COURSE} o'qilmadi: ${e.message}`); return NEW ? [] : ['0a', '0b']; } })();
const order = [...listed, ...Array.from({ length: 99 }, (_, i) => NEW ? `${Math.floor(i / 9) + 1}.${i % 9 + 1}` : String(i + 1)).filter(id => !listed.includes(id))];
const rank = id => order.indexOf(String(id));
const names = readdirSync(DIR).filter(f => /^lesson-.+\.json$/.test(f)), idOf = f => f.slice(7, -5);
const lessons = names.filter(f => isNew(idOf(f)) === NEW).flatMap(f => {
  try { return [JSON.parse(readFileSync(new URL(f, DIR), 'utf8'))]; } catch (e) { console.log(`! ${f}: JSON o'qilmadi (${e.message})`); return []; }
}).sort((a, b) => rank(a.id) - rank(b.id));
const only = args.filter(id => isNew(id) === NEW), other = args.length ? args.filter(id => isNew(id) !== NEW) : names.map(idOf).filter(isNew); // boshqa kursniki alohida yurgiziladi
const chosen = lessons.filter(l => !only.length || only.includes(String(l.id)));

/* ── Lug'at yordamchilari ── */
/* Yopiq so'zlar: qoida kartalarida o'rgatiladi, words ro'yxatida bo'lishi shart emas */
const CLOSED = setOf(`я ты он она оно мы вы они меня тебя его ее нас вас их мне тебе ему ей нам вам им мной тобой ним ней ними него нее них нем обо
 мой моя мое мои моего моей моем моих мою моим твой твоя твое твои твоего твоей твоем твою наш наша наше наши нашу нашей нашего нашем ваш ваша ваше ваши вашу вашей вашего вашем
 это этот эта эти эту этого этой этом кто что кого кому чем ком чего где куда откуда когда как какой какая какое какие какую почему сколько
 в во на с со из от до к ко о об у по за без для под над при и а но или не нет да ли же есть
 был была было были буду будешь будет будем будете будут если чтобы который которая которое которые`);
const NAMES = setOf(`али анна ольга мадина ташкент самарканд бухара хива андижан фергана наманган нукус москва петербург санкт казань россия узбекистан казахстан китай англия америка турция германия
 иван иванов рустам юлия игорь каримов карим виктор максим олег ирина мария саша маша тимур азиз дильшод лола зухра антон сергей наташа елена чиланзар чорсу фаррух петрович`);
const NUMBERS = /^(ноль|один|одна|одно|одну|два|две|три|четыре|пять|пяти|шесть|шести|семь|семи|восемь|восьми|девять|девяти|десять|десяти|(?:один|две|три|четыр|пят|шест|сем|восем|девят)надцать|двадцать|тридцать|сорок|(?:пять|шесть|семь|восемь)десят|девяносто|сто|двести|(?:три|четыре)ста|(?:пять|шесть|семь|восемь|девять)сот|тысяч[аиу]?|миллион(?:а|ов)?)$/;
/* Dasturda "ibora" deb ruxsat berilgan tayyor gaplar: shu darsdan boshlab so'z va grammatika hisobiga kirmaydi */
const PHRASES = [
  [0, 'здравствуйте'], [0, 'привет'], [0, 'спасибо'], [0, 'пожалуйста'], [0, 'до свидания'], [0, 'извините'], [0, 'как дела'], [0, 'хорошо'],
  [0, 'как вас зовут'], [0, 'как тебя зовут'], [0, 'меня зовут'], [0, 'очень приятно'], [0, 'добрый день'], [0, 'добрый вечер'], [0, 'доброе утро'],
  [4, 'домаадв'], [8, 'сколько стоит'], [9, 'нет денег'], [9, 'нет времени'], [8, 'с удовольствием'], [10, 'который час'], [10, 'мне \\|'], [10, 'сколько (?:вам|тебе|ему|ей) лет'], [10, 'мне \\S+(?: \\S+)? (?:лет|года?)'], [11, 'родился'], [11, 'родилась'],
  [14, 'как дойти до'], [18, 'встретимся'], [18, 'давайте'], [18, 'давай'], [19, 'не могли бы вы'], [19, 'дайте мне'],
  // A2-DASTUR.md, "Ibora" ustuni
  [25, 'в этом году'], [27, 'похож[аи]? на папу'], [28, 'с днем рождения'], [28, 'с новым годом'], [29, 'познакомьтесь'], [30, 'боюсь собаки'], [31, 'угощайтесь'], [32, 'счастливого пути'], [33, 'передо мной'],
  [34, 'выходите на следующей'], [35, 'заберу завтра'], [36, 'можно посмотреть квартиру'], [40, 'будьте как домаадв'], [43, 'хо(?:теть|чу|чешь|чет|тим|тите|тят) есть'], [45, 'расскажите о себе'],
];
/* Yangi kursda tayyor ibora: qoidasi keyin o'tiladi (1.1 va 1.2) */
const NEW_PHRASES = ['я не понимаю', 'понимаете', 'повторите', 'повтори', 'извини', 'еще раз', 'медленнее', 'одну минуту', 'что это значит', 'как это по русски', 'я плохо говорю по русски', '(?:как |а )?у (?:вас|тебя|меня)(?: все)?(?: дела| хорошо)?'];
/* Yangi kursda qoida qaysi darsda ochiladi (YANGI-REJA.md). Yo'q bo'lsa bu kursda o'tilmaydi */
const NEW_FROM = { 'мой/твой/наш': '1.4', "fe'l": '2.1', "2-tur fe'l (-ю -ишь -ит)": '2.2', "fe'lning -ть shakli": '4.1', 'в/на + -е (-da)': '3.1', 'меня/тебя/... (-ni)': '4.3', 'хочу́/могу́/мо́жно': '4.1', 'э́тот/э́та': '3.3',
  "у меня́ (bor/yo'q)": '3.2', 'нет + -а/-ы': '5.2', 'son + ot': '5.1', "o'tgan zamon (-л)": '6.2', 'иду́/куда́': '7.1', 'е́хать/е́здить/ходи́ть': '7.1', 'из/от/без/мно́го + shakl': '5.2', 'бу́ду': '6.3', "tugallangan o'tgan zamon (сде́лал)": '6.4',
  'сде́лаю/куплю́': '6.4', 'buyruq (да́йте)': '7.3', 'мне/ему́ (-ga), ну́жно': '4.2', 'с + -ом/-ой (bilan)': '7.4', 'потому́ что/поэ́тому': '8.2', 'kun nomi (в сре́ду)': '6.1', 'в/на + -у (-ga)': '7.1', '-у/-ю (-ni)': '4.3' };
const opensAt = (from, name) => !NEW ? rank(from) : name in NEW_FROM ? rank(NEW_FROM[name]) : Infinity;
const opensIn = (from, name) => !NEW ? `${from}-dars` : name in NEW_FROM ? `${NEW_FROM[name]}-dars` : "bu kursda yo'q";
/* O'zagi o'zgaradigan so'zlar: qaysi lug'at so'ziga tegishli */
const ODD = Object.entries({
  'дети детей детям детьми детях': 'ребенок', 'люди людей людям людьми людях': 'человек', 'друзья друзей друзьям друзьями': 'друг', 'иду идешь идет идем идете идут шел шла шли': 'идти', 'еду едешь едет едем едете едут': 'ехать',
  'хочу хочешь хочет хотим хотите хотят': 'хотеть', 'могу можешь может можем можете могут': 'мочь', 'живу живешь живет живем живете живут': 'жить', 'пью пьешь пьет пьем пьете пьют': 'пить', 'ем ешь ест едим едите едят ел ела ели': 'есть',
  'пишу пишешь пишет пишем пишете пишут': 'писать', 'возьму возьмешь возьмет возьмем': 'взять', 'беру берешь берет берем берете берут': 'брать', 'скажу скажешь скажет скажите скажи': 'сказать', 'приду придешь придет придем придете придут пришел пришла пришли': 'прийти',
  'дня дни дней днем дню': 'день', 'отца отцу отцом': 'отец', 'времени временем': 'время', 'имени именем имена': 'имя', 'денег деньгам деньгами': 'деньги', 'лет года году годы': 'год', 'сплю спишь спит спят спим': 'спать', 'сестер сестры': 'сестра',
  'помогу поможешь поможет помогите': 'помочь', 'зову зовут зовет': 'звать', 'ищу ищешь ищет ищем ищут': 'искать', 'жду ждешь ждет ждем ждут': 'ждать', 'дам даст дайте дай дадите': 'дать', 'мою моешь моет моем': 'мыть', 'лучше': 'хороший', 'братья братьев братьям': 'брат', 'сыновья сыновей': 'сын', 'стулья стульев': 'стул', 'листья': 'лист', 'деревья': 'дерево', 'мужья': 'муж', 'матери': 'мать', 'дочери': 'дочь', 'соседи': 'сосед', 'ребенка ребенку': 'ребенок', 'куплю': 'купить',
}).reduce((m, [forms, w]) => { forms.split(' ').forEach(f => m.set(f, w)); return m; }, new Map());
const ENDINGS = /(иями|ями|ами|ого|его|ому|ему|ыми|ими|ешь|ишь|ете|ите|йте|ует|уют|ую|юю|ая|яя|ое|ее|ые|ие|ый|ий|ой|ей|ом|ем|ам|ям|ах|ях|ов|ев|ых|их|ым|им|ет|ит|ут|ют|ат|ят|ия|ии|ию|ать|ять|ить|еть|уть|оть|ала|яла|ила|ела|али|яли|или|ели|ало|ило|ал|ял|ил|ел|ть|ти|а|я|о|е|у|ю|и|ы|ь|й)$/;
/* Taxminiy o'zak: qo'shimcha, oxirgi undosh almashishi (д-ж, с-ш, к-ч) va tushib qoladigan о/е hisobga olinadi */
function stem(w) {
  const root = w.replace(/(ся|сь)$/, ''), cut = root.replace(ENDINGS, '');
  let s = cut.length > 2 || (cut.length === 2 && /([аияе]ть|[еи]шь|[еи]те?|[уюая]т|им)$/.test(root)) ? cut : root.length > 2 ? root.replace(/[аяоеуюиыьй]$/, '') : root; // qisqa so'z: "дом" dagi -ом qo'shimcha emas
  s = s.replace(/(ыва|ива|ова|а|я|и|е|у)$/, x => s.length - x.length > 2 ? '' : x).replace(/([бпвмф])л$/, '$1');
  if (s.length > 3) s = s.replace(/([^аеиоуыэюя])[оеь]([кнцлр])$/, '$1$2');
  return s.replace(/[жз]$/, 'д').replace(/г$/, 'д').replace(/[шх]$/, 'с').replace(/[чщц]$/, 'к').replace(/т$/, 'к');
}
/* до́ма (uyda) va дома́ (uylar) faqat urg'u bilan farq qiladi: birinchisi alohida so'z. "нет до́ма, из до́ма" esa дом so'zining shakli */
const HOME = /(?<![а-яё\u0301-])(?<!(?:нет|из|от|до|у|без|около|два|три|четыре)\s)до\u0301ма(?![а-яё\u0301-])/gi;
const norm = s => R.norm(String(s ?? '').replace(HOME, 'домаадв'));
/* "брат" va "сериа́л" oxiri fe'l qo'shimchasiga o'xshaydi, shuning uchun qisqa kesilgan o'zak ham solishtiriladi */
const stems = w => [stem(w), stem(w.replace(/[аяоеуюиыьй]$/, '') + 'ы')];
const wordsOf = s => norm(s).split(' ').filter(w => /[а-я]/.test(w));
class Vocabulary {
  constructor() { this.words = new Set(); this.stems = new Set(); }
  add(text) { wordsOf(text).forEach(w => { this.words.add(w); stems(w).forEach(x => this.stems.add(x)); if (ODD.has(w)) { this.words.add(ODD.get(w)); this.stems.add(stem(ODD.get(w))); } }); }
  has(w) {
    if (this.words.has(w) || this.words.has(ODD.get(w))) return true;
    if (w === 'домаадв') return false;
    if (/[аяиеыу]л[аои]?$/.test(w) && this.words.has(w.replace(/л[аои]?$/, 'ть'))) return true; // спала́ — спать
    const s = stem(w);
    return stems(w).some(x => x.length > 2 && this.stems.has(x)) || this.stems.has(s) || (s.length > 3 && [...this.stems].some(x => x.length > 3 && Math.abs(x.length - s.length) < 2 && (x.startsWith(s) || s.startsWith(x))));
  }
}

const theoryBlocks = l => (l.theory?.sections || []).flatMap((x, i) => (x.blocks || []).map(b => ({ at: `nazariya.${i + 1}`, b })));
/* ── Darsdagi to'g'ri ruscha gaplar ── ataylab xato yozilgan joylar (warn, noto'g'ri variantlar) olinmaydi */
function russian(l) {
  const out = [], put = (at, s) => { if (typeof s === 'string' && /[а-яё]/i.test(s)) out.push({ at, s: R.clean(s).normalize('NFC') }); };
  const right = (at, q) => { const o = q.opts?.[q.a]; if (typeof o === 'string') put(at, /_{2,}/.test(q.q) ? q.q.replace(/_{2,}/, o) : o); };
  (l.theory?.warm || []).forEach(x => put('nazariya.oldingi', x.ru));
  (l.intro?.lines || []).forEach((x, i) => put(`kirish.${i + 1}`, x.ru));
  (l.rules || []).forEach((r, i) => {
    const at = `qoida.${i + 1}`;
    put(at, r.uzbek?.ru); put(at + '.say', r.say?.a);
    (r.examples || []).forEach(x => put(at, x.ru)); (r.letters || []).forEach(x => put(at + '.harf', x.ex?.ru)); (r.checks || []).forEach(q => right(at + '.savol', q));
    (r.table?.rows || []).forEach(row => row.forEach(c => put(at + '.jadval', c)));
  });
  /* Nazariya: misol va jadval. Izoh matnidagi xato namunalar va jadvalning "Xato" ustuni olinmaydi */
  theoryBlocks(l).forEach(({ at, b }) => {
    (b.ex || []).forEach(x => put(at, x.ru)); (b.dialog || []).forEach(x => put(at + '.suhbat', x.ru));
    if (b.daftar) b.daftar.split(/[|=]/).forEach(x => put(at + '.daftar', x));
    (b.groups || []).forEach(g => (g.items || []).forEach(x => put(at + '.lugat', x[0])));
    const bad = (b.table?.head || []).map(h => /xato|noto'g'ri/i.test(h));
    (b.table?.rows || []).forEach(row => row.forEach((c, i) => { if (!bad[i]) put(at + '.jadval', c); }));
  });
  (l.words || []).forEach(w => { put(`so'z ${R.plain(w.ru)}`, w.form); put(`so'z ${R.plain(w.ru)}`, w.ex?.ru); });
  (l.drills || []).forEach((d, i) => d.items.forEach((q, k) => { const at = `mashq.${i + 1}.${k + 1}`; d.type === 'choice' ? right(at, q) : put(at, d.type === 'ending' ? q.full : q.a); }));
  (l.chain || []).forEach((c, i) => c.steps.forEach((x, k) => put(`zanjir.${i + 1}.${k + 1}`, x.ru)));
  (l.own || []).forEach((o, i) => { put(`ozim.${i + 1}`, o.ask); put(`ozim.${i + 1}`, o.frame); (o.hints || []).forEach(h => put(`ozim.${i + 1}`, h)); });
  [].concat(l.talk || []).forEach((t, i) => t.turns.forEach((x, k) => { put(`suhbat.${i + 1}.${k + 1}`, x.bot); put(`suhbat.${i + 1}.${k + 1}`, x.a); }));
  put('nutq', l.speech?.model);
  (l.quiz || []).forEach((q, i) => right(`test.${i + 1}`, q));
  return out;
}
/* Gaplarga bo'linadi, ruxsat etilgan iboralar olib tashlanadi */
const phraseRe = (NEW ? [...PHRASES.filter(([from]) => from <= 24), ...NEW_PHRASES.map(p => [0, p])] : PHRASES).map(([from, p]) => [from && !NEW ? rank(from) : 0, new RegExp(`(?<=^| )${p}(?= |$)`, 'g')]);
function sentences(l) {
  const n = rank(l.id);
  return russian(l).flatMap(({ at, s }) => s.split(/[.!?…;:→/()«»“”"\n]+|\s[—–=]\s/).filter(x => /[а-яё]/i.test(x)).map(raw => {
    /* vergul so'z sifatida qoladi: "нет, я" va "нет маши́ны" farqlanadi */
    const cut = raw.replace(/\S*_{2,}\S*/g, ' | ').replace(/(^|\s)[-–][а-яё\u0301]+/gi, ' ');
    let t = cut.split(/([,|])/).map(p => /^[,|]$/.test(p) ? p : norm(p)).join(' ').replace(/\s+/g, ' ').trim();
    const plainWords = cut.match(/[А-ЯЁа-яё\u0301-]+/g) || [];
    const names = new Set(plainWords.slice(1).filter(w => /^[А-ЯЁ]/.test(w)).flatMap(wordsOf));
    if (l.id !== '0a') phraseRe.forEach(([from, re]) => { if (n >= from) t = t.replace(re, ',').replace(/\s+/g, ' ').trim(); });
    return { at, raw: raw.trim(), t, names };
  }));
}

/* ── c) Grammatika belgilari ── */
const VERB = `(?:работа|чита|дела|зна|дума|гуля|отдыха|понима|слуша|помога|покупа|игра|изуча|завтрака|обеда|ужина|начина|открыва|закрыва)(?:ю|ешь|ет|ем|ете|ют)`;
const SPEAK = `(?:говор|смотр|уч|сто|помн|готов|звон|вид|сид|слыш|люб|куп|стро|кур|леж|спеш)(?:ю|у|ишь|ит|им|ите|ят|ат)|люблю|вижу|сижу|готовлю|сплю|спит|спят`;
const LIVE = `жив(?:у|ешь|ет|ем|ете|ут)|пишу|пишешь|пишет|пишут|пью|пьешь|пьет|пьют|ем|ешь|ест|едим|едят`;
const NOT_INF = setOf('мать кровать есть пять шесть девять десять двадцать тридцать опять сеть память власть часть дочь ночь новость гость кость скорость путь тетрадь скатерть зять четверть область');
const NOT_PAST = /^(стол|стул|школ|дел|сел|зал|журнал|канал|отдел|футбол|угол|масл|числ|кресл|пол$|пола$|мыло|урал|материал|вокзал|сигнал|финал|апрел|недел|мал|бел|мил|вил|смел|цел|весел|спел|жил(ье|ой)|тыл|тел|похвал|скал|пчел|мебел|отел|чехол|или|если|были$)/;
const GENITIVE = /[аяыи]$/;
const has = (...w) => new RegExp(`(?<=^| )(?:${w.join('|')})(?= |$)`, 'g');
/* "шко́ла", "бе́лый" kabi ot va sifatlar o'tgan zamon emas */
const nouns = lessons.flatMap(l => (l.words || []).filter(w => w.g !== 'v').flatMap(w => wordsOf(w.ru)));
const RULES = [ // [qaysi darsdan ruxsat, nomi, ifoda, (moslik, gap) => haqiqatan shundaymi]
  [2, 'мой/твой/наш', has('(?:мо|тво)[йяеи]', '(?:наш|ваш)[аеи]?')],
  [4, "fe'l", has(VERB, SPEAK, LIVE)],
  [5, "2-tur fe'l (-ю -ишь -ит)", has(SPEAK)],
  [5, "fe'lning -ть shakli", has('[а-я]{2,}(?:[аяиеыу]ть|йти|сти|чь)'), m => !NOT_INF.has(m)],
  [6, 'в/на + -е (-da)', has('(?:в|на) (?:[а-я]+(?:ом|ем|ой|ей) )?[а-я]{2,}(?:е|ии)')],
  [7, 'меня/тебя/... (-ni)', has('(?<!у )(?:меня|тебя|нас|вас)')],
  [8, 'хочу́/могу́/мо́жно', has('хочу|хочешь|хочет|хотим|хотите|хотят|могу|можешь|может|можем|можете|могут|можно|нельзя')],
  [8, 'э́тот/э́та', has('этот', 'эта', 'эту')],
  [9, "у меня́ (bor/yo'q)", has('у (?:меня|тебя|него|нее|нас|вас|них|[а-я]+[аяыи])')],
  [9, 'нет + -а/-ы', has('нет [а-я]{3,}'), m => GENITIVE.test(m) && !/ (она|они|моя|мои|наша|наши|ваша|спасибо)$/.test(m)],
  [10, 'son + ot', has('(?:два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|\\d+) [а-я]{3,}'), m => !NUMBERS.test(m.split(' ')[1])],
  [11, "o'tgan zamon (-л)", has('[а-я]+[аяиеыу]л[аои]?(?:с[яь])?', 'шел', 'шл[аи]', 'пошел', 'пошл[аи]', 'ел[аи]?'), m => !NOT_PAST.test(m) && !/тел[ия]?$/.test(m) && !nouns.some(w => w.startsWith(m.replace(/(л)[аои]?(с[яь])?$/, '$1')))],
  [13, 'иду́/куда́', has('ид(?:у|ешь|ет|ем|ете|ут)', 'идти', 'куда', 'домой', 'туда', 'сюда')],
  [14, 'е́хать/е́здить/ходи́ть', has('ед(?:у|ешь|ет|ем|ете|ут)', 'ехать', 'езжу', 'езд[а-я]+', 'хожу', 'ходи[а-я]+')],
  [15, "из/от/без/мно́го + shakl", has('(?:из|от|без|много|мало) [а-я]+'), m => !/^(много|мало) .*(ю|шь|[еи]т|[еи]м|[еи]те|[уюая]т|ть|л[аи]?)$/.test(m)],
  [16, 'бу́ду', has('буд(?:у|ешь|ет|ем|ете|ут)', 'если')],
  [17, "tugallangan o'tgan zamon (сде́лал)", has('(?:сдела|прочита|написа|купи|сказа|взя|приготови|посмотре|позвони)л[аи]?')],
  [18, 'сде́лаю/куплю́', has('(?:сдела|прочита)(?:ю|ешь|ет|ем|ете|ют)', 'куп(?:лю|ишь|ит|им|ите|ят)', 'скаж(?:у|ешь|ет|ем|ете|ут)', 'позвон(?:ю|ишь|ит|им|ят)', 'прид(?:у|ешь|ет|ем|ете|ут)', 'возьм(?:у|ешь|ет|ем|ете|ут)', 'помо(?:гу|жешь|жет|гут)')],
  [19, 'buyruq (да́йте)', has('[а-я]{2,}йте', '(?:скаж|покаж|помог|подожд|пиш|смотр)и', '(?:скаж|покаж|помог|подожд)ите', 'дай', 'читай', 'слушай')],
  [20, 'мне/ему́ (-ga), ну́жно', has('(?:мне|тебе|ему|ей|нам|вам|нужно|надо|нужен|нужна|нужны|нравится|нравятся)')],
  [21, 'с + -ом/-ой (bilan)', has('со? (?:[а-я]+(?:им|ым|ой|ей|оим) )?[а-я]+(?:ом|ем|ой|ей|ью|им|ами|ями)', 'мной', 'тобой')],
  [22, 'о + -е (haqida)', has('(?:о|об) [а-я]+(?:е|и)', 'обо мне', 'о (?:нем|ней|них)')],
  [22, 'потому́ что/поэ́тому', has('потому что', 'поэтому')],
  [23, 'что́бы/кото́рый', has('чтобы', 'котор[а-я]+')],
];
/* A2 qoidalari (A2-DASTUR.md): faqat 25-darsdan boshlab tekshiriladi. A1 da uchragan shakl va words ro'yxatida berilgan so'z xato emas.
   25-darsniki yo'q: undan oldin A2 darsi yo'q. 'lemma': shu fe'lning boshqa shakllari ham istisno; 'strict': istisno faqat ifodaning o'zida,
   'passive': kitobiy shakl, o'z darsidan keyin ham faqat o'qiladi */
const SOFT = 'син|средн|последн|соседн|верхн|нижн|зимн|летн|осенн|весенн|утренн|вечерн|сегодняшн|домашн|лишн|древн|прошл|младш|старш|хорош|больш|следующ|настоящ|общ|свеж|горяч|рабоч';
const MINE = '(?:мо|тво|сво|наш|ваш|вс)', NOUN_A = new Set(nouns);
const notIn = (...w) => { const s = setOf(w.join(' ')); return m => !s.has(m.split(' ').pop()) && !s.has(m); };
const pluralGenitive = m => { // мно́го книг, слов, ба́нок: birligi -а/-о li tanish so'z
  const w = m.split(' ').pop();
  return ['а', 'я', 'о'].some(x => NOUN_A.has(w + x)) || (/[^аеиоуыэюя][ое][а-я]$/.test(w) && ['а', 'я', 'о'].some(x => NOUN_A.has(w.slice(0, -2) + w.slice(-1) + x))) || (/[ое][а-я]$/.test(w) && NOUN_A.has(w.slice(0, -2) + 'ь' + w.slice(-1) + 'о'));
};
const COUNT = `(?:${NUMBERS.source.slice(1, -1)}|\\d+|сколько)`;
const MOVE = '(?:шел|шл[аои]|йд[а-я]+|йти|ход(?:ить|и|ишь|ит|им|ите|ят|ил[аи]?)|хожу|еха[а-я]+|ед(?:у|ешь|ет|ем|ете|ут)|езжа[а-я]+)';
const A2_RULES = [
  [26, 'qiyos (-ее, лу́чше, чем, са́мый)', has('(?:лучш|хуж|больш|меньш|дешевл|дорож|старш|молож|младш|выш|ниж|легч|прощ|чащ|реж|раньш|позж|ближ|дальш|быстре|тиш|громч)е', `(?!(?:${SOFT})ее)[а-я]{3,}ее`, 'сам(?:ый|ая|ое|ые|ого|ому|ом|ую|ой|ым|ых)', 'намного'), notIn('музее идее аллее батарее')],
  [27, "sifat/egalik -ого/-его (-ning)", has('[а-я]{2,}(?:ого|его)'), notIn('много немного намного дорого недорого строго долго недолго сегодня его него ничего никого кого чего всего этого-то')],
  [27, 'ayol rodida -ой/-ей + -ы/-и (-ning)', has(`(?:у|из|от|до|без|для|после|кроме|около|нет) (?!мной|тобой|ней)[а-я]{2,}(?:ой|ей) (?!или )[а-я]{2,}[ыи]`)],
  [28, 'tartib son (пе́рвый, пя́того)', has('(?:перв|втор|четверт|пят|шест|седьм|восьм|девят|десят|[а-я]+надцат|двадцат|тридцат|сороков)(?:ый|ой|ая|ое|ые|ого|ому|ом|ую|ым|ых)', 'трет(?:ий|ья|ье|ьего|ьему|ьем|ью|ьей|ьи)')],
  [28, 'sana (5 ма́я)', has('\\d+ (?:(?:январ|феврал|апрел|июн|июл|сентябр|октябр|ноябр|декабр)я|марта|мая|августа)')],
  [29, 'sifat/egalik -ым/-им (bilan)', has(`${MINE}им`, '(?:эт|как|так|одн)им', '(?:со?|под|над|за|перед|между) [а-я]{2,}(?:ым|им) [а-я]+')],
  [29, 'sifat/egalik -ому/-ему (-ga)', has('[а-я]{2,}(?:ому|ему)'), notIn('кому чему почему потому поэтому ему нему никому ничему дому тому альбому диплому симптому перелому систему проблему тему схему крему поэму')],
  [29, 'ayol rodida -ой/-ей (-ga, bilan)', has(`со? (?!мной|тобой|ней)[а-я]{2,}(?:ой|ей) (?!домой)[а-я]{2,}(?:ой|ей|ью)`, `(?:к|по) (?!ней)[а-я]{2,}(?:ой|ей) [а-я]{2,}[еи]`, `(?<!(?:^| )(?:в|на|о|об|при) )(?:мо|тво|сво|наш|ваш)ей [а-я]{2,}е`)],
  [30, "-ся li fe'l", has('[а-я]{2,}(?:ся|сь)'), notIn('здесь весь подпись запись живопись рукопись надпись роспись'), 'lemma'],
  [31, "ko'plik -ов/-ев/-ей (-ning)", has(`(?<!(?:^| )${COUNT} (?:[а-я]+[ыи]х )?)[а-я]{3,}(?:ов|ев)`, `(?:много|мало|несколько|нет|у|для|от|из|без|до|после|кроме|около|больше|меньше) (?!(?:${MINE}|эт|одн|${SOFT})ей)[а-я]{3,}ей`, '(?:люд|дет|друз|гост|родител|врач)ей'), notIn('готов здоров нездоров остров суров любов кров лев лев иванов каримов')],
  [31, "ko'plik, qo'shimchasiz (мно́го книг)", has('(?:много|мало|несколько|нет|больше|меньше) [а-я]{2,}[бвгджзклмнпрстфхцчшщ]'), pluralGenitive],
  [31, 'sifat/egalik -ых/-их', has('[а-я]{2,}ых', '[а-я]*[кгхжшщнео]их', '[мтс]в?оих'), notIn('стих жених штрих их них')],
  [32, "при-/у- (yo'nalish)", has('приход(?:ить|и|ишь|ит|им|ите|ят|ил[аи]?)', 'прихожу', 'приезжа[а-я]+', 'прилет[а-я]+', 'прилечу', 'уше[лд][а-я]*', 'ушл[аи]', 'уйд[а-я]+', 'уйти', 'уход(?:ить|и|ишь|ит|им|ите|ят|ил[аи]?)', 'ухожу', 'уеха[а-я]+', 'уед(?:у|ешь|ет|ем|ете|ут)', 'уезжа[а-я]+', 'улет[а-я]+', 'улечу')],
  [33, 'под/над/ме́жду/пе́ред', has('(?:под|над|между|перед) (?!тем как)[а-я]+')],
  [33, 'за + -ом/-ой (orqasida)', has('за (?:[а-я]+(?:ым|им|ой|ей) )?[а-я]+(?:ом|ем|ой|ей|ью|ами|ями)')],
  [33, "maxsus -у́ (в шкафу́)", has('(?:в|на) (?:шкафу|полу|углу|саду|мосту|лесу|берегу|снегу)')],
  [34, "вы-/пере-/до-/под-/от- (yo'nalish)", has(`(?:во|въ|вы|пере|до|под|подо|подъ|от|ото|отъ|за|про|обо|объ)${MOVE}`, 'в(?:ход(?:ить|и|ишь|ит|им|ите|ят|ил[аи]?)|хожу)'), notIn('подходит подходят'), 'lemma'],
  [35, 'нести́/везти́/вести́', has('(?:при|от|у|вы|за)?(?:нес|вез|вед)(?:у|ешь|ет|ем|ете|ут|ти|л[аои]|ите|и)?', '(?:при|от|у|вы)?вел[аи]?', '(?:при|от|у)?вести', '(?:при|от|у|вы)?(?:нос|воз|вод)(?:ить|и|ишь|ит|им|ите|ят|ил[аи]?)', '(?:при|от|у)?(?:ношу|вожу)'), notIn('уведи заведи завез увез'), 'lemma'],
  [37, "ko'plik -ах/-ам/-ами", has('[а-я]{2,}(?:ах|ях|ам|ям|ами|ями|ыми)', '[а-я]{2,}[кгхжшщно]ими'), notIn('там сам нам вам дам отдам передам продам создам нами вами запах страх монах размах ислам адам рустам храм')],
  [38, 'на́до бы́ло, до́лжен был', has('(?:надо|нужно|можно|нельзя) (?:было|будет)', 'долж(?:ен|на|ны) (?:был[аи]?|буд(?:у|ешь|ет|ем|ете|ут))', 'был[аи]? долж(?:ен|на|ны)', '(?:успел|смог|забыл)(?:л?[аи])? [а-я]+(?:ть|ти)')],
  [39, "положи́ть/поста́вить/пове́сить (qo'yish)", has('клад(?:у|ешь|ет|ем|ете|ут|и|ите)', 'класть', 'клал[аи]?', 'полож(?:ить|у|ишь|ит|им|ите|ат|ил[аи]?|и)', '(?:по)?став(?:ить|лю|ишь|ит|им|ите|ят|ил[аи]?|ь|ьте)', 'повес(?:ить|ишь|ит|им|ите|ят|ил[аи]?|ь|ьте)', 'повешу', 'веша(?:ть|ю|ешь|ет|ем|ете|ют|л[аи]?|й|йте)'), null, 'lemma'],
  [40, 'пусть, не забу́дьте', has('пусть', 'не (?:забудь|упади|потеряй|опоздай)(?:те)?')],
  [41, "что́бы (хочу́, что́бы; что́бы + -ть)", has('(?<!(?:сказал[аи]?|скажи|скажите)(?: [а-я]+){0,2}(?: ,)? )чтобы'), null, 'strict'], // сказа́л, что́бы: 23-dars
  [42, 'свой', has('сво(?:й|я|е|и|его|ей|ему|ем|ю|им|их|ими)')],
  [42, "себя́, друг дру́га", has('себ[яе]', 'собой', 'друг (?:(?:у|к|с|о|на|от|для|за) )?друг(?:а|у|ом|е)')],
  [43, "ничего́, никого́, никуда́ ...", has('не(?: [а-я]+){1,2} (?:ничего|никого)', '(?:ничего|никого) (?:[а-я]+ )?(?:не|нет|нового)', 'никого', 'никому', 'ничему', 'ничем', 'никем', 'никуда', 'нигде', 'никак(?:ой|ая|ое|ие|их|ого|ую|ом)', 'ни (?:у|с|о|к|для|от|на|в) (?:кого|кем|ком|кому|чего|чем|чему|что)', 'ни разу')],
  [44, '-то / -нибудь', has('(?:кто|что|кого|чего|кому|чему|кем|чем|ком|где|куда|откуда|когда|почему|как|как(?:ой|ая|ое|ие|их|ого|ую|ом|им|ому)) (?:то|нибудь)')],
  [45, 'кото́рый kelishiklarda', has('котор(?:ого|ому|ом|ым|ой|ую|ых|ыми)', 'котор(?:ый|ое|ые) (?:я|ты|мы|вы|он|она|они)')],
  [47, 'qisqa sifat (за́нят, дово́лен)', has('занят[аыо]?', 'довол(?:ен|ьна|ьны)', 'готов[аы]? к', 'соглас(?:ен|на|ны)', 'бол(?:ен|ьна|ьны)', 'свобод(?:ен|на|ны)', 'голод(?:ен|на|ны)', 'уверен[аы]?'), null, 'lemma'],
  [47, 'так как, не то́лько …, но и', has('так как', 'не только', 'с одной стороны', 'с другой стороны')],
  [46, 'хотя́, пока́, по́сле того́ как', has('хотя', 'пока (?!не(?:т)?(?: |$)|что(?: |$)|и(?: |$))[а-я]+', '(?:после|до) того', 'перед тем', 'как только', 'однако', 'однажды')],
];
/* B1 qoidalari (B1-DASTUR.md, "Hali yo'q"): 49-darsdan boshlab, A1-A2 da uchragan shakl xato emas.
   49-darsniki (е́сли бы) yo'q: undan oldin B1 darsi yo'q */
const N = `(?:${NUMBERS.source.slice(1, -1)}|\\d+|несколько)`, ADJ = '(?:ый|ий|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ом|ем|ым|им|ой|ей|ую|юю|ых|их|ыми|ими)';
const TIME = '(?:секунду|минуту|минуты|минут|полчаса|час|часа|часов|день|дня|дней|сутки|неделю|недели|недель|месяц|месяца|месяцев|полгода|год|года|лет)';
const DONE = '(?:сдел|передел|напис|подпис|запис|прочит|сказ|показ|заказ|выбр|собр|назв|потер|прод|опубликов|отремонтиров|заброниров|зарегистриров)[ая]н|(?:купл|постро|оплач|получ|решен|реш|законч|заверш|отправл|приготовл|подготовл|установл|назнач|отмен|перенес|исправл|провер|нарис|оформл)[её]н';
const B1_RULES = [
  [50, 'пришло́сь, придётся, хо́чется, удало́сь', has('пришлось', 'приходи(?:тся|лось)', 'придется', 'хочется', 'хотелось', 'захотелось', 'уда(?:лось|ется|стся)', 'некогда', '(?:мне|тебе|ему|ей|нам|вам|им) везет')],
  [51, 'чем …, тем …; всё лу́чше', has('чем [^,|]+ , тем', 'все (?:лучше|хуже|больше|меньше|дороже|дешевле|чаще|реже|легче|жарче|[а-я]{3,}нее)', 'как можно (?:[а-я]+ее|[а-я]+[шжч]е)', 'в (?:два|три|четыре|пять|несколько) раза?')],
  [52, 'перенести́, отмени́ть', has('перенес(?:у|ешь|ет|ем|ете|ут|ти|л[аио]?|и|ите)?', 'отмен(?:ить|ю|ишь|ит|им|ите|ят|ил[аи]?|и|я[а-я]+)')],
  [53, 'из-за, благодаря́, несмотря́ на', has('из за [а-я]+', 'благодаря', 'несмотря на')],
  [54, 'за/на + muddat (за неде́лю)', has(`за (?:${N} )?${TIME}`, `(?<!опозда[а-я]+ )на (?!${N} час)(?:${N} )?${TIME}(?! (?:старше|моложе|младше|раньше|позже|больше|меньше|дольше))`)], // "на три часа́" bu yerda yo'q: 52-darsda "soat uchga"
  [54, 'к + vaqt (к суббо́те)', has('к (?:понедельнику|вторнику|среде|четвергу|пятнице|субботе|воскресенью|вечеру|утру|обеду|лету|зиме|осени|весне|концу|началу|(?:январ|феврал|апрел|июн|июл|сентябр|октябр|ноябр|декабр)ю|марту|маю|августу|часу|[а-я]+ часам)')],
  [57, 'бежа́ть/бе́гать, плыть/пла́вать', has('(?:при|у|по|вы|до|пере|за|под|от|про)?(?:беж(?:ать|ишь|ит|им|ите|ал[аи]?)|бегу|бегут|беги|бегите|плы(?:ть|в[а-я]+|л[аи]?))', 'бега(?:ть|ю|ешь|ет|ем|ете|ют|л[аи]?)', 'плава(?:ть|ю|ешь|ет|ем|ете|ют|л[аи]?)'), notIn('плывун'), 'lemma'],
  [57, 'об- (aylanib), сходи́ть/съе́здить', has(`об(?:о|ъ)${MOVE}`, 'обход(?:ить|и|ишь|ит|им|ите|ят|ил[аи]?)', 'сход(?:ить|и|ишь|ит|им|ите|ят|ил[аи]?)', 'схожу', 'съезд(?:ить|и|ишь|ит|им|ите|ят|ил[аи]?)', 'съезжу'), null, 'lemma'],
  [58, 'то есть, как бу́дто, для того́ что́бы', has('то есть', 'как будто', 'для того(?: ,)? чтобы'), null, 'strict'],
  [59, 'son kelishikda (двух, трём, пяти́)', has('дву(?:х|м|мя)', 'тр(?:ех|ем|емя)', 'четыр(?:ех|ем|ьмя)', '(?:пят|шест|сем|восьм|девят|десят|[а-я]+надцат|двадцат|тридцат)(?:и|ью)', 'восемью', 'двое', 'трое', 'об(?:а|е|оих|еих|оим|еим|оими|еими)', 'вдвоем', 'втроем')],
  [59, 'весь/все kelishikda', has('весь', 'вся', 'всю', 'всей', 'всех', 'всем', 'всеми')],
  [61, 'qisqa majhul (сде́лан, постро́ен)', has(`(?:${DONE})[аоы]?`, '(?:сда|прода|приня|разби|включе|выключе)[нт][аоы]?')],
  [61, '-ся li majhul (стро́ится)', has('стро[ия]тся', 'прода[ею]тся', 'ремонтиру[ею]тся')],
  [62, 'вме́сто', has('вместо')],
  [63, 'sifatdosh, ravishdosh (faqat tanish uchun)', has(`[а-я]{2,}[уюая]щ${ADJ}(?:ся)?`, `[а-я]{2,}вш${ADJ}(?:ся)?`, `(?:${DONE})н${ADJ}`, // -щий, -вший, -нный
    '(?:чита|дела|зна|дума|гуля|отдыха|понима|слуша|помога|покупа|игра|изуча|работа|ожида|говор|смотр|сид|леж|ид|жив|уход|выход)я(?:сь)?', // чита́я, говоря́
    '(?:прочита|сдела|написа|сказа|узна|купи|получи|посмотре|увиде|услыша|позвони|приготови|закончи|взя|откры|закры|поговори|отдохну|пообеда|поужина|позавтрака|реши|поня|нача)в', '(?:при|уй|вый|вой|дой|зай|перей)дя', '[а-я]{3,}вшись'), // прочита́в, придя́
    m => !/^(следующ|настоящ|будущ|подходящ|предыдущ|бывш|пострадавш)/.test(m), 'passive'],
  [64, "говоря́т, что; спроси́л, … ли; я́кобы", has('говорят(?: ,)? что', '(?:спросил|спрашивал)[аи]?(?: [а-я]+)?(?: ,)? [^,|]*[а-я]+ ли', 'якобы', 'вроде'), null, 'strict'],
  [65, "до-/пере-/за-/по- (oxirigacha, qaytadan, birdan)", has('(?:до|пере)(?:чит|дел|слуш)[аы](?:ть|ю|ешь|ет|ем|ете|ют|л[аои]?|й|йте)', '(?:до|пере)смотр(?:еть|ю|ишь|ит|им|ите|ят|ел[аи]?|и)', '(?:до|пере)пис(?:ать|ал[аои]?|ыва[а-я]+)', '(?:до|пере)пиш(?:у|ешь|ет|ем|ете|ут|и|ите)', 'пересчита[а-я]+', 'заговор(?:ить|ю|ишь|ит|им|ите|ят|ил[аи]?)', 'засмея[а-я]+', 'заплака[а-я]+', 'запе(?:ть|л[аи]?)', 'посид(?:еть|ишь|ит|им|ите|ят|ел[аи]?)', 'посижу', 'помолча[а-я]+', 'почита(?:ть|ю|ешь|ет|ем|ете|ют|л[аи]?)'), null, 'lemma'],
];
/* Shu darsda tekshiriladigan qoidalar bo'yicha gapdagi shakllar: [dars, nomi, shakl, lemma, faqat tanishmi] */
const LATER = [...A2_RULES.map(r => [24, ...r]), ...B1_RULES.map(r => [48, ...r])]; // birinchisi: shu darsgacha uchragan shakl istisno
const laterForms = (t, names = new Set(), n = Infinity) => LATER.filter(([base]) => n > rank(base)).flatMap(([, from, name, re, sure, mode]) => (t.match(re) || [])
  .filter(m => (!sure || sure(m)) && !names.has(m) && !NAMES.has(m)).map(m => [from, name, m, mode === 'lemma' ? stem(m) : mode === 'strict' ? '' : m, mode === 'passive']));
const A1_END = NEW ? Infinity : rank(24), BASE = new Map(LATER.map(([base, , name]) => [name, rank(base)])), SEEN = new Set(); // SEEN: A2 qoidasi uchun A1 da, B1 qoidasi uchun A1-A2 da uchragan
if (lessons.some(l => rank(l.id) > A1_END)) lessons.forEach(l => sentences(l).forEach(({ t, names }) => laterForms(t, names).forEach(([, name, , key]) => { if (rank(l.id) <= BASE.get(name)) SEEN.add(name + key); })));
const ACTIVE = /\.say$|^(zanjir|ozim|suhbat|nutq)/; // o'quvchi o'zi aytadigan joy: kitobiy shakl 63-darsdan keyin ham bo'lmaydi
/* -у/-ю: so'z bosh shakli -а/-я bo'lgan tanish ot bo'lsagina tushum sanaladi */
const feminine = new Set(lessons.flatMap(l => (l.words || []).filter(w => w.g === 'f').flatMap(w => wordsOf(w.ru))).filter(w => /[ая]$/.test(w)));
function accusative(t) {
  const w = t.split(' ');
  return w.flatMap((x, i) => {
    const base = /у$/.test(x) ? x.slice(0, -1) + 'а' : /ю$/.test(x) ? x.slice(0, -1) + 'я' : '';
    if (!feminine.has(base)) return [];
    const place = /^(в|на)$/.test(w[i - 1] || '') || (/^(в|на)$/.test(w[i - 2] || '') && /(ую|юю)$/.test(w[i - 1]));
    if (place) return /^(сред|пятниц|суббот|минут)/.test(x) ? [[10, 'kun nomi (в сре́ду)', x]] : [[13, 'в/на + -у (-ga)', `${w[i - 1]} ${x}`]];
    return /^(по|к)$/.test(w[i - 1] || '') ? [] : [[7, '-у/-ю (-ni)', x]];
  });
}

/* ── d) Urg'u ── ma'nosi yoki shakli bilan farq qiladigan juftlar xato emas */
const TWO_WAYS = setOf('дома города окна слова дела поезда места моря поля страны сестры руки ноги головы воды стены горы реки цены письма числа стоит плачу уже замок мука все больших потом доктора глаза паспорта адреса номера вечера учителя мою хлопок ноги ногу руку дорога кружки пора');
const stressed = new Map(); // norm → Map(urg'uli ko'rinishi → [joylar])
lessons.forEach(l => {
  const n = String(l.id);
  const list = [...russian(l), ...(l.words || []).map(w => ({ at: `so'z ${R.plain(w.ru)}`, s: R.clean(w.ru).normalize('NFC') }))];
  list.forEach(({ at, s }) => (s.match(/[а-яё\u0301]+(?:-[а-яё\u0301]+)*/gi) || []).forEach(w => {
    const key = R.norm(w), shown = w.toLowerCase();
    if (!key || TWO_WAYS.has(key) || !(shown.includes('\u0301') || shown.includes('ё'))) return;
    const m = stressed.get(key) || stressed.set(key, new Map()).get(key);
    m.set(shown, [...(m.get(shown) || []), { lesson: n, at }]);
  }));
});

/* ── Hisobot ── */
const MAX = 40;
const lines = [];
const section = (title, rows) => { if (rows.length) lines.push(`  ${title} (${rows.length})`, ...rows.slice(0, MAX).map(r => `    ${r}`), ...(rows.length > MAX ? [`    ... yana ${rows.length - MAX} ta`] : [])); };
const headWords = w => R.clean(w.ru).split(/[/,(]/).map(norm).filter(Boolean).slice(0, 1);

const known = new Vocabulary(), taught = new Map(), given = new Set(); // given: so'z qilib berilgan shakllar (ru va form)
PHRASES.filter(([from]) => !from).forEach(([, p]) => known.add(p));
let previous = -1;
for (const l of lessons) {
  const show = chosen.includes(l), n = rank(l.id), again = [];
  (l.words || []).forEach(w => headWords(w).forEach(h => {
    if (taught.has(h) && taught.get(h) !== l.id) again.push(`${R.clean(w.ru)}: ${taught.get(h)}-darsda bor`);
    else taught.set(h, l.id);
    known.add(w.ru); if (w.form) known.add(w.form);
  }));
  (l.words || []).forEach(w => laterForms([w.ru, w.form || ''].flatMap(x => R.clean(x).split(/[/,;()]/)).map(norm).join(' , ')).forEach(([, name, , key]) => given.add(name + key)));
  /* Qoida jadvali: birligi tanish bo'lsa, shu qatordagi boshqa shakllari ham o'rgatilgan hisoblanadi (брат — бра́тья) */
  [...(l.rules || []), ...theoryBlocks(l).map(x => x.b)].forEach(x => (x.table?.rows || []).forEach(row => {
    const cells = row.map(wordsOf).filter(c => c.length === 1).flat();
    if (cells.length > 1 && known.has(cells[0])) cells.forEach(c => known.add(c));
  }));
  /* Yangi darsda jadvaldagi va lug'atdagi tayyor iboralar ham o'rgatilgan hisoblanadi */
  if (NEW) russian(l).filter(x => /^nazariya.*(?:jadval|lugat)$/.test(x.at)).forEach(x => known.add(x.s));
  const missingBefore = n - previous - 1;
  previous = n;
  if (!show) continue;

  const list = sentences(l), unknown = new Map(), early = new Map();
  for (const { at, raw, t, names } of list) {
    if (l.id !== '0a') t.split(' ').forEach(w => {
      if (w.length < 2 || !/[а-я]/.test(w) || CLOSED.has(w) || names.has(w) || NUMBERS.test(w) || known.has(w)) return;
      if ([...NAMES].some(x => w === x || (w.startsWith(x.slice(0, -1)) && w.length <= x.length + 2 && x.length > 3))) return;
      const u = unknown.get(w) || unknown.set(w, { n: 0, at, raw }).get(w);
      u.n++;
    });
    if (l.id === '0a') continue; // alifbo darsida faqat alohida so'zlar o'qiladi
    const hits = accusative(t);
    for (const [from, name, re, sure] of RULES) if (n < opensAt(from, name)) for (const m of t.match(re) || []) if (!sure || sure(m)) hits.push([from, name, m]);
    if (n > A1_END) for (const [from, name, m, key, passive] of laterForms(t, names, n)) if (!key || (!SEEN.has(name + key) && !given.has(name + key))) hits.push([from, name, m, passive && ACTIVE.test(at)]);
    for (const [from, name, m, always] of hits) if (always || n < opensAt(from, name)) {
      const key = `${name} — ${opensIn(from, name)}`, e = early.get(key) || early.set(key, []).get(key);
      if (!e.some(x => x.m === m)) e.push({ m, at });
    }
  }
  const seats = (name, qs) => {
    const by = new Map();
    qs.filter(q => Number.isInteger(q.a) && q.opts).forEach(q => { const k = q.opts.length; by.set(k, [...(by.get(k) || []), q.a]); });
    return [...by].flatMap(([k, a]) => {
      const count = Array.from({ length: k }, (_, i) => a.filter(x => x === i).length), top = Math.max(...count);
      let run = 1, longest = 1;
      a.forEach((x, i) => { run = i && x === a[i - 1] ? run + 1 : 1; longest = Math.max(longest, run); });
      const skew = a.length > 4 && (top / a.length > (k === 2 ? 0.7 : 0.55) || count.includes(0)), row = longest > 3;
      return skew || row ? [`${name}, ${k} variantli: ${count.join(' / ')}${row ? `, ketma-ket ${longest} marta bir joyda` : ''}`] : [];
    });
  };
  const uneven = [...seats('mashq', (l.drills || []).filter(d => d.type === 'choice').flatMap(d => d.items)), ...seats('qoida savollari', (l.rules || []).flatMap(r => r.checks || [])), ...seats('test', l.quiz || [])];
  const twice = [...stressed].filter(([, m]) => m.size > 1 && [...m.values()].flat().some(x => x.lesson === String(l.id)))
    .map(([, m]) => [...m].map(([w, at]) => `${w} (${at[0].lesson}-dars ${at[0].at}${at.length > 1 ? `, jami ${at.length}` : ''})`).join('  |  '));

  const start = lines.length;
  section("a) So'zlar ro'yxatida yo'q", [...unknown].sort((x, y) => y[1].n - x[1].n).map(([w, u]) => `${w.replace('домаадв', 'до́ма')} ×${u.n}  ${u.at}: ${u.raw}`));
  section("b) Oldin o'rgatilgan so'z yana kiritilgan", again);
  section("c) Hali o'tilmagan grammatika", [...early].map(([k, e]) => `${k}: ${e.slice(0, 5).map(x => `${x.m} (${x.at})`).join(', ')}${e.length > 5 ? ` va yana ${e.length - 5} ta` : ''}`));
  section("d) Urg'usi har xil", twice);
  section("e) To'g'ri javob o'rni notekis", uneven);
  const clear = lines.length === start;
  lines.splice(start, 0, `\n${l.id}-dars  ${R.plain(l.title)}  (yangi so'z: ${(l.words || []).length})${missingBefore > 0 ? `  [oldingi ${missingBefore} ta dars fayli yo'q: a) bo'limida ortiqcha signal bo'ladi]` : ''}${clear ? '  toza' : ''}`);
}
console.log(lines.join('\n').trim() || 'Dars fayli topilmadi');
if (other.length) console.log(execFileSync(process.execPath, [fileURLToPath(import.meta.url), ...other], { encoding: 'utf8' }));
