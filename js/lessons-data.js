// lessons-data.js — Single source of truth for all lesson data
window.ALL_LESSONS_DATA = [
{
id:1, month:1, week:"1-hafta", level:"A1/A2", duration:"90 min", icon:"📐",
title:"Sentence Structure & Word Order", uzbekTitle:"Gap Tuzilishi va So'z Tartibi",
color:"amber",
objectives:[
  "Ingliz tilidagi SVO (Subject — Verb — Object) tartibini o'rganish",
  "O'zbek tilidagi SOV bilan farqni tushunish",
  "Holat so'zlarning (adverbs) gapdagi o'rnini bilish",
  "So'roq va inkor gaplarni to'g'ri tuzish"
],
theory:`
<div class="theory-intro">
  <strong>Sentence Structure</strong> — ingliz tilida gap tuzilishi o'zbek tilidan farq qiladi. O'zbek tilida <strong>SOV</strong> (Subject — Object — Verb) tartibi ishlatilsa, ingliz tilida <strong>SVO</strong> (Subject — Verb — Object) tartibi ishlatiladi. Bu farqni bilish ingliz tilida to'g'ri gap tuzishning poydevori.
</div>
<div class="section-label">📌 Ingliz vs O'zbek — Asosiy FARQ</div>
<table class="structure-table">
  <tr><th>Til</th><th>Tartib</th><th>Misol</th></tr>
  <tr><td>O'zbek</td><td><strong>S + O + V</strong></td><td>Men non yeyman. (S + O + V)</td></tr>
  <tr><td>Ingliz</td><td><strong>S + V + O</strong></td><td>I eat bread. (S + V + O)</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Eng keng tarqalgan xato:</strong> O'zbek o'quvchilari ko'pincha "I bread eat" deb yozadi. Ingliz tilida <strong>fe'l (verb) doim obyektdan oldin</strong> keladi!</div>
</div>
<div class="section-label">📐 Gap turlari</div>
<table class="structure-table">
  <tr><th>Gap turi</th><th>Tuzilma</th><th>Misol</th></tr>
  <tr><td>✅ Tasdiq</td><td><code>Subject + Verb + Object</code></td><td>She reads books.</td></tr>
  <tr><td>❌ Inkor</td><td><code>S + don't/doesn't + V + O</code></td><td>She doesn't read books.</td></tr>
  <tr><td>❓ So'roq</td><td><code>Do/Does + S + V + O?</code></td><td>Does she read books?</td></tr>
</table>
<div class="section-label">📌 Holat so'zlar (Adverbs) tartibi</div>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Adverbs of frequency</strong> (always, usually, often, sometimes, never) <strong>fe'ldan oldin</strong> keladi:<br>
  ✅ She <strong>always</strong> comes on time.<br>
  ❌ She comes always on time.<br><br>
  <strong>Place va Time</strong> (joy va vaqt) — odatda <strong>vaqt oxirda</strong> keladi:<br>
  ✅ I study English <strong>every morning</strong>.</div>
</div>
<div class="section-label">📊 Signal so'zlar va ularning o'rni</div>
<div class="signal-grid">
  <span class="signal-chip">always (V dan oldin)</span>
  <span class="signal-chip">usually (V dan oldin)</span>
  <span class="signal-chip">often (V dan oldin)</span>
  <span class="signal-chip">sometimes (V dan oldin)</span>
  <span class="signal-chip">never (V dan oldin)</span>
  <span class="signal-chip">every day (oxirda)</span>
  <span class="signal-chip">at home (V dan keyin)</span>
  <span class="signal-chip">in the morning (oxirda)</span>
</div>
`,
commonMistakes:[
  {mistake:"I bread eat every morning.", correction:"I eat bread every morning.", explanation:"Ingliz tilida fe'l (eat) obyektdan (bread) oldin keladi — SVO tartibi."},
  {mistake:"She reads always books.", correction:"She always reads books.", explanation:"always, usually, never kabi chastota ravishlari fe'ldan oldin keladi."},
  {mistake:"He like pizza.", correction:"He likes pizza.", explanation:"He/She/It 3-shaxs birlik bilan fe'lga -s qo'shimchasi qo'shilishi kerak."}
],
tips:["Ingliz tilida SVO: Subject — Verb — Object (Ega — Fe'l — Ob'yekt)","O'zbek tilidagi SOV ni unuting: fe'l doim ikkinchi o'rinda","Chastota ravishlari (always, never) fe'ldan oldin, vaqt esa oxirda keladi"],
formulas:[
  {label:"Tasdiq", text:"Subject + Verb + Object (SVO)"},
  {label:"Inkor", text:"Subject + don't/doesn't + Verb + Object"},
  {label:"So'roq", text:"Do/Does + Subject + Verb + Object?"}
],
dialogues:[
  {speaker:"A", text:"Do you like learning English?"},
  {speaker:"B", text:"Yes, I like it very much. I always study in the morning."},
  {speaker:"A", text:"Does your brother study with you?"},
  {speaker:"B", text:"No, he doesn't study English. He prefers maths."},
  {speaker:"A", text:"I understand. Everyone has different interests."}
],
writingPrompts:["O'zingiz haqingizda 5-6 gap yozing — har kuni nima qilishingizni ayting (SVO tartibiga e'tibor bering)","Oilangiz a'zolari nima qilishini yozing — 3-shaxs birlikda fe'lga -s qo'shishni unutmang"],
examples:[
  {en:"I eat breakfast every morning.", uz:"Men har kuni ertalab nonushta qilaman.", note:"SVO: I (S) + eat (V) + breakfast (O)"},
  {en:"She never drinks coffee.", uz:"U hech qachon kofe ichmaydi.", note:"never fe'ldan oldin: She + never + drinks"},
  {en:"Do they speak English at work?", uz:"Ular ishda ingliz tilida gaplashadilarmi?", note:"So'roq: Do + they + speak"},
  {en:"He doesn't like cold weather.", uz:"U sovuq havoni yoqtirmaydi.", note:"Inkor: He + doesn't + like"},
  {en:"We usually watch TV in the evening.", uz:"Biz odatda kechqurun TV ko'ramiz.", note:"usually V dan oldin, vaqt oxirda"},
  {en:"My sister works in a hospital.", uz:"Singlim kasalxonada ishlaydi.", note:"3-shaxs birlik + s: work → works"},
  {en:"The children play football every Saturday.", uz:"Bolalar har shanba futbol o'ynashadi.", note:"Ko'plik: Children (they) + V (play)"},
  {en:"Does your father drive to work?", uz:"Otangiz ishga mashinada boradimi?", note:"Does + S + V: Does + your father + drive"},
],
exercises:[
  {
    title:"SVO tartibida gap tuzing",
    desc:"Berilgan so'zlardan to'g'ri tartibda gap tuzing.",
    questions:[
      {q:"I / pizza / like → ___", a:"I like pizza"},
      {q:"she / books / reads → ___", a:"She reads books"},
      {q:"they / not / speak / Uzbek → ___", a:"They don't speak Uzbek"},
      {q:"you / do / like / coffee? → ___", a:"Do you like coffee?"},
      {q:"he / always / comes / on time → ___", a:"He always comes on time"},
    ]
  },
  {
    title:"Xatoni toping va tuzating",
    desc:"Har bir gapdagi so'z tartibi xatosini toping.",
    questions:[
      {q:"I bread eat. → I ___ bread.", a:"eat"},
      {q:"She reads always books. → She ___ reads books.", a:"always"},
      {q:"He like pizza. → He ___ pizza.", a:"likes"},
      {q:"They not drink tea. → They ___ drink tea.", a:"don't"},
      {q:"Does she speaks English? → Does she ___ English?", a:"speak"},
    ]
  }
],
quiz:[
  {q:"Ingliz tilida gap tartibi qanday?",opts:["SOV (Subject-Object-Verb)","SVO (Subject-Verb-Object)","VSO (Verb-Subject-Object)","OSV (Object-Subject-Verb)"],a:1},
  {q:"'Always' qayerda keladi?",opts:["Gap oxirida","Fe'ldan oldin","Fe'ldan keyin","Gap boshida"],a:1},
  {q:"'He like tea' — xato nima?",opts:["like o'rniga likes bo'lishi kerak","tea o'rniga water bo'lishi kerak","He o'rniga Him bo'lishi kerak","Gapda xato yo'q"],a:0},
  {q:"'Do they speak English?' — bu qanday gap?",opts:["Tasdiq","Inkor","So'roq","Buyruq"],a:2},
  {q:"'We not like cold weather' — to'g'ri shakli:",opts:["We not like cold weather","We don't like cold weather","We no like cold weather","We doesn't like cold weather"],a:1},
  {q:"'Does she works here?' — xato nima?",opts:["works o'rniga work","Does o'rniga Do","she o'rniga her","Gapda xato yo'q"],a:0},
  {q:"Qaysi gapda so'z tartibi to'g'ri?",opts:["I every day read books","I read every day books","I read books every day","I every day books read"],a:2},
  {q:"'She always is happy.' — xato nima?",opts:["always is o'rniga is always","She o'rniga Her","happy o'rniga happily","Gapda xato yo'q"],a:0},
],
vocabulary:[
  {word:"subject",pos:"n",def:"ega, gapning kim/haqqida ekani",ex:"The subject of the sentence is 'I'."},
  {word:"verb",pos:"n",def:"fe'l, harakatni bildiradi",ex:"The verb in 'I eat' is 'eat'."},
  {word:"object",pos:"n",def:"to'ldiruvchi, nima/ kimga",ex:"In 'I read books', 'books' is the object."},
  {word:"sentence",pos:"n",def:"gap, jumla",ex:"A sentence must have a subject and a verb."},
  {word:"structure",pos:"n",def:"tuzilish, tartib",ex:"English sentence structure is SVO."},
  {word:"order",pos:"n",def:"tartib, ketma-ketlik",ex:"Word order is very important in English."},
  {word:"adverb",pos:"n",def:"ravish, holat so'z",ex:"Adverbs like 'always' go before the verb."},
  {word:"frequency",pos:"n",def:"chastota, takrorlanish",ex:"Frequency adverbs tell us how often."},
  {word:"position",pos:"n",def:"o'rin, joylashuv",ex:"The position of 'never' is before the verb."},
  {word:"positive",pos:"adj",def:"tasdiq, ijobiy",ex:"A positive sentence doesn't have 'not'."},
  {word:"negative",pos:"adj",def:"inkor, salbiy",ex:"A negative sentence uses 'not'."},
  {word:"question",pos:"n",def:"so'roq, savol",ex:"A question ends with a question mark."},
  {word:"statement",pos:"n",def:"bayon, da'vo",ex:"A statement gives information."},
  {word:"rule",pos:"n",def:"qoida",ex:"There is a strict rule about word order."},
  {word:"common",pos:"adj",def:"keng tarqalgan, oddiy",ex:"This is a common mistake for Uzbek students."},
  {word:"mistake",pos:"n",def:"xato, yanglish",ex:"Word order is a common mistake."},
  {word:"correct",pos:"adj/v",def:"to'g'ri / tuzatmoq",ex:"Can you correct this sentence?"},
  {word:"practice",pos:"v/n",def:"mashq qilmoq / amaliyot",ex:"Practice makes perfect."},
  {word:"remember",pos:"v",def:"eslamoq, yodda tutmoq",ex:"Remember: SVO — Subject first!"},
  {word:"confusing",pos:"adj",def:"chalkashtiruvchi",ex:"Word order can be confusing at first."},
],
speaking:["O'zingiz haqingizda gapiring — ismingiz, yoshingiz, qayerda yashaysiz (SVO tartibida)","Har kuni nima qilishingizni ayting (chastota ravishlarini ishlatib: always, usually, sometimes)"],
modelAnswer:"My name is Akbar. I live in Tashkent. I study English every day. I usually wake up at 7 o'clock. I always have breakfast in the morning. My mother works in a hospital. My father doesn't like coffee.",
aiPrompt:"You are an expert English teacher for Uzbek A1-A2 students. Topic: Sentence Structure and Word Order. Explain in Uzbek that English uses SVO (Subject-Verb-Object) while Uzbek uses SOV. Focus on the most common mistake: putting the verb at the end. Teach adverb position (frequency before verb, time at end). Practice with simple sentences."
},
{
id:2, month:1, week:"1-hafta", level:"A2", duration:"90 min", icon:"⏰",
title:"Present Simple", uzbekTitle:"Oddiy Hozirgi Zamon",
color:"amber",
objectives:[
  "Present Simple qachon ishlatilishini bilish",
  "He/she/it uchun +s/es/ies qoidasini o'rganish",
  "Do/Does bilan so'roq va inkor yasash",
  "Odatlar, faktlar va jadvaldagi voqealar haqida gapira olish"
],
theory:`
<div class="theory-intro">
  <strong>Present Simple</strong> — ingliz tilining eng asosiy va ko'p ishlatiladigan zamonidir. U <em>hozirda ham, o'tmishda ham, kelajakda ham to'g'ri bo'lgan</em> narsalar uchun ishlatiladi. Har kuni takrorlanadigan odatlar, ilmiy haqiqatlar, jadvallar — bularning hammasida Present Simple ishlatiladi.
</div>
<div class="section-label">📌 Qachon ishlatiladi</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Ishlatish 1</div>
    <div class="use-title">Odatlar va muntazam ishlar</div>
    <div class="use-desc">Har kuni, har hafta takrorlanadigan harakatlar. Signal so'zlar: <em>always, usually, often, sometimes, never, every day</em></div>
    <span class="ex-sentence">I wake up at 7 every morning.</span>
    <span class="ex-sentence">She goes to the gym three times a week.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 2</div>
    <div class="use-title">Ilmiy va umumiy haqiqatlar</div>
    <div class="use-desc">Har doim to'g'ri bo'lgan faktlar, tabiiy qonunlar, ta'riflar.</div>
    <span class="ex-sentence">The Earth revolves around the Sun.</span>
    <span class="ex-sentence">Water boils at 100 degrees Celsius.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 3</div>
    <div class="use-title">Jadvaldagi kelajak voqealar</div>
    <div class="use-desc">Rasmiy jadvallar, transport, ish vaqtlari.</div>
    <span class="ex-sentence">The train leaves at 9:15 tomorrow.</span>
    <span class="ex-sentence">The shop opens at 8 AM on weekdays.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 4</div>
    <div class="use-title">Doimiy holat va his-tuyg'ular</div>
    <div class="use-desc">Sekin o'zgaradigan yoki doimiy holatlar, xususiyatlar.</div>
    <span class="ex-sentence">She lives in Tashkent.</span>
    <span class="ex-sentence">He works as a doctor.</span>
  </div>
</div>
<div class="section-label">📐 Shakl yasash qoidasi</div>
<table class="structure-table">
  <tr><th>Tur</th><th>Tuzilma</th><th>Misol</th></tr>
  <tr><td>✅ Tasdiq</td><td><code>I/You/We/They + V</code><br><code>He/She/It + V+s</code></td><td>I work. She works.</td></tr>
  <tr><td>❌ Inkor</td><td><code>I/You/We/They + don't + V</code><br><code>He/She/It + doesn't + V</code></td><td>I don't like it. She doesn't know.</td></tr>
  <tr><td>❓ So'roq</td><td><code>Do + I/You/We/They + V?</code><br><code>Does + He/She/It + V?</code></td><td>Do you work here? Does she know?</td></tr>
</table>
<div class="section-label">⚠️ 3-shaxs birlik qoidasi (He/She/It)</div>
<table class="structure-table">
  <tr><th>Holat</th><th>Qoida</th><th>Misollar</th></tr>
  <tr><td>Oddiy holat</td><td>+ <code>s</code> qo'shiladi</td><td>work→works, eat→eats, play→plays</td></tr>
  <tr><td>-ch, -sh, -x, -o, -s tugasa</td><td>+ <code>es</code> qo'shiladi</td><td>teach→teaches, wash→washes, go→goes</td></tr>
  <tr><td>Undosh + y bilan tugasa</td><td><code>y → ies</code></td><td>study→studies, fly→flies, try→tries</td></tr>
  <tr><td>Unli + y bilan tugasa</td><td>+ <code>s</code> (y o'zgarmaydi)</td><td>play→plays, say→says, buy→buys</td></tr>
  <tr><td>Istisno</td><td>alohida shakl</td><td>have→has, be→is/am/are</td></tr>
</table>
<div class="section-label">🚫 State Verbs</div>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text">Ba'zi fe'llar <strong>State Verbs</strong> deyiladi va ular odatda <strong>-ing</strong> bilan ishlatilmaydi.<br><br>
  <strong>Ko'p uchraydigan state verbs:</strong> know, believe, understand, want, need, like, love, hate, prefer, own, have (possess), seem, appear, look (seem), sound, smell, taste, feel (think)</div>
</div>
<div class="section-label">📅 Signal so'zlar</div>
<div class="signal-grid">
  <span class="signal-chip">always</span>
  <span class="signal-chip">usually</span>
  <span class="signal-chip">often</span>
  <span class="signal-chip">sometimes</span>
  <span class="signal-chip">rarely</span>
  <span class="signal-chip">never</span>
  <span class="signal-chip">every day/week</span>
  <span class="signal-chip">on Mondays</span>
  <span class="signal-chip">once a month</span>
</div>
`,
commonMistakes:[
  {mistake:"He study English every day.", correction:"He studies English every day.", explanation:"3-shaxs birlik (he/she/it) bilan fe'lga -s qo'shimchasi qo'shiladi."},
  {mistake:"She doesn't likes coffee.", correction:"She doesn't like coffee.", explanation:"doesn't dan keyin fe'l asl shaklda (like) ishlatiladi, -s qo'shilmaydi."},
  {mistake:"Does he goes to school?", correction:"Does he go to school?", explanation:"Does bilan so'roqda fe'l asl shaklda bo'lishi kerak (go, goes emas)."}
],
tips:["always, usually, often kabi signal so'zlarini eslab qoling","He/She/It bilan fe'lga -s/-es/-ies qo'shilishini unutmang","State verbs (know, like, want) odatda -ing shaklida ishlatilmaydi"],
formulas:[
  {label:"Tasdiq", text:"I/You/We/They + V1 | He/She/It + V1+s/es"},
  {label:"Inkor", text:"I/You/We/They + don't + V1 | He/She/It + doesn't + V1"},
  {label:"So'roq", text:"Do + I/you/we/they + V1? | Does + he/she/it + V1?"}
],
dialogues:[
  {speaker:"A", text:"What do you usually do in the morning?"},
  {speaker:"B", text:"I always wake up at 6 and go for a run. What about you?"},
  {speaker:"A", text:"I don't like running. I prefer yoga. My sister does yoga every morning too."},
  {speaker:"B", text:"Does she do it at home or in a gym?"},
  {speaker:"A", text:"She does it at home. She follows YouTube videos."}
],
writingPrompts:["Kunlik odatlaringiz haqida 5-6 gap yozing (Present Simple ishlatib)","O'zingiz yaqin ikki kishining odatlari haqida yozing (3-shaxs birlikga e'tibor bering)"],
examples:[
  {en:"I study English every morning.", uz:"Men har kuni ertalab ingliz tilini o'rganaman.", note:"Muntazam odat → Present Simple"},
  {en:"She doesn't eat meat — she's vegetarian.", uz:"U go'sht emas — u vegetarian.", note:"Doimiy holat"},
  {en:"Does your brother work in a bank?", uz:"Akangiz bankda ishlaydimi?", note:"Does — 3-shaxs birlik so'rovi"},
  {en:"The sun rises in the east.", uz:"Quyosh sharqda chiqadi.", note:"Ilmiy haqiqat"},
  {en:"We always have dinner at 7 PM.", uz:"Biz har doim soat 7 da kechki ovqat yeymiz.", note:"Muntazam odat + always"},
  {en:"He teaches mathematics at university.", uz:"U universitetda matematika o'qitadi.", note:"teaches = teach + es (ch qoidasi)"},
  {en:"My flight leaves at 6 in the morning.", uz:"Mening reysim ertalab soat 6 da jo'naydi.", note:"Jadval — kelajak uchun PS"},
  {en:"I don't understand this grammar rule.", uz:"Men bu grammatika qoidasini tushunmayapman.", note:"understand — state verb, -ing emas!"},
  {en:"She studies hard because she wants to pass the exam.", uz:"U imtihonni topshirmoqchi bo'lgani uchun qattiq o'qiydi.", note:"studies (consonant+y→ies), wants"},
  {en:"Do they live near the city center?", uz:"Ular shahar markaziga yaqin yashashadimi?", note:"Do — ko'plik so'roq"},
  {en:"Water freezes at 0°C and boils at 100°C.", uz:"Suv 0°C da muzlaydi va 100°C da qaynaydi.", note:"Ilmiy haqiqat — ikkala fe'l ham PS"},
  {en:"He rarely goes out on weekdays.", uz:"U ish kunlarida kamdan-kam chiqadi.", note:"rarely — signal so'z"},
],
exercises:[
  {
    title:"Bo'sh joylarni to'ldiring (Present Simple)",
    desc:"Fe'lni to'g'ri shaklga o'tkazib yozing.",
    questions:[
      {q:"She ___ (study) English every day.", a:"studies"},
      {q:"They ___ (not/eat) fast food.", a:"don't eat"},
      {q:"___ he ___ (work) on Saturdays?", a:"Does/work"},
      {q:"The bus ___ (leave) at 8:30 AM.", a:"leaves"},
      {q:"My mother ___ (not/know) how to drive.", a:"doesn't know"},
    ]
  },
  {
    title:"Do yoki Does?",
    desc:"To'g'ri yordamchi fe'lni tanlang.",
    questions:[
      {q:"___ your parents speak English?", a:"Do"},
      {q:"___ Sarah live in Tashkent?", a:"Does"},
      {q:"___ the children go to school by bus?", a:"Do"},
      {q:"___ it rain a lot in this city?", a:"Does"},
      {q:"___ you and your brother study together?", a:"Do"},
    ]
  }
],
quiz:[
  {q:"'She teach English' gapi noto'g'ri. To'g'ri shakli qaysi?",opts:["She teachs English","She teaches English","She is teaching English","She teaching English"],a:1},
  {q:"'I am knowing the answer' noto'g'ri. Nega?",opts:["Chunki I bilan is ishlatilmaydi","Chunki know — state verb, -ing bo'lmaydi","Chunki bu past simple","Chunki answer so'z noto'g'ri"],a:1},
  {q:"Qaysi gapda Present Simple to'g'ri ishlatilgan?",opts:["She is studying every day","She study every day","She studies every day","She studys every day"],a:2},
  {q:"'He doesn't works here' gapidagi xato nima?",opts:["doesn't yonida +s kerak emas → doesn't work","He o'rnida She bo'lishi kerak","here so'zi noto'g'ri","Gapda xato yo'q"],a:0},
  {q:"'The train ___ at 9:15 tomorrow.' Qaysi variant to'g'ri?",opts:["is leaving","leaves","will leave","left"],a:1},
  {q:"Signal so'z: 'always'. Qaysi zamon ishlatilishi kerak?",opts:["Present Continuous","Past Simple","Present Simple","Future"],a:2},
  {q:"'Water boil at 100°C.' Xatoni tuzating:",opts:["Water is boiling at 100°C","Water boils at 100°C","Water did boil at 100°C","Water will boil at 100°C"],a:1},
  {q:"'Does she knows your address?' — xato nima?",opts:["Does + knows = noto'g'ri, asl shaklda: Does she know?","she o'rniga her bo'lishi kerak","Gapda xato yo'q","address so'zi noto'g'ri"],a:0},
],
vocabulary:[
  {word:"routine",pos:"n",def:"muntazam ish, odatdagi qiliq",ex:"My morning routine takes 30 minutes."},
  {word:"habit",pos:"n",def:"odat, ko'nikma",ex:"Reading before bed is a good habit."},
  {word:"schedule",pos:"n",def:"jadval, reja",ex:"What's your schedule for tomorrow?"},
  {word:"rarely",pos:"adv",def:"kamdan-kam, deyarli hech qachon",ex:"He rarely eats vegetables."},
  {word:"regularly",pos:"adv",def:"muntazam, bir me'yorda",ex:"She exercises regularly."},
  {word:"wake up",pos:"phrase",def:"uyg'onmoq",ex:"I wake up at 7 every morning."},
  {word:"commute",pos:"v/n",def:"ish joyiga borish-kelish",ex:"He commutes to work by metro."},
  {word:"prefer",pos:"v",def:"afzal ko'rmoq",ex:"I prefer tea to coffee."},
  {word:"enjoy",pos:"v",def:"zavqlanmoq, yoqtirishmoq",ex:"She enjoys cooking for her family."},
  {word:"attend",pos:"v",def:"qatnashmoq, bormoq",ex:"We attend English class twice a week."},
  {word:"earn",pos:"v",def:"topmoq (pul), ishlash",ex:"She earns a good salary as a nurse."},
  {word:"believe",pos:"v",def:"ishonmoq",ex:"I believe that hard work pays off."},
  {word:"seem",pos:"v",def:"ko'rinmoq, shunday tuyulmoq",ex:"She seems happy today."},
  {word:"belong",pos:"v",def:"tegishli bo'lmoq",ex:"This bag belongs to my sister."},
  {word:"contain",pos:"v",def:"o'z ichiga olmoq",ex:"This drink contains a lot of sugar."},
  {word:"depend on",pos:"phrase",def:"bog'liq bo'lmoq",ex:"Success depends on your effort."},
  {word:"require",pos:"v",def:"talab qilmoq",ex:"This job requires good communication skills."},
  {word:"offer",pos:"v",def:"taklif qilmoq",ex:"The company offers free lunch to employees."},
  {word:"include",pos:"v",def:"o'z ichiga olmoq",ex:"The price includes breakfast."},
  {word:"avoid",pos:"v",def:"qochmoq, saqlanmoq",ex:"I try to avoid eating junk food."},
  {word:"manage",pos:"v",def:"uddalash, boshqarmoq",ex:"She manages a team of 10 people."},
  {word:"consider",pos:"v",def:"ko'rib chiqmoq",ex:"I consider her one of my best friends."},
  {word:"suggest",pos:"v",def:"taklif qilmoq",ex:"He suggests studying in the morning."},
  {word:"neighbourhood",pos:"n",def:"qo'shnichilik, mahalla",ex:"We live in a quiet neighbourhood."},
  {word:"exercise",pos:"v/n",def:"mashq qilmoq / jismoniy mashq",ex:"He exercises three times a week."},
  {word:"spend time",pos:"phrase",def:"vaqt o'tkazmoq",ex:"I spend time with my family every evening."},
  {word:"go to bed",pos:"phrase",def:"yotmoq, uxlamoq",ex:"She goes to bed at 10 PM."},
  {word:"take a break",pos:"phrase",def:"tanaffus olmoq",ex:"I take a short break every two hours."},
  {word:"support",pos:"v",def:"qo'llab-quvvatlamoq",ex:"My parents always support my decisions."},
  {word:"work from home",pos:"phrase",def:"uydan ishlash",ex:"My dad works from home on Fridays."},
],
speaking:["Odatdagi kunigingizni tasvirlang (ertalabdan kechgacha)","Oilangiz a'zolari nima ishlashadi?","Shaharingizda nima o'zgarmaydi, doim shunday bo'ladi?"],
modelAnswer:"I usually wake up at 7 o'clock. I have breakfast and then I go to university. I study there until 2 PM. After that, I come back home and have lunch. In the evening, I do my homework and watch TV. I always read a book before I sleep.",
aiPrompt:"You are an expert English teacher teaching Uzbek students. The student is at A2 level studying Present Simple tense. When explaining grammar, use Uzbek language for explanations but always include English examples. Correct mistakes kindly and explain WHY something is wrong. Focus on: when to use Present Simple, how to form it (especially 3rd person), state verbs, and signal words."
},
{
id:3, month:1, week:"1-hafta", level:"A2", duration:"90 min", icon:"🔄",
title:"Present Continuous", uzbekTitle:"Davom Etayotgan Hozirgi Zamon",
color:"amber",
objectives:[
  "Present Continuous ni qachon ishlatishni bilish",
  "am/is/are + V-ing shaklini to'g'ri yasash",
  "Present Simple bilan farqini tushunish",
  "Vaqtinchalik holatlar va kelajak rejalari haqida gapira olish"
],
theory:`
<div class="theory-intro">
  <strong>Present Continuous</strong> — ayni shu paytda bo'layotgan harakatlarni ifodalaydi. Lekin bu zamoning yana bir muhim vazifasi bor: <em>hozirgi vaqtdagi vaqtinchalik vaziyatlar</em> va <em>kelgusi uchun rejalashtirilgan uchrashuvlar</em>. Bu Present Simple bilan farqini bilish B1 darajasi uchun juda muhim.
</div>
<div class="section-label">📌 Qachon ishlatiladi</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Ishlatish 1</div>
    <div class="use-title">Ayni shu paytda bo'layotgan</div>
    <div class="use-desc">Gaplashayotgan paytda ro'y berayotgan harakat. Signal so'zlar: <em>now, right now, at the moment, currently, look!</em></div>
    <span class="ex-sentence">I am studying right now — please don't disturb me.</span>
    <span class="ex-sentence">She is talking on the phone at the moment.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 2</div>
    <div class="use-title">Vaqtinchalik holatlar</div>
    <div class="use-desc">Odatiy emas, lekin hozirgi paytda sodir bo'layotgan vaqtinchalik vaziyat.</div>
    <span class="ex-sentence">I'm living with my friend this week.</span>
    <span class="ex-sentence">She's working from home this month.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 3</div>
    <div class="use-title">O'zgarayotgan holatlar</div>
    <div class="use-desc">Asta-sekin o'zgarayotgan, rivojlanayotgan vaziyatlar.</div>
    <span class="ex-sentence">The weather is getting colder every day.</span>
    <span class="ex-sentence">My English is improving a lot.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 4</div>
    <div class="use-title">Kelgusidagi uchrashuvlar/rejalar</div>
    <div class="use-desc">Rejalashtirilgan, tasdiqlangan kelajak uchrashuvlar.</div>
    <span class="ex-sentence">I'm meeting my doctor tomorrow at 3 PM.</span>
    <span class="ex-sentence">We're flying to London next week.</span>
  </div>
</div>
<div class="section-label">📐 Shakl yasash</div>
<table class="structure-table">
  <tr><th>Shaxs</th><th>Tasdiq</th><th>Inkor</th><th>So'roq</th></tr>
  <tr><td>I</td><td><code>I am working</code></td><td><code>I'm not working</code></td><td><code>Am I working?</code></td></tr>
  <tr><td>He/She/It</td><td><code>She is sleeping</code></td><td><code>She isn't sleeping</code></td><td><code>Is she sleeping?</code></td></tr>
  <tr><td>You/We/They</td><td><code>They are running</code></td><td><code>They aren't running</code></td><td><code>Are they running?</code></td></tr>
</table>
<div class="section-label">✏️ -ing qo'shish qoidalari</div>
<table class="structure-table">
  <tr><th>Holat</th><th>Qoida</th><th>Misollar</th></tr>
  <tr><td>Oddiy fe'llar</td><td>+ ing</td><td>work→working, eat→eating</td></tr>
  <tr><td>-e bilan tugasa</td><td>e olib tashlab + ing</td><td>write→writing, make→making</td></tr>
  <tr><td>Qisqa, CVC (undosh+unli+undosh)</td><td>oxirgi undoshni ikkilab + ing</td><td>run→running, sit→sitting</td></tr>
  <tr><td>-ie bilan tugasa</td><td>ie → y + ing</td><td>die→dying, lie→lying</td></tr>
</table>
<div class="section-label">⚖️ Present Simple VS Present Continuous — Asosiy FARQ</div>
<table class="structure-table">
  <tr><th></th><th>Present Simple</th><th>Present Continuous</th></tr>
  <tr><td>Ma'nosi</td><td>Odatdagi, doimiy, har doim</td><td>Hozir, vaqtinchalik</td></tr>
  <tr><td>Signal so'z</td><td>always, usually, every day</td><td>now, at the moment, currently</td></tr>
  <tr><td>Misol</td><td>I work in a bank. (odatdagi ish joyi)</td><td>I'm working late today. (faqat bugun)</td></tr>
  <tr><td>Misol 2</td><td>She speaks English well. (biladi)</td><td>She's speaking English now. (hozir gapirmoqda)</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">🚫</div>
  <div class="warning-text"><strong>State Verbs Present Continuous bilan ISHLATILMAYDI!</strong><br>
  ❌ I am knowing → ✅ I know<br>
  ❌ She is believing → ✅ She believes<br>
  ❌ He is having a car → ✅ He has a car (lekin: He is having lunch ✅)<br><br>
  <strong>State verbs:</strong> know, believe, understand, want, need, like, love, hate, prefer, own, have (= possess), seem, appear, sound, smell, taste, remember, forget, mean, cost, contain</div>
</div>
<div class="signal-grid">
  <span class="signal-chip">now</span>
  <span class="signal-chip">right now</span>
  <span class="signal-chip">at the moment</span>
  <span class="signal-chip">currently</span>
  <span class="signal-chip">today</span>
  <span class="signal-chip">this week/month</span>
  <span class="signal-chip">look!</span>
  <span class="signal-chip">listen!</span>
  <span class="signal-chip">still</span>
</div>
`,
commonMistakes:[
  {mistake:"She is work right now.", correction:"She is working right now.", explanation:"Present Continuous da fe'lga -ing qo'shilishi shart."},
  {mistake:"I am knowing the answer.", correction:"I know the answer.", explanation:"know — state verb, Present Continuous bilan ishlatilmaydi."},
  {mistake:"He's always come late.", correction:"He's always coming late.", explanation:"always bilan bezovta qiluvchi odat ma'nosida Present Continuous ishlatiladi."}
],
tips:["now, right now, at the moment signal so'zlari PC ni ko'rsatadi","-e bilan tugagan fe'llarda e olib tashlanadi: write → writing","State verbs ni PC da ishlatmang: know, like, want, need"],
formulas:[
  {label:"Tasdiq", text:"I am + V-ing | He/She/It is + V-ing | You/We/They are + V-ing"},
  {label:"Inkor", text:"I am not + V-ing | He/She/It isn't + V-ing | You/We/They aren't + V-ing"},
  {label:"So'roq", text:"Am I + V-ing? | Is he/she/it + V-ing? | Are you/we/they + V-ing?"}
],
dialogues:[
  {speaker:"A", text:"Hi! What are you doing right now?"},
  {speaker:"B", text:"I'm studying for my English exam. What about you?"},
  {speaker:"A", text:"I'm not doing much — just watching TV. Are you free later?"},
  {speaker:"B", text:"Sorry, I'm meeting my tutor at 3 PM today."},
  {speaker:"A", text:"No problem! Are you still coming to the party tomorrow?"}
],
writingPrompts:["Hozir atrofingizda nima bo'layotgani haqida 5-6 gap yozing (Present Continuous ishlatib)","Bu hafta odatdagidan farqli nima qilayotganingiz haqida yozing"],
examples:[
  {en:"Look! It's snowing outside!", uz:"Qarang! Tashqarida qor yog'yapti!", note:"Hozir bo'layotgan — look! signal so'zi"},
  {en:"I'm not working this week — I'm on holiday.", uz:"Bu hafta ishlamayapman — ta'tildaman.", note:"Vaqtinchalik holat"},
  {en:"What are you studying these days?", uz:"Bu kunlarda nima o'qiyapsiz?", note:"these days — vaqtinchalik"},
  {en:"They're building a new shopping mall near our house.", uz:"Uyimiz yaqinida yangi savdo markazi qurilmoqda.", note:"O'zgarayotgan holat"},
  {en:"I'm meeting my boss at 2 PM tomorrow.", uz:"Ertaga soat 2 da boshliq bilan uchrashaman.", note:"Rejalashtirilgan kelajak"},
  {en:"She isn't listening to me — she's looking at her phone.", uz:"U meni tinglayotgani yo'q — u telefoniga qarayapti.", note:"Hozir bo'layotgan, inkor + tasdiq"},
  {en:"Are you coming to the party on Friday?", uz:"Juma kungi ziyofatga kelasizmi?", note:"Tasdiqlangan kelajak reja"},
  {en:"My vocabulary is growing every day.", uz:"Mening so'z boyligim har kuni o'sib bormoqda.", note:"O'zgarayotgan holat"},
  {en:"He's always interrupting me! It's so annoying.", uz:"U doim meni to'xtatib qo'yadi! Bu juda asablashtiradi.", note:"always + PC = bezovta qiluvchi odat"},
],
exercises:[
  {
    title:"Present Continuous shakl yasang",
    desc:"Fe'lni to'g'ri shaklga o'tkazib yozing.",
    questions:[
      {q:"She ___ (read) a book right now.", a:"is reading"},
      {q:"They ___ (not/watch) TV at the moment.", a:"aren't watching"},
      {q:"___ you ___ (study) for the exam?", a:"Are/studying"},
      {q:"It ___ (rain) heavily outside.", a:"is raining"},
      {q:"I ___ (meet) my friend tonight.", a:"am meeting"},
    ]
  },
  {
    title:"PS yoki PC? To'g'ri variantni tanlang",
    desc:"Present Simple (PS) yoki Present Continuous (PC) — qaysi biri to'g'ri?",
    questions:[
      {q:"She ___ (work) in a hospital — she's a nurse.", a:"works"},
      {q:"Sh! The baby ___ (sleep).", a:"is sleeping"},
      {q:"He usually ___ (drink) coffee in the morning.", a:"drinks"},
      {q:"I ___ (stay) with my cousin this month.", a:"am staying"},
      {q:"The sun ___ (rise) in the east.", a:"rises"},
    ]
  }
],
quiz:[
  {q:"'I am knowing the answer.' Noto'g'ri nima?",opts:["am o'rnida is bo'lishi kerak","know — state verb, -ing bo'lmaydi","knowing o'rnida knew bo'lishi kerak","Gapda xato yo'q"],a:1},
  {q:"'She works at home this week.' Qaysi gap to'g'riroq?",opts:["She is working at home this week","She working at home this week","She work at home this week","Birinchi variant to'g'ri"],a:0},
  {q:"'Look! The children ___ in the garden.' To'g'ri variant:",opts:["play","played","are playing","plays"],a:2},
  {q:"Present Continuous signal so'zi qaysi?",opts:["always","every day","at the moment","rarely"],a:2},
  {q:"'run' + ing = ?",opts:["runing","running","runeing","runs"],a:1},
  {q:"'write' + ing = ?",opts:["writeing","writting","writing","writes"],a:2},
  {q:"Qaysi gap to'g'ri?",opts:["I am needing a doctor","I need a doctor","I needing a doctor","I am need a doctor"],a:1},
  {q:"'We ___ a new office next month.' (rejalashtirilgan) To'g'ri variant:",opts:["are opening","opens","open","will opened"],a:0},
],
vocabulary:[
  {word:"currently",pos:"adv",def:"hozirda, ayni vaqtda",ex:"She is currently studying for her exams."},
  {word:"temporary",pos:"adj",def:"vaqtinchalik",ex:"This is a temporary arrangement."},
  {word:"improve",pos:"v",def:"yaxshilanmoq, rivojlanmoq",ex:"Your English is improving rapidly."},
  {word:"disturb",pos:"v",def:"bezovta qilmoq",ex:"Please don't disturb me — I'm working."},
  {word:"arrangement",pos:"n",def:"kelishuv, reja, tartib",ex:"We have an arrangement to meet on Monday."},
  {word:"concentrate",pos:"v",def:"diqqatini jamlash",ex:"I can't concentrate when it's noisy."},
  {word:"focus on",pos:"phrase",def:"e'tiborini qaratmoq",ex:"She is focusing on her final exams now."},
  {word:"deal with",pos:"phrase",def:"hal qilmoq, kurashmoq",ex:"We're dealing with some technical issues."},
  {word:"rise",pos:"v",def:"ko'tarilmoq, o'smoq",ex:"Prices are rising quickly this year."},
  {word:"increase",pos:"v",def:"oshmoq, ko'paymoq",ex:"The number of students is increasing."},
  {word:"develop",pos:"v",def:"rivojlanmoq, taraqqiy qilmoq",ex:"The city is developing really fast."},
  {word:"grow",pos:"v",def:"o'smoq, kengaymoq",ex:"My vocabulary is growing every day."},
  {word:"change",pos:"v",def:"o'zgarmoq",ex:"The weather is changing — bring a jacket."},
  {word:"stay",pos:"v",def:"qolmoq, turmoq",ex:"I'm staying with my cousin this week."},
  {word:"move",pos:"v",def:"ko'chmoq, harakatlanmoq",ex:"They're moving to a new house next month."},
  {word:"carry out",pos:"phrase",def:"bajarmoq, amalga oshirmoq",ex:"We are carrying out repairs in the office."},
  {word:"look into",pos:"phrase",def:"tekshirmoq, o'rganib chiqmoq",ex:"I'm looking into better study methods."},
  {word:"noisy",pos:"adj",def:"shovqinli",ex:"It's too noisy here — I can't study."},
  {word:"rush",pos:"v",def:"shoshmoq",ex:"Everyone is rushing to catch the last bus."},
  {word:"wait",pos:"v",def:"kutmoq",ex:"She's waiting for a reply from her boss."},
  {word:"check",pos:"v",def:"tekshirmoq",ex:"I'm just checking my emails — one second."},
  {word:"appointment",pos:"n",def:"uchrashuv, qabulxona vaqti",ex:"I have an appointment with the dentist at 5."},
  {word:"interview",pos:"n",def:"suhbat (ish uchun)",ex:"She is preparing for a job interview."},
  {word:"apply",pos:"v",def:"ariza bermoq, murojaat qilmoq",ex:"I'm applying for a new job this week."},
  {word:"pack",pos:"v",def:"yig'ishtirib solmoq (sumka)",ex:"I'm packing my bags — we leave tomorrow."},
  {word:"launch",pos:"v",def:"ishga tushirilmoq, joriy qilmoq",ex:"They're launching a new app next month."},
  {word:"charge",pos:"v",def:"zaryadlash (telefon)",ex:"My phone is charging right now."},
  {word:"notice",pos:"v",def:"payqamoq, e'tibor bermoq",ex:"I'm noticing a big change in his attitude."},
  {word:"pick up",pos:"phrase",def:"o'rganib olmoq",ex:"She is picking up Spanish really fast."},
  {word:"commute",pos:"v",def:"ish joyiga borish-kelish",ex:"He's commuting by metro while his car is repaired."},
],
 speaking:["Hozir nima qilyapsiz? Atrofingizda nima bo'lyapti?","Bu hafta odatdagidan farqli nima qilyapsiz?","Kelasi hafta uchun qanday rejalaringiz bor?"],
 modelAnswer:"Right now, I am sitting in my room and studying English. I am reading a lesson about Present Continuous. My mother is cooking in the kitchen, and my father is watching TV. I am not working at the moment because I am a student. I am trying to improve my English skills every day.",
 aiPrompt:"You are an expert English teacher for Uzbek students at A2 level. The topic is Present Continuous tense. Explain in Uzbek, give English examples. Key focus: when to use it (now, temporary, future plans), how to form -ing, the crucial difference between Present Simple and Present Continuous, and state verbs that CANNOT use -ing."
},

{
id:4, month:1, week:"2-hafta", level:"A2", duration:"90 min", icon:"🏛️",
title:"Articles (a/an/the)", uzbekTitle:"Artikllar (a/an/the)",
color:"amber",
objectives:[
  "a/an va the artikllarining farqini tushunish",
  "Birinchi marta eslatishda a/an, takrorlaganda the ishlatishni o'rganish",
  "Zero article (artiklsiz) qachon ishlatilishini bilish",
  "Eng keng tarqalgan article xatolarini tuzatish"
],
theory:`
<div class="theory-intro">
  O'zbek tilida <strong>artikl (article)</strong> tushunchasi yo'q. Shuning uchun o'zbek o'quvchilari uchun <strong>a, an, the</strong> ni to'g'ri ishlatish eng qiyin mavzulardan biri. Artikllar — bu ot oldidan kelib, u ot haqida qanchalik ma'lumot borligini ko'rsatadigan so'zlar.
</div>
<div class="section-label">📌 Artikl turlari</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">A / AN</div>
    <div class="use-title">Noaniq (indefinite) artikl</div>
    <div class="use-desc">Birinchi marta eslatilayotgan narsa yoki odam. <strong>a</strong> — undosh tovush oldidan, <strong>an</strong> — unli tovush oldidan.</div>
    <span class="ex-sentence">I saw <strong>a</strong> dog. (birinchi marta)</span>
    <span class="ex-sentence">She ate <strong>an</strong> apple. (unli: a-e-i-o-u)</span>
    <span class="ex-sentence">He is <strong>a</strong> teacher. (kash-hunar)</span>
  </div>
  <div class="use-card">
    <div class="use-num">THE</div>
    <div class="use-title">Aniq (definite) artikl</div>
    <div class="use-desc">Suhbatdoshga ma'lum bo'lgan narsa yoki ilgari eslatilgan. Yagona va o'ziga xos narsalar.</div>
    <span class="ex-sentence">I saw a dog. <strong>The</strong> dog was black. (takror)</span>
    <span class="ex-sentence"><strong>The</strong> sun is bright. (yagona)</span>
    <span class="ex-sentence">Close <strong>the</strong> door. (ma'lum eshik)</span>
  </div>
  <div class="use-card">
    <div class="use-num">Zero Article (∅)</div>
    <div class="use-title">Artiklsiz</div>
    <div class="use-desc">Ko'plikdagi umumiy narsalar, ismlar, mamlakatlar, mavhum tushunchalar.</div>
    <span class="ex-sentence"><strong>∅</strong> Dogs are animals. (umumiy)</span>
    <span class="ex-sentence">I live in <strong>∅</strong> Tashkent. (shahar nomi)</span>
    <span class="ex-sentence">She likes <strong>∅</strong> music. (mavhum)</span>
  </div>
</div>
<div class="section-label">📐 a vs an — Qaysi birini tanlash?</div>
<table class="structure-table">
  <tr><th>Artikl</th><th>Qachon?</th><th>Misollar</th></tr>
  <tr><td><strong>a</strong></td><td>Undosh tovush oldidan</td><td>a book, a car, a university (yoo-ni-ver-si-ti), a European</td></tr>
  <tr><td><strong>an</strong></td><td>Unli tovush oldidan</td><td>an apple, an hour (our — unli), an elephant, an honest man</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Muhim: tovushga qarang, harfga EMAS!</strong><br>
  ✅ <strong>a university</strong> — 'university' u bilan boshlansa ham, tovushi 'yoo' (undosh)<br>
  ✅ <strong>an hour</strong> — 'hour' h bilan boshlansa ham, tovushi 'our' (unli)<br>
  ❌ <strong>a apple</strong> → an apple<br>
  ❌ <strong>an university</strong> → a university</div>
</div>
<div class="section-label">📌 The qachon ishlatiladi va ishlatilmaydi</div>
<table class="structure-table">
  <tr><th>The ishlatiladi</th><th>The ishlatilmaydi</th></tr>
  <tr><td>Yagona narsalar: <em>the sun, the moon</em></td><td>Ismlar: <em>∅ Akbar, ∅ London</em></td></tr>
  <tr><td>Ilgari aytilgan: <em>a cat → the cat</em></td><td>Mamlakatlar (ko'pchilik): <em>∅ Uzbekistan, ∅ France</em></td></tr>
  <tr><td>Superlativ: <em>the best, the tallest</em></td><td>Ko'plik umumiy: <em>∅ Cats are cute</em></td></tr>
  <tr><td>Dengiz/daryo: <em>the Nile, the Atlantic</em></td><td>Mavhum: <em>∅ Love is beautiful</em></td></tr>
</table>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Oltin qoida:</strong> Birinchi marta eslatish → <strong>a/an</strong>. Takrorlash → <strong>the</strong>. Umumiy gapirish → <strong>artiklsiz</strong>.</div>
</div>
`,
commonMistakes:[
  {mistake:"I saw a dog. A dog was big.", correction:"I saw a dog. The dog was big.", explanation:"Birinchi marta a, ikkinchi marta the ishlatiladi."},
  {mistake:"She is a engineer.", correction:"She is an engineer.", explanation:"engineer unli tovush (e) bilan boshlanadi, shuning uchun an ishlatiladi."},
  {mistake:"The cats are animals.", correction:"Cats are animals.", explanation:"Umumiy haqiqat uchun (hamma mushuklar) the ishlatilmaydi."}
],
tips:["a — undosh tovush oldidan, an — unli tovush oldidan (harfga emas, tovushga qarang!)","Birinchi marta a/an, keyingi marta the","Mamlakatlar, ismlar va ko'plik umumiy otlar bilan artikl ishlatilmaydi"],
formulas:[
  {label:"Noaniq", text:"a + undosh tovush | an + unli tovush"},
  {label:"Aniq", text:"the + any noun (specific/known)"},
  {label:"Zero", text:"∅ + ko'plik umumiy / ismlar / mavhum otlar"}
],
dialogues:[
  {speaker:"A", text:"I saw a great film last night."},
  {speaker:"B", text:"What was the film about?"},
  {speaker:"A", text:"It was about a detective who solves a mystery in London."},
  {speaker:"B", text:"Was the ending surprising?"},
  {speaker:"A", text:"Yes! The ending was completely unexpected."}
],
writingPrompts:["O'zingizning sevimli filmingiz haqida yozing — birinchi marta a/an, takrorlaganda the ishlatib","Shahringizdagi bir joyni tasvirlang — the va zero article ga e'tibor bering"],
examples:[
  {en:"I have a car. The car is red.", uz:"Mening mashinam bor. Mashina qizil.", note:"a (birinchi) → the (takror)"},
  {en:"She is an honest woman.", uz:"U halol ayol.", note:"honest — h undosh harf, lekin 'onest' (unli tovush) → an"},
  {en:"The sun rises in the east.", uz:"Quyosh sharqdan chiqadi.", note:"the — yagona narsalar (sun, east)"},
  {en:"Uzbekistan is a beautiful country.", uz:"O'zbekiston go'zal mamlakat.", note:"mamlakat nomi — artiklsiz; country — a + sifat"},
  {en:"I need an umbrella — it's raining.", uz:"Menga soyabon kerak — yomg'ir yog'yapti.", note:"umbrella — unli tovush (u) → an"},
  {en:"Dogs are loyal animals.", uz:"Itlar sodiq hayvonlardir.", note:"Zero article — umumiy ko'plik"},
  {en:"He is the best student in the class.", uz:"U sinfdagi eng yaxshi o'quvchi.", note:"the — superlativ (best)"},
  {en:"I went to the market. The market was crowded.", uz:"Bozorga bordim. Bozor gavjum edi.", note:"a market → the market (takror)"},
],
exercises:[
  {
    title:"a, an yoki the?",
    desc:"Bo'sh joyga to'g'ri artiklni qo'ying (agar kerak bo'lmasa — chiziqcha qo'ying).",
    questions:[
      {q:"I saw ___ elephant at the zoo.", a:"an"},
      {q:"She is ___ teacher at my school.", a:"a"},
      {q:"___ sun is very hot today.", a:"The"},
      {q:"I like ___ cats. (umumiy)", a:"—"},
      {q:"He bought ___ car. ___ car is blue.", a:"a / The"},
    ]
  },
  {
    title:"Xatoni toping va tuzating",
    desc:"Har bir gapdagi article xatosini toping.",
    questions:[
      {q:"She is a engineer. → She is ___ engineer.", a:"an"},
      {q:"I saw a dog. A dog was big. → I saw a dog. ___ dog was big.", a:"The"},
      {q:"An university is a place. → ___ university is a place.", a:"A"},
      {q:"The cats are animals. → ___ cats are animals.", a:"— (nothing)"},
      {q:"He is an best student. → He is ___ best student.", a:"the"},
    ]
  }
],
quiz:[
  {q:"'a' qachon ishlatiladi?",opts:["Unli tovush oldidan","Undosh tovush oldidan","Har doim","Faqat ko'plikda"],a:1},
  {q:"'She ate ___ apple.' To'g'ri variant:",opts:["a","an","the","artiklsiz"],a:1},
  {q:"'I have a cat. ___ cat is black.' To'g'ri variant:",opts:["A","An","The","—"],a:2},
  {q:"Qaysi gapda article to'g'ri ishlatilgan?",opts:["She is a honest girl","She is an honest girl","She is honest girl","She is the honest girl"],a:1},
  {q:"Mamlakat nomlari bilan qaysi artikel ishlatiladi?",opts:["a","an","the","odatda artiklsiz"],a:3},
  {q:"'___ water is necessary for life.' To'g'ri variant:",opts:["A","An","The","— (artiklsiz)"],a:3},
  {q:"'He is ___ tallest in the class.' To'g'ri variant:",opts:["a","an","the","—"],a:2},
  {q:"'university' so'zi nima uchun 'a' bilan keladi?",opts:["U harfi unli","Tovushi 'yoo' (undosh)","Chunki 'the' kelmaydi","Bu istisno"],a:1},
],
vocabulary:[
  {word:"article",pos:"n",def:"artikl, so'z oldidan keladigan yordamchi",ex:"English has three articles: a, an, and the."},
  {word:"definite",pos:"adj",def:"aniq, ma'lum",ex:"'The' is the definite article."},
  {word:"indefinite",pos:"adj",def:"noaniq, ma'lum emas",ex:"'A' and 'an' are indefinite articles."},
  {word:"specific",pos:"adj",def:"aniq, muayyan",ex:"Use 'the' for a specific thing."},
  {word:"general",pos:"adj",def:"umumiy, hammaga tegishli",ex:"Use no article for general statements."},
  {word:"mention",pos:"v",def:"eslatmoq, aytmoq",ex:"First mention uses 'a', second uses 'the'."},
  {word:"unique",pos:"adj",def:"yagona, o'ziga xos",ex:"The sun is unique — there's only one."},
  {word:"common",pos:"adj",def:"keng tarqalgan, oddiy",ex:"This is a common mistake for Uzbek learners."},
  {word:"countable",pos:"adj",def:"sanaluvchi, son bilan o'lchanadigan",ex:"'Book' is a countable noun."},
  {word:"uncountable",pos:"adj",def:"sanalmaydigan",ex:"'Water' is an uncountable noun."},
  {word:"superlative",pos:"adj",def:"eng yuqori daraja",ex:"Use 'the' before superlatives: the best."},
  {word:"comparison",pos:"n",def:"solishtirish, taqqoslash",ex:"Articles help with comparison."},
  {word:"noun",pos:"n",def:"ot, narsa yoki shaxs nomi",ex:"Articles always come before nouns."},
  {word:"sound",pos:"n",def:"tovush, ovoz",ex:"Choose 'a' or 'an' based on sound."},
  {word:"vowel",pos:"n",def:"unli tovush (a,e,i,o,u)",ex:"Use 'an' before vowel sounds."},
  {word:"consonant",pos:"n",def:"undosh tovush",ex:"Use 'a' before consonant sounds."},
  {word:"expression",pos:"n",def:"ibora, ifoda",ex:"Some expressions always use 'the'."},
  {word:"trick",pos:"n",def:"hiyla, qiyin qism",ex:"The trick is to listen to the sound."},
  {word:"rule",pos:"n",def:"qoida",ex:"Learn the rules for each article."},
  {word:"mistake",pos:"n",def:"xato, yanglish",ex:"Article mistakes are very common."},
  {word:"practice",pos:"v/n",def:"mashq / amaliyot",ex:"Practice makes perfect with articles."},
  {word:"exception",pos:"n",def:"istisno, qoidadan tashqari",ex:"There are some exceptions to the rules."},
  {word:"zero",pos:"adj",def:"nol, yo'q",ex:"Zero article means no article."},
  {word:"first",pos:"adj",def:"birinchi",ex:"First mention: a/an."},
  {word:"second",pos:"adj",def:"ikkinchi, keyingi",ex:"Second mention: the."},
  {word:"world",pos:"n",def:"dunyo, jahon",ex:"There are unique things in the world: the sun."},
  {word:"planet",pos:"n",def:"sayyora",ex:"The Earth is our planet."},
  {word:"continent",pos:"n",def:"qit'a",ex:"Asia is the largest continent."},
  {word:"ocean",pos:"n",def:"okean",ex:"The Pacific is the largest ocean."},
  {word:"mountain",pos:"n",def:"tog'",ex:"The Himalayas are in Asia."},
],
speaking:["O'zingizning xonangizni tasvirlang — a/an va the ishlatib","Sevimli mashg'ulotingiz haqida gapiring — article qoidalariga e'tibor bering","Biror joyga sayohatingiz haqida gapiring — birinchi va ikkinchi marta eslatishga e'tibor bering"],
modelAnswer:"Yesterday I went to a park. The park was very beautiful. There was a lake in the park. The water in the lake was clean. I saw a dog and the dog was playing with a ball. The weather was nice. I had a great time at the park.",
aiPrompt:"Expert English teacher for Uzbek A2 students. Topic: Articles a/an/the/zero. Explain in Uzbek. Key: Uzbek has no articles — this is a completely new concept. Focus on: a/an (first mention, sound-based choice), the (specific/known), zero article (general, names). Common mistakes: using 'the' for general statements, confusing a vs an. Practice with real examples."
},

{
id:5, month:1, week:"2–3-hafta", level:"A2", duration:"90 min", icon:"⏪",
title:"Past Simple", uzbekTitle:"Oddiy O'tgan Zamon",
color:"amber",
objectives:[
  "Tugallangan o'tgan zamon voqealarini ifodalash",
  "Regular fe'llarda -ed qoidasini bilish",
  "Eng ko'p ishlatiladigan 50 ta irregular fe'lni o'rganish",
  "Did yordamida inkor va so'roq yasash"
],
theory:`
<div class="theory-intro">
  <strong>Past Simple</strong> — aniq bir vaqtda tugallangan o'tgan voqealarni ifodalaydi. "Kecha," "o'tgan yili," "2020-yilda" kabi aniq vaqt ko'rsatgichlari bilan birga ishlatiladi. Ingliz tilini o'rganuvchilar uchun eng muhim zamonlardan biri.
</div>
<div class="section-label">📌 Qachon ishlatiladi</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Ishlatish 1</div>
    <div class="use-title">Tugallangan o'tgan voqea</div>
    <div class="use-desc">Aniq vaqtda tugallangan harakat. Signal so'zlar: <em>yesterday, last year, in 2020, ago, when I was a child</em></div>
    <span class="ex-sentence">I watched a great movie last night.</span>
    <span class="ex-sentence">She graduated from university in 2019.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 2</div>
    <div class="use-title">Ketma-ket o'tgan voqealar</div>
    <div class="use-desc">Bir-biridan keyin sodir bo'lgan bir necha harakat.</div>
    <span class="ex-sentence">I woke up, had breakfast, and went to work.</span>
    <span class="ex-sentence">She walked in, sat down, and started working.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 3</div>
    <div class="use-title">O'tmishdagi doimiy odatlar + used to</div>
    <div class="use-desc">O'tmishda muntazam takrorlanadigan, lekin hozir bo'lmaydigan odatlar. <strong>Used to</strong> ham shu ma'noda ishlatiladi.</div>
    <span class="ex-sentence">We played football every day when we were young.</span>
    <span class="ex-sentence">I used to live in a small village.</span>
  </div>
</div>
<div class="section-label">📐 Shakl yasash</div>
<table class="structure-table">
  <tr><th>Tur</th><th>Tuzilma</th><th>Misol</th></tr>
  <tr><td>✅ Tasdiq</td><td><code>S + V-ed / irregular form</code></td><td>I worked. She went.</td></tr>
  <tr><td>❌ Inkor</td><td><code>S + didn't + V (asl shakl)</code></td><td>I didn't work. She didn't go.</td></tr>
  <tr><td>❓ So'roq</td><td><code>Did + S + V (asl shakl)?</code></td><td>Did you work? Did she go?</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Muhim qoida:</strong> didn't va did so'rog'ida asl shakl (base form) ishlatiladi — hech qachon +ed qo'shmang!<br>
  ❌ He didn't worked → ✅ He didn't work<br>
  ❌ Did she went? → ✅ Did she go?</div>
</div>
<div class="section-label">✏️ Regular fe'llarga -ed qo'shish</div>
<table class="structure-table">
  <tr><th>Holat</th><th>Qoida</th><th>Misol</th></tr>
  <tr><td>Oddiy fe'llar</td><td>+ ed</td><td>work→worked, play→played</td></tr>
  <tr><td>-e bilan tugasa</td><td>+ d</td><td>love→loved, live→lived</td></tr>
  <tr><td>Undosh + y bilan tugasa</td><td>y → ied</td><td>study→studied, try→tried</td></tr>
  <tr><td>Qisqa, CVC</td><td>oxirgi undosh ikkilanadi</td><td>stop→stopped, plan→planned</td></tr>
</table>
<div class="section-label">💡 used to — O'tmishdagi odatlar</div>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Used to + V1</strong> — o'tmishda muntazam bo'lgan, hozir bo'lmaydigan odat yoki holat uchun ishlatiladi.<br>
  ✅ I <strong>used to play</strong> football every weekend. (hozir o'ynamayman)<br>
  ✅ She <strong>used to live</strong> in a small town. (hozir katta shaharda)<br>
  ❌ I <strong>use to play</strong> → I <strong>used to play</strong></div>
</div>
<div class="signal-grid">
  <span class="signal-chip">yesterday</span>
  <span class="signal-chip">last night/week/year</span>
  <span class="signal-chip">ago (2 hours ago)</span>
  <span class="signal-chip">in 2020</span>
  <span class="signal-chip">when I was a child</span>
  <span class="signal-chip">on Monday</span>
  <span class="signal-chip">used to</span>
</div>
`,
commonMistakes:[
  {mistake:"She didn't went to school.", correction:"She didn't go to school.", explanation:"didn't dan keyin fe'l asl shaklda (go) ishlatiladi, Past Simple emas."},
  {mistake:"Did he ate breakfast?", correction:"Did he eat breakfast?", explanation:"Did so'rog'ida fe'l asl shaklda (eat) bo'ladi, ate emas."},
  {mistake:"I buyed a new phone.", correction:"I bought a new phone.", explanation:"buy — irregular fe'l, Past Simple shakli bought."}
],
tips:["Regular fe'llarga -ed qo'shiladi, irregular fe'llarni yod oling","didn't va did dan keyin fe'l asl shaklda ishlatiladi","used to — o'tmishdagi odatlar uchun (hozir emas)"],
formulas:[
  {label:"Tasdiq", text:"S + V-ed (regular) / V2 (irregular)"},
  {label:"Inkor", text:"S + didn't + V1 (asl shakl)"},
  {label:"So'roq", text:"Did + S + V1 (asl shakl)?"}
],
dialogues:[
  {speaker:"A", text:"What did you do yesterday?"},
  {speaker:"B", text:"I went to the new shopping mall with my family."},
  {speaker:"A", text:"Did you buy anything?"},
  {speaker:"B", text:"Yes, I bought a new jacket. My sister didn't buy anything though."},
  {speaker:"A", text:"Nice! Did you eat at the food court?"}
],
writingPrompts:["O'tgan dam olish kunlaringiz haqida 5-6 gap yozing","Bolaligingizda nima qilishni yaxshi ko'rardingiz? (used to ishlatib)","Eng yaxshi sayohatingizdagi voqeani yozing (ketma-ket harakatlar bilan)"],
examples:[
  {en:"I visited my grandparents last weekend.", uz:"O'tgan dam olish kunlarida buvalarimni ziyorat qildim.", note:"visited = regular (-ed), last weekend — signal so'z"},
  {en:"She didn't come to class yesterday.", uz:"U kecha darsga kelmadi.", note:"didn't + asl shakl (come)"},
  {en:"Did you enjoy the concert last night?", uz:"Kechagi kontsertdan qoniqtingizmi?", note:"Did + shaxs + asl shakl"},
  {en:"We went to Samarkand two years ago.", uz:"Biz ikki yil oldin Samarqandga bordik.", note:"went = go ning Past Simple shakli"},
  {en:"He got up, had a shower, and made breakfast.", uz:"U o'rnidan turdi, dush oldi va nonushta tayyorladi.", note:"Ketma-ket voqealar"},
  {en:"She studied medicine at a university in Russia.", uz:"U Rossiyada universitetda tibbiyot o'qidi.", note:"studied = study + ied"},
  {en:"I used to play football every day when I was 10.", uz:"10 yoshimda har kuni futbol o'ynardim.", note:"used to — o'tmishdagi odat"},
  {en:"They met at a conference in 2018 and fell in love.", uz:"Ular 2018-yilda konferentsiyada uchrashdi va sevishib qoldi.", note:"met (meet), fell (fall) — irregular"},
],
exercises:[
  {
    title:"Past Simple yasang",
    desc:"Fe'lni Past Simple shaklida yozing.",
    questions:[
      {q:"She ___ (go) to the market yesterday.", a:"went"},
      {q:"We ___ (not/see) that film.", a:"didn't see"},
      {q:"___ you ___ (enjoy) the party?", a:"Did/enjoy"},
      {q:"He ___ (study) all night for the exam.", a:"studied"},
      {q:"They ___ (stop) working at 6 PM.", a:"stopped"},
    ]
  },
  {
    title:"Xatoni toping va tuzating",
    desc:"Har bir gapdagi xatoni toping.",
    questions:[
      {q:"She didn't went to school. → She didn't ___ to school.", a:"go"},
      {q:"Did he ate breakfast? → Did he ___ breakfast?", a:"eat"},
      {q:"I buyed a new phone. → I ___ a new phone.", a:"bought"},
      {q:"They telled me the truth. → They ___ me the truth.", a:"told"},
      {q:"She feeled very tired. → She ___ very tired.", a:"felt"},
    ]
  }
],
quiz:[
  {q:"'I studyed hard' — noto'g'ri shakl. To'g'risi:",opts:["studed","studied","studyed","studeid"],a:1},
  {q:"Past Simple uchun signal so'z qaysi?",opts:["now","at the moment","yesterday","currently"],a:2},
  {q:"'She didn't came to work.' Xato nima?",opts:["didn't yonida past shakl → came o'rniga come","She o'rniga He bo'lishi kerak","Gapda xato yo'q","work so'zi noto'g'ri"],a:0},
  {q:"'go' ning Past Simple shakli:",opts:["goed","gone","went","going"],a:2},
  {q:"'stop' + ed = ?",opts:["stoped","stopping","stopd","stopped"],a:3},
  {q:"'Did you enjoyed the meal?' — xato nima?",opts:["enjoyed o'rniga asl shakl enjoy bo'lishi kerak","Did o'rnida Was bo'lishi kerak","Gapda xato yo'q","enjoyed to'g'ri"],a:0},
  {q:"'I ___ a letter to my friend last month.' To'g'ri variant:",opts:["write","am writing","wrote","am written"],a:2},
  {q:"'I used to ___ football every weekend.' To'g'ri variant:",opts:["played","playing","play","plays"],a:2},
],
vocabulary:[
  {word:"graduate",pos:"v",def:"bitirmoq",ex:"She graduated from medical school in 2022."},
  {word:"conference",pos:"n",def:"konferentsiya",ex:"We met at an international conference."},
  {word:"arrive",pos:"v",def:"yetib kelmoq",ex:"When did you arrive in London?"},
  {word:"stuck",pos:"adj",def:"qolib ketgan, tiqilinchda",ex:"I was stuck in traffic for two hours."},
  {word:"once",pos:"adv",def:"bir marta, bir vaqtlar",ex:"I once visited New York."},
  {word:"decide",pos:"v",def:"qaror qilmoq",ex:"She decided to change her career."},
  {word:"discover",pos:"v",def:"kashf etmoq",ex:"They discovered a new route."},
  {word:"realize",pos:"v",def:"anglamoq",ex:"I realized I had forgotten my wallet."},
  {word:"fail",pos:"v",def:"muvaffaqiyatsiz bo'lmoq",ex:"He failed the exam the first time."},
  {word:"succeed",pos:"v",def:"muvaffaqiyatga erishmoq",ex:"She succeeded after years of hard work."},
  {word:"win",pos:"v",def:"g'alaba qozonmoq",ex:"Our team won the championship."},
  {word:"lose",pos:"v",def:"yutqazmoq, yo'qotmoq",ex:"I lost my keys somewhere."},
  {word:"forget",pos:"v",def:"unutmoq",ex:"I forgot to call him back."},
  {word:"remember",pos:"v",def:"eslamoq",ex:"Do you remember your first day at school?"},
  {word:"meet",pos:"v",def:"uchrashmoq, tanishmoq",ex:"We met for the first time in 2019."},
  {word:"begin",pos:"v",def:"boshlash, boshlanmoq",ex:"The company began operations in 2010."},
  {word:"spend",pos:"v",def:"sarflamoq (pul/vaqt)",ex:"We spent a whole day at the beach."},
  {word:"find out",pos:"phrase",def:"bilib olmoq",ex:"I found out the truth later."},
  {word:"give up",pos:"phrase",def:"voz kechmoq",ex:"He gave up smoking five years ago."},
  {word:"childhood",pos:"n",def:"bolalik",ex:"He spent his childhood in a small village."},
  {word:"event",pos:"n",def:"voqea, tadbir",ex:"The event attracted thousands."},
  {word:"journey",pos:"n",def:"sayohat, yo'l",ex:"The journey took three hours."},
  {word:"experience",pos:"n",def:"tajriba, kechirma",ex:"It was an experience I'll never forget."},
  {word:"memory",pos:"n",def:"xotira, esdalik",ex:"I have good memories of that summer."},
  {word:"achieve",pos:"v",def:"erishmoq",ex:"She achieved her goal after years of effort."},
  {word:"run into",pos:"phrase",def:"tasodifan uchratmoq",ex:"I ran into my old teacher at the market."},
  {word:"carry on",pos:"phrase",def:"davom ettirmoq",ex:"They carried on working despite the rain."},
  {word:"set off",pos:"phrase",def:"yo'lga chiqmoq",ex:"We set off early to avoid traffic."},
  {word:"turn up",pos:"phrase",def:"paydo bo'lmoq",ex:"She didn't turn up to the meeting."},
  {word:"used to",pos:"phrase",def:"o'tmishda ... edi (hozir emas)",ex:"I used to live in a small village."},
],
speaking:["O'tgan hafta nima qildingiz? Batafsil gapiring","Bolaligingizda nima qilishni yaxshi ko'rardingiz? (used to ishlatib)","Eng yaxshi sayohatingizdagi voqeani gapiring"],
modelAnswer:"Last week, I studied English every day. On Monday, I read a book about grammar. On Tuesday, I watched an English movie with my friends. On Wednesday, I visited my grandmother. I used to play football every day when I was a child. It was a really good week.",
aiPrompt:"Expert English teacher for Uzbek A2 students learning Past Simple. Explain in Uzbek. Key: regular vs irregular verbs, negatives (didn't + base), questions (Did + base), used to for past habits. Common irregular verbs list."
},

{
id:6, month:1, week:"3-hafta", level:"A2+", duration:"90 min", icon:"⏯",
title:"Past Continuous", uzbekTitle:"Davom Etayotgan O'tgan Zamon",
color:"amber",
objectives:[
  "Past Continuous ni qachon ishlatishni o'rganish",
  "was/were + V-ing shaklini yasash",
  "when va while bilan murakkab gaplar tuzish",
  "Past Simple bilan Past Continuous farqini tushunish"
],
theory:`
<div class="theory-intro">
  <strong>Past Continuous</strong> — o'tmishda ma'lum bir vaqtda davom etayotgan harakatni ifodalaydi. Ko'pincha Past Simple bilan birga ishlatiladi: biri "fon" vazifasini bajarsa (PC), ikkinchisi "main voqea" bo'ladi (PS).
</div>
<div class="section-label">📌 Qachon ishlatiladi</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Ishlatish 1</div>
    <div class="use-title">O'tmishdagi aniq vaqtda davom etgan harakat</div>
    <div class="use-desc">Ma'lum bir paytda (kecha 8 da, tushlikda) davom etayotgan harakat.</div>
    <span class="ex-sentence">At 8 PM yesterday, I was watching a film.</span>
    <span class="ex-sentence">This time last year, she was living in London.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 2</div>
    <div class="use-title">Fon harakat (when bilan)</div>
    <div class="use-desc">PC = davomiy fon harakat. PS = qisqa kesib o'tuvchi harakat. <strong>when</strong> — qisqa harakat oldida.</div>
    <span class="ex-sentence">I was sleeping WHEN the alarm went off.</span>
    <span class="ex-sentence">She was cooking WHEN her phone rang.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 3</div>
    <div class="use-title">Parallel harakatlar (while bilan)</div>
    <div class="use-desc"><strong>while</strong> — ikkita harakat parallel davom etayotganda ishlatiladi.</div>
    <span class="ex-sentence">I was studying WHILE she was watching TV.</span>
    <span class="ex-sentence">He was driving WHILE I was reading the map.</span>
  </div>
</div>
<div class="section-label">📐 Shakl yasash</div>
<table class="structure-table">
  <tr><th>Shaxs</th><th>Tasdiq</th><th>Inkor</th><th>So'roq</th></tr>
  <tr><td>I / He / She / It</td><td><code>was + V-ing</code></td><td><code>wasn't + V-ing</code></td><td><code>Was ... V-ing?</code></td></tr>
  <tr><td>You / We / They</td><td><code>were + V-ing</code></td><td><code>weren't + V-ing</code></td><td><code>Were ... V-ing?</code></td></tr>
</table>
<div class="section-label">⚖️ PS va PC qo'llanishi</div>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Klassik formula:</strong><br>
  "I was [doing something] WHEN [something happened]."<br>
  → PC (fon) + when + PS (voqea)<br><br>
  "WHILE I was [doing], he was [doing]."<br>
  → while + PC + PC (parallel)</div>
</div>
`,
commonMistakes:[
  {mistake:"They was watching TV when I arrived.", correction:"They were watching TV when I arrived.", explanation:"They (ko'plik) bilan were ishlatiladi, was emas."},
  {mistake:"I was study when she called.", correction:"I was studying when she called.", explanation:"Past Continuous da V-ing shakli kerak, V1 emas."},
  {mistake:"While I cooked dinner, she was reading.", correction:"While I was cooking dinner, she was reading.", explanation:"while bilan ikkala harakat parallel bo'lsa, ikkalasi ham PC da bo'ladi."}
],
tips:["Past Continuous 'fon' harakat uchun, Past Simple 'asosiy voqea' uchun","when + PS (qisqa harakat), while + PC (davomiy harakat)","was/were ni to'g'ri tanlashga e'tibor bering"],
formulas:[
  {label:"Tasdiq", text:"I/He/She/It was + V-ing | You/We/They were + V-ing"},
  {label:"Inkor", text:"I/He/She/It wasn't + V-ing | You/We/They weren't + V-ing"},
  {label:"So'roq", text:"Was I/he/she/it + V-ing? | Were you/we/they + V-ing?"}
],
dialogues:[
  {speaker:"A", text:"What were you doing when I called you last night?"},
  {speaker:"B", text:"I was reading a book. I didn't hear my phone ringing."},
  {speaker:"A", text:"That's OK! I was just checking if you wanted to go for a walk."},
  {speaker:"B", text:"Sorry, it was raining heavily here. Were you outside?"},
  {speaker:"A", text:"No, I was staying home too. It was too cold anyway!"}
],
writingPrompts:["Kecha bir vaqtda nima qilayotganingiz haqida yozing (Past Continuous ishlatib)","Bir voqeani tasvirlang: biror narsa qilayotgan edingiz, shunda nimadir sodir bo'ldi (PC + when + PS)"],
examples:[
  {en:"It was raining when I left the house.", uz:"Men uydan chiqqanimda yomg'ir yog'ayotgan edi.", note:"PC (fon) + when + PS (voqea)"},
  {en:"What were you doing at 9 o'clock last night?", uz:"Kecha soat 9 da nima qilyotgan edingiz?", note:"Past Continuous so'rovi"},
  {en:"While I was studying, my sister was playing video games.", uz:"Men o'qiyotganimda singlim video o'yin o'ynayotgan edi.", note:"while + PC + PC (parallel)"},
  {en:"She was talking to her manager when I walked in.", uz:"Men kirganimda u menejer bilan gaplashayotgan edi.", note:"PC bilan PS aralashishi"},
  {en:"I wasn't sleeping — I was just resting my eyes.", uz:"Men uxlamayotgan edim — faqat ko'zlarimni dam oldirayotgan edim.", note:"PC inkor + tasdiq"},
  {en:"They were having dinner when the power went out.", uz:"Ular kechki ovqat yeyayotganda elektr o'chib qoldi.", note:"PC + when + PS"},
  {en:"The sun was shining and the birds were singing.", uz:"Quyosh porlayotgan edi va qushlar sayrayotgan edi.", note:"Ikki parallel PC"},
],
exercises:[
  {
    title:"Past Continuous yasang",
    desc:"Fe'lni Past Continuous shaklida yozing.",
    questions:[
      {q:"She ___ (read) a novel at 10 PM.", a:"was reading"},
      {q:"They ___ (not/sleep) when I called.", a:"weren't sleeping"},
      {q:"I ___ (cook) dinner when he arrived.", a:"was cooking"},
      {q:"___ you ___ (study) all evening?", a:"Were/studying"},
      {q:"While she ___ (run), it started to rain.", a:"was running"},
    ]
  },
  {
    title:"when yoki while?",
    desc:"To'g'ri bog'lovchini yozing: when yoki while.",
    questions:[
      {q:"I was walking home ___ I saw an accident.", a:"when"},
      {q:"___ she was cooking, she cut her finger.", a:"While"},
      {q:"He was playing football ___ it started snowing.", a:"when"},
      {q:"___ I was waiting for the bus, I met an old friend.", a:"While"},
      {q:"They were having dinner ___ the guests arrived.", a:"when"},
    ]
  }
],
quiz:[
  {q:"'When' + PC qo'llanishi qanday?",opts:["when + PC + PC","PC + when + PS","PS + when + PC","PC + when + PC"],a:1},
  {q:"'They was working all night.' Xato nima?",opts:["was o'rnida were","working o'rnida worked","Gapda xato yo'q","They o'rnida He"],a:0},
  {q:"'While I ___ driving, she ___.' To'g'ri variant:",opts:["was / slept","was / was sleeping","were / was sleeping","am / was sleeping"],a:1},
  {q:"PC + PS qo'llanishi qaysi gapda to'g'ri?",opts:["I slept when the phone rang","I was sleeping when the phone rang","I sleeping when the phone rang","I was sleep when the phone rang"],a:1},
  {q:"'What were you doing yesterday at 8?' — to'g'ri javob:",opts:["I was studying","I studied","I am studying","I studying"],a:0},
  {q:"'Was' qaysi shaxslar bilan ishlatiladi?",opts:["I, You, We, They","I, He, She, It","You, We, They","He, She, It, You"],a:1},
  {q:"'We ___ watching TV when the lights went out.' To'g'ri:",opts:["was","were","are","is"],a:1},
  {q:"Past Continuous bilan 'while' nima uchun ishlatiladi?",opts:["Qisqa harakat uchun","Ikki parallel davomiy harakatni birlashtirish","Faqat natija uchun","Faqat so'roqda"],a:1},
],
vocabulary:[
  {word:"meanwhile",pos:"adv",def:"shu paytda, bir vaqtda",ex:"She was cooking. Meanwhile, he was setting the table."},
  {word:"interrupt",pos:"v",def:"to'xtatib yubormoq",ex:"Sorry to interrupt — can I ask something?"},
  {word:"background",pos:"n",def:"fon, orqa ko'rinish",ex:"PC gives the background of a story."},
  {word:"overlap",pos:"v",def:"bir-biriga to'g'ri kelmoq",ex:"The two meetings were overlapping."},
  {word:"argue",pos:"v",def:"bahslashmoq",ex:"They were arguing when I arrived."},
  {word:"stare",pos:"v",def:"tikilib qarmoq",ex:"Everyone was staring at the strange man."},
  {word:"whisper",pos:"v",def:"shivirlash",ex:"She was whispering so I couldn't hear her."},
  {word:"laugh",pos:"v",def:"kulmoq",ex:"We were laughing the whole time."},
  {word:"shake",pos:"v",def:"titramoq",ex:"His hands were shaking when he spoke."},
  {word:"hide",pos:"v",def:"yashirinmoq",ex:"The children were hiding behind the curtain."},
  {word:"chase",pos:"v",def:"quvmoq",ex:"A dog was chasing us down the street."},
  {word:"repair",pos:"v",def:"ta'mir qilmoq",ex:"The plumber was repairing the pipe."},
  {word:"search for",pos:"phrase",def:"qidirmoq",ex:"I was searching for my keys for an hour."},
  {word:"get ready",pos:"phrase",def:"tayyorlanmoq",ex:"She was getting ready when the taxi arrived."},
  {word:"hang out",pos:"phrase",def:"birga vaqt o'tkazmoq",ex:"We were hanging out in the park."},
  {word:"drive",pos:"v",def:"haydamoq",ex:"She was driving home when the accident happened."},
  {word:"chat",pos:"v",def:"suhbatlashmoq",ex:"We were chatting when the power cut."},
  {word:"complain",pos:"v",def:"shikoyat qilmoq",ex:"He was complaining about the food."},
  {word:"celebrate",pos:"v",def:"nishonlamoq",ex:"They were celebrating when we arrived."},
  {word:"storm",pos:"n",def:"bo'ron",ex:"A big storm was brewing while we drove."},
  {word:"notice",pos:"v",def:"payqamoq",ex:"I didn't notice the time."},
  {word:"surround",pos:"v",def:"o'rab olmoq",ex:"People were surrounding the fallen man."},
  {word:"explore",pos:"v",def:"o'rganib chiqmoq",ex:"They were exploring the market."},
  {word:"pretend",pos:"v",def:"ko'z-ko'z qilmoq",ex:"She was pretending to sleep."},
  {word:"perform",pos:"v",def:"ijro etmoq",ex:"The band was performing."},
  {word:"prepare",pos:"v",def:"tayyorlamoq",ex:"I was preparing a speech all morning."},
  {word:"concentrate",pos:"v",def:"diqqatini jamlash",ex:"I was concentrating when someone knocked."},
  {word:"lie down",pos:"phrase",def:"yotib olmoq",ex:"He was lying down when the earthquake started."},
  {word:"sunset",pos:"n",def:"quyosh botishi",ex:"We were watching the sunset."},
  {word:"thunder",pos:"n",def:"momaqaldiroq",ex:"It was thundering when we left."},
],
speaking:["Kecha soat 9 da nima qilyotgan edingiz?","Bir voqeani gapiring — biror narsa qilyotgan edingiz, shunda nimadir sodir bo'ldi (PC + when + PS)","Kecha bir vaqtning o'zida ikki ish qilayotgan paytingizni tasvirlang (while bilan)"],
modelAnswer:"Yesterday at 9 PM, I was doing my homework. My sister was watching a film in the living room. My parents were having dinner together. At that time, I was also listening to music. Suddenly, my friend called me, and we talked for about 15 minutes.",
aiPrompt:"Expert English teacher for Uzbek students learning Past Continuous. Explain in Uzbek. Key: was/were + ing, when vs while, contrast with Past Simple (background vs main action). Give practical examples."
},

{
id:7, month:1, week:"4-hafta", level:"A2+", duration:"90 min", icon:"📍",
title:"Prepositions of Time & Place", uzbekTitle:"O'rin va Vaqt Predloglari",
color:"amber",
objectives:[
  "in, on, at predloglarining vaqt va o'rin uchun ishlatilishini o'rganish",
  "to, for, since, during, by kabi predloglarni farqlash",
  "O'zbek tilidagi predloglar bilan ingliz tilidagi farqni tushunish",
  "Predloglarni gapda to'g'ri ishlatish"
],
theory:`
<div class="theory-intro">
  <strong>Prepositions</strong> (predloglar) — ingliz tilida eng qiyin mavzulardan biri, chunki ular o'zbek tilidagi kelishiklar bilan to'liq mos kelmaydi. <strong>In, on, at</strong> — eng asosiy uchtasi. Ular vaqt va o'rin uchun ishlatiladi.
</div>
<div class="section-label">📌 VAQT predloglari</div>
<table class="structure-table">
  <tr><th>Preposition</th><th>Qachon?</th><th>Misollar</th></tr>
  <tr><td><strong>at</strong></td><td>Aniq vaqt, soat, kun vaqti</td><td>at 5 o'clock, at midnight, at lunchtime</td></tr>
  <tr><td><strong>in</strong></td><td>Oy, yil, fasl, kun qismi, davr</td><td>in June, in 2024, in summer, in the morning</td></tr>
  <tr><td><strong>on</strong></td><td>Kun, sana, hafta kuni</td><td>on Monday, on 5 March, on my birthday</td></tr>
  <tr><td><strong>by</strong></td><td>...gacha (ma'lum vaqtgacha)</td><td>by 6 PM, by Friday</td></tr>
  <tr><td><strong>since</strong></td><td>...dan beri (boshlanish vaqti)</td><td>since 2020, since Monday</td></tr>
  <tr><td><strong>for</strong></td><td>...davomida (muddat)</td><td>for 3 years, for a week</td></tr>
  <tr><td><strong>during</strong></td><td>...davomida (voqea oralig'i)</td><td>during the lesson, during summer</td></tr>
  <tr><td><strong>until/till</strong></td><td>...gacha (davom etish)</td><td>until 5 PM, till tomorrow</td></tr>
</table>
<div class="section-label">📌 O'RIN predloglari</div>
<table class="structure-table">
  <tr><th>Preposition</th><th>Qachon?</th><th>Misollar</th></tr>
  <tr><td><strong>at</strong></td><td>Aniq nuqta, bino, manzil</td><td>at the door, at the bus stop, at home</td></tr>
  <tr><td><strong>in</strong></td><td>Ichida, hudud, shahar, mamlakat</td><td>in Tashkent, in a room, in Uzbekistan</td></tr>
  <tr><td><strong>on</strong></td><td>Ustida, sirt, ko'cha, qavat</td><td>on the table, on Broadway, on page 5</td></tr>
  <tr><td><strong>under</strong></td><td>Tagida, ostida</td><td>under the bed, under the tree</td></tr>
  <tr><td><strong>next to / beside</strong></td><td>Yonida</td><td>next to the bank, beside the river</td></tr>
  <tr><td><strong>between</strong></td><td>Orasida (ikki narsa)</td><td>between the school and the park</td></tr>
  <tr><td><strong>behind</strong></td><td>Orqasida</td><td>behind the house</td></tr>
  <tr><td><strong>in front of</strong></td><td>Oldida</td><td>in front of the cinema</td></tr>
  <tr><td><strong>across from</strong></td><td>Qarshisida, ro'parasida</td><td>across from the supermarket</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Eng keng tarqalgan xatolar:</strong><br>
  ❌ "I will meet you <strong>on</strong> Monday morning" → ✅ on Monday morning (kun + vaqt qismi)<br>
  ❌ "I am <strong>in</strong> home" → ✅ I am <strong>at</strong> home<br>
  ❌ "We discussed <strong>about</strong> the problem" → ✅ We discussed the problem (about kerak emas!)<br><br>
  <strong>Eslab qoling:</strong> at → nuqta, in → ichki hudud, on → sirt/yuza</div>
</div>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>at vs in vs on — Oson eslab qolish uchun:</strong><br>
  🎯 <strong>at</strong> = aniq nuqta (at the bus stop, at 5 PM)<br>
  📦 <strong>in</strong> = ichida (in Tashkent, in the box, in summer)<br>
  📄 <strong>on</strong> = ustida/sirtda (on the table, on Monday)</div>
</div>
`,
commonMistakes:[
  {mistake:"I will meet you in Monday.", correction:"I will meet you on Monday.", explanation:"Hafta kunlari bilan on ishlatiladi, in emas."},
  {mistake:"She is in home.", correction:"She is at home.", explanation:"'Home' bilan at ishlatiladi — 'at home' deb yodda saqlang."},
  {mistake:"We discussed about the problem.", correction:"We discussed the problem.", explanation:"'Discuss' dan keyin about kerak emas — discuss + object."}
],
tips:["Vaqt: at + soat, in + oy/yil/fasl, on + kun/sana","O'rin: at + nuqta, in + shahar/xona, on + sirt/ko'cha","'At home', 'at work', 'at school' — bularni tayyor ibora sifatida yod oling"],
formulas:[
  {label:"Vaqt (Time)", text:"at + clock time | in + month/year/season | on + day/date"},
  {label:"O'rin (Place)", text:"at + point | in + enclosed space | on + surface"},
  {label:"Davomiylik", text:"for + duration | since + start point | until + end point"}
],
dialogues:[
  {speaker:"A", text:"Where do you live?"},
  {speaker:"B", text:"I live in Tashkent, near the city center."},
  {speaker:"A", text:"When do you usually wake up?"},
  {speaker:"B", text:"I wake up at 7 in the morning. What about you?"},
  {speaker:"A", text:"I wake up at 6 on weekdays, but at 9 on weekends."}
],
writingPrompts:["O'zingizning xonangizni tasvirlang — narsalar qayerda joylashganini ayting (in, on, under, next to ishlatib)","Bir kunningizni tasvirlang — vaqt predloglarini (at, in, on, by, until) ishlatib"],
examples:[
  {en:"The book is on the table.", uz:"Kitob stol ustida.", note:"on — sirt"},
  {en:"She lives in Tashkent.", uz:"U Toshkentda yashaydi.", note:"in — shahar"},
  {en:"I'll meet you at the bus stop.", uz:"Sizni avtobus bekatida kutaman.", note:"at — aniq nuqta"},
  {en:"The meeting is at 3 PM on Monday.", uz:"Yig'ilish dushanba kuni soat 3 da.", note:"at + soat, on + kun"},
  {en:"I have lived here for 5 years.", uz:"Men bu yerda 5 yildan beri yashayman.", note:"for + muddat"},
  {en:"I have known her since 2019.", uz:"Men uni 2019-yildan beri bilaman.", note:"since + boshlanish vaqti"},
  {en:"Please finish the report by Friday.", uz:"Iltimos, hisobotni jumagacha tugating.", note:"by + muddat (deadline)"},
  {en:"The cat is under the bed.", uz:"Mushuk karavot tagida.", note:"under — ostida"},
],
exercises:[
  {
    title:"in, on yoki at?",
    desc:"Vaqt va o'rin predloglaridan to'g'risini tanlang.",
    questions:[
      {q:"I wake up ___ 7 o'clock.", a:"at"},
      {q:"She was born ___ June.", a:"in"},
      {q:"We have a meeting ___ Monday.", a:"on"},
      {q:"The pen is ___ the desk.", a:"on"},
      {q:"He lives ___ Tashkent.", a:"in"},
    ]
  },
  {
    title:"for yoki since?",
    desc:"To'g'ri predlogni tanlang.",
    questions:[
      {q:"I've studied English ___ three years.", a:"for"},
      {q:"She has worked here ___ 2020.", a:"since"},
      {q:"They've been married ___ last year.", a:"since"},
      {q:"We waited ___ two hours.", a:"for"},
      {q:"He's been ill ___ Monday.", a:"since"},
    ]
  }
],
quiz:[
  {q:"Hafta kuni bilan qaysi predlog ishlatiladi?",opts:["at","in","on","by"],a:2},
  {q:"Soat bilan qaysi predlog ishlatiladi?",opts:["at","in","on","for"],a:0},
  {q:"Oy va yil bilan qaysi predlog ishlatiladi?",opts:["at","in","on","since"],a:1},
  {q:"'She is ___ home.' To'g'ri variant:",opts:["in","at","on","to"],a:1},
  {q:"'___ the morning' — to'g'ri variant:",opts:["At","In","On","By"],a:1},
  {q:"'for' va 'since' farqi:",opts:["for=muddat, since=boshlanish vaqti","for=boshlanish, since=muddat","farq yo'q","for=vaqt, since=o'rin"],a:0},
  {q:"'The restaurant is ___ the cinema and the bank.' To'g'ri:",opts:["between","among","next","behind"],a:0},
  {q:"'I need this ___ Friday.' (deadline) To'g'ri:",opts:["since","for","until","by"],a:3},
],
vocabulary:[
  {word:"preposition",pos:"n",def:"predlog, old ko'makchi",ex:"Prepositions show time, place, or direction."},
  {word:"location",pos:"n",def:"joylashuv, o'rin",ex:"'In' and 'on' show location."},
  {word:"direction",pos:"n",def:"yo'nalish, tomon",ex:"'To' shows direction."},
  {word:"surface",pos:"n",def:"sirt, yuza",ex:"'On' is used for surfaces."},
  {word:"point",pos:"n",def:"nuqta, aniq joy",ex:"'At' is for specific points."},
  {word:"enclosed",pos:"adj",def:"yopiq, o'ralgan",ex:"'In' is for enclosed spaces."},
  {word:"duration",pos:"n",def:"davomiylik, muddat",ex:"'For' shows duration."},
  {word:"deadline",pos:"n",def:"muddat, oxirgi sana",ex:"'By' means before the deadline."},
  {word:"corner",pos:"n",def:"burchak",ex:"The shop is at the corner."},
  {word:"middle",pos:"n",def:"o'rta, markaz",ex:"She sat in the middle of the room."},
  {word:"opposite",pos:"adj/prep",def:"qarshi, ro'para",ex:"The bank is opposite the station."},
  {word:"between",pos:"prep",def:"orasida (ikki)",ex:"Between you and me."},
  {word:"among",pos:"prep",def:"orasida (uch+), ichida",ex:"Among the crowd."},
  {word:"through",pos:"prep",def:"orqali, ichidan",ex:"Through the tunnel."},
  {word:"across",pos:"prep",def:"bo'ylab, narigi tomon",ex:"Across the street."},
  {word:"along",pos:"prep",def:"bo'ylab",ex:"Walk along the river."},
  {word:"around",pos:"prep",def:"atrofida, aylana",ex:"Around the world."},
  {word:"past",pos:"prep",def:"yonidan o'tib, ... dan keyin",ex:"It's ten past five."},
  {word:"to",pos:"prep",def:"...ga, ... tomon",ex:"Go to the station."},
  {word:"into",pos:"prep",def:"...ga (ichiga)",ex:"Come into the room."},
  {word:"out of",pos:"phrase",def:"...dan (tashqariga)",ex:"Get out of the car."},
  {word:"onto",pos:"prep",def:"...ga (ustiga)",ex:"Jump onto the bed."},
  {word:"off",pos:"prep",def:"...dan (tushmoq)",ex:"Get off the bus."},
  {word:"above",pos:"prep",def:"yuqorida, tepasida",ex:"Above the clouds."},
  {word:"below",pos:"prep",def:"pastda, ostida",ex:"Below the surface."},
  {word:"inside",pos:"prep",def:"ichida",ex:"Inside the house."},
  {word:"outside",pos:"prep",def:"tashqarisida",ex:"Outside the building."},
  {word:"near",pos:"prep",def:"yaqinida",ex:"Near the station."},
  {word:"beside",pos:"prep",def:"yonida, yonma-yon",ex:"Beside the river."},
  {word:"behind",pos:"prep",def:"orqasida, keyin",ex:"Behind the curtain."},
],
speaking:["Xonangizni tasvirlang — narsalar qayerda? (prepositions of place ishlatib)","Bir kundalik tartibingizni ayting — vaqt predloglariga e'tibor bering (at, in, on)","Shahringizdagi 3 ta joyni tasvirlang — ular qayerda joylashgan?"],
modelAnswer:"I live in Tashkent. My house is on Amir Timur street. I wake up at 7 o'clock in the morning. I study English for one hour every day. My university is near the city center. The library is between the main building and the park. I have classes from 9 AM until 2 PM.",
aiPrompt:"Expert English teacher for Uzbek A2+ students. Topic: Prepositions of time and place. Explain in Uzbek. Key: at (specific point), in (enclosed/larger area), on (surface/day), for vs since (duration vs starting point). Common mistakes: using 'in' with home, 'on' with months. Give practical examples from daily life."
}
,
{
id:8, month:2, week:"5-hafta", level:"A2+", duration:"90 min", icon:"🔮",
title:"Future: Will & Going to", uzbekTitle:"Kelasi Zamon",
color:"coral",
objectives:[
  "will va going to farqini to'liq tushunish",
  "Spontan qarorlar uchun will ishlatish",
  "Rejalashtirilgan niyatlar uchun going to ishlatish",
  "Bashorat qilishni o'rganish"
],
theory:`
<div class="theory-intro">
  Ingliz tilida kelasi zamoni ifodalashning bir necha usuli bor. Eng asosiy ikkitasi — <strong>will</strong> va <strong>going to</strong>. Ularning farqini bilish B1 darajasi uchun juda muhim.
</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">WILL</div>
    <div class="use-title">Spontan qaror (o'sha zahoti)</div>
    <div class="use-desc">Gaplashayotgan paytda qabul qilingan qaror — oldindan rejalashtirilmagan.</div>
    <span class="ex-sentence">A: The phone is ringing! B: I'll get it!</span>
    <span class="ex-sentence">I'll have the chicken, please. (restoranda)</span>
  </div>
  <div class="use-card">
    <div class="use-num">WILL</div>
    <div class="use-title">Bashorat (dalilsiz)</div>
    <div class="use-desc">Shaxsiy fikr, taxmin — aniq dalil yo'q, faqat so'zlovchi shunday o'ylaydi.</div>
    <span class="ex-sentence">I think it will rain tomorrow.</span>
    <span class="ex-sentence">She'll probably pass the exam.</span>
  </div>
  <div class="use-card">
    <div class="use-num">GOING TO</div>
    <div class="use-title">Oldindan rejalashtirilgan niyat</div>
    <div class="use-desc">Allaqachon qaror qilingan, oldindan rejalashtirilgan harakat.</div>
    <span class="ex-sentence">I'm going to study medicine at university.</span>
    <span class="ex-sentence">We're going to move to a new apartment next month.</span>
  </div>
  <div class="use-card">
    <div class="use-num">GOING TO</div>
    <div class="use-title">Bashorat (aniq dalil bilan)</div>
    <div class="use-desc">Ko'rayotgan dalilga asoslanib qilingan bashorat.</div>
    <span class="ex-sentence">Look at those clouds — it's going to rain!</span>
    <span class="ex-sentence">He's driving too fast — he's going to crash!</span>
  </div>
</div>
<div class="section-label">📐 Shakl yasash</div>
<table class="structure-table">
  <tr><th></th><th>Tasdiq</th><th>Inkor</th><th>So'roq</th></tr>
  <tr><td>will</td><td><code>I will / I'll work</code></td><td><code>I won't work</code></td><td><code>Will you work?</code></td></tr>
  <tr><td>going to</td><td><code>I am going to work</code></td><td><code>I'm not going to work</code></td><td><code>Are you going to work?</code></td></tr>
</table>
`,
commonMistakes:[
  {mistake:"She will goes to the party.", correction:"She will go to the party.", explanation:"will dan keyin fe'l asl shaklda (go) ishlatiladi, -s qo'shilmaydi."},
  {mistake:"I am going to buying a new car.", correction:"I am going to buy a new car.", explanation:"going to dan keyin fe'l asl shaklda (buy) ishlatiladi, -ing emas."},
  {mistake:"Look at the clouds! It will rain.", correction:"Look at the clouds! It's going to rain.", explanation:"Aniq ko'rinadigan dalil bo'lsa going to ishlatiladi, will emas."}
],
tips:["will — spontan qaror, va'da, dalilsiz bashorat","going to — oldindan rejalashtirilgan niyat, dalilli bashorat","won't = will not, hech qachon willn't emas"],
writingPrompts:["Kelasi yil uchun rejalaringiz haqida yozing (going to ishlatib)","5 yildan keyin hayot qanday bo'ladi deb o'ylaysiz? (will ishlatib)"],
speaking:["Kelasi yil uchun rejalaringiz qanday? (going to ishlatib)","5 yildan keyin hayotingiz qanday bo'ladi deb o'ylaysiz? (will ishlatib)","Biror kishiga va'da bering va taklif qiling (will ishlatib)"],
modelAnswer:"Next year, I am going to enter university. I am going to study computer science. I will work hard to get good grades. I will practice English every day. I think I will achieve all my goals.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Future — will vs going to. Explain in Uzbek. Key: will = spontaneous decisions, predictions without evidence, promises; going to = prior plans/intentions, predictions with evidence."
},
{
id:9, month:2, week:"5-hafta", level:"A2+", duration:"90 min", icon:"🛡️",
title:"Modal Verbs 1: can/could/may/might", uzbekTitle:"Modal Fe'llar 1: Qobiliyat va Ruxsat",
color:"coral",
objectives:[
  "can/could bilan qobiliyat ifodalashni o'rganish",
  "may/could bilan ruxsat so'rashni o'rganish",
  "might bilan ehtimollik bildirishni o'rganish",
  "Modal fe'llarning asosiy qoidalarini tushunish"
],
theory:`
<div class="theory-intro">
  <strong>Modal verbs</strong> — fe'llar oldida kelib, imkon, zaruriyat, ruxsat, ehtimol va maslahat kabi ma'nolarni ifodalaydi. Ular hech qachon -s, -ed, -ing qo'shimchasini olmaydi va ulardan keyin doimo fe'lning asl shakli keladi.
</div>
<div class="section-label">Qobiliyat (Ability)</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">CAN</div>
    <div class="use-title">Hozirgi qobiliyat</div>
    <div class="use-desc">Biror narsani hozir qila olish yoki bilish.</div>
    <span class="ex-sentence">I can speak three languages.</span>
  </div>
  <div class="use-card">
    <div class="use-num">COULD</div>
    <div class="use-title">O'tmishdagi qobiliyat</div>
    <div class="use-desc">O'tmishda qila olganlik.</div>
    <span class="ex-sentence">I could swim when I was five.</span>
  </div>
</div>
<div class="section-label">Ruxsat (Permission)</div>
<table class="structure-table">
  <tr><th>Modal</th><th>Darajasi</th><th>Misol</th></tr>
  <tr><td>can</td><td>Informal</td><td>Can I use your phone?</td></tr>
  <tr><td>could</td><td>Muloyim</td><td>Could I open the window?</td></tr>
  <tr><td>may</td><td>Rasmiy</td><td>May I come in?</td></tr>
</table>
<div class="section-label">Ehtimollik (Possibility)</div>
<table class="structure-table">
  <tr><th>Modal</th><th>Ehtimollik</th><th>Misol</th></tr>
  <tr><td>might</td><td>Zaif (30-40%)</td><td>It might rain later.</td></tr>
  <tr><td>may</td><td>O'rtacha (50%)</td><td>I may be late.</td></tr>
  <tr><td>could</td><td>Mumkin (50-60%)</td><td>She could be at home.</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text">Modal fe'llardan keyin <strong>hech qachon -s, -ed, -ing qo'shimchasi qo'shilmaydi</strong> va <strong>to ishlatilmaydi</strong><br>
  ✅ He can swim. ❌ He cans swim. ❌ He can to swim.</div>
</div>
`,
commonMistakes:[
  {mistake:"She can speaks three languages.", correction:"She can speak three languages.", explanation:"can dan keyin fe'l asl shaklda (speak) ishlatiladi."},
  {mistake:"I can to swim.", correction:"I can swim.", explanation:"Modal fe'llardan keyin to ishlatilmaydi."},
  {mistake:"He doesn't can swim.", correction:"He can't swim.", explanation:"can ning inkori can't, doesn't can emas."}
],
writingPrompts:["O'zingizning qobiliyatlaringiz haqida yozing (can/can't ishlatib)","Biror kishiga muloyim so'rovlar yozing (could va may ishlatib)"],
speaking:["Nima qila olasiz va qila olmaysiz? (can/can't)","Bolaligingizda nima qila olardingiz? (could)","Ruxsat so'rang (can, could, may)"],
modelAnswer:"I can speak English and a little Russian. I can't play any musical instruments. I could run very fast when I was at school. Could you help me practice my English? I might visit an English-speaking country next year.",
aiPrompt:"Expert English teacher for Uzbek A2+ students. Topic: Modal verbs 1 — can, could, may, might. Explain in Uzbek. Key: can = present ability, could = past ability/polite request, may = formal permission, might = possibility."
},
{
id:10, month:2, week:"6-hafta", level:"A2+", duration:"90 min", icon:"⚖️",
title:"Modal Verbs 2: must/have to/should", uzbekTitle:"Modal Fe'llar 2: Majburiyat va Maslahat",
color:"coral",
objectives:[
  "must va have to farqini tushunish",
  "should bilan maslahat berishni o'rganish",
  "mustn't va don't have to farqini bilish",
  "Vaziyatga mos modal fe'lni tanlash"
],
theory:`
<div class="theory-intro">
  <strong>Must, have to, should</strong> — majburiyat, zaruriyat va maslahat bildiruvchi modal fe'llar. Ularning farqini bilish B1 darajasida to'g'ri va tabiiy ingliz tilida gapirish uchun muhim.
</div>
<div class="section-label">Majburiyat (Obligation)</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">MUST</div>
    <div class="use-title">Ichki zaruriyat</div>
    <div class="use-desc">So'zlovchining o'z fikri — kuchli tavsiya.</div>
    <span class="ex-sentence">I must finish this project tonight.</span>
  </div>
  <div class="use-card">
    <div class="use-num">HAVE TO</div>
    <div class="use-title">Tashqi zaruriyat</div>
    <div class="use-desc">Qonun, qoida, boshqa odamning talabi.</div>
    <span class="ex-sentence">I have to wear a uniform at work.</span>
  </div>
</div>
<div class="section-label">Taqiq vs Majburiy emas</div>
<table class="structure-table">
  <tr><th>Modal</th><th>Ma'nosi</th><th>Misol</th></tr>
  <tr><td>mustn't</td><td>Taqiqlangan — qilish mumkin emas!</td><td>You mustn't smoke here.</td></tr>
  <tr><td>don't have to</td><td>Majburiy emas — qilish shart emas</td><td>You don't have to come.</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>must vs have to:</strong> must = ichki (men shunday deyman), have to = tashqi (qonun/qoida)<br>
  <strong>mustn't vs don't have to:</strong> mustn't = taqiq, don't have to = majburiy emas<br>
  <strong>should</strong> = maslahat (yaxshi bo'lardi)</div>
</div>
`,
commonMistakes:[
  {mistake:"You must to wear a seatbelt.", correction:"You must wear a seatbelt.", explanation:"must dan keyin to ishlatilmaydi."},
  {mistake:"You mustn't do it if you don't want to.", correction:"You don't have to do it if you don't want to.", explanation:"mustn't = taqiq, don't have to = majburiy emas."}
],
writingPrompts:["Hayotingizdagi qoidalar va majburiyatlar haqida yozing (must, have to, don't have to)","Bir kishiga maslahat bering (should/shouldn't)"],
speaking:["Hayotingizda qanday qoidalar bor? (have to)","Bir kishiga maslahat bering (should)","Nima taqiqlangan? (mustn't)"],
modelAnswer:"I have to wake up early every morning because my classes start at 8 AM. I must finish my homework before evening. I should exercise more to stay healthy. I must not use my phone during lessons. You don't have to come if you're busy.",
aiPrompt:"Expert English teacher for Uzbek A2+ students. Topic: Modal verbs 2 — must, have to, should. Explain in Uzbek. Key: must vs have to (internal vs external), mustn't vs don't have to (prohibition vs no obligation), should for advice."
},
{
id:11, month:2, week:"6-hafta", level:"B1", duration:"90 min", icon:"✅",
title:"Present Perfect", uzbekTitle:"Tugallangan Hozirgi Zamon",
color:"coral",
objectives:[
  "Present Perfect ni qachon ishlatishni to'liq tushunish",
  "have/has + past participle shaklini yasash",
  "for, since, already, yet, just, ever, never signal so'zlarini o'rganish",
  "Past Simple bilan farqini boshlash"
],
theory:`
<div class="theory-intro">
  <strong>Present Perfect</strong> — o'tmishda bo'lgan, lekin hozirgi zamonga aloqasi bor voqealarni ifodalaydi. Bu "o'tgan va hozirgi zamon ko'prigi." Aniq bir vaqtni ko'rsatmaydi — faqat "hayotda bir marta" yoki "natijasi hozir ko'rinadi" degan ma'noni beradi.
</div>
<div class="section-label">Qachon ishlatiladi</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">1</div>
    <div class="use-title">Hayotiy tajriba (ever/never)</div>
    <span class="ex-sentence">Have you ever eaten sushi? — Yes, I have.</span>
  </div>
  <div class="use-card">
    <div class="use-num">2</div>
    <div class="use-title">Natijasi hozir ko'rinadi (already/yet)</div>
    <span class="ex-sentence">I've already finished the report.</span>
  </div>
  <div class="use-card">
    <div class="use-num">3</div>
    <div class="use-title">For va Since bilan davomiylik</div>
    <span class="ex-sentence">I've lived here for 5 years. / since 2019.</span>
  </div>
  <div class="use-card">
    <div class="use-num">4</div>
    <div class="use-title">Yaqinda sodir bo'lgan (just/recently)</div>
    <span class="ex-sentence">I've just received some great news!</span>
  </div>
</div>
<div class="section-label">Shakl yasash</div>
<table class="structure-table">
  <tr><th>Shaxs</th><th>Tasdiq</th><th>Inkor</th><th>So'roq</th></tr>
  <tr><td>I/You/We/They</td><td>have + PP</td><td>haven't + PP</td><td>Have ... + PP?</td></tr>
  <tr><td>He/She/It</td><td>has + PP</td><td>hasn't + PP</td><td>Has ... + PP?</td></tr>
</table>
<div class="signal-grid">
  <span class="signal-chip">already (tasdiq)</span>
  <span class="signal-chip">yet (inkor/so'roq)</span>
  <span class="signal-chip">just (yaqinda)</span>
  <span class="signal-chip">ever (so'roq)</span>
  <span class="signal-chip">never (inkor)</span>
  <span class="signal-chip">for (muddat)</span>
  <span class="signal-chip">since (boshlanish)</span>
</div>
`,
commonMistakes:[
  {mistake:"I have seen him yesterday.",correction:"I saw him yesterday.",explanation:"'yesterday' aniq vaqt — Past Simple talab qiladi."},
  {mistake:"She has went to the store.",correction:"She has gone to the store.",explanation:"To'g'ri PP: go → gone (went emas)."}
],
writingPrompts:["Bu yil qilgan ishlaringiz haqida yozing (Present Perfect bilan)","Hayotingizda hech qachon qilmagan narsalaringiz haqida yozing"],
speaking:["Hayotingizda eng qiziq tajribangiz nima? (ever)","Bu yil nima qilgansiz?","Qanday ovqat hech qachon yemagansiz? (never)"],
modelAnswer:"I have visited many interesting places in my life. I have been to Istanbul twice. I have never been to Europe. I have tried many different foods. I have also learned two foreign languages so far.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Present Perfect. Explain in Uzbek. Key: 4 uses (experience, result, duration with for/since, recent past), signal words, have/has + past participle."
},
{
id:12, month:2, week:"7-hafta", level:"B1", duration:"90 min", icon:"⚖️",
title:"Present Perfect vs Past Simple", uzbekTitle:"PP va PS Farqi",
color:"coral",
objectives:[
  "Present Perfect va Past Simple ni qachon tanlashni bilish",
  "Aniq vaqt vs noaniq vaqt tushunchasini o'rganish",
  "Amaliy gaplarda ikkalasini to'g'ri ishlatish"
],
theory:`
<div class="theory-intro">
  Bu ingliz o'rganuvchilar uchun <strong>eng qiyin mavzulardan biri</strong>. Asosiy farq: <strong>Past Simple</strong> = aniq tugallangan o'tmish, <strong>Present Perfect</strong> = hozirgi zamonga aloqador o'tmish.
</div>
<table class="structure-table">
  <tr><th></th><th>Present Perfect</th><th>Past Simple</th></tr>
  <tr><td>Vaqt</td><td>Noaniq (hayotda bir marta)</td><td>Aniq (kecha, 1999-yilda)</td></tr>
  <tr><td>Hozir bilan bog'liq?</td><td>Ha — natijasi hozir ko'rinadi</td><td>Yo'q — butunlay tugallangan</td></tr>
  <tr><td>Misol</td><td>I've seen that film.</td><td>I saw it yesterday.</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">💡</div>
  <div class="warning-text"><strong>Oltin qoida:</strong> Aniq vaqt (yesterday, in 2015, ago) → <strong>Past Simple</strong>.<br>
  Vaqt ko'rsatilmagan, lekin natijasi hozir muhim → <strong>Present Perfect</strong>.</div>
</div>
`,
commonMistakes:[
  {mistake:"I have seen him yesterday.",correction:"I saw him yesterday.",explanation:"yesterday aniq vaqt — Past Simple talab qiladi."},
  {mistake:"She didn't finish her homework yet.",correction:"She hasn't finished her homework yet.",explanation:"yet bilan Present Perfect ishlatiladi."}
],
writingPrompts:["O'tgan ta'tilingiz haqida yozing (Past Simple) va sayohatdan nima o'rgandingiz (Present Perfect)","Bu yilgi yutuqlaringizni o'tgan yil bilan solishtiring"],
speaking:["Hayotingizda eng yaxshi va eng yomon tajribangiz nima? (PP)","O'tgan oyingizni tasvirlang (PP va PS)"],
modelAnswer:"The best experience I have ever had was traveling to the mountains. I have never seen such beautiful scenery. Last summer, I went there with my family. The worst experience was when I lost my phone last month.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: PP vs PS. Key: connection to present vs completed past, unspecified vs specific time."
},
{
id:13, month:2, week:"8-hafta", level:"B1", duration:"90 min", icon:"📊",
title:"Adjectives, Adverbs & Comparison", uzbekTitle:"Sifat, Ravish va Solishtirish",
color:"coral",
objectives:[
  "Sifatlar (adjectives) va ravishlar (adverbs) farqini tushunish",
  "Sifatlarni solishtirish darajalarini o'rganish (comparative/superlative)",
  "Noto'g'ri (irregular) solishtirish shakllarini bilish",
  "as...as va enough/too bilan solishtirishni o'rganish"
],
theory:`
<div class="theory-intro">
  <strong>Adjectives</strong> (sifatlar) — otlarni ta'riflaydi: <em>a beautiful city, a tall man</em>.<br>
  <strong>Adverbs</strong> (ravishlar) — fe'llarni, sifatlarni yoki boshqa ravishlarni ta'riflaydi: <em>runs quickly, very beautiful</em>.
</div>
<div class="section-label">Sifat vs Ravish</div>
<table class="structure-table">
  <tr><th>Sifat (Adjective)</th><th>Ravish (Adverb)</th></tr>
  <tr><td>Noun ni ta'riflaydi</td><td>Verb ni ta'riflaydi</td></tr>
  <tr><td>She is a <strong>careful</strong> driver.</td><td>She drives <strong>carefully</strong>.</td></tr>
  <tr><td>This is an <strong>easy</strong> test.</td><td>I passed it <strong>easily</strong>.</td></tr>
</table>
<div class="section-label">Solishtirish darajalari</div>
<table class="structure-table">
  <tr><th>Daraja</th><th>Qisqa sif.</th><th>Uzoq sif.</th><th>Irregular</th></tr>
  <tr><td>Oddiy</td><td>tall</td><td>beautiful</td><td>good / bad</td></tr>
  <tr><td>Comparative (-roq)</td><td>tall<strong>er</strong></td><td><strong>more</strong> beautiful</td><td>better / worse</td></tr>
  <tr><td>Superlative (eng)</td><td><strong>the</strong> tall<strong>est</strong></td><td><strong>the most</strong> beautiful</td><td>best / worst</td></tr>
</table>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Qisqa qoida:</strong> 1-2 bo'g'inli so'zlarga -er/-est qo'shiladi. 3+ bo'g'inli so'zlar bilan more/most ishlatiladi.<br>
  <strong>Irregular:</strong> good → better → best, bad → worse → worst, far → further → furthest</div>
</div>
`,
commonMistakes:[
  {mistake:"She is more taller than me.", correction:"She is taller than me.", explanation:"-er va more birga ishlatilmaydi — biri yetarli."},
  {mistake:"He runs quick.", correction:"He runs quickly.", explanation:"Fe'lni ta'riflash uchun adverb (quickly) kerak — adjective (quick) emas."},
  {mistake:"This is the most best day.", correction:"This is the best day.", explanation:"most + best — ikkalasi 'eng' ma'nosini beradi, biri yetarli."}
],
writingPrompts:["O'zingizni bir do'stingiz bilan solishtiring (comparative ishlatib)","Shahringizdagi eng yaxshi 3 ta joyni tasvirlang (superlative ishlatib)"],
speaking:["O'zingizni oilangiz a'zolari bilan solishtiring (taller, older, etc.)","Shahringizdagi eng yaxshi va eng yomon narsalar haqida gapiring"],
modelAnswer:"My father is taller than me. My mother is the best cook in our family. English is easier than mathematics for me. The most beautiful place in my city is the park near my house. I run faster than my younger brother. This is the most interesting lesson so far!",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Adjectives, Adverbs and Comparison. Explain in Uzbek. Key: adjective vs adverb (-ly), comparative (-er/more), superlative (-est/most), irregular forms (good/better/best). Common mistakes: double comparatives (more taller)."
},
{
id:14, month:3, week:"9-hafta", level:"B1", duration:"90 min", icon:"🔢",
title:"Countable/Uncountable & Quantifiers", uzbekTitle:"Sanaluvchi/Sanalmaydigan va Miqdor So'zlari",
color:"teal",
objectives:[
  "Countable va uncountable nouns farqini tushunish",
  "some/any, much/many, a lot of, few/little ni to'g'ri ishlatish",
  "a few vs a little farqini bilish",
  "How much va How many bilan so'roq yasash"
],
theory:`
<div class="theory-intro">
  Ingliz tilida otlar ikki turga bo'linadi: <strong>countable</strong> (sanaluvchi — book, apple, car) va <strong>uncountable</strong> (sanalmaydigan — water, rice, information). Bularga qarab turli miqdor so'zlari (quantifiers) ishlatiladi.
</div>
<div class="section-label">Countable vs Uncountable</div>
<table class="structure-table">
  <tr><th></th><th>Countable</th><th>Uncountable</th></tr>
  <tr><td>Shakli</td><td>Birlik va ko'plik: a book / books</td><td>Faqat birlik: water (waters emas)</td></tr>
  <tr><td>Article</td><td>a/an ishlatsa bo'ladi</td><td>a/an ishlatilmaydi</td></tr>
  <tr><td>Misol</td><td>one apple, two apples</td><td>some water (two waters — xato!)</td></tr>
</table>
<div class="section-label">Miqdor so'zlari (Quantifiers)</div>
<table class="structure-table">
  <tr><th>Quantifier</th><th>Countable</th><th>Uncountable</th></tr>
  <tr><td>some (bir qancha)</td><td>some apples</td><td>some water</td></tr>
  <tr><td>any (hech qanday / biror)</td><td>any apples</td><td>any water</td></tr>
  <tr><td>many (ko'p)</td><td>many apples ✅</td><td>many water ❌</td></tr>
  <tr><td>much (ko'p)</td><td>much apples ❌</td><td>much water ✅</td></tr>
  <tr><td>a lot of (ko'p)</td><td>a lot of apples ✅</td><td>a lot of water ✅</td></tr>
  <tr><td>few (oz, sanaluvchi)</td><td>few apples (ozgina)</td><td>few water ❌</td></tr>
  <tr><td>little (oz, sanalmaydigan)</td><td>little apples ❌</td><td>little water (ozgina)</td></tr>
  <tr><td>a few (bir necha)</td><td>a few apples ✅</td><td>—</td></tr>
  <tr><td>a little (bir oz)</td><td>—</td><td>a little water ✅</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Eng keng tarqalgan xatolar:</strong><br>
  ❌ I have many money. → ✅ I have a lot of money / much money (money = uncountable)<br>
  ❌ Give me an advice. → ✅ Give me some advice (advice = uncountable)<br>
  ❌ I have a few water. → ✅ I have a little water (water = uncountable)<br><br>
  <strong>Eslab qoling:</strong> information, advice, news, furniture, luggage, equipment, traffic, work, homework, money, water, rice, bread, music, weather — barchasi uncountable!</div>
</div>
`,
commonMistakes:[
  {mistake:"I don't have many money.", correction:"I don't have much money / a lot of money.", explanation:"money uncountable → much bilan ishlatiladi, many emas."},
  {mistake:"Can you give me an advice?", correction:"Can you give me some advice?", explanation:"advice uncountable → a/an ishlatilmaydi."},
  {mistake:"There is a few water left.", correction:"There is a little water left.", explanation:"water uncountable → a little, a few emas."}
],
writingPrompts:["Oshxonangizda nimalar borligini yozing — countable va uncountable nouns ishlatib","Sevimli taomingiz retseptini yozing — miqdor so'zlariga e'tibor bering (some, a little, a few)"],
speaking:["Uyingizda nima bor? (some, a few, a little ishlatib)","Bozordan nima sotib oldingiz? (How much / How many ishlatib)","Pul va vaqt haqida gapiring (much/many)"],
modelAnswer:"I have some apples and a little milk in my fridge. I bought a lot of rice and a few vegetables at the market. How much money did you spend? I don't have much free time these days. There isn't any bread left. Can you give me some advice? I have a few questions about the lesson.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Countable/Uncountable nouns and Quantifiers. Explain in Uzbek. Key: countable vs uncountable, some/any, much/many, a few vs a little, common uncountable nouns (advice, information, money)."
},
{
id:15, month:3, week:"9–10-hafta", level:"B1", duration:"90 min", icon:"🎭",
title:"Passive Voice", uzbekTitle:"Noaniq Kelishik (Passive)",
color:"teal",
objectives:[
  "Passive Voice ni qachon va nima uchun ishlatishni tushunish",
  "Barcha zamonlarda passive shakl yasashni o'rganish",
  "Active gapni passive ga o'tkazishni bilish",
  "by + agent ishlatishni o'rganish"
],
theory:`
<div class="theory-intro">
  <strong>Passive Voice</strong> — harakat qiluvchi emas, <em>harakat qilinayotgan narsa yoki shaxs</em> muhim bo'lganda ishlatiladi.
</div>
<div class="section-label">Qachon ishlatiladi</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">1</div>
    <div class="use-title">Kim qilgani noma'lum yoki muhim emas</div>
    <span class="ex-sentence">My car was stolen last night. (kim o'g'irladi — noma'lum)</span>
  </div>
  <div class="use-card">
    <div class="use-num">2</div>
    <div class="use-title">Ilmiy va rasmiy uslub</div>
    <span class="ex-sentence">The experiment was conducted over six months.</span>
  </div>
  <div class="use-card">
    <div class="use-num">3</div>
    <div class="use-title">Mavzu (ob'ekt) muhimroq</div>
    <span class="ex-sentence">The Mona Lisa was painted by Leonardo da Vinci.</span>
  </div>
</div>
<div class="section-label">Barcha zamonlarda Passive</div>
<table class="structure-table">
  <tr><th>Zamon</th><th>Active</th><th>Passive</th></tr>
  <tr><td>Present Simple</td><td>They make cars here.</td><td>Cars are made here.</td></tr>
  <tr><td>Past Simple</td><td>They built the bridge.</td><td>The bridge was built.</td></tr>
  <tr><td>Future</td><td>They will repair it.</td><td>It will be repaired.</td></tr>
  <tr><td>Present Continuous</td><td>They are building a road.</td><td>A road is being built.</td></tr>
  <tr><td>Present Perfect</td><td>They have fixed it.</td><td>It has been fixed.</td></tr>
  <tr><td>Modal</td><td>You must sign here.</td><td>This must be signed.</td></tr>
</table>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Active → Passive:</strong> 1. Ob'ekt → subyekt. 2. be (to'g'ri shakl) + V3. 3. Agar subyekt muhim bo'lsa → by + agent</div>
</div>
`,
commonMistakes:[
  {mistake:"The window was broke yesterday.",correction:"The window was broken yesterday.",explanation:"Passive da V3 (past participle) kerak: break → broken."},
  {mistake:"English is speak all over the world.",correction:"English is spoken all over the world.",explanation:"Passive: be + V3 (spoken), V1 emas."}
],
writingPrompts:["Sevimli mahsulotingiz qanday ishlab chiqarilishini yozing (passive ishlatib)","Shahringizdagi bir voqea haqida yangilik yozing (5+ passive gap)"],
speaking:["Shahringizda nima qurilmoqda? (passive bilan)","Sevimli filmingiz qachon va kim tomonidan yozilgan? (passive)"],
modelAnswer:"Many new buildings are being built in my city. A new shopping center was opened last month. English is taught in almost every school. The city center is visited by many tourists every year. The book was written by a famous author.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Passive Voice. Key: when to use it, how to form it (be + V3 in all tenses), active to passive transformation, by + agent."
},
{
id:16, month:3, week:"10-hafta", level:"B1", duration:"90 min", icon:"🎲",
title:"Conditionals (Type 0, 1, 2)", uzbekTitle:"Shart Gaplar",
color:"teal",
objectives:[
  "Zero, Type 1 va Type 2 conditional larni o'rganish",
  "Haqiqiy va xayoliy shartlarni farqlash",
  "If + Present/Past + would shakllarini to'g'ri yasash",
  "Kundalik nutqda conditional larni ishlatish"
],
theory:`
<div class="theory-intro">
  <strong>Conditionals</strong> — "agar... bo'lsa..." gaplar. Uch turi: Zero (doim haqiqat), Type 1 (mumkin kelajak), Type 2 (xayoliy hozirgi).
</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Zero</div>
    <div class="use-title">Doim haqiqat</div>
    <span class="ex-sentence">If you heat water to 100°C, it boils.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Type 1</div>
    <div class="use-title">Haqiqiy ehtimol (kelajak)</div>
    <span class="ex-sentence">If I study hard, I will pass the exam.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Type 2</div>
    <div class="use-title">Xayoliy (hozir yoki kelajak)</div>
    <span class="ex-sentence">If I had a million dollars, I would travel the world.</span>
  </div>
</div>
<div class="section-label">Qiyosiy jadval</div>
<table class="structure-table">
  <tr><th>Tur</th><th>If qismi</th><th>Natija qismi</th><th>Ma'nosi</th></tr>
  <tr><td>Zero</td><td>if + Present S.</td><td>Present S.</td><td>Doim haqiqat</td></tr>
  <tr><td>Type 1</td><td>if + Present S.</td><td>will/can + V</td><td>Haqiqiy ehtimol</td></tr>
  <tr><td>Type 2</td><td>if + Past S.</td><td>would/could + V</td><td>Xayoliy</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Type 2 da:</strong> "If I were..." — barcha shaxslar uchun <strong>were</strong> ishlatiladi (was emas).<br>
  <strong>Muhim:</strong> if qismida hech qachon will yoki would ishlatilmaydi!</div>
</div>
`,
commonMistakes:[
  {mistake:"If I will have time, I will come.",correction:"If I have time, I will come.",explanation:"if qismida will ishlatilmaydi — Present Simple."},
  {mistake:"If I was you, I would study more.",correction:"If I were you, I would study more.",explanation:"Type 2 da barcha shaxslar uchun were."}
],
writingPrompts:["Agar super kuchingiz bo'lsa, nima qilardingiz? (Type 2)","Ertangi rejalaringiz haqida yozing (Type 1)"],
speaking:["Agar 1 million dollar bo'lganda nima qilardingiz? (Type 2)","Ertaga havo yaxshi bo'lsa nima qilasiz? (Type 1)","Qanday qoida doim ishlaydi? (Zero)"],
modelAnswer:"If I had one million dollars, I would buy a big house for my family. If I have enough money, I will help poor people. If you heat ice, it melts. If I were a millionaire, I would start my own business.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Conditionals (Zero, 1, 2). Key: Zero=always true, Type 1=real future, Type 2=unreal/imaginary. Common mistake: using 'would' in if-clause."
},
{
id:17, month:3, week:"11-hafta", level:"B1+", duration:"90 min", icon:"⏪",
title:"Past Perfect", uzbekTitle:"O'tgan Zamondan Oldingi Zamon",
color:"teal",
objectives:[
  "Past Perfect ni qachon ishlatishni tushunish",
  "had + past participle shaklini yasash",
  "Ikki o'tgan harakatni tartiblash (past in the past)",
  "before, after, by the time, already bilan ishlatish"
],
theory:`
<div class="theory-intro">
  <strong>Past Perfect</strong> — o'tmishdagi bir harakatdan <em>oldinroq</em> sodir bo'lgan harakatni ifodalaydi. Buni "past in the past" (o'tmishdagi o'tmish) deb tushunsa bo'ladi. Bu zamonni tushunish Reported Speech va Type 3 Conditional uchun asos bo'ladi.
</div>
<div class="section-label">Qachon ishlatiladi</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">1</div>
    <div class="use-title">Bir o'tgan harakat ikkinchisidan oldin</div>
    <div class="use-desc">Qaysi harakat avval sodir bo'lganini ko'rsatish uchun. Avvalgi harakat → Past Perfect, keyingisi → Past Simple.</div>
    <span class="ex-sentence">When I arrived, the train had already left. (avval ketdi, keyin men keldim)</span>
    <span class="ex-sentence">She had finished her homework before she went out.</span>
  </div>
  <div class="use-card">
    <div class="use-num">2</div>
    <div class="use-title">O'tmishda ma'lum bir vaqtgacha bo'lgan</div>
    <div class="use-desc">By the time (...gacha) va before/after bilan.</div>
    <span class="ex-sentence">By the time he arrived, everyone had left.</span>
    <span class="ex-sentence">I had never seen such a beautiful city before I visited Samarkand.</span>
  </div>
</div>
<div class="section-label">Shakl yasash</div>
<table class="structure-table">
  <tr><th>Tur</th><th>Tuzilma</th><th>Misol</th></tr>
  <tr><td>✅ Tasdiq</td><td>had + V3 (past participle)</td><td>I had finished my work.</td></tr>
  <tr><td>❌ Inkor</td><td>hadn't + V3</td><td>She hadn't eaten anything.</td></tr>
  <tr><td>❓ So'roq</td><td>Had + S + V3?</td><td>Had you seen him before?</td></tr>
</table>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Past Perfect vs Past Simple:</strong> Ikkala harakat ham o'tmishda. Qaysi biri <em>avval</em> sodir bo'lsa — o'sha Past Perfect.<br>
  ✅ <strong>I had eaten</strong> (avval) before <strong>I went</strong> (keyin) to the party.<br><br>
  <strong>Signal so'zlar:</strong> already, just, never, ever, before, after, by the time, when, by (ma'lum vaqtgacha)</div>
</div>
`,
commonMistakes:[
  {mistake:"When I arrived, the train already left.", correction:"When I arrived, the train had already left.", explanation:"Train ketishi sizning kelishingizdan oldin sodir bo'lgan — Past Perfect kerak."},
  {mistake:"I had saw the film before I read the book.", correction:"I had seen the film before I read the book.", explanation:"see → seen (V3), saw (V2) emas. Past Perfect da V3 ishlatiladi."},
  {mistake:"She had went home before I called.", correction:"She had gone home before I called.", explanation:"go → gone (V3), went (V2) emas."}
],
writingPrompts:["Kecha sodir bo'lgan ikki voqeani yozing — biri ikkinchisidan oldin (Past Perfect + Past Simple ishlatib)","Hayotingizda birinchi marta biror narsa qilganingiz haqida yozing — 'I had never... before I...' shaklida"],
speaking:["Kecha biror joyga borganingizda u yerda nimalar bo'lgan edi? (Past Perfect ishlatib)","Hayotingizda birinchi marta biror narsa qilganingizni ayting ('I had never... before...')","O'tmishda biror narsani unutganingiz haqida gapiring ('I had forgotten... when...')"],
modelAnswer:"Yesterday I went to the cinema. When I arrived, the film had already started. I had forgotten to buy tickets beforehand, so I had to wait. My friend had already bought his ticket before I came. By the time I got inside, I had missed the first 10 minutes of the film. Before that day, I had never been late to a movie.",
aiPrompt:"Expert English teacher for Uzbek B1+ students. Topic: Past Perfect. Explain in Uzbek. Key: past in the past (which action happened first), had + V3, signal words (already, before, after, by the time), contrast with Past Simple. This tense is essential for Reported Speech and Type 3 Conditionals."
},
{
id:18, month:3, week:"11–12-hafta", level:"B1+", duration:"90 min", icon:"💬",
title:"Reported Speech", uzbekTitle:"Bilvosita Nutq",
color:"teal",
objectives:[
  "Reported Speech ni qachon va nima uchun ishlatishni tushunish",
  "Backshift qoidasini to'liq o'rganish",
  "Reporting verbs bilan turli ma'nolarni ifodalash",
  "So'roq va buyruqlarni Reported Speech ga o'tkazish"
],
theory:`
<div class="theory-intro">
  <strong>Reported Speech</strong> (bilvosita nutq) — boshqa birovning so'zlarini aynan takrorlamasdan, o'z tilimizda yetkazish usuli. "He said, 'I am tired'" → "He said he was tired." Bu grammatikada <strong>backshift</strong> (zamon orqaga surish) muhim.
</div>
<div class="section-label">Backshift qoidasi — Zamonlar orqaga suriladi</div>
<table class="structure-table">
  <tr><th>Direct (asl nutq)</th><th>Reported (bilvosita)</th><th>Misol</th></tr>
  <tr><td>Present Simple</td><td>Past Simple</td><td>"I work" → He said he worked.</td></tr>
  <tr><td>Present Continuous</td><td>Past Continuous</td><td>"I am leaving" → She said she was leaving.</td></tr>
  <tr><td>Past Simple</td><td>Past Perfect</td><td>"I saw it" → He said he had seen it.</td></tr>
  <tr><td>Present Perfect</td><td>Past Perfect</td><td>"I have finished" → She said she had finished.</td></tr>
  <tr><td>will</td><td>would</td><td>"I will call" → He said he would call.</td></tr>
  <tr><td>can</td><td>could</td><td>"I can help" → She said she could help.</td></tr>
  <tr><td>must</td><td>had to</td><td>"I must go" → He said he had to go.</td></tr>
</table>
<div class="section-label">So'roqlarni Reported Speech ga o'tkazish</div>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text">So'roqni bilvositaga o'tkazganda: <strong>so'roq tartibi o'zgaradi (SVO bo'ladi)</strong><br>
  ✅ "Where do you live?" → She asked where I <strong>lived</strong>.<br>
  ✅ "Are you happy?" → He asked <strong>if</strong> I was happy.<br>
  ❌ She asked where <strong>did I live</strong>. (xato — did olib tashlanmadi)<br><br>
  <strong>Say vs Tell:</strong> tell + object (tell me), say + that (say that) — object kerak emas.</div>
</div>
`,
commonMistakes:[
  {mistake:"He said he is tired.", correction:"He said he was tired.", explanation:"Reporting verb past (said) bo'lsa, tense backshift qilinadi: is → was."},
  {mistake:"She asked where did I live.", correction:"She asked where I lived.", explanation:"Reported questions da word order SVO bo'ladi (did olib tashlanadi)."},
  {mistake:"He told that he was busy.", correction:"He said that he was busy. / He told me that he was busy.", explanation:"Tell requires an object (tell someone). Say does not."}
],
writingPrompts:["Kecha do'stingiz bilan qilgan suhbatingizni bilvosita nutqda yozing","Bir mashhur kishining matbuot anjumanidagi gaplarini Reported Speech da yozing"],
speaking:["Do'stingiz/oilangiz kecha nima dedi? RS da ayting","O'qituvchingiz kecha darsda nimalar dedi? 3-4 gapni bilvosita nutqda ayting"],
modelAnswer:"Yesterday, my friend told me that he was going to start a new job. He said that he had found a good position. My mother asked me if I had done my homework. My father said that he would buy a new car next month. My teacher told us that we should practice English every day.",
aiPrompt:"Expert English teacher for Uzbek B1+ students. Topic: Reported Speech. Key: backshift rules, say vs tell, reported questions (no inversion, if/whether), reporting verbs (advise/warn/suggest). Common mistakes: keeping original tense, keeping question word order."
},
{
id:19, month:4, week:"13-hafta", level:"B1+", duration:"90 min", icon:"🔗",
title:"Relative Clauses", uzbekTitle:"Nisbiy Gaplar",
color:"violet",
objectives:[
  "who, which, that, whose, where relative pronounlarini o'rganish",
  "Defining va Non-defining relative clauses farqini tushunish",
  "Relative pronounlarni tushirib qoldirish qoidalarini bilish",
  "Murakkab gaplarni soddaroq qilib tuzish"
],
theory:`
<div class="theory-intro">
  <strong>Relative clauses</strong> (nisbiy gaplar) — bir gap ichida otni ta'riflash uchun ishlatiladi. "The man <strong>who lives next door</strong> is a doctor." Ular gaplarni birlashtirib, nutqni tabiiy va ravon qiladi.
</div>
<div class="section-label">Relative Pronouns</div>
<table class="structure-table">
  <tr><th>Pronoun</th><th>Qachon?</th><th>Misol</th></tr>
  <tr><td><strong>who</strong></td><td>Odamlar uchun</td><td>The woman who called is my sister.</td></tr>
  <tr><td><strong>which</strong></td><td>Narsalar/hayvonlar</td><td>The book which I read was great.</td></tr>
  <tr><td><strong>that</strong></td><td>Odam va narsa (defining)</td><td>The car that I bought is red.</td></tr>
  <tr><td><strong>whose</strong></td><td>Egalik (kimning)</td><td>The girl whose brother won is happy.</td></tr>
  <tr><td><strong>where</strong></td><td>Joy uchun</td><td>The city where I was born is Samarkand.</td></tr>
  <tr><td><strong>when</strong></td><td>Vaqt uchun</td><td>The day when we met was rainy.</td></tr>
</table>
<div class="section-label">Defining vs Non-defining</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Defining</div>
    <div class="use-title">Ajralmas — otni aniq belgilaydi</div>
    <div class="use-desc">Vergul ishlatilmaydi. Pronoun tushib qolishi mumkin (agar object bo'lsa).</div>
    <span class="ex-sentence">The man <strong>who lives next door</strong> is a doctor. (qaysi odam?)</span>
    <span class="ex-sentence">The film <strong>that I watched</strong> was boring. → The film I watched was boring.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Non-defining</div>
    <div class="use-title">Qo'shimcha ma'lumot — olib tashlansa ham ma'no o'zgarmaydi</div>
    <div class="use-desc">Vergul ishlatiladi. Pronoun tushib qolmaydi. <strong>that</strong> ishlatilmaydi.</div>
    <span class="ex-sentence">My father, <strong>who is 50</strong>, works as a doctor.</span>
    <span class="ex-sentence">London, <strong>which is very big</strong>, has many parks.</span>
  </div>
</div>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Pronoun tushirish qoidasi:</strong> Agar relative pronoun <strong>object</strong> vazifasida bo'lsa, uni tushirish mumkin.<br>
  ✅ The book <strong>that I read</strong> was good. → The book <strong>I read</strong> was good. (that = object)<br>
  ❌ The man <strong>who called</strong> is my uncle. → ~The man called is my uncle. (who = subject, tushib qolmaydi!)</div>
</div>
`,
commonMistakes:[
  {mistake:"The man which lives here is a doctor.", correction:"The man who lives here is a doctor.", explanation:"Odamlar uchun who ishlatiladi, which emas."},
  {mistake:"My brother, that is 20, studies law.", correction:"My brother, who is 20, studies law.", explanation:"Non-defining relative clause da that ishlatilmaydi — who kerak."},
  {mistake:"The woman which car was stolen is upset.", correction:"The woman whose car was stolen is upset.", explanation:"Egalik uchun whose ishlatiladi (which emas)."}
],
writingPrompts:["O'zingizni yaqin do'stingizni tasvirlang — 3+ relative clause ishlating","Sevimli joyingizni tasvirlang — where va which bilan relative clauses ishlatib"],
speaking:["Eng yaqin do'stingizni ta'riflang (who, whose, which bilan)","Sevimli filmingiz haqida gapiring (which, that, who bilan)","Bolalik uyingizni tasvirlang (where bilan)"],
modelAnswer:"My best friend, who lives next door, is a very kind person. He is someone whose advice I always trust. The film which we watched last night was amazing. The park where I used to play as a child has been renovated. The teacher who taught me English is from the UK.",
aiPrompt:"Expert English teacher for Uzbek B1+ students. Topic: Relative Clauses. Explain in Uzbek. Key: who/which/that/whose/where/when, defining vs non-defining (omission rules, commas, that restriction), common mistakes. Give practical sentence-combining exercises."
},
{
id:20, month:4, week:"13–14-hafta", level:"B1+", duration:"90 min", icon:"🔀",
title:"Linking Words (Connectors)", uzbekTitle:"Bog'lovchi So'zlar",
color:"violet",
objectives:[
  "Zidlov, sabab-natija va qo'shimcha bog'lovchilarni o'rganish",
  "although, despite, however, therefore, moreover kabi so'zlarni to'g'ri ishlatish",
  "Rasmiy va norasmiy bog'lovchi farqini tushunish",
  "Matnni bog'lovchilar bilan ravon qilish"
],
theory:`
<div class="theory-intro">
  <strong>Linking words</strong> (bog'lovchi so'zlar) — gaplar va fikrlar orasidagi munosabatni ko'rsatadi. Ularning yordamida matn ravon va mantiqiy bog'liq bo'ladi.
</div>
<div class="section-label">Zidlov (Contrast)</div>
<table class="structure-table">
  <tr><th>Bog'lovchi</th><th>Qanday ishlatiladi?</th><th>Misol</th></tr>
  <tr><td><strong>but</strong></td><td>Ikki gap o'rtasida</td><td>I like tea, <strong>but</strong> I don't like coffee.</td></tr>
  <tr><td><strong>although / even though</strong></td><td>Gap boshida yoki o'rtasida</td><td><strong>Although</strong> it rained, she went out.</td></tr>
  <tr><td><strong>however</strong></td><td>Yangi gap boshida (vergul bilan)</td><td>It rained. <strong>However</strong>, she went out.</td></tr>
  <tr><td><strong>despite / in spite of</strong></td><td>+ noun yoki V-ing</td><td>She went out <strong>despite</strong> the rain.</td></tr>
  <tr><td><strong>whereas / while</strong></td><td>Ikki farqni solishtirish</td><td>I like tea, <strong>whereas</strong> she likes coffee.</td></tr>
</table>
<div class="section-label">Sabab va Natija (Cause & Effect)</div>
<table class="structure-table">
  <tr><th>Bog'lovchi</th><th>Qanday ishlatiladi?</th><th>Misol</th></tr>
  <tr><td><strong>because / since / as</strong></td><td>Sababni ko'rsatish</td><td>She stayed home <strong>because</strong> she was tired.</td></tr>
  <tr><td><strong>so</strong></td><td>Natijani ko'rsatish</td><td>She was tired, <strong>so</strong> she stayed home.</td></tr>
  <tr><td><strong>therefore / consequently</strong></td><td>Rasmiy natija</td><td>She was tired; <strong>therefore</strong>, she stayed home.</td></tr>
  <tr><td><strong>as a result</strong></td><td>Rasmiy natija</td><td>She didn't study. <strong>As a result</strong>, she failed.</td></tr>
</table>
<div class="section-label">Qo'shimcha (Addition)</div>
<table class="structure-table">
  <tr><th>Bog'lovchi</th><th>Darajasi</th><th>Misol</th></tr>
  <tr><td><strong>and</strong></td><td>Norasmiy</td><td>I like tea <strong>and</strong> coffee.</td></tr>
  <tr><td><strong>also / too / as well</strong></td><td>Norasmiy</td><td>I like tea. I <strong>also</strong> like coffee.</td></tr>
  <tr><td><strong>moreover / furthermore</strong></td><td>Rasmiy</td><td>He's smart. <strong>Moreover</strong>, he's hardworking.</td></tr>
  <tr><td><strong>in addition</strong></td><td>Rasmiy</td><td><strong>In addition</strong> to English, she speaks French.</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Muhim farqlar:</strong><br>
  <strong>but / however:</strong> but = bir gap ichida, however = ikki gap orasida (yangi gap boshida).<br>
  <strong>because / because of:</strong> because + clause (S+V), because of + noun.<br>
  ✅ <em>She stayed home <strong>because</strong> she was tired.</em> (because + clause)<br>
  ✅ <em>She stayed home <strong>because of</strong> the rain.</em> (because of + noun)</div>
</div>
`,
commonMistakes:[
  {mistake:"Although it rained, but she went out.", correction:"Although it rained, she went out. / It rained, but she went out.", explanation:"although va but birga ishlatilmaydi — bittasi yetarli."},
  {mistake:"She studied hard. However she failed.", correction:"She studied hard. However, she failed.", explanation:"However dan keyin vergul qo'yiladi."},
  {mistake:"He went out because of he was bored.", correction:"He went out because he was bored.", explanation:"because + clause (S+V). because of + noun (because of boredom)."}
],
writingPrompts:["Bir kunningiz haqida yozing — 5+ turli bog'lovchi ishlatib (although, however, because, so, moreover)","Telefoningizning yaxshi va yomon tomonlarini solishtiring (whereas, but, although bilan)"],
speaking:["Bugungi kundan bir voqeani gapiring — sabab va natija bog'lovchilarini ishlatib","Sevimli va sevmagan mashg'ulotingizni solishtiring (whereas, but, however bilan)"],
modelAnswer:"I like studying English, but I don't like exams. Although grammar is difficult, I try to practice every day. I was tired, so I went to bed early. I have studied English for three years. However, I still make mistakes. Moreover, I want to improve my speaking skills. I read books in English because they help me learn new words.",
aiPrompt:"Expert English teacher for Uzbek B1+ students. Topic: Linking words. Explain in Uzbek. Key: contrast (but/although/despite/whereas), cause-effect (because/so/therefore), addition (also/moreover), formal vs informal. Common mistakes: although+but, however comma, because vs because of."
},
{
id:21, month:4, week:"14-hafta", level:"B2", duration:"90 min", icon:"🎲",
title:"Conditionals (Type 3 & Mixed)", uzbekTitle:"Shart Gaplar 3-tur va Aralash",
color:"violet",
objectives:[
  "Type 3 conditional (xayoliy o'tmish) ni o'rganish",
  "Mixed conditional (aralash shart) larni tushunish",
  "Past Perfect bilan Type 3 ni bog'lash",
  "Wish/if only bilan pushaymonlik ifodalash"
],
theory:`
<div class="theory-intro">
  <strong>Type 3 Conditional</strong> — o'tmishdagi xayoliy vaziyatlar. "Agar... bo'lgan edi, ... bo'lar edi." Bu yerda voqea sodir <strong>bo'lmagan</strong>, aksincha bo'lgan edi degan ma'no bor. <strong>Mixed Conditional</strong> — aralash vaqtlar (xayoliy o'tmish → hozirgi natija).
</div>
<div class="section-label">Type 3 — Xayoliy o'tmish</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Formula</div>
    <div class="use-title">if + Past Perfect, would have + V3</div>
    <span class="ex-sentence">If I had studied harder, I would have passed the exam. (I didn't study hard, I failed)</span>
    <span class="ex-sentence">If she had left earlier, she wouldn't have missed the bus. (she left late, missed it)</span>
  </div>
</div>
<div class="section-label">Mixed Conditional — Aralash</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Mixed 1</div>
    <div class="use-title">Xayoliy o'tmish → Hozirgi natija</div>
    <div class="use-desc">if + Past Perfect, would + V1</div>
    <span class="ex-sentence">If I had studied medicine, I would be a doctor now. (I didn't study medicine, I'm not a doctor)</span>
  </div>
  <div class="use-card">
    <div class="use-num">Mixed 2</div>
    <div class="use-title">Doimiy holat → O'tmishdagi natija</div>
    <div class="use-desc">if + Past Simple, would have + V3</div>
    <span class="ex-sentence">If I were more careful, I wouldn't have made that mistake. (I'm not careful, I made the mistake)</span>
  </div>
</div>
<div class="section-label">Wish / If only — Pushaymonlik</div>
<table class="structure-table">
  <tr><th>Tuzilma</th><th>Ma'nosi</th><th>Misol</th></tr>
  <tr><td>wish + Past Simple</td><td>Hozirga pushaymon</td><td>I wish I knew the answer. (I don't know it)</td></tr>
  <tr><td>wish + Past Perfect</td><td>O'tmishga pushaymon</td><td>I wish I had studied more. (I didn't)</td></tr>
  <tr><td>wish + would</td><td>O'zgarish istagi</td><td>I wish you would listen to me. (you don't)</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Type 3 da muhim:</strong> if qismida <strong>had + V3</strong> (Past Perfect), natijada <strong>would have + V3</strong>.<br>
  ❌ If I would have studied... → ✅ If I had studied...<br>
  ❌ If I had studied, I would pass. → ✅ ...I would have passed. (yoki mixed: ...I would be a doctor now.)</div>
</div>
`,
commonMistakes:[
  {mistake:"If I would have known, I would have come.", correction:"If I had known, I would have come.", explanation:"if qismida would have ishlatilmaydi — had + V3 kerak."},
  {mistake:"If I had studied, I would pass the exam.", correction:"If I had studied, I would have passed the exam.", explanation:"Type 3: would have + V3 — butun o'tmishda."},
  {mistake:"I wish I am rich.", correction:"I wish I were rich.", explanation:"Wish + Past Simple — hozirgi zamon emas."}
],
writingPrompts:["Hayotingizdagi bir pushaymonligingiz haqida yozing (I wish / If only, Type 3)","Agar boshqa kasbni tanlagan bo'lsangiz, hozir hayotingiz qanday bo'lar edi? (Mixed conditional)"],
speaking:["O'tmishda qanday bir qaroringizga pushaymonsiz? (wish + PP, Type 3)","Agar boshqa joyda tug'ilgan bo'lsangiz, hozir qayerda bo'lar edingiz?"],
modelAnswer:"If I had studied English more seriously when I was younger, I would be fluent now. I wish I had started learning earlier. If I hadn't spent so much time on social media, I would have achieved more. I wish I were more disciplined. If I had chosen a different career, my life would be completely different now.",
aiPrompt:"Expert English teacher for Uzbek B2 students. Topic: Type 3 and Mixed Conditionals. Explain in Uzbek. Key: Type 3 (unreal past: had + V3, would have + V3), mixed types, wish/if only for regrets. Common mistakes: would in if-clause, confusing Type 2 and Type 3."
},
{
id:22, month:4, week:"15-hafta", level:"B2", duration:"90 min", icon:"🎯",
title:"Advanced Modal Verbs & Review", uzbekTitle:"Murakkab Modal Fe'llar va Takrorlash",
color:"violet",
objectives:[
  "Modal fe'llarning o'tgan zamon shakllarini o'rganish (must have, might have, should have)",
  "Modal fe'llarni barcha zamonlarda ishlatish",
  "Kurs davomida o'rganilgan barcha mavzularni takrorlash",
  "Kursni yakunlab, B2 darajasiga tayyorgarlik"
],
theory:`
<div class="theory-intro">
  <strong>Advanced Modals</strong> — modal fe'llarning o'tgan zamon shakllari. "Must have done" (albatta qilgan), "might have done" (balki qilgandir), "should have done" (qilishi kerak edi, lekin qilmadi). Bu shakllar B2 darajasida juda muhim.
</div>
<div class="section-label">Modal + have + V3 — O'tgan zamon xulosalari</div>
<table class="structure-table">
  <tr><th>Modal</th><th>Ma'nosi</th><th>Misol</th></tr>
  <tr><td><strong>must have + V3</strong></td><td>Albatta ...gan (kuchli ishonch)</td><td>She must have left — her bag is gone.</td></tr>
  <tr><td><strong>might/may/could have + V3</strong></td><td>Balki ...gandir (ehtimol)</td><td>He might have forgotten the meeting.</td></tr>
  <tr><td><strong>can't have + V3</strong></td><td>...gan bo'lishi mumkin emas</td><td>She can't have done it — she was with me.</td></tr>
  <tr><td><strong>should have + V3</strong></td><td>...ishi kerak edi (lekin qilmadi) — pushaymon</td><td>I should have studied harder.</td></tr>
  <tr><td><strong>would have + V3</strong></td><td>...gan bo'lar edi (Type 3)</td><td>I would have helped if you had asked.</td></tr>
  <tr><td><strong>needn't have + V3</strong></td><td>...ishim shart emas edi (lekin qildim)</td><td>I needn't have brought an umbrella — it didn't rain.</td></tr>
</table>
<div class="section-label">Modal fe'llar — Barcha zamonlar</div>
<table class="structure-table">
  <tr><th>Hozirgi</th><th>O'tgan</th><th>Kelasi</th></tr>
  <tr><td>I must work</td><td>I had to work</td><td>I will have to work</td></tr>
  <tr><td>I can go</td><td>I could go</td><td>I will be able to go</td></tr>
  <tr><td>I may go</td><td>I was allowed to go</td><td>I will be allowed to go</td></tr>
  <tr><td>I should work</td><td>I should have worked</td><td>—</td></tr>
</table>
<div class="section-label">✅ Kurs yakuni — Takrorlash</div>
<div class="tip-box">
  <div class="warning-icon">🎉</div>
  <div class="tip-text">Siz ushbu kurs davomida quyidagi mavzularni o'rgandingiz:<br><br>
  <strong>Oy 1 (A1-A2+):</strong> Sentence Structure → Present Simple → Present Continuous → Articles → Past Simple → Past Continuous → Prepositions<br><br>
  <strong>Oy 2 (A2+-B1):</strong> Future (will/going to) → Modals 1 (can/could/may/might) → Modals 2 (must/have to/should) → Present Perfect → PP vs PS → Adjectives/Adverbs<br><br>
  <strong>Oy 3 (B1-B1+):</strong> Countable/Uncountable → Passive Voice → Conditionals (0,1,2) → Past Perfect → Reported Speech<br><br>
  <strong>Oy 4 (B1+-B2):</strong> Relative Clauses → Linking Words → Conditionals Type 3/Mixed → Advanced Modals<br><br>
  Tabriklaymiz! Endi siz B2 darajasiga tayyorsiz! 🚀</div>
</div>
`,
commonMistakes:[
  {mistake:"She must be left early — her bag is here.", correction:"She must have left early — her bag is gone.", explanation:"O'tmish xulosasi: must have + V3 (must be + V3 emas)."},
  {mistake:"I should studied more.", correction:"I should have studied more.", explanation:"O'tmish pushaymon: should have + V3, V2 emas."},
  {mistake:"He can't has done it.", correction:"He can't have done it.", explanation:"can't have + V3 (can't have + V3, has emas)."}
],
writingPrompts:["O'tgan hafta qilgan va qilmagan ishlaringiz haqida yozing — should have / shouldn't have ishlatib","Bir narsani yo'qotganingiz haqida yozing — must have, might have, can't have ishlatib","Kurs haqida fikr bildiring — nimalarni o'rgandingiz, qanday mavzular muhim bo'ldi"],
speaking:["O'tgan hafta nima qilishingiz kerak edi-yu, qilmadingiz? (should have)","Nimadir qayerda qolganini toping — must have, might have ishlatib","Kurs haqida fikrlaringiz — eng foydali mavzu nima bo'ldi?"],
modelAnswer:"I should have started learning English earlier. I must have left my keys at work — I can't find them anywhere. I might have forgotten to lock the door. I needn't have bought a new dictionary — there are good online resources. I have learned so much from this course! I have improved my grammar, vocabulary, and confidence. I will continue practicing every day.",
aiPrompt:"Expert English teacher for Uzbek B2 students. Topic: Advanced Modal Verbs and Course Review. Explain in Uzbek. Key: modal + have + V3 (must have, might have, should have, can't have), course recap with all 22 lessons summary. Celebrate progress and encourage B2 next steps."
}
];
