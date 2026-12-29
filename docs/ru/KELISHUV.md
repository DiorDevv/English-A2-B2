# Rus tili kursi: umumiy kelishuv (hamma agent uchun majburiy)
Repo: /home/dior/English-A2-B2, branch `jamoa/rus-tili`. Hozir: BITTA namuna dars (6-dars, "Я живу в Ташкенте") + kurs tanlash + rus tili bosh sahifasi, to'liq ishlaydigan holda. Foydalanuvchi ko'rib tasdiqlaydi, keyin qolgan darslar.
O'quvchi: o'zbek, noldan, o'qituvchisiz. Maqsad: hayotda bemalol gaplashish. Yodlash emas, GAPNI O'ZI TUZA OLISH.

## Arxitektura
- Rus kursi butunlay alohida sahifa: `ru.html` (index.html skriptlarini YUKLAMAYDI, faqat umumiylari: version.js, config.js, api.js, storage-migrate.js, icons.js, ui.js + `js/ru/*`). Ingliz kursi ishi va data'siga ta'sir yo'q.
- Umumiy: hisob/login (gt, gu, af, startSession), dizayn tokenlari (css/tokens, base, components, shell), rejim/tema.
- Vanilla JS, klassik `<script>`, build yo'q. Mavjud kod uslubi: qisqa, o'zbekcha izoh, global nom faqat pastdagilar. Foydalanuvchi matni faqat esc() bilan. Emoji yo'q, ikonka faqat icon().
- Lokal kalitlar: `eng_ru` (natija), `eng_ruDraft` (yarim javoblar), `eng_course` ('en'|'ru': oxirgi tanlangan kurs). eng_ bilan boshlangani uchun boshqa user kirganda o'zi tozalanadi.

