// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

/* Brauzerdagidek oddiy skript sifatida yuklanadi */
const box = { window: {} };
vm.runInNewContext(readFileSync(new URL('../js/ru/ru-read.js', import.meta.url), 'utf8'), box);
const { read } = box.window.RuRead;
/* "ruscha=o'qilishi" juftliklari */
const pairs = s => {
  const list = s.split('|').map(p => p.trim().split('='));
  expect(list.map(([ru]) => `${ru}=${read(ru)}`)).toEqual(list.map(p => p.join('=')));
};

describe('RuRead.read', () => {
  it('foydalanuvchi o\'rgangan yozuv', () => pairs(`Здра́вствуйте=zdrástvuyte|Меня́ зову́т=minyá zavút|Э́то моя́ семья́=éta mayá simyá|его́=yivó|её=yiyó
    |их=ikh|что=shto|потому́ что=patamú shta|Как его́ зову́т=kak yivó zavút|инжене́р=inzhinér|учи́тель=uchítil|телефо́н=tilifón|ме́сто=mésta|муж=mush|друг=druk|жена́=zhiná
    |до́чь=doch|О́чень прия́тно=óchin priyátna|Извини́те=izviníte|нет=nyet|врач=vrach|не банк=ni bank|ваш=vash|чьё=chyo|сын=syn`));

  it('unlilar: so\'z boshi, unlidan keyin, so\'z oxiri', () => pairs(`язы́к=yizýk|зна́ет=znáyit|на́ше=náshe|вре́мя=vrémya|часы́=chisý|ещё=yishó|но́вый=nóvyy
    |хо́дят=khódyat|стано́вятся=stanóvyatsa|де́вять=dévit|горя́чая=garyáchaya|пло́щадь=plóshit|ра́дио=rádio|прое́кт=praékt|объявле́ние=abyivléniye|друзья́=druzyá|рыба́к=rybák|ры́ба=rýba`));

  it('-ого/-его va/vo, ravishlarda esa g', () => pairs(`но́вого=nóvava|большо́го=balshóva|ничего́=nichivó|бы́строго=býstrava|о́строго=óstrava|сего́дня=sivódnya
    |мно́го=mnóga|немно́го=nimnóga|до́рого=dóraga|стро́го=stróga|дорого́го=daragóva`));

  it('undoshlar birikmasi', () => pairs(`у́чится=úchitsa|учи́ться=uchítsa|что́бы=shtóby|ничто́=nishtó|коне́чно=kanéshna|ску́чный=skúshnyy|то́чно=tóchna
    |ле́стница=lésnitsa|по́здно=pózna|чу́вство=chústva|со́лнце=sóntse|се́рдце=sértse|счёт=shot|мужчи́на=mushína|зака́зчик=zakáshik|е́зжу=yézhu
    |легко́=likhkó|мя́гко=myákhka|ле́гче=lékhche|два́дцать=dvátsat|пятьдеся́т=piddisyát|пи́цца=pítsa|пожа́луйста=pazhálusta`));

  it('jaranglashish, jarangsizlanish va qo\'sh undosh', () => pairs(`хлеб=khlep|дождь=dosht|вчера́=fchirá|вокза́л=vagzál|сде́лать=zdélat|про́сьба=prózba|твой=tvoy
    |А́нна=ánna|Росси́я=rasíya|ру́сский=rúskiy|суббо́та=subóta`));

  it('predlog va yuklama qo\'shni so\'z bilan birga o\'qiladi', () => pairs(`в шко́ле=f shkóle|в ба́нке=v bánke|[в] шко́л{е}=f shkóle|с дру́гом=z drúgam|к до́му=g dómu
    |от до́ма=ad dóma|под окно́м=pad aknóm|без са́хара=bis sákhara|из-за=iz-za|мог бы=mog by|до ве́чера=da véchira|но я=no ya|за хлеб=za khlep
    |не́ был=né byl|по-ру́сски=pa-rúski|кто́-то=któ-ta|что́-нибудь=shtó-nibut|в, шко́ле=f, shkóle`));

  it('kirill bo\'lmagan matn va tinish o\'zgarmaydi, bo\'sh kirish xato bermaydi', () => {
    expect(read('Bu — дом, 25% (O\'zbek é)!')).toBe('Bu — dom, 25% (O\'zbek é)!');
    expect([read(''), read(null), read(undefined), read(' ... ')]).toEqual(['', '', '', ' ... ']);
    expect(read('мо́й ёж'.normalize('NFD'))).toBe('moy yosh');
  });

  it('kursdagi barcha ruscha matnda kirill harfi va yetim urg\'u qolmaydi', () => {
    const dir = new URL('../data/ru/', import.meta.url), texts = [];
    const walk = o => { for (const [k, v] of Object.entries(o)) { if (k === 'ru' && typeof v === 'string') texts.push(v); else if (v && typeof v === 'object') walk(v); } };
    readdirSync(dir).filter(f => /^lesson-.*\.json$/.test(f)).forEach(f => walk(JSON.parse(readFileSync(new URL(f, dir), 'utf8'))));
    expect(texts.length).toBeGreaterThan(1000);
    expect(texts.filter(t => /[\u0400-\u04FF\u0301{}[\]]/.test(read(t)) || !read(t).trim())).toEqual([]);
  });

  it('uzun matnda sekinlashmaydi', () => {
    const at = performance.now();
    read('о'.repeat(20000) + ' ' + 'с'.repeat(20000) + ' ' + 'в '.repeat(20000));
    expect(performance.now() - at).toBeLessThan(2000);
  });
});