## Fayllar egasi (boshqanikiga TEGMA; kerak bo'lsa hisobotda ayt)
| Agent | Fayllar |
|---|---|
| Mazmun | data/ru/course.json, data/ru/lesson-6.json |
| Tekshirgich | js/ru/ru-check.js, tests/ru-check.test.js, tests/ru-data.test.js |
| Nutq | js/ru/ru-speech.js, tests/ru-speech.test.js |
| Holat+server | js/ru/ru-state.js, tests/ru-state.test.js, backend/** |
| Dars ekrani | js/ru/ru-lesson.js, tests/ru-lesson.test.js |
| Bosh sahifa+tanlash | ru.html, js/ru/ru-app.js, js/ru/ru-home.js, js/course.js, index.html, js/sidebar.js, css/shell.css, sw.js, login.html/register.html (faqat matn/yo'naltirish), tests/ru-app.test.js |
| Dizayn | css/ru.css, css/fonts/**, css/tokens.css |

## Global API (aynan shu nomlar)
`RuCheck` (ru-check.js, sof, DOM'siz):
- `plain(s)`: urg'u (U+0301) olib tashlangan matn. `norm(s)`: solishtirish shakli (urg'usiz, kichik harf, ё=е, tinish/ortiqcha bo'shliqsiz).
- `stress(s)` → HTML: urg'uli unli `<span class="ru-st">а́</span>`, qolgani esc.
- `check(given, {a, alt=[]})` → `{ok, near, diff:{given:[{t,off}], right:[{t,off}]}, tip}`. near: faqat bir harf/imlo xatosi (ok=false). tip: sababli o'zbekcha maslahat yoki '' (qoida aniqlansa: kelishik qo'shimchasi, в/на, lotin harfi yozilgan va h.k.).
- `order(a, extra=[])` → aralashtirilgan so'zlar (qat'iy tartib, boshlang'ich tartib to'g'ri bo'lmasin).
- `heard(transcript, {a, alt, keys, son})` → `{ok, score 0..1, missed:[so'z]}`: ovoz tanish natijasi (raqam/so'z, ё/е farqsiz).
- `son: true` (suhbat navbati, ixtiyoriy; `check` ham, `heard` ham o'qiydi): javobdagi istalgan son mos keladi (so'z, raqam, kelishik, tartib son, sana), qolgan so'zlar va `keys` avvalgidek tekshiriladi. Yozma javobda son shakli va sanalgan so'z ("5 дней", "3 дня") baribir to'g'ri bo'lishi kerak. Faqat o'quvchi sonni O'ZI tanlaydigan navbatga; vazifada aniq son berilgan bo'lsa QO'YILMAYDI. Har gap qolipidan ("на … часо́в", "че́рез … дней", "до … ма́я") alt da bittadan namuna bo'lsin. Yo'q bo'lsa maydon yozilmaydi (`false` emas).
- `latin(s)`: lotincha yozilgan bo'lsa true.
`RuSpeech` (ru-speech.js): `canSpeak()`, `canListen()`, `say(text,{slow,onend})` (ru-RU ovoz, urg'u belgisiz), `stop()`, `listen({onresult,onend,onerror,maxMs})`→`{stop()}`, `record({maxMs})`→Promise `{stop(), url}` (o'zini qayta eshitish, serverga YUBORILMAYDI), `voiceHelp()` → ovoz yo'q bo'lsa o'zbekcha yo'riqnoma matni.
`RuState` (ru-state.js): `lesson(id)`→`{step,at,ans,score,done,talk}`, `setStep(id,step,at)`, `answer(id,key,val)` (val: '1' to'g'ri, '2' xato, '3' tuzatilgan), `finish(id,score)`, `summary()`→`{done:[ids],scores,days:{'YYYY-MM-DD':n},xp}`, `due()`→takrorlash navbati `[{id,key}]`, `review(id,key,ok)`, `draft(id,key[,val])`, `pull()`, `push()`, `on(fn)`. Bosqichlar: STEPS.
`RuLesson` (ru-lesson.js): `mount(el,lesson,{step,onStep,onExit})`, `unmount()`.
`RuApp` (ru-app.js): `STEPS`, router `#dars-6/<step>`, `#bosh`, `#takror`. `RuHome.render(el,course,summary)`.
STEPS = ['kirish','qoida','sozlar','mashq','zanjir','ozim','suhbat','nutq','test','natija'] (nomlari: Kirish, Qoida, So'zlar, Mashq, Gapni uzaytirish, O'zim haqimda, Suhbat, 3 marta gapirish, Test, Natija). Yuklanish tartibi: config, api, storage-migrate, icons, ui, ru-check, ru-speech, ru-state, ru-lesson, ru-home, ru-app.
Server: `GET/POST /api/v1/ru/progress` → `{data, rev}` / body `{data, rev}`.

## Dars data'si: data/ru/lesson-N.json
{ "id":6,"level":"A1","title":"Я живу́ в Ташке́нте","uz":"Qayerda? -da qo'shimchasi","minutes":35,
 "goals":["..."] (3),
 "intro":{"scene":"uz","lines":[{"who":"A","name":"А́нна","ru":"","uz":""}] (6-8), "find":[{"q":"uz","opts":["",""],"a":0,"why":""}] (2: o'quvchi qoidani misoldan o'zi topadi)},
 "rules":[{"title":"uz","uzbek":{"uz":"Toshkentda","ru":"в Ташке́нте","note":""},"text":"uz, 2-4 gap","table":{"head":["",""],"rows":[["",""]]},"examples":[{"ru":"","uz":""}],"warn":"uz: o'zbeklar qiladigan tipik xato","checks":[{"q":"","opts":[],"a":0,"why":""}] (2)}] (3-4 karta),
 "words":[{"ru":"го́род","uz":"shahar","g":"m","form":"в го́роде","ex":{"ru":"","uz":""}}] (20-24; g: m|f|n|pl|v|-),
 "drills":[{"type":"choice|ending|change|order|listen|translate","title":"","desc":"","items":[...]}] (5-6 guruh, jami 26-30, osondan qiyinga):
   choice {"q":"Я живу́ ___ Ташке́нте.","opts":["в","на"],"a":0,"why":""} ; ending {"q":"Я рабо́таю в ба́нк___.","a":"е","full":"Я рабо́таю в ба́нке.","why":""} ; change {"q":"шко́ла → Я рабо́таю ...","uz":"","a":"Я рабо́таю в шко́ле.","alt":[],"why":""} ; order {"uz":"","a":"","alt":[],"extra":[],"why":""} ; listen {"a":"","uz":"","alt":[]} ; translate {"uz":"","a":"","alt":[],"why":""}
 "chain":[{"steps":[{"ru":"Я живу́.","uz":"Men yashayman.","add":"kim? nima qiladi?"},{"ru":"Я живу́ в Ташке́нте.","uz":"","add":"qayerda?"}, ...]}] (3 zanjir, 4 qadamdan; har qadamda o'quvchi yangi qismni O'ZI qo'shib yozadi/aytadi; "alt" bo'lishi mumkin),
 "own":[{"ask":"Где вы живёте?","uz":"","frame":"Я живу́ в ___.","hints":["в Самарка́нде"],"must":["жив"]}] (5: o'zi haqida; erkin javob, must = o'zak; javobni model bilan solishtiradi),
 "talk":{"scene":"","you":"","bot":"","turns":[{"bot":"","botUz":"","task":"uz","a":"","alt":[],"keys":[],"son":true (ixtiyoriy)}]} (6),
 "speech":{"task":"uz","plan":["uz"] (4-5),"model":"","modelUz":"","rounds":[60,45,30],"watch":["uz: birinchi urinishdan keyin tekshiriladigan xato"] (3)},
 "quiz":[{"q":"","opts":["","",""],"a":0,"rule":1,"why":""}] (10) }
course.json: { "stages":[{"id":"A1","title":"","lessons":[{"id":0..,"title":"","uz":"","rule":"","ready":false}]}] }: A1 24 dars + tayyorgarlik "0a","0b"; faqat 6 ready:true. A2/B1 faqat umumiy (soni 24/32, lessons bo'sh).
Urg'u: ko'p bo'g'inli har ruscha so'zda U+0301 (ё bo'lsa shart emas; bir bo'g'inlida qo'yilmaydi).
Faqat 1-6-darslarda o'tilgan qoida ishlatiladi: "bo'lmoq"siz gap; rod мой/моя/моё; sifat va ko'plik (bosh kelishik); работаю/говорю hozirgi zamon; в/на + -е (-ии). Tushum, o'tgan zamon, qaratqich ishlatilmaydi.
A1 ro'yxati: 1 Это Али́ (bo'lmoqsiz gap) 2 Моя́ кни́га (rod) 3 Но́вые дома́ (sifat, ko'plik) 4 Я рабо́таю 5 Я говорю́ по-ру́сски 6 Я живу́ в Ташке́нте 7 Я чита́ю кни́гу (-ni) 8 Я хочу́ купи́ть 9 У меня́ есть/нет 10 Два часа́, пять рубле́й 11 Вчера́ я рабо́тал(а) 12 Gapirish sinovi 13 Я иду́ в банк (-ga) 14 Я е́зжу на авто́бусе 15 Из Ташке́нта, кни́га бра́та (-dan,-ning) 16 За́втра я бу́ду рабо́тать 17 Де́лал/сде́лал 18 Я сде́лаю 19 Да́йте, скажи́те 20 Мне ну́жно, звоню́ бра́ту 21 С дру́гом, врачо́м (bilan) 22 О рабо́те, потому́ что 23 Что, кото́рый 24 Yakuniy suhbat.

## Umumiy qoidalar
Haqiqiy fayl egasi emas agentlarning API'si tayyor bo'lmasa, testda soxta (stub) qo'y, shu kelishuvga tayan. git commit/push/checkout/stash QILMA. Foydalanuvchi Chrome'iga tegma. Serverni o'zing ochsang o'zing yop (port har kimga alohida). Boshqa agent chaqirma. Skriptlar ~1 daqiqada tugasin. Internetdan fayl yuklama. Hisobot o'zbekcha, qisqa: fayllar, test natijasi, sinalmagan narsa, kelishuvdan chetlanish.

# 2-NASHR (A1 ning qolgan darslari uchun; yuqoridagidan ustun)
Dars dasturi: docs/ru/A1-DASTUR.md. Tayyor namuna: data/ru/lesson-6.json (uslub va sifat shunday yoki yaxshiroq).
Data o'zgarishlari:
- `rules` 4-7 karta. Har kartada `"say":{"uz":"Men bankda ishlayman.","a":"Я рабо́таю в ба́нке.","alt":[],"why":""}`: qoidani o'qigan zahoti o'quvchi bitta gapni o'zi aytadi/yozadi. Kalit: `qoida.<karta>.s`.
- Harf kartasi (faqat 0a, 0b): `table` o'rniga yoki u bilan `"letters":[{"l":"Ж ж","uz":"j","tip":"tovush qanday chiqadi","ex":{"ru":"журна́л","uz":"jurnal"}}]`.
- `words[].set`: 1..4 (mayda to'plam, 6-8 tadan), `"sets":["Kasblar","Odamlar",...]` nomlari.
- Belgilash: `intro.lines[].ru`, `rules[].uzbek.uz/.ru`, `rules[].table.rows`, `rules[].examples[].ru`, `words[].form`, `words[].ex.ru`, `chain[].steps[].ru`, `speech.model` ichida o'zgaradigan qo'shimcha `{...}`, bog'lovchi so'z (в, на, у, с...) `[...]` ichida: "Я живу́ [в] Ташке́нт{е}", o'zbekchada "Toshkent{da}". Boshqa maydonlarda (a, alt, q, opts, talk) belgi YO'Q. Har darsda faqat SHU DARS qoidasi belgilanadi.
- `talk` bitta obyekt yoki massiv (12- va 24-darslarda 3-4 suhbat, har biri 5-6 navbat). Kalitlar o'zgarmaydi (navbatlar ketma-ket sanaladi).
- Ixtiyoriy bo'limlar: `chain`, `own`, `talk`, `speech` bo'lmasa, bosqich o'tkazib yuboriladi (0a). 0b da own/talk qisqa bo'lishi mumkin.
- Jami mashq 26-32 (jumladan "Oldingi darslardan" 4 ta), zanjir 3x4, own 5, talk 6, quiz 10 (0a: mashq 20-24, quiz 10).
Ekran 5 bo'limga bo'linadi: 5-BOLIM.md (eski 3 qism bekor).
