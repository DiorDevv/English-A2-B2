// lessons-data.js — Single source of truth for all lesson data
window.ALL_LESSONS_DATA = [
{
id:1, month:1, week:"1-hafta", level:"A2", duration:"90 min", icon:"⏰",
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
    <div class="use-desc">Rasmiy jadvallar, transport, ish vaqtlari (transport yo'nalishlari, reyslar).</div>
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
  <tr><td>-ch, -sh, -x, -o, -s tugasa</td><td>+ <code>es</code> qo'shiladi</td><td>teach→teaches, wash→washes, go→goes, fix→fixes</td></tr>
  <tr><td>Undosh + y bilan tugasa</td><td><code>y → ies</code></td><td>study→studies, fly→flies, try→tries</td></tr>
  <tr><td>Unli + y bilan tugasa</td><td>+ <code>s</code> (y o'zgarmaydi)</td><td>play→plays, say→says, buy→buys</td></tr>
  <tr><td>Istisno</td><td>alohida shakl</td><td>have→has, be→is/am/are</td></tr>
</table>

<div class="section-label">🚫 State Verbs — Davom etish shaklida ISHLATILMAYDI</div>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text">Ba'zi fe'llar <strong>State Verbs</strong> (holat fe'llari) deyiladi va ular odatda <strong>-ing</strong> bilan ishlatilmaydi. Bu fe'llar doimo Present Simple bilan qo'llanadi.<br><br>
  <strong>Ko'p uchraydigan state verbs:</strong> know, believe, understand, want, need, like, love, hate, prefer, own, have (possess), seem, appear, look (seem), sound, smell, taste, feel (think)<br><br>
  <strong>⚠️ Ba'zi state verbs -ing shaklida ma'no o'zgarishi bilan ishlatilishi mumkin:</strong><br>
  • <strong>have:</strong> "I have a car" (egalik) vs "I'm having dinner" (yemoq)<br>
  • <strong>see:</strong> "I see the problem" (tushunish) vs "I'm seeing the doctor" (uchrashmoq)<br>
  • <strong>think:</strong> "I think it's true" (ishonish) vs "I'm thinking about you" (o'ylamoq)<br>
  • <strong>feel:</strong> "I feel we should go" (fikr) vs "I'm feeling better" (his qilish)<br>
  • <strong>taste:</strong> "The soup tastes good" (ta'mi bor) vs "The chef is tasting the soup" (tatib ko'rmoqda)<br>
  B1+ darajasida bu farqni bilish muhim!</div>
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
  <span class="signal-chip">in the morning</span>
</div>

<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Eslab qoling:</strong> Present Simple faqat "hozir" degan ma'noni bermaydi. U "doim shunday" yoki "bu haqiqat" degan ma'noni beradi. Hozir bo'layotgan narsalar uchun Present Continuous ishlatiladi (2-dars).</div>
</div>
`,
commonMistakes:[
  {mistake:"He study English every day.", correction:"He studies English every day.", explanation:"3-shaxs birlik (he/she/it) bilan fe'lga -s qo'shimchasi qo'shiladi."},
  {mistake:"She doesn't likes coffee.", correction:"She doesn't like coffee.", explanation:"doesn't dan keyin fe'l asl shaklda (like) ishlatiladi, -s qo'shilmaydi."},
  {mistake:"Does he goes to school?", correction:"Does he go to school?", explanation:"Does bilan so'roqda fe'l asl shaklda bo'lishi kerak (go, goes emas)."}
],
tips:["always, usually, often kabi signal so'zlarini eslab qoling","He/She/It bilan fe'lga -s/-es/-ies qo'shilishini unutmang","State verbs (know, like, want) odatda -ing shaklida ishlatilmaydi","Ba'zi state verbs ma'no o'zgarishi bilan -ing da ishlatiladi: have→having dinner, see→seeing the doctor"],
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
writingPrompts:["Kunlik odatlaringiz haqida 5-6 gap yozing (Present Simple ishlatib)","O'zingiz yaqin ikki kishining odatlari haqida yozing (uchtalik birlikga e'tibor bering)"],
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
  {en:"Do they live near the city center?", uz:"Ular shahar markaziga yaqin yashashadimi?", note:"Do — plural so'roq"},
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
  {q:"'I am knowing the answer' noto'g'ri. Nega?",opts:["Chunki I bilan is ishlatilmaydi","Chunki know — state verb, -ing bo'lmaydi","Chunki bu sentence past simple","Chunki answer so'z noto'g'ri"],a:1},
  {q:"Qaysi gapda Present Simple to'g'ri ishlatilgan?",opts:["She is studying every day","She study every day","She studies every day","She studys every day"],a:2},
  {q:"'He doesn't works here' gapidagi xato nima?",opts:["doesn't yonida +s kerak emas → doesn't work","He o'rnida She bo'lishi kerak","here so'zi noto'g'ri","Gapda xato yo'q"],a:0},
  {q:"'The train ___ at 9:15 tomorrow.' Qaysi variant to'g'ri?",opts:["is leaving","leaves","will leave","left"],a:1},
  {q:"Signal so'z: 'always'. Qaysi zamon ishlatilishi kerak?",opts:["Present Continuous","Past Simple","Present Simple","Future"],a:2},
  {q:"'Water boil at 100°C.' Xatoni tuzating:",opts:["Water is boiling at 100°C","Water boils at 100°C","Water did boil at 100°C","Water will boil at 100°C"],a:1},
  {q:"'Does she knows your address?' — xato nima?",opts:["Does + knows = noto'g'ri, asl shaklda bo'lishi kerak: Does she know?","she o'rniga her bo'lishi kerak","Gapda xato yo'q","address so'zi noto'g'ri"],a:0},
],
vocabulary:[
  {word:"routine",pos:"n",def:"muntazam ish, odatdagi qiliq",ex:"My morning routine takes 30 minutes."},
  {word:"habit",pos:"n",def:"odat, ko'nikma",ex:"Reading before bed is a good habit."},
  {word:"schedule",pos:"n",def:"jadval, reja",ex:"What's your schedule for tomorrow?"},
  {word:"rarely",pos:"adv",def:"kamdan-kam, deyarli hech qachon",ex:"He rarely eats vegetables."},
  {word:"regularly",pos:"adv",def:"muntazam, bir me'yorda",ex:"She exercises regularly."},
  {word:"wake up",pos:"v",def:"uyg'onmoq",ex:"I wake up at 7 every morning."},
  {word:"go to bed",pos:"phrase",def:"yotmoq, uxlamoq",ex:"She goes to bed at 10 PM."},
  {word:"commute",pos:"v/n",def:"ish joyiga borish-kelish",ex:"He commutes to work by metro."},
  {word:"prefer",pos:"v",def:"afzal ko'rmoq",ex:"I prefer tea to coffee."},
  {word:"enjoy",pos:"v",def:"zavqlanmoq, yoqtirishmoq",ex:"She enjoys cooking for her family."},
  {word:"work from home",pos:"phrase",def:"uydan ishlash",ex:"My dad works from home on Fridays."},
  {word:"take a break",pos:"phrase",def:"tanaffus olmoq",ex:"I take a short break every two hours."},
  {word:"attend",pos:"v",def:"qatnashmoq, bormoq",ex:"We attend English class twice a week."},
  {word:"earn",pos:"v",def:"topmoq (pul), ishlash",ex:"She earns a good salary as a nurse."},
  {word:"spend time",pos:"phrase",def:"vaqt o'tkazmoq",ex:"I spend time with my family every evening."},
  {word:"exercise",pos:"v/n",def:"mashq qilmoq / jismoniy mashq",ex:"He exercises three times a week."},
  {word:"believe",pos:"v",def:"ishonmoq",ex:"I believe that hard work pays off."},
  {word:"seem",pos:"v",def:"ko'rinmoq, shunday tuyulmoq",ex:"She seems happy today."},
  {word:"belong",pos:"v",def:"tegishli bo'lmoq",ex:"This bag belongs to my sister."},
  {word:"contain",pos:"v",def:"o'z ichiga olmoq, saqlash",ex:"This drink contains a lot of sugar."},
  {word:"depend on",pos:"phrase",def:"bog'liq bo'lmoq",ex:"Success depends on your effort."},
  {word:"require",pos:"v",def:"talab qilmoq",ex:"This job requires good communication skills."},
  {word:"offer",pos:"v",def:"taklif qilmoq",ex:"The company offers free lunch to employees."},
  {word:"include",pos:"v",def:"o'z ichiga olmoq, qamrab olmoq",ex:"The price includes breakfast."},
  {word:"support",pos:"v",def:"qo'llab-quvvatlamoq",ex:"My parents always support my decisions."},
  {word:"avoid",pos:"v",def:"qochmoq, saqlanmoq",ex:"I try to avoid eating junk food."},
  {word:"manage",pos:"v",def:"uddalash, boshqarmoq",ex:"She manages a team of 10 people."},
  {word:"consider",pos:"v",def:"ko'rib chiqmoq, o'ylab ko'rmoq",ex:"I consider her one of my best friends."},
  {word:"suggest",pos:"v",def:"taklif qilmoq, maslahat bermoq",ex:"He suggests studying in the morning."},
  {word:"neighbourhood",pos:"n",def:"qo'shnichilik, mahalla",ex:"We live in a quiet neighbourhood."},
],
speaking:["Odatdagi kunigingizni tasvirlang (ertalabdan kechgacha)","Oilangiz a'zolari nima ishlashadi?","Shaharingizda nima o'zgarmaydi, doim shunday bo'ladi?"],
modelAnswer:"I usually wake up at 7 o'clock. I have breakfast and then I go to university. I study there until 2 PM. After that, I come back home and have lunch. In the evening, I do my homework and watch TV. I always read a book before I sleep.",
aiPrompt:"You are an expert English teacher teaching Uzbek students. The student is at A2 level studying Present Simple tense. When explaining grammar, use Uzbek language for explanations but always include English examples. Correct mistakes kindly and explain WHY something is wrong. Be encouraging, patient and detailed. Focus on: when to use Present Simple, how to form it (especially 3rd person), state verbs, and signal words. If student writes a sentence, analyze it and give detailed feedback."
},

{
id:2, month:1, week:"1-hafta", level:"A2", duration:"90 min", icon:"🔄",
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
    <div class="use-desc">Odatiy emas, lekin hozirgi paytda sodir bo'layotgan, vaqtinchalik vaziyat.</div>
    <span class="ex-sentence">I'm living with my friend this week (= not usually, just now).</span>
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
  <tr><td>Oddiy fe'llar</td><td>+ ing</td><td>work→working, eat→eating, play→playing</td></tr>
  <tr><td>-e bilan tugasa</td><td>e olib tashlap + ing</td><td>write→writing, make→making, come→coming</td></tr>
  <tr><td>Qisqa, bir bo'g'inli, undosh+unli+undosh</td><td>oxirgi undoshni ikkilab + ing</td><td>run→running, sit→sitting, swim→swimming</td></tr>
  <tr><td>-ie bilan tugasa</td><td>ie → y + ing</td><td>die→dying, lie→lying, tie→tying</td></tr>
  <tr><td>-ee, -oe bilan tugasa</td><td>shunchaki + ing</td><td>see→seeing, free→freeing</td></tr>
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
  ❌ She is believing him → ✅ She believes him<br>
  ❌ He is having a car → ✅ He has a car (lekin: He is having lunch ✅ — "yemoq" ma'nosida)<br>
  ❌ I am needing help → ✅ I need help<br><br>
  <strong>State verbs (odatda -ingsiz):</strong> know, believe, understand, want, need, like, love, hate, prefer, own, have (= possess), seem, appear, sound, smell, taste, remember, forget, mean, cost, contain<br><br>
  <strong>⚠️ Istisno:</strong> Ba'zi state verbs ma'no o'zgarishi bilan -ing shaklida ishlatiladi:<br>
  • <strong>have</strong> — "I'm having dinner" (yemoq), "I'm having fun" (vaqt o'tkazish)<br>
  • <strong>see</strong> — "I'm seeing the doctor" (uchrashmoq)<br>
  • <strong>think</strong> — "I'm thinking about you" (o'ylamoq)<br>
  • <strong>feel</strong> — "I'm feeling better" (jismoniy his)<br>
  • <strong>taste</strong> — "She's tasting the soup" (tatib ko'rmoqda)</div>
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
tips:["now, right now, at the moment signal so'zlari PC ni ko'rsatadi","-e bilan tugagan fe'llarda e olib tashlanadi: write \u2192 writing","State verbs ni PC da ishlatmang: know, like, want, need"],
formulas:[
  {label:"Tasdiq", text:"I am + V-ing | He/She/It is + V-ing | You/We/They are + V-ing"},
  {label:"Inkor", text:"I am not + V-ing | He/She/It isn't + V-ing | You/We/They aren't + V-ing"},
  {label:"So'roq", text:"Am I + V-ing? | Is he/she/it + V-ing? | Are you/we/they + V-ing?"}
],
dialogues:[
  {speaker:"A", text:"Hi! What are you doing right now?"},
  {speaker:"B", text:"I'm studying for my English exam. What about you?"},
  {speaker:"A", text:"I'm not doing much \u2014 just watching TV. Are you free later?"},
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
  {en:"My vocabulary is growing every day.", uz:"Mening so'z boyligim har kuni o'sib bormoqda.", note:"O'zgarayotgan holat (growing)"},
  {en:"He's always interrupting me! It's so annoying.", uz:"U doim meni to'xtatib qo'yadi! Bu juda asablashtiradi.", note:"always + PC = bezovta qiluvchi odat"},
  {en:"We're staying at a hotel while our flat is being repaired.", uz:"Kvartiramiz ta'mirlanayotgan paytda mehmonxonada turibmiz.", note:"Vaqtinchalik holat"},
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
      {q:"She ___ (work) in a hospital — she's a nurse. [PS yoki PC?]", a:"works"},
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
  {word:"pick up",pos:"phrase",def:"o'rganib olmoq",ex:"She is picking up Spanish really fast."},
  {word:"look into",pos:"phrase",def:"tekshirmoq, o'rganib chiqmoq",ex:"I'm looking into better study methods."},
  {word:"noisy",pos:"adj",def:"shovqinli",ex:"It's too noisy here — I can't study."},
  {word:"rush",pos:"v",def:"shoshmoq",ex:"Everyone is rushing to catch the last bus."},
  {word:"wait",pos:"v",def:"kutmoq",ex:"She's waiting for a reply from her boss."},
  {word:"check",pos:"v",def:"tekshirmoq",ex:"I'm just checking my emails — one second."},
  {word:"notice",pos:"v",def:"payqamoq, e'tibor bermoq",ex:"I'm noticing a big change in his attitude."},
  {word:"appointment",pos:"n",def:"uchrashuv, qabulxona vaqti",ex:"I'm meeting the dentist — I have an appointment."},
  {word:"interview",pos:"n",def:"suhbat (ish uchun)",ex:"She is preparing for a job interview."},
  {word:"apply",pos:"v",def:"ariza bermoq, murojaat qilmoq",ex:"I'm applying for a new job this week."},
  {word:"commute",pos:"v",def:"ish joyiga borish-kelish",ex:"He's commuting by metro while his car is repaired."},
  {word:"pack",pos:"v",def:"yig'ishtirib solmoq (sumka)",ex:"I'm packing my bags — we leave tomorrow."},
  {word:"launch",pos:"v",def:"ishga tushirilmoq, joriy qilmoq",ex:"They're launching a new app next month."},
  {word:"charge",pos:"v",def:"zaryadlash (telefon)",ex:"My phone is charging right now."},
],
speaking:["Hozir nima qilyapsiz? Atrofingizda nima bo'lyapti?","Bu hafta odatdagidan farqli nima qilyapsiz?","Kelasi hafta uchun qanday rejalaringiz bor?"],
modelAnswer:"Right now, I am sitting in my room and studying English. I am reading a lesson about Present Continuous. My mother is cooking in the kitchen, and my father is watching TV. I am not working at the moment because I am a student. I am trying to improve my English skills every day.",
aiPrompt:"You are an expert English teacher for Uzbek students at A2-B1 level. The topic is Present Continuous tense. Explain in Uzbek, give English examples. Key focus: when to use it (now, temporary, future plans), how to form -ing, the crucial difference between Present Simple and Present Continuous, and state verbs that CANNOT use -ing. If student writes a sentence, analyze every word and give clear feedback. Be encouraging."
},

{
id:3, month:1, week:"2–3-hafta", level:"A2", duration:"90 min", icon:"⏪",
title:"Past Simple", uzbekTitle:"Oddiy O'tgan Zamon",
color:"amber",
objectives:[
  "Tugallangan o'tgan zamon voqealarini ifodalash",
  "Muntazam (regular) fe'llarda -ed qoidasini bilish",
  "Eng ko'p ishlatiladigan 50 ta tartibsiz (irregular) fe'lni o'rganish",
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
    <div class="use-title">O'tmishdagi doimiy odatlar</div>
    <div class="use-desc">O'tmishda muntazam takrrorlangan, lekin hozir bo'lmaydigan odatlar.</div>
    <span class="ex-sentence">We played football every day when we were young.</span>
    <span class="ex-sentence">My grandmother made homemade bread every Sunday.</span>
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
  <div class="warning-text"><strong>Muhim qoida:</strong> didn't va did so'ronda asl shakl (base form) ishlatiladi — hech qachon +ed qo'shmang!<br>
  ❌ He didn't worked → ✅ He didn't work<br>
  ❌ Did she went? → ✅ Did she go?</div>
</div>

<div class="section-label">✏️ Regular fe'llarga -ed qo'shish</div>
<table class="structure-table">
  <tr><th>Holat</th><th>Qoida</th><th>Misol</th></tr>
  <tr><td>Oddiy fe'llar</td><td>+ ed</td><td>work→worked, play→played, visit→visited</td></tr>
  <tr><td>-e bilan tugasa</td><td>+ d</td><td>love→loved, live→lived, decide→decided</td></tr>
  <tr><td>Undosh + y bilan tugasa</td><td>y → ied</td><td>study→studied, try→tried, carry→carried</td></tr>
  <tr><td>Qisqa, CVC (consonant-vowel-consonant)</td><td>oxirgi undosh ikkilanadi</td><td>stop→stopped, plan→planned, drop→dropped</td></tr>
</table>

<div class="section-label">🔀 Eng ko'p ishlatiladigan 50 ta Irregular (tartibsiz) fe'l</div>
<table class="structure-table">
  <tr><th>Asl shakl</th><th>Past Simple</th><th>Ma'nosi</th><th>Misol</th></tr>
  <tr><td>go</td><td>went</td><td>bormoq</td><td>I went to school.</td></tr>
  <tr><td>come</td><td>came</td><td>kelmoq</td><td>She came late.</td></tr>
  <tr><td>see</td><td>saw</td><td>ko'rmoq</td><td>We saw a film.</td></tr>
  <tr><td>eat</td><td>ate</td><td>yemoq</td><td>He ate a lot.</td></tr>
  <tr><td>drink</td><td>drank</td><td>ichmoq</td><td>They drank tea.</td></tr>
  <tr><td>take</td><td>took</td><td>olmoq</td><td>I took the bus.</td></tr>
  <tr><td>give</td><td>gave</td><td>bermoq</td><td>She gave me a gift.</td></tr>
  <tr><td>get</td><td>got</td><td>olmoq</td><td>I got a new job.</td></tr>
  <tr><td>make</td><td>made</td><td>qilmoq/yasamoq</td><td>He made dinner.</td></tr>
  <tr><td>say</td><td>said</td><td>aytmoq</td><td>She said nothing.</td></tr>
  <tr><td>think</td><td>thought</td><td>o'ylamoq</td><td>I thought it was easy.</td></tr>
  <tr><td>know</td><td>knew</td><td>bilmoq</td><td>They knew the answer.</td></tr>
  <tr><td>feel</td><td>felt</td><td>his qilmoq</td><td>I felt tired.</td></tr>
  <tr><td>leave</td><td>left</td><td>ketmoq/qoldirmoq</td><td>She left early.</td></tr>
  <tr><td>write</td><td>wrote</td><td>yozmoq</td><td>He wrote a letter.</td></tr>
  <tr><td>read</td><td>read</td><td>o'qimoq</td><td>I read that book.</td></tr>
  <tr><td>buy</td><td>bought</td><td>sotib olmoq</td><td>They bought a car.</td></tr>
  <tr><td>tell</td><td>told</td><td>aytib bermoq</td><td>He told me the truth.</td></tr>
  <tr><td>speak</td><td>spoke</td><td>gapirmoq</td><td>She spoke English well.</td></tr>
  <tr><td>find</td><td>found</td><td>topmoq</td><td>I found my keys.</td></tr>
  <tr><td>begin</td><td>began</td><td>boshlanmoq</td><td>The show began at 8.</td></tr>
  <tr><td>break</td><td>broke</td><td>sinmoq</td><td>He broke his phone.</td></tr>
  <tr><td>bring</td><td>brought</td><td>olib kelmoq</td><td>She brought cake.</td></tr>
  <tr><td>build</td><td>built</td><td>qurmoq</td><td>They built a house.</td></tr>
  <tr><td>catch</td><td>caught</td><td>tushmoq (ushlamoq)</td><td>I caught a cold.</td></tr>
  <tr><td>choose</td><td>chose</td><td>tanlamoq</td><td>She chose the red one.</td></tr>
  <tr><td>draw</td><td>drew</td><td>chizmoq</td><td>He drew a picture.</td></tr>
  <tr><td>drive</td><td>drove</td><td>haydamoq</td><td>I drove to work.</td></tr>
  <tr><td>fall</td><td>fell</td><td>yiqilmoq</td><td>She fell off the bike.</td></tr>
  <tr><td>fly</td><td>flew</td><td>uchmoq</td><td>We flew to London.</td></tr>
  <tr><td>forget</td><td>forgot</td><td>unutmoq</td><td>I forgot the name.</td></tr>
  <tr><td>grow</td><td>grew</td><td>o'smoq</td><td>She grew up here.</td></tr>
  <tr><td>hide</td><td>hid</td><td>yashirmoq</td><td>He hid the gift.</td></tr>
  <tr><td>hit</td><td>hit</td><td>urmoq</td><td>He hit the ball.</td></tr>
  <tr><td>keep</td><td>kept</td><td>saqlamoq</td><td>I kept the receipt.</td></tr>
  <tr><td>lead</td><td>led</td><td>boshqarmoq</td><td>She led the team.</td></tr>
  <tr><td>learn</td><td>learnt/learned</td><td>o'rganmoq</td><td>I learnt a lot.</td></tr>
  <tr><td>lend</td><td>lent</td><td>qarz bermoq</td><td>He lent me money.</td></tr>
  <tr><td>lose</td><td>lost</td><td>yo'qotmoq</td><td>I lost my wallet.</td></tr>
  <tr><td>mean</td><td>meant</td><td>ma'no bildirmoq</td><td>She meant well.</td></tr>
  <tr><td>meet</td><td>met</td><td>uchrashmoq</td><td>We met at work.</td></tr>
  <tr><td>pay</td><td>paid</td><td>to'lamoq</td><td>I paid the bill.</td></tr>
  <tr><td>put</td><td>put</td><td>qo'ymoq</td><td>She put it there.</td></tr>
  <tr><td>run</td><td>ran</td><td>yugurmoq</td><td>He ran fast.</td></tr>
  <tr><td>sell</td><td>sold</td><td>sotmoq</td><td>They sold the car.</td></tr>
  <tr><td>send</td><td>sent</td><td>yubormoq</td><td>I sent a message.</td></tr>
  <tr><td>show</td><td>showed</td><td>ko'rsatmoq</td><td>She showed the way.</td></tr>
  <tr><td>sing</td><td>sang</td><td>qo'shiq aytmoq</td><td>He sang a song.</td></tr>
  <tr><td>sit</td><td>sat</td><td>o'tirmoq</td><td>I sat down.</td></tr>
  <tr><td>sleep</td><td>slept</td><td>uxlamoq</td><td>She slept well.</td></tr>
  <tr><td>spend</td><td>spent</td><td>sarflamoq</td><td>We spent a week there.</td></tr>
  <tr><td>stand</td><td>stood</td><td>turmoq</td><td>He stood up.</td></tr>
  <tr><td>swim</td><td>swam</td><td>suzmoq</td><td>I swam in the lake.</td></tr>
  <tr><td>teach</td><td>taught</td><td>o'rgatmoq</td><td>She taught history.</td></tr>
  <tr><td>throw</td><td>threw</td><td>otmoq</td><td>He threw the ball.</td></tr>
  <tr><td>understand</td><td>understood</td><td>tushunmoq</td><td>I understood it.</td></tr>
  <tr><td>wear</td><td>wore</td><td>kiymoq</td><td>She wore a dress.</td></tr>
  <tr><td>win</td><td>won</td><td>yutmoq</td><td>We won the game.</td></tr>
</table>

<div class="signal-grid">
  <span class="signal-chip">yesterday</span>
  <span class="signal-chip">last night/week/year</span>
  <span class="signal-chip">ago (2 hours ago)</span>
  <span class="signal-chip">in 2020</span>
  <span class="signal-chip">when I was a child</span>
  <span class="signal-chip">on Monday</span>
  <span class="signal-chip">once / twice</span>
  <span class="signal-chip">then / after that</span>
</div>
`,
commonMistakes:[
  {mistake:"She didn't went to school.", correction:"She didn't go to school.", explanation:"didn't dan keyin fe'l asl shaklda (go) ishlatiladi, Past Simple emas."},
  {mistake:"Did he ate breakfast?", correction:"Did he eat breakfast?", explanation:"Did so'rog'ida fe'l asl shaklda (eat) bo'ladi, ate emas."},
  {mistake:"I buyed a new phone.", correction:"I bought a new phone.", explanation:"buy — irregular fe'l, Past Simple shakli bought."}
],
tips:["Regular fe'llarga -ed qo'shiladi, irregular fe'llarni yod oling","didn't va did dan keyin fe'l asl shaklda ishlatiladi","yesterday, last week, ago signal so'zlariga e'tibor bering"],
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
writingPrompts:["O'tgan dam olish kunlaringiz haqida 5-6 gap yozing","Bolaligingizdagi bir voqeani yozing (ketma-ket harakatlar bilan)"],
examples:[
  {en:"I visited my grandparents last weekend.", uz:"O'tgan dam olish kunlarida buvalarimni ziyorat qildim.", note:"visited = regular (-ed), last weekend — signal so'z"},
  {en:"She didn't come to class yesterday.", uz:"U kecha darsga kelmadi.", note:"didn't + asl shakl (come, come emas came!)"},
  {en:"Did you enjoy the concert last night?", uz:"Kechagi kontsertdan qoniqtingizmi?", note:"Did + shaxs + asl shakl"},
  {en:"We went to Samarkand two years ago.", uz:"Biz ikki yil oldin Samarqandga bordik.", note:"went = go ning Past Simple shakli"},
  {en:"He got up, had a shower, and made breakfast.", uz:"U o'rnidan turdi, dush oldi va nonushta tayyorladi.", note:"Ketma-ket voqealar"},
  {en:"She studied medicine at a university in Russia.", uz:"U Rossiyada universitetda tibbiyot o'qidi.", note:"studied = study + ied"},
  {en:"I didn't know the answer to that question.", uz:"O'sha savolning javobini bilmadim.", note:"didn't know — didn't yonida asl shakl"},
  {en:"They met at a conference in 2018 and fell in love.", uz:"Ular 2018-yilda konferentsiyada uchrashdi va sevishib qoldi.", note:"met (meet), fell (fall) — irregular"},
  {en:"The meeting started late because the manager was stuck in traffic.", uz:"Yig'ilish kech boshlandi, chunki menejment tiqilinchda qoldi.", note:"started = regular, was stuck = irregular"},
  {en:"When did you arrive in Tashkent?", uz:"Toshkentga qachon kelding?", note:"When + did so'rovi"},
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
      {q:"She didn't went to school. → To'g'ri: She didn't ___ to school.", a:"go"},
      {q:"Did he ate breakfast? → To'g'ri: Did he ___ breakfast?", a:"eat"},
      {q:"I buyed a new phone. → To'g'ri: I ___ a new phone.", a:"bought"},
      {q:"They telled me the truth. → To'g'ri: They ___ me the truth.", a:"told"},
      {q:"She feeled very tired. → To'g'ri: She ___ very tired.", a:"felt"},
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
  {q:"Qaysi fe'l regular (tartibli)?",opts:["go","feel","visit","buy"],a:2},
],
vocabulary:[
  {word:"graduate",pos:"v",def:"bitirmoq (maktab/universitetni)",ex:"She graduated from medical school in 2022."},
  {word:"conference",pos:"n",def:"konferentsiya",ex:"We met at an international conference."},
  {word:"arrive",pos:"v",def:"yetib kelmoq",ex:"When did you arrive in London?"},
  {word:"stuck",pos:"adj",def:"qolib ketgan, tiqilinchda",ex:"I was stuck in traffic for two hours."},
  {word:"once",pos:"adv",def:"bir marta, bir vaqtlar",ex:"I once visited New York — it was amazing."},
  {word:"decide",pos:"v",def:"qaror qilmoq",ex:"She decided to change her career."},
  {word:"discover",pos:"v",def:"kashf etmoq, topmoq",ex:"They discovered a new route to the city."},
  {word:"realize",pos:"v",def:"anglamoq, tushunib yetmoq",ex:"I realized I had forgotten my wallet."},
  {word:"fail",pos:"v",def:"muvaffaqiyatsiz bo'lmoq, o'tmay qolmoq",ex:"He failed the exam the first time but passed later."},
  {word:"succeed",pos:"v",def:"muvaffaqiyatga erishmoq",ex:"She succeeded after years of hard work."},
  {word:"win",pos:"v",def:"g'alaba qozonmoq, yutmoq",ex:"Our team won the championship last year."},
  {word:"lose",pos:"v",def:"yutqazmoq, yo'qotmoq",ex:"I lost my keys somewhere in the house."},
  {word:"break",pos:"v",def:"sinmoq, buzmoq",ex:"He broke his leg while skiing."},
  {word:"forget",pos:"v",def:"unutmoq",ex:"I forgot to call him back."},
  {word:"remember",pos:"v",def:"eslamoq",ex:"Do you remember your first day at school?"},
  {word:"meet",pos:"v",def:"uchrashmoq, tanishmoq",ex:"We met for the first time in 2019."},
  {word:"begin",pos:"v",def:"boshlash, boshlanmoq",ex:"The company began operations in 2010."},
  {word:"spend",pos:"v",def:"sarflamoq (pul/vaqt)",ex:"We spent the whole day at the beach."},
  {word:"find out",pos:"phrase",def:"bilib olmoq",ex:"I found out the truth later."},
  {word:"give up",pos:"phrase",def:"voz kechmoq, tashlab yubormoq",ex:"He gave up smoking five years ago."},
  {word:"turn up",pos:"phrase",def:"paydo bo'lmoq, kelmoq",ex:"She didn't turn up to the meeting."},
  {word:"set off",pos:"phrase",def:"yo'lga chiqmoq",ex:"We set off early to avoid traffic."},
  {word:"carry on",pos:"phrase",def:"davom ettirmoq",ex:"Despite the rain, they carried on working."},
  {word:"run into",pos:"phrase",def:"tasodifan uchratmoq",ex:"I ran into my old teacher at the market."},
  {word:"childhood",pos:"n",def:"bolalik",ex:"He spent his childhood in a small village."},
  {word:"event",pos:"n",def:"voqea, tadbir",ex:"The event attracted thousands of visitors."},
  {word:"journey",pos:"n",def:"sayohat, yo'l",ex:"The journey took three hours by train."},
  {word:"experience",pos:"n",def:"tajriba, kechirma",ex:"It was a scary experience I'll never forget."},
  {word:"memory",pos:"n",def:"xotira, esdalik",ex:"I have good memories of that summer."},
  {word:"achieve",pos:"v",def:"erishmoq, amalga oshirmoq",ex:"She achieved her goal after years of effort."},
],
speaking:["O'tgan hafta nima qildingiz? Batafsilroq gapiring.","Bolaligingizda nima qilishni yaxshi ko'rardingiz?","Eng yaxshi sayohatingizdagi voqeani gapiring."],
modelAnswer:"Last week, I studied English every day. On Monday, I read a book about grammar. On Tuesday, I watched an English movie with my friends. On Wednesday, I visited my grandmother and we talked about our family. On the weekend, I went to the park and played football. It was a really good week.",
aiPrompt:"You are an expert English teacher for Uzbek A2 students learning Past Simple tense. Explain in Uzbek, use English examples. Key topics: when to use it, regular vs irregular verbs, how to make negatives (didn't + base form) and questions (Did + base form). Have a list of common irregular verbs ready. If student makes a mistake, show them the rule clearly. Be patient and encouraging."
},

{
id:4, month:1, week:"3-hafta", level:"A2+", duration:"90 min", icon:"⏯",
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
writingPrompts:["Kecha bir vaqtda nima qilayotganingiz haqida yozing (Past Continuous ishlatib)","Bir voqeani tasvirlang: siz biror narsa qilayotgan edingiz, shunda nimadir sodir bo'ldi (PC + when + PS)"],
examples:[
  {en:"It was raining when I left the house.", uz:"Men uydan chiqqanimda yomg'ir yog'ayotgan edi.", note:"PC (fon) + when + PS (voqea)"},
  {en:"What were you doing at 9 o'clock last night?", uz:"Kecha kechqurun soat 9 da nima qilyotgan edingiz?", note:"Past Continuous so'rovi"},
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
  {word:"interrupt",pos:"v",def:"to'xtatib yubormoq, halal bermoq",ex:"Sorry to interrupt — can I ask something?"},
  {word:"thunder",pos:"n",def:"momaqaldiroq",ex:"It was thundering when we left the cinema."},
  {word:"background",pos:"n",def:"fon, orqa ko'rinish",ex:"The past continuous gives the background of a story."},
  {word:"overlap",pos:"v",def:"bir-biriga to'g'ri kelmoq, ustma-ust tushmoq",ex:"The two meetings were overlapping — I couldn't attend both."},
  {word:"argue",pos:"v",def:"bahslashmoq, tortishmoq",ex:"They were arguing when I arrived."},
  {word:"stare",pos:"v",def:"tikilib qarmoq",ex:"Everyone was staring at the strange man."},
  {word:"whisper",pos:"v",def:"shivirlash, pichirlamoq",ex:"She was whispering so I couldn't hear her."},
  {word:"laugh",pos:"v",def:"kulmoq",ex:"We were laughing the whole time."},
  {word:"shake",pos:"v",def:"titramoq, qaltiramoq",ex:"His hands were shaking when he spoke."},
  {word:"hide",pos:"v",def:"yashirinmoq",ex:"The children were hiding behind the curtain."},
  {word:"chase",pos:"v",def:"quvmoq, orqasidan yugurmoq",ex:"A dog was chasing us down the street."},
  {word:"repair",pos:"v",def:"ta'mir qilmoq",ex:"The plumber was repairing the pipe when I got home."},
  {word:"search for",pos:"phrase",def:"qidirmoq",ex:"I was searching for my keys for an hour."},
  {word:"get ready",pos:"phrase",def:"tayyorlanmoq",ex:"She was getting ready when the taxi arrived."},
  {word:"hang out",pos:"phrase",def:"birga vaqt o'tkazmoq",ex:"We were hanging out in the park when it rained."},
  {word:"lie down",pos:"phrase",def:"yotib olmoq",ex:"He was lying down when the earthquake started."},
  {word:"drive",pos:"v",def:"haydamoq",ex:"She was driving home when the accident happened."},
  {word:"chat",pos:"v",def:"suhbatlashmoq",ex:"We were chatting online when the power cut."},
  {word:"complain",pos:"v",def:"shikoyat qilmoq",ex:"He was complaining about the food the whole time."},
  {word:"celebrate",pos:"v",def:"nishonlamoq, bayram qilmoq",ex:"They were celebrating when we arrived."},
  {word:"storm",pos:"n",def:"bo'ron, to'fon",ex:"A big storm was brewing while we drove home."},
  {word:"sunset",pos:"n",def:"quyosh botishi",ex:"We were watching the sunset when he proposed."},
  {word:"notice",pos:"v",def:"payqamoq",ex:"I was reading a book and didn't notice the time."},
  {word:"surround",pos:"v",def:"o'rab olmoq",ex:"People were surrounding the fallen man."},
  {word:"explore",pos:"v",def:"o'rganib chiqmoq, kashf etmoq",ex:"They were exploring the market when it closed."},
  {word:"pretend",pos:"v",def:"ko'z-ko'z qilmoq, ataylab qilmoq",ex:"She was pretending to sleep when I came in."},
  {word:"perform",pos:"v",def:"ijro etmoq, sahnada chiqmoq",ex:"The band was performing when the lights went out."},
  {word:"prepare",pos:"v",def:"tayyorlamoq",ex:"I was preparing a speech all morning."},
  {word:"concentrate",pos:"v",def:"diqqatini jamlash",ex:"I was concentrating when someone knocked."},
],
speaking:["Kecha soat 9 da nima qilyotgan edingiz?","Bir voqeani gapiring — siz biror narsa qilyotgan edingiz, shunda nimadir sodir bo'ldi.","Kecha bir vaqtning o'zida ikki ish qilayotgan paytingizni tasvirlang (while bilan)"],
modelAnswer:"Yesterday at 9 PM, I was doing my homework. My sister was watching a film in the living room. My parents were having dinner together. At that time, I was also listening to music. Suddenly, my friend called me, and we talked for about 15 minutes.",
aiPrompt:"Expert English teacher for Uzbek students learning Past Continuous. Explain in Uzbek. Key focus: was/were + ing, when vs while, contrast with Past Simple (background vs main action). Give practical examples and help students write their own sentences."
},

{
id:5, month:1, week:"4-hafta", level:"A2+", duration:"90 min", icon:"🔮",
title:"Future: Will & Going to", uzbekTitle:"Kelasi Zamon",
color:"amber",
objectives:[
  "will va going to farqini to'liq tushunish",
  "Spontan qarorlar uchun will ishlatish",
  "Rejalashtirilgan niyatlar uchun going to ishlatish",
  "Bashorat qilishni o'rganish"
],
theory:`
<div class="theory-intro">
  Ingliz tilida kelasi zamoni ifodalashning bir necha usuli bor. Eng asosiy ikkitasi — <strong>will</strong> va <strong>going to</strong>. Ko'p o'quvchilar ularni aralashtirib yuboradi. Ularning farqini bilish B1 darajasi uchun juda muhim.
</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">WILL</div>
    <div class="use-title">Spontan qaror (o'sha zahoti)</div>
    <div class="use-desc">Gaplashayotgan paytda qabul qilingan qaror — oldindan rejalashtirilmagan.</div>
    <span class="ex-sentence">A: The phone is ringing! B: I'll get it! (hozir qabul qilindi)</span>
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
    <span class="ex-sentence">I'm going to study medicine at university. (allaqachon hal qilingan)</span>
    <span class="ex-sentence">We're going to move to a new apartment next month.</span>
  </div>
  <div class="use-card">
    <div class="use-num">GOING TO</div>
    <div class="use-title">Bashorat (aniq dalil bilan)</div>
    <div class="use-desc">Ko'rayotgan dalilga asoslanib qilingan bashorat.</div>
    <span class="ex-sentence">Look at those clouds — it's going to rain! (ko'rinib turibdi)</span>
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
formulas:[
  {label:"Tasdiq (will)", text:"S + will + V1"},
  {label:"Tasdiq (going to)", text:"S + am/is/are + going to + V1"},
  {label:"Qisqartma", text:"I'll, you'll, she'll, we'll, they'll | I'm going to, she's going to"}
],
dialogues:[
  {speaker:"A", text:"Are you going to apply for the university?"},
  {speaker:"B", text:"Yes, I've already prepared my documents. I'm going to apply next week."},
  {speaker:"A", text:"That's great! I think you'll get accepted easily."},
  {speaker:"B", text:"I hope so! Oh, my phone is ringing. I'll answer it quickly."},
  {speaker:"A", text:"Sure, go ahead. I'll wait here."}
],
writingPrompts:["Kelasi yil uchun rejalaringiz haqida yozing (going to ishlatib)","5 yildan keyin hayot qanday bo'ladi deb o'ylaysiz? (will ishlatib)"],
examples:[
  {en:"I'll call you back in five minutes.", uz:"5 daqiqadan keyin seni qayta qo'ng'iroq qilaman.", note:"will — hozir qabul qilingan qaror"},
  {en:"I'm going to learn Spanish next year.", uz:"Men keyingi yil ispancha o'rganmoqchiman.", note:"going to — oldindan rejalashtirish"},
  {en:"Look at that! He's going to fall off the bike!", uz:"Qara! U velosipeddan yiqilib tushmoqchi!", note:"going to — dalilga asoslangan bashorat"},
  {en:"I think technology will change our lives completely.", uz:"Menimcha, texnologiya hayotimizni butunlay o'zgartiradi.", note:"will — shaxsiy bashorat"},
  {en:"I won't tell anyone your secret, I promise.", uz:"Men sir qaydingizni hech kimga aytmayman, va'da beraman.", note:"won't = will not, va'da"},
  {en:"Are you going to apply for that job?", uz:"Siz o'sha ishga ariza topshirmoqchimisiz?", note:"going to so'rovi"},
  {en:"Don't worry — it will be fine.", uz:"Xavotir olmang — hammasi yaxshi bo'ladi.", note:"will — kelajakdagi optimistik bashorat"},
],
exercises:[
  {
    title:"Will yoki Going to?",
    desc:"Kontekstga qarab to'g'ri variantni tanlang.",
    questions:[
      {q:"A: I'm cold. B: I ___ (will/going to) get you a blanket. [Spontan]", a:"will get"},
      {q:"She ___ (will/going to) become a doctor. She's already applied to med school.", a:"is going to"},
      {q:"Look at those dark clouds! It ___ (will/going to) rain.", a:"is going to"},
      {q:"I think the meeting ___ (will/going to) last two hours.", a:"will"},
      {q:"We ___ (will/going to) visit Paris next summer — we've bought the tickets!", a:"are going to"},
    ]
  },
  {
    title:"Qisqa javob yozing",
    desc:"will yoki going to dan foydalaning.",
    questions:[
      {q:"(Telefon jiringlayapti) A: I'll get it! — Bu nima turdagi qaror?", a:"spontaneous / spontan"},
      {q:"(Reja: 2026 da Londonga ko'chish — chipta sotib olingan) I ___ to London in 2026.", a:"am going to move"},
      {q:"(Bashorat: dalilsiz) I think it ___ snow tomorrow.", a:"will"},
      {q:"(Va'da) I ___ always love you.", a:"will"},
      {q:"(Bashorat: ko'k bulutlar) Look! It ___ rain.", a:"is going to"},
    ]
  }
],
quiz:[
  {q:"Spontan qaror uchun qaysi ishlatiladi?",opts:["going to","will","Present Continuous","Present Simple"],a:1},
  {q:"Oldindan rejalashtirilgan niyat uchun qaysi?",opts:["will","might","going to","would"],a:2},
  {q:"'It's going to rain.' — bu bashorat qanday?",opts:["Dalilsiz bashorat","Aniq dalilga asoslangan bashorat","Spontan qaror","Va'da"],a:1},
  {q:"'won't' to'liq shakli:",opts:["will not","would not","was not","were not"],a:0},
  {q:"'Are you going to eat that?' — bu nima?",opts:["Going to so'rovi","Will so'rovi","Past Simple","Present Simple"],a:0},
  {q:"'I'll help you!' — bu qanday qaror?",opts:["Oldindan rejalashtirilgan","Spontan, hozir qabul qilingan","Kelasi zamon qoidasi","Aniq dalil"],a:1},
  {q:"'going to' bashoratlarida nima muhim?",opts:["Hech qanday dalil yo'q","Ko'rinadigan aniq dalil bor","Faqat va'dalar","Spontan qaror"],a:1},
  {q:"'will' bilan bashorat: qanday?",opts:["Aniq dalil bor","Faqat shaxsiy fikr, dalilsiz","Reja tuzilgan","Majburiyat"],a:1},
],
vocabulary:[
  {word:"spontaneous",pos:"adj",def:"o'z-o'zidan, rejasiz",ex:"It was a spontaneous decision — I didn't plan it."},
  {word:"intention",pos:"n",def:"niyat, maqsad",ex:"My intention is to finish this by Friday."},
  {word:"prediction",pos:"n",def:"bashorat",ex:"Nobody could make a reliable prediction about the weather."},
  {word:"probably",pos:"adv",def:"ehtimol, katta ihtimollik bilan",ex:"It will probably take longer than expected."},
  {word:"definitely",pos:"adv",def:"albatta, shubhasiz",ex:"I'll definitely call you when I arrive."},
  {word:"promise",pos:"v/n",def:"va'da bermoq / va'da",ex:"I promise I won't tell anyone your secret."},
  {word:"offer",pos:"v",def:"taklif qilmoq",ex:"I'll help you move — I'll offer to carry the boxes."},
  {word:"refuse",pos:"v",def:"rad etmoq, inkor qilmoq",ex:"He refused to change his plans."},
  {word:"announce",pos:"v",def:"e'lon qilmoq",ex:"They're going to announce the results tomorrow."},
  {word:"apply",pos:"v",def:"ariza bermoq",ex:"I'm going to apply for a university scholarship."},
  {word:"expand",pos:"v",def:"kengaymoq, rivojlanmoq",ex:"The company is going to expand to new markets."},
  {word:"retire",pos:"v",def:"nafaqaga chiqmoq",ex:"My boss is going to retire next year."},
  {word:"invest",pos:"v",def:"investitsiya qilmoq",ex:"We're going to invest in new equipment."},
  {word:"resign",pos:"v",def:"ish joyidan ketmoq, iste'fo bermoq",ex:"She is going to resign from her current job."},
  {word:"launch",pos:"v",def:"ishga tushirmoq",ex:"They will launch the new product in spring."},
  {word:"introduce",pos:"v",def:"taqdim etmoq, tanishtirmoq",ex:"The government will introduce new laws next year."},
  {word:"forecast",pos:"n/v",def:"ob-havo bashorati / bashorat qilmoq",ex:"The forecast says it will snow tonight."},
  {word:"trend",pos:"n",def:"trnd, yo'nalish",ex:"Remote work will become the main trend."},
  {word:"opportunity",pos:"n",def:"imkoniyat, fursat",ex:"I'll take this opportunity to thank everyone."},
  {word:"challenge",pos:"n",def:"qiyinlik, muammo",ex:"The future will bring new challenges."},
  {word:"career",pos:"n",def:"martaba, kasb yo'li",ex:"I'm going to change my career direction."},
  {word:"degree",pos:"n",def:"diplom, daraja",ex:"She is going to get a master's degree abroad."},
  {word:"deadline",pos:"n",def:"muddat, oxirgi sana",ex:"I will finish before the deadline — I promise."},
  {word:"budget",pos:"n",def:"byudjet, moliyaviy reja",ex:"We're going to increase the marketing budget."},
  {word:"solution",pos:"n",def:"yechim, hal qilish",ex:"I think this will be the solution to our problem."},
  {word:"remind",pos:"v",def:"eslatmoq",ex:"I'll remind you about the meeting tomorrow."},
  {word:"consider",pos:"v",def:"ko'rib chiqmoq",ex:"I'll consider your suggestion carefully."},
  {word:"expect",pos:"v",def:"kutmoq, umid qilmoq",ex:"I expect it will take about two hours."},
  {word:"postpone",pos:"v",def:"kechiktirmoq, keyinga surmoq",ex:"We might have to postpone the trip."},
  {word:"confirm",pos:"v",def:"tasdiqlash",ex:"I'll confirm the booking by tomorrow."},
],
speaking:["Kelasi yil uchun rejalaringiz qanday? (going to ishlatib)","5 yildan keyin hayotingiz qanday bo'ladi deb o'ylaysiz? (will ishlatib)","Biror kishiga va'da bering va taklif qiling (will ishlatib)"],
modelAnswer:"Next year, I am going to enter university. I am going to study computer science. I will work hard to get good grades. I am also going to travel to a new country during the summer. I will practice English every day because I want to be fluent. I think I will achieve all my goals.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Future — will vs going to. Explain in Uzbek. Key: will = spontaneous decisions, predictions without evidence, promises; going to = prior plans/intentions, predictions with evidence. Help student understand the difference through practical examples."
},

{
id:6, month:1, week:"4-hafta", level:"A2+", duration:"90 min", icon:"🎭",
title:"Modal Verbs", uzbekTitle:"Modal Fe'llar",
color:"amber",
objectives:[
  "Asosiy modal fe'llarni o'rganish: can, must, should, might, have to",
  "Har bir modalning ma'nosini va ishlatilishini bilish",
  "Modal fe'llar bilan inkor va so'roq yasash",
  "Vaziyatga mos modal fe'lni tanlash"
],
theory:`
<div class="theory-intro">
  <strong>Modal verbs</strong> (yordamchi fe'llar) — fe'llar oldida kelib, imkon, zaruriyat, ruxsat, ehtimol va maslahat kabi ma'nolarni ifodalaydi. Ular hech qachon -s, -ed, -ing qo'shimchasini olmaydi va ulardan keyin doimo fe'lning asl shakli keladi.
</div>
<table class="structure-table">
  <tr><th>Modal</th><th>Asosiy ma'nosi</th><th>Misol</th></tr>
  <tr><td>can</td><td>Qobiliyat, imkoniyat</td><td>I can speak French.</td></tr>
  <tr><td>can't</td><td>Imkoniyat yo'qligi</td><td>I can't come today.</td></tr>
  <tr><td>could</td><td>O'tmishdagi qobiliyat, muloyim so'rov</td><td>I could swim at age 5. / Could you help me?</td></tr>
  <tr><td>must</td><td>Kuchli zaruriyat (ichki), mantiqiy xulosa</td><td>You must wear a seatbelt. / She must be tired.</td></tr>
  <tr><td>mustn't</td><td>Qat'iy taqiq</td><td>You mustn't smoke here.</td></tr>
  <tr><td>have to</td><td>Tashqi zaruriyat (qoida, burch)</td><td>I have to finish this report by Friday.</td></tr>
  <tr><td>don't have to</td><td>Majburyat yo'qligi</td><td>You don't have to come if you're busy.</td></tr>
  <tr><td>should</td><td>Maslahat, to'g'ri ish</td><td>You should see a doctor.</td></tr>
  <tr><td>shouldn't</td><td>Maslahat (qilmaslik)</td><td>You shouldn't eat so much sugar.</td></tr>
  <tr><td>might / may</td><td>Ehtimol (50/50)</td><td>It might rain later. I may be late.</td></tr>
  <tr><td>would</td><td>Muloyim so'rov, shart-shartli gaplar</td><td>Would you like some tea? I would help if I could.</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>must vs have to — Farqi:</strong><br>
  <strong>must</strong> — so'zlovchi o'zi zarur deb hisoblaydi: "You must study harder." (mening fikrimcha)<br>
  <strong>have to</strong> — tashqi qoida yoki boshqa kishi zarur deydi: "I have to wear a uniform at work." (ish qoidasi)<br><br>
  <strong>mustn't vs don't have to — Farqi:</strong><br>
  <strong>mustn't</strong> = taqiqlangan, qilmang!<br>
  <strong>don't have to</strong> = majburiy emas, lekin qilsangiz bo'ladi</div>
</div>
`,
commonMistakes:[
  {mistake:"She can speaks three languages.", correction:"She can speak three languages.", explanation:"can dan keyin fe'l asl shaklda (speak) ishlatiladi, -s qo'shilmaydi."},
  {mistake:"You must to wear a seatbelt.", correction:"You must wear a seatbelt.", explanation:"must dan keyin to ishlatilmaydi, fe'l asl shaklda keladi."},
  {mistake:"He doesn't can swim.", correction:"He can't swim.", explanation:"can ning inkori can't, doesn't can emas."}
],
tips:["Modal fe'llardan keyin doimo V1 (asl shakl) keladi, hech qachon -s/-ed/-ing","must = ichki zaruriyat, have to = tashqi zaruriyat","mustn't = taqiq, don't have to = majburiy emas"],
formulas:[
  {label:"Qobiliyat", text:"S + can/can't + V1"},
  {label:"Zaruriyat", text:"S + must/have to + V1 | S + mustn't/don't have to + V1"},
  {label:"Maslahat/Ehtimol", text:"S + should/shouldn't + V1 | S + might/may + V1"}
],
dialogues:[
  {speaker:"A", text:"Can you help me with my homework?"},
  {speaker:"B", text:"Sure! You should try solving number one first. It's easy."},
  {speaker:"A", text:"I can't figure it out. I must be doing something wrong."},
  {speaker:"B", text:"Don't worry. You don't have to finish it today. We can work on it together tomorrow too."},
  {speaker:"A", text:"Thanks! I might ask my teacher for extra help as well."}
],
writingPrompts:["Hayotingizdagi qoidalar va majburiyatlar haqida yozing (must, have to, don't have to ishlatib)","Bir kishiga hayotiy maslahatlar bering (should/shouldn't ishlatib)"],
examples:[
  {en:"Can you speak any foreign languages?", uz:"Siz biron xorijiy tilda gaplasha olasizmi?", note:"can — qobiliyat so'rovi"},
  {en:"You must submit the application by Friday — it's the deadline.", uz:"Siz juma kuniga qadar arizani topshirishingiz shart — bu muddat.", note:"must — kuchli zaruriyat"},
  {en:"You don't have to come to the party if you don't want to.", uz:"Agar xohlamasangiz, ziyofatga kelishingiz shart emas.", note:"don't have to — majburyat yo'q"},
  {en:"I might go to the gym after work, but I'm not sure.", uz:"Ishdan keyin sportzalga borshim mumkin, lekin aniq emas.", note:"might — ehtimol"},
  {en:"You shouldn't drink coffee before bed — it keeps you awake.", uz:"Yotishdan oldin kofe ichmasligingiz kerak — uxlata olmaydi.", note:"shouldn't — maslahat"},
  {en:"Could you pass me the salt, please?", uz:"Iltimos, tuzni bera olasizmi?", note:"could — muloyim so'rov"},
  {en:"You mustn't use your phone during the exam.", uz:"Imtihon paytida telefoningizdan foydalanmang.", note:"mustn't — qat'iy taqiq"},
  {en:"She must be exhausted — she worked for 12 hours.", uz:"U charchagan bo'lsa kerak — 12 soat ishladi.", note:"must — mantiqiy xulosa"},
],
exercises:[
  {
    title:"To'g'ri modalni tanlang",
    desc:"Kontekstga mos keladigan modal fe'lni yozing.",
    questions:[
      {q:"You ___ (should/must) see a doctor — it's not an option, it's the law here.", a:"must"},
      {q:"Take an umbrella — it ___ (must/might) rain later.", a:"might"},
      {q:"You ___ (mustn't/don't have to) bring food — we have plenty.", a:"don't have to"},
      {q:"___ (Can/Should) I use your pen for a minute?", a:"Can"},
      {q:"She ___ (should/have to) rest — the doctor said so.", a:"has to"},
    ]
  },
  {
    title:"Xatoni tuzating",
    desc:"Har bir gapdagi bitta xatoni toping va tuzating.",
    questions:[
      {q:"She can speaks three languages. → She can ___ three languages.", a:"speak"},
      {q:"You must to wear a uniform. → You ___ wear a uniform.", a:"must"},
      {q:"He doesn't can swim. → He ___ swim.", a:"can't"},
      {q:"We should to go now. → We ___ go now.", a:"should"},
      {q:"You mustn't to smoke here. → You ___ smoke here.", a:"mustn't"},
    ]
  }
],
quiz:[
  {q:"'You don't have to come' — ma'nosi:",opts:["Kelishing taqiqlangan","Kelishing majburiy emas","Kelishing shart","Kelisha olmaysiz"],a:1},
  {q:"'She must be tired' — bu nima ma'noni bildiradi?",opts:["U charchashi kerak (buyruq)","Mantiqiy xulosa: u charchagan bo'lsa kerak","U charchamasligi kerak","U charchashi mumkin"],a:1},
  {q:"Maslahat berish uchun ishlatiladi:",opts:["must","can","should","might"],a:2},
  {q:"'You mustn't park here.' — ma'nosi:",opts:["Bu yerda to'xtash majburiy emas","Bu yerda to'xtash taqiqlangan","Bu yerda to'xtash mumkin","Bu yerda to'xtash kerak"],a:1},
  {q:"Qaysi jumlada modal to'g'ri ishlatilgan?",opts:["She cans swim","You musts hurry","I might be late","He shoulds eat less"],a:2},
  {q:"'must' va 'have to' farqi nima?",opts:["Farqi yo'q","must=ichki, have to=tashqi zaruriyat","must so'roq, have to tasdiq","must kelasi zamon"],a:1},
  {q:"'May I come in?' — bu nima?",opts:["Majburiyat","Ruxsat so'rovi","Taqiq","Maslahat"],a:1},
  {q:"O'tmishdagi qobiliyat uchun qaysi modal ishlatiladi?",opts:["can","must","could","should"],a:2},
],
vocabulary:[
  {word:"obligation",pos:"n",def:"majburiyat, burch",ex:"There's no obligation to buy — just look around."},
  {word:"permission",pos:"n",def:"ruxsat",ex:"Do I have permission to leave early today?"},
  {word:"possibility",pos:"n",def:"imkoniyat, ehtimollik",ex:"There's a possibility of rain this afternoon."},
  {word:"advice",pos:"n",def:"maslahat",ex:"My advice is to save your money."},
  {word:"ability",pos:"n",def:"qobiliyat, mahorat",ex:"She has the ability to speak four languages."},
  {word:"prohibition",pos:"n",def:"taqiq",ex:"There's a strict prohibition on smoking here."},
  {word:"necessity",pos:"n",def:"zaruriyat, ehtiyoj",ex:"There's no necessity to bring formal clothes."},
  {word:"recommendation",pos:"n",def:"tavsiya, maslahat",ex:"My recommendation is to book early."},
  {word:"capable",pos:"adj",def:"qodir, qobiliyatli",ex:"She is capable of handling the whole project alone."},
  {word:"allowed",pos:"adj",def:"ruxsat etilgan",ex:"Are you allowed to use a dictionary in the exam?"},
  {word:"required",pos:"adj",def:"talab qilinadigan, zarur",ex:"A passport is required for international travel."},
  {word:"forbidden",pos:"adj",def:"taqiqlangan",ex:"Smoking is forbidden in all public buildings."},
  {word:"warn",pos:"v",def:"ogohlantirmoq",ex:"The sign warns people not to swim here."},
  {word:"insist",pos:"v",def:"qat'iy talab qilmoq, turishmoq",ex:"He insisted I should see a doctor."},
  {word:"hesitate",pos:"v",def:"ikkilanmoq, to'xtab qolmoq",ex:"Don't hesitate to ask if you need help."},
  {word:"demand",pos:"v",def:"talab qilmoq",ex:"The job demands excellent communication skills."},
  {word:"assume",pos:"v",def:"faraz qilmoq, o'ylamoq",ex:"You must not assume everyone knows the rules."},
  {word:"doubt",pos:"v/n",def:"shubha qilmoq / shubha",ex:"I doubt it will snow — it's too warm."},
  {word:"certain",pos:"adj",def:"aniq, ishonchli",ex:"Are you certain you locked the door?"},
  {word:"likely",pos:"adj",def:"ehtimoliy, katta imkon bor",ex:"It's likely to rain tomorrow — take an umbrella."},
  {word:"unlikely",pos:"adj",def:"ehtimoli kam",ex:"It's unlikely that he'll arrive on time."},
  {word:"compulsory",pos:"adj",def:"majburiy",ex:"Safety training is compulsory for all new staff."},
  {word:"optional",pos:"adj",def:"ixtiyoriy, shart emas",ex:"The second exercise is optional."},
  {word:"deadline",pos:"n",def:"muddat, so'nggi kun",ex:"You must submit the form before the deadline."},
  {word:"regulation",pos:"n",def:"qoida, qonun-qoida",ex:"You have to follow safety regulations."},
  {word:"suggest",pos:"v",def:"taklif qilmoq",ex:"I suggest you should try a different approach."},
  {word:"recommend",pos:"v",def:"tavsiya etmoq",ex:"Doctors recommend drinking 8 glasses of water."},
  {word:"permit",pos:"v",def:"ruxsat bermoq",ex:"Pets are not permitted in this restaurant."},
  {word:"restrict",pos:"v",def:"cheklash",ex:"Access is restricted to authorised staff only."},
  {word:"enforce",pos:"v",def:"qoidani qattiq bajarmoq",ex:"The new rules will be strictly enforced."},
],
speaking:["Hayotingizda qanday qoidalarga rioya qilishingiz shart? (have to)","Biror kishiga hayot haqida maslahat bering. (should)","Kelajak haqida nima ehtimollar ko'rasiz? (might)"],
modelAnswer:"I must wake up early every morning because my classes start at 8 AM. I have to finish my homework before evening. I should exercise three times a week to stay healthy. I must not use my phone during lessons. I can use social media only after I finish my studies.",
aiPrompt:"Expert English teacher for Uzbek A2+ students. Topic: Modal verbs. Explain in Uzbek. Key: can/could (ability), must/have to (obligation + difference), mustn't vs don't have to (crucial distinction), should (advice), might/may (possibility), would (polite requests). Practice through situation-based scenarios."
},
{
id:7, month:2, week:"5–6-hafta", level:"B1", duration:"90 min", icon:"✅",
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
<div class="section-label">📌 Qachon ishlatiladi</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Ishlatish 1</div>
    <div class="use-title">Hayotiy tajriba (ever/never)</div>
    <div class="use-desc">Hayotingizda biror narsani qilib ko'rganmisiz? Aniq vaqt muhim emas.</div>
    <span class="ex-sentence">Have you ever eaten sushi? — Yes, I have.</span>
    <span class="ex-sentence">I've never been to Japan.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 2</div>
    <div class="use-title">Hozirgi holatga ta'sir (already/yet)</div>
    <div class="use-desc">O'tmishda sodir bo'lgan, lekin natijasi hozir ko'rinadi.</div>
    <span class="ex-sentence">I've already finished the report — it's on your desk.</span>
    <span class="ex-sentence">Have you eaten yet? — Not yet.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 3</div>
    <div class="use-title">For va Since bilan davomiylik</div>
    <div class="use-desc">O'tmishda boshlangan va hozir ham davom etayotgan holat. <strong>for</strong> = muddat uzunligi, <strong>since</strong> = boshlanish vaqti</div>
    <span class="ex-sentence">I've lived in Tashkent for five years. (hozir ham yashayapman)</span>
    <span class="ex-sentence">She has worked here since 2018.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Ishlatish 4</div>
    <div class="use-title">Yaqinda sodir bo'lgan (just/recently)</div>
    <div class="use-desc">Juda yaqinda tugallangan harakat — yangilik kabi.</div>
    <span class="ex-sentence">I've just received some great news!</span>
    <span class="ex-sentence">She has recently moved to a new apartment.</span>
  </div>
</div>
<div class="section-label">📐 Shakl yasash</div>
<table class="structure-table">
  <tr><th>Shaxs</th><th>Tasdiq</th><th>Inkor</th><th>So'roq</th></tr>
  <tr><td>I / You / We / They</td><td><code>have + PP</code></td><td><code>haven't + PP</code></td><td><code>Have ... + PP?</code></td></tr>
  <tr><td>He / She / It</td><td><code>has + PP</code></td><td><code>hasn't + PP</code></td><td><code>Has ... + PP?</code></td></tr>
</table>
<div class="section-label">📊 Signal so'zlar</div>
<table class="structure-table">
  <tr><th>So'z</th><th>Ishlatilishi</th><th>Misol</th></tr>
  <tr><td>already</td><td>Tasdiq (erta bajarildi)</td><td>I've already eaten.</td></tr>
  <tr><td>yet</td><td>Inkor va so'roq</td><td>I haven't eaten yet. / Have you eaten yet?</td></tr>
  <tr><td>just</td><td>Juda yaqinda</td><td>I've just arrived.</td></tr>
  <tr><td>ever</td><td>So'roq (hayot tajribasi)</td><td>Have you ever tried it?</td></tr>
  <tr><td>never</td><td>Inkor (hech qachon)</td><td>I've never seen that film.</td></tr>
  <tr><td>for</td><td>Davomiylik (muddat)</td><td>for 3 years / for a week</td></tr>
  <tr><td>since</td><td>Boshlangan vaqt</td><td>since 2020 / since Monday</td></tr>
  <tr><td>recently/lately</td><td>Yaqinda</td><td>I've been very busy lately.</td></tr>
</table>
`,
commonMistakes:[
  {mistake:"I have seen him yesterday.",correction:"I saw him yesterday.",explanation:"'yesterday' aniq vaqt ko'rsatkichi — Past Simple ishlatilishi kerak."},
  {mistake:"She has went to the store.",correction:"She has gone to the store.",explanation:"Past Participle noto'g'ri: go → went ≠ gone, to'g'ri PP = gone."},
  {mistake:"I have been to Tashkent yesterday.",correction:"I went to Tashkent yesterday.",explanation:"Aniq o'tgan vaqt bilan Present Perfect ishlatilmaydi."}
],
tips:[
  "Present Perfect bilan aniq vaqt ishlatilmaydi — yesterday, last year, in 2020 kabi so'zlar bilan Past Simple kerak.",
  "for + muddat, since + boshlanish vaqti — buni esda saqlang.",
  "already tasdiq gapda, yet inkor va so'roqda, just esa yaqinda sodir bo'lgan harakat uchun."
],
formulas:[
  {label:"Tasdiq",text:"I/You/We/They + have + V3 (past participle)"},
  {label:"Inkor",text:"I/You/We/They + haven't + V3"},
  {label:"So'roq",text:"Have/Has + subject + V3?"}
],
dialogues:[
  {speaker:"A",text:"Have you ever been to an English-speaking country?"},
  {speaker:"B",text:"No, I haven't. But I've always wanted to visit London!"},
  {speaker:"A",text:"I've been there twice! It's amazing."},
  {speaker:"B",text:"Really? Have you seen Big Ben?"},
  {speaker:"A",text:"Yes, I have. I've also visited the British Museum."},
  {speaker:"B",text:"I haven't travelled abroad yet, but I've already started saving money."},
  {speaker:"A",text:"That's great! I hope you'll go soon."}
],
writingPrompts:[
  "Write about 5 things you have done this year that you are proud of.",
  "Describe a place you have visited and explain what you have learned from that experience."
],
examples:[
  {en:"Have you ever visited London?", uz:"Siz hech qachon Londonga borgansizmi?", note:"ever — hayotiy tajriba so'rovi"},
  {en:"I've never eaten octopus — it looks scary!", uz:"Men hech qachon ahtapot yemagandim — dahshatli ko'rinadi!", note:"never — Present Perfect inkor"},
  {en:"She has already submitted her assignment.", uz:"U allaqachon topshiriqni topshirdi.", note:"already — erta bajarildi"},
  {en:"I haven't done my homework yet.", uz:"Men hali uy vazifamni qilmadim.", note:"yet — inkor shaklida"},
  {en:"I've just got off the phone with him.", uz:"Men u bilan qo'ng'iroqni hozirgina tugatdim.", note:"just — juda yaqinda"},
  {en:"We've been married for 10 years.", uz:"Biz 10 yildan beri turmush quribmiz.", note:"for + muddat → hozir ham davom etmoqda"},
  {en:"She has lived in the UK since she was a child.", uz:"U bolaligidan Buyuk Britaniyada yashayapti.", note:"since + vaqt boshi"},
  {en:"I've read three books this month.", uz:"Bu oyda 3 ta kitob o'qidim.", note:"this month — hali tugamagan muddat"},
  {en:"Has he called back yet?", uz:"U qayta qo'ng'iroq qildimi hali?", note:"yet — so'roq shaklida"},
  {en:"They've recently started a new project.", uz:"Ular yaqinda yangi loyihani boshladilar.", note:"recently — yaqinda"},
],
exercises:[
  {
    title:"Present Perfect yasang",
    desc:"Qavsdan to'g'ri shakl hosil qiling.",
    questions:[
      {q:"She ___ (never/visit) Asia before.", a:"has never visited"},
      {q:"I ___ (just/finish) the report.", a:"have just finished"},
      {q:"___ you ___ (ever/try) bungee jumping?", a:"Have/ever tried"},
      {q:"He ___ (not/eat) anything today.", a:"hasn't eaten"},
      {q:"They ___ (live) here since 2019.", a:"have lived"},
    ]
  },
  {
    title:"for yoki since?",
    desc:"To'g'ri so'zni tanlang.",
    questions:[
      {q:"I've known her ___ ten years.", a:"for"},
      {q:"She's been a teacher ___ 2015.", a:"since"},
      {q:"He hasn't eaten ___ this morning.", a:"since"},
      {q:"We've been waiting ___ three hours!", a:"for"},
      {q:"I've had this phone ___ last year.", a:"since"},
    ]
  }
],
quiz:[
  {q:"PP signal so'zi 'already' qayerda ishlatiladi?",opts:["Inkor va so'roq gaplarda","Faqat tasdiq gaplarda (erta bajarildi)","Faqat inkor gaplarda","So'roq gaplarda"],a:1},
  {q:"'I have lived here for 2020.' — xato nima?",opts:["have o'rnida has bo'lishi kerak","2020 — yil, shuning uchun for emas since","lived o'rnida live bo'lishi kerak","Gapda xato yo'q"],a:1},
  {q:"'yet' so'ruvda qayerga qo'yiladi?",opts:["Gapning boshiga","Fe'ldan oldin","Gapning oxiriga","have/has dan keyin"],a:2},
  {q:"'She has just arrived.' — 'just' nima degani?",opts:["hech qachon","hozirga qadar","juda yaqinda","bir marta"],a:2},
  {q:"'Have you ever tried sushi?' — bu nima so'rovi?",opts:["Hozir qilyapsizmi?","Hayotda bir marta qilib ko'rdingizmi?","Kecha qildingizmi?","Hali qildingizmi?"],a:1},
  {q:"'I've known her ___ three years.' To'g'ri variant:",opts:["since","for","ago","during"],a:1},
  {q:"'He hasn't called ___ 5 PM yesterday.' To'g'ri variant:",opts:["for","since","just","yet"],a:1},
  {q:"PP tasdiq: He/She/It uchun:",opts:["have + PP","has + PP","had + PP","having + PP"],a:1},
],
vocabulary:[
  {word:"experience",pos:"n/v",def:"tajriba / boshdan kechirmoq",ex:"Have you ever experienced an earthquake?"},
  {word:"lately",pos:"adv",def:"yaqinda, so'nggi paytlarda",ex:"I haven't been sleeping well lately."},
  {word:"recently",pos:"adv",def:"yaqinda",ex:"She recently published her first novel."},
  {word:"so far",pos:"phrase",def:"hozirgacha, shu paytgacha",ex:"So far, I've learned 500 words."},
  {word:"accomplish",pos:"v",def:"muvaffaqiyat bilan bajarmoq",ex:"I've accomplished so much this year."},
  {word:"complete",pos:"v",def:"tugatmoq, yakunlamoq",ex:"Have you completed the assignment yet?"},
  {word:"achieve",pos:"v",def:"erishmoq, amalga oshirmoq",ex:"She has achieved so much in just two years."},
  {word:"publish",pos:"v",def:"nashr qilmoq, chiqarmoq",ex:"He has just published his second book."},
  {word:"release",pos:"v",def:"chiqarmoq (albom/film)",ex:"The band has just released a new album."},
  {word:"visit",pos:"v",def:"tashrif buyurmoq",ex:"Have you ever visited Samarkand?"},
  {word:"travel",pos:"v",def:"sayohat qilmoq",ex:"I've travelled to seven countries so far."},
  {word:"try",pos:"v",def:"sinab ko'rmoq",ex:"Have you ever tried skydiving?"},
  {word:"eat",pos:"v",def:"yemoq, tatib ko'rmoq",ex:"I've never eaten raw fish."},
  {word:"meet",pos:"v",def:"tanishmoq, uchrashmoq",ex:"I've met some interesting people at this course."},
  {word:"change",pos:"v",def:"o'zgartirmoq, o'zgarmoq",ex:"My life has changed a lot this year."},
  {word:"learn",pos:"v",def:"o'rganmoq",ex:"I've learned a lot since I started this course."},
  {word:"grow up",pos:"phrase",def:"katta bo'lmoq, ulg'aymoq",ex:"A lot has changed since I grew up here."},
  {word:"break a record",pos:"phrase",def:"rekord qo'ymoq",ex:"She has broken the world record three times."},
  {word:"make progress",pos:"phrase",def:"rivojlanmoq, ilgarilamoq",ex:"You've made great progress this month."},
  {word:"run out of",pos:"phrase",def:"tugab qolmoq",ex:"We've run out of milk — can you buy some?"},
  {word:"come up with",pos:"phrase",def:"o'ylab topmoq, keltirib chiqarmoq",ex:"Has anyone come up with a solution yet?"},
  {word:"give up",pos:"phrase",def:"voz kechmoq",ex:"She hasn't given up — she's still trying."},
  {word:"take up",pos:"phrase",def:"boshlash (yangi mashg'ulot)",ex:"I've just taken up tennis."},
  {word:"grow",pos:"v",def:"o'smoq, rivojlanmoq",ex:"The company has grown 50% since 2020."},
  {word:"benefit",pos:"v/n",def:"foydalanmoq / foyda",ex:"I've benefited a lot from this programme."},
  {word:"discover",pos:"v",def:"kashf etmoq",ex:"Scientists have discovered a new planet."},
  {word:"prove",pos:"v",def:"isbotlamoq",ex:"She has proved she can manage the team."},
  {word:"raise",pos:"v",def:"ko'tarmoq, yig'moq (pul)",ex:"They've raised $10,000 for charity."},
  {word:"mention",pos:"v",def:"tilga olmoq, eslatmoq",ex:"Has anyone mentioned the meeting time?"},
  {word:"submit",pos:"v",def:"topshirmoq",ex:"I've already submitted my application."},
],
speaking:["Hayotingizda eng qiziq tajribangiz nima bo'lgan? (ever)","Bu yil nima qilgansiz? (Present Perfect bilan gapiring)","Qanday ovqat hech qachon yemagan? (never)"],
modelAnswer:"I have visited many interesting places in my life. I have been to Istanbul twice and I have seen the beautiful mosques there. I have never been to Europe, but I have always wanted to go. I have tried many different foods from different countries. I have also learned two foreign languages so far.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Present Perfect. Explain in Uzbek. Key: 4 uses (experience, result, duration with for/since, recent past), signal words, have/has + past participle form, irregular past participles. Help students distinguish this from Past Simple gradually."
},

// LESSON 8
{
id:8, month:2, week:"6-hafta", level:"B1", duration:"90 min", icon:"⚖️",
title:"Present Perfect vs Past Simple", uzbekTitle:"PP va PS Farqi",
color:"coral",
objectives:[
  "Present Perfect va Past Simple ni qachon tanlashni bilish",
  "Aniq vaqt vs noaniq vaqt tushunchasini o'rganish",
  "Hozirgi zamonga aloqa vs tugallangan o'tmish farqini o'rganish",
  "Amaliy gaplarda ikkalasini to'g'ri ishlatish"
],
theory:`
<div class="theory-intro">
  Bu ingliz o'rganuvchilar uchun <strong>eng qiyin mavzulardan biri</strong>. Present Perfect va Past Simple o'rtasidagi farqni tushunish B1 darajasiga o'tish uchun muhim. Asosiy farq: <strong>Past Simple</strong> = aniq tugallangan o'tmish, <strong>Present Perfect</strong> = hozirgi zamonga aloqador o'tmish.
</div>
<table class="structure-table">
  <tr><th></th><th>Present Perfect</th><th>Past Simple</th></tr>
  <tr><td>Vaqt</td><td>Noaniq (hayotda bir marta)</td><td>Aniq (kecha, 1999-yilda)</td></tr>
  <tr><td>Hozir bilan bog'liq?</td><td>Ha — natijasi hozir ko'rinadi</td><td>Yo'q — butunlay tugallangan</td></tr>
  <tr><td>Signal so'zlar</td><td>ever, never, just, already, yet, for, since, recently</td><td>yesterday, last year, ago, in 2020, when I was a child</td></tr>
  <tr><td>Misol</td><td>I've seen that film. (hayotimda, aniq vaqt ko'rsatilmagan)</td><td>I saw it yesterday. (aniq vaqt — kecha)</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">💡</div>
  <div class="warning-text"><strong>Oltin qoida:</strong> Aniq vaqt ko'rsatkichi (yesterday, in 2015, two days ago) bo'lsa → <strong>Past Simple</strong>.<br>
  Vaqt ko'rsatilmagan, lekin natijasi hozir muhim bo'lsa → <strong>Present Perfect</strong>.<br><br>
  ❌ "I have seen him yesterday." — "yesterday" bor → must be PS<br>
  ✅ "I saw him yesterday." ✅<br>
  ✅ "I've seen him recently." — recently = PP ✅</div>
</div>
<div class="section-label">🔍 Qiyosiy misollar</div>
<table class="structure-table">
  <tr><th>Present Perfect</th><th>Past Simple</th><th>Farqi</th></tr>
  <tr><td>I've been to Paris.</td><td>I went to Paris in 2019.</td><td>PP=tajriba, PS=aniq vaqt</td></tr>
  <tr><td>She's broken her arm!</td><td>She broke her arm last week.</td><td>PP=hozir natija ko'rinadi (gips), PS=ma'lumot</td></tr>
  <tr><td>Have you eaten yet?</td><td>Did you eat before you came?</td><td>PP=hali/hozirgacha, PS=o'tgan aniq vaqt</td></tr>
  <tr><td>I've lost my keys.</td><td>I lost my keys on Monday.</td><td>PP=hozir topilmagan, PS=aniq kun</td></tr>
</table>
`,
commonMistakes:[
  {mistake:"I have seen him yesterday.",correction:"I saw him yesterday.",explanation:"yesterday aniq vaqt — Past Simple talab qiladi."},
  {mistake:"She didn't finish her homework yet.",correction:"She hasn't finished her homework yet.",explanation:"yet bilan Present Perfect ishlatiladi (inkor)."},
  {mistake:"I have gone to Samarkand last summer.",correction:"I went to Samarkand last summer.",explanation:"last summer aniq vaqt — Past Simple kerak."}
],
tips:[
  "Aniq vaqt (yesterday, last year, in 2010) → Past Simple. Noaniq vaqt, natija muhim → Present Perfect.",
  "Present Perfect hozir bilan bog'liq, Past Simple butunlay tugagan o'tmish.",
  "So'roqda 'ever' va 'Did you ever...' har xil ma'no beradi — 'Have you ever' = hayotda bir marta, 'Did you ever' = o'sha vaqt oralig'ida."
],
formulas:[
  {label:"Present Perfect",text:"have/has + V3 (past participle) — noaniq o'tmish"},
  {label:"Past Simple",text:"V2 / V-ed — aniq o'tmish"},
  {label:"Farq qilish",text:"Aniq vaqt bormi? → Yes = Past Simple; No = Present Perfect"}
],
dialogues:[
  {speaker:"A",text:"Have you seen the new Spider-Man film?"},
  {speaker:"B",text:"Yes, I saw it last weekend! It was amazing."},
  {speaker:"A",text:"I haven't seen it yet. Is it really good?"},
  {speaker:"B",text:"Definitely! I've watched it twice already."},
  {speaker:"A",text:"Wow! Did you go alone?"},
  {speaker:"B",text:"No, I went with my brother. Have you ever watched a Marvel film?"},
  {speaker:"A",text:"Yes, I've watched all of them, but I haven't seen the latest one yet."}
],
writingPrompts:[
  "Write about your last holiday (Past Simple) and then describe what you have learned from travelling in general (Present Perfect).",
  "Compare your life last year (Past Simple) with your achievements so far this year (Present Perfect)."
],
examples:[
  {en:"I've been to France three times.", uz:"Men Frantsiyada uch marta bo'lganman.", note:"PP — hayotiy tajriba, aniq vaqt yo'q"},
  {en:"I went to France in 2018.", uz:"Men 2018-yilda Frantsiyaga bordim.", note:"PS — aniq yil = 2018"},
  {en:"Oh no! I've left my phone on the bus!", uz:"Voy! Men telefonimni avtobusda qoldirib keldim!", note:"PP — natija hozir ko'rinadi: telefon yo'q"},
  {en:"She left her phone on the bus this morning.", uz:"U bu ertalab telefonini avtobusda qoldirdi.", note:"PS — aniq vaqt: this morning"},
  {en:"Did you see that film? Yes, I saw it last night.", uz:"O'sha filmni ko'rdingizmi? Ha, kecha kechqurun ko'rdim.", note:"PS — aniq vaqt: last night"},
  {en:"Have you seen this film? No, I haven't seen it yet.", uz:"Bu filmni ko'rdingizmi? Yo'q, hali ko'rganim yo'q.", note:"PP — yet bilan, aniq vaqt yo'q"},
  {en:"She has just become the new manager!", uz:"U hozirgina yangi menejer bo'ldi!", note:"PP — yangilik, just bilan"},
],
exercises:[
  {
    title:"PP yoki PS tanlang",
    desc:"Kontekstga qarab to'g'ri zamonni tanlang.",
    questions:[
      {q:"___ (you/ever/eat) Indian food? [aniq vaqt yo'q]", a:"Have you ever eaten"},
      {q:"I ___ (see) him yesterday at the market.", a:"saw"},
      {q:"She ___ (just/arrive) — she's taking off her coat.", a:"has just arrived"},
      {q:"When ___ (he/start) working here? — In 2015.", a:"did he start"},
      {q:"I'm hungry — I ___ (not/eat) anything all day.", a:"haven't eaten"},
    ]
  },
  {
    title:"Xatoni toping va tuzating",
    desc:"Har bir gapda zamon xatosi bor. Uni to'g'rilang.",
    questions:[
      {q:"I have visited Paris last year. → I ___ Paris last year.", a:"visited"},
      {q:"She didn't finish her homework yet. → She ___ her homework yet.", a:"hasn't finished"},
      {q:"We have seen this movie yesterday. → We ___ this movie yesterday.", a:"saw"},
      {q:"He has went to the market. → He ___ to the market.", a:"has gone"},
      {q:"I didn't eat sushi ever. → I ___ sushi.", a:"have never eaten"},
    ]
  }
],
quiz:[
  {q:"'I have seen him yesterday.' — xato nima?",opts:["yesterday bor → PS ishlatilishi kerak: I saw him","have o'rnida has","him o'rniga he","Gapda xato yo'q"],a:0},
  {q:"'We went to Spain last summer.' — bu qaysi zamon?",opts:["Present Perfect","Past Continuous","Past Simple","Present Simple"],a:2},
  {q:"'I've never been abroad.' — bu nima ma'noni bildiradi?",opts:["Aniq bir vaqtda chet elga bormagan","Hayotida hech qachon chet elga bormagan","Kecha chet elga bormagan","Hozir chet elda emas"],a:1},
  {q:"Qaysi gapda PP to'g'ri ishlatilgan?",opts:["I have seen him last week","I have seen him recently","I have saw him","I have see him yesterday"],a:1},
  {q:"'Did you finish the report?' — bu qaysi vaqtni nazarda tutadi?",opts:["Aniq bir o'tgan vaqt","Hozirgi vaqt","Kelajak","Noaniq vaqt"],a:0},
  {q:"PP signal so'zlari qaysilar?",opts:["yesterday, last week, ago","just, ever, never, already, yet","tomorrow, next week","now, at the moment"],a:1},
  {q:"PS signal so'zi qatnashgan gap qaysi?",opts:["I have been to London","I went to London last year","She has never gone skiing","He has just left"],a:1},
  {q:"'She has broken her leg.' — nima ma'noda ishlatilgan?",opts:["O'tmishda sodir bo'lgan, natijasi hozir ko'rinadi","Aniq vaqtda sodir bo'lgan","Odat","Kelajak rejasi"],a:0},
],
vocabulary:[
  {word:"recently",pos:"adv",def:"yaqinda, so'nggi paytda",ex:"Have you seen her recently?"},
  {word:"so far",pos:"phrase",def:"hozirgacha",ex:"So far I've finished half the book."},
  {word:"specific",pos:"adj",def:"aniq, muayyan",ex:"Can you give me a specific time?"},
  {word:"context",pos:"n",def:"kontekst, muhit",ex:"The context tells you which tense to use."},
  {word:"confirm",pos:"v",def:"tasdiqlash",ex:"He confirmed that he had sent the email."},
  {word:"deny",pos:"v",def:"inkor qilmoq",ex:"She denied saying anything rude."},
  {word:"admit",pos:"v",def:"tan olmoq, iqror bo'lmoq",ex:"He admitted he had made a mistake."},
  {word:"mention",pos:"v",def:"tilga olmoq",ex:"Did she mention when she arrived?"},
  {word:"complain",pos:"v",def:"shikoyat qilmoq",ex:"He complained about the food as soon as he sat down."},
  {word:"remember",pos:"v",def:"eslamoq",ex:"I remember when we first met — it was at a party."},
  {word:"explain",pos:"v",def:"tushuntirmoq",ex:"Can you explain what happened yesterday?"},
  {word:"describe",pos:"v",def:"tasvirlash, ta'riflash",ex:"Describe what you did last weekend."},
  {word:"report",pos:"v",def:"xabar bermoq, hisobot bermoq",ex:"He reported that the issue had been fixed."},
  {word:"notice",pos:"v",def:"payqamoq",ex:"Did you notice anything unusual yesterday?"},
  {word:"realise",pos:"v",def:"anglamoq, tushunib yetmoq",ex:"I've just realised I left my phone at home."},
  {word:"wonder",pos:"v",def:"qiziqmoq, hayron qolmoq",ex:"I've always wondered how this machine works."},
  {word:"compare",pos:"v",def:"solishtirib ko'rmoq",ex:"Compare what you did yesterday with what you've done today."},
  {word:"improve",pos:"v",def:"yaxshilanmoq",ex:"My English has improved a lot this month."},
  {word:"consequence",pos:"n",def:"oqibat, natija",ex:"The consequence of not studying was a failed exam."},
  {word:"result",pos:"n",def:"natija",ex:"As a result, she has been promoted."},
  {word:"attempt",pos:"n/v",def:"urinish / urinmoq",ex:"This is his third attempt to pass the driving test."},
  {word:"deal with",pos:"phrase",def:"hal qilmoq",ex:"I've already dealt with that problem."},
  {word:"find out",pos:"phrase",def:"bilib olmoq",ex:"I found out yesterday that he had quit."},
  {word:"work out",pos:"phrase",def:"hal bo'lmoq; mashq qilmoq",ex:"Has everything worked out well?"},
  {word:"turn out",pos:"phrase",def:"chiqib qolmoq, natija bo'lmoq",ex:"It turned out that he was right all along."},
  {word:"bring up",pos:"phrase",def:"eslatmoq, ko'tarmoq (masala)",ex:"She brought up the issue at the meeting."},
  {word:"come across",pos:"phrase",def:"tasodifan topmoq/uchratmoq",ex:"I came across this word for the first time yesterday."},
  {word:"significant",pos:"adj",def:"muhim, ahamiyatli",ex:"This has been a significant year for me."},
  {word:"particular",pos:"adj",def:"muayyan, maxsus",ex:"On that particular day, everything went wrong."},
  {word:"refer to",pos:"phrase",def:"murojaat qilmoq, havola qilmoq",ex:"Are you referring to what happened last week or recently?"},
],
speaking:["Hayotingizda eng yaxshi va eng yomon tajribangiz nima? (PP ishlatib)","O'tgan oyingizni tasvirlang. (PP va PS aralashtirib)","Hech qachon qilishga jur'at etmagan ishingiz bormi? (ever/never)"],
modelAnswer:"The best experience I have ever had was when I traveled to the mountains. I have never seen such beautiful scenery in my life. Last summer, I went there with my family and we stayed for a week. The worst experience was when I lost my phone last month. I have never felt so bad, but I have already bought a new one.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: PP vs PS. Explain in Uzbek. Key: the main difference is 'connection to present vs completed past', unspecified vs specific time. Practice with contrasting examples. This is a common error point for Uzbek students."
},

// LESSON 9
{
id:9, month:2, week:"7-hafta", level:"B1", duration:"90 min", icon:"🔇",
title:"Passive Voice", uzbekTitle:"Noaniq Kelishik (Passive)",
color:"coral",
objectives:[
  "Passive Voice ni qachon va nima uchun ishlatishni tushunish",
  "Barcha zamonlarda passive shakl yasashni o'rganish",
  "Active gapni passive ga o'tkazishni bilish",
  "by + agent ishlatishni o'rganish"
],
theory:`
<div class="theory-intro">
  <strong>Passive Voice</strong> — harakat qiluvchi emas, <em>harakat qilinayotgan narsa yoki shaxs</em> muhim bo'lganda ishlatiladi. Masalan: "The Eiffel Tower was built in 1889" — kim qurdi emas, nima qurildi muhim.
</div>
<div class="section-label">📌 Qachon ishlatiladi</div>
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
<div class="section-label">📐 Barcha zamonlarda Passive</div>
<table class="structure-table">
  <tr><th>Zamon</th><th>Active</th><th>Passive</th></tr>
  <tr><td>Present Simple</td><td>They make cars here.</td><td>Cars are made here.</td></tr>
  <tr><td>Past Simple</td><td>They built the bridge.</td><td>The bridge was built.</td></tr>
  <tr><td>Future</td><td>They will repair it.</td><td>It will be repaired.</td></tr>
  <tr><td>Present Continuous</td><td>They are building a road.</td><td>A road is being built.</td></tr>
  <tr><td>Present Perfect</td><td>They have fixed it.</td><td>It has been fixed.</td></tr>
  <tr><td>Past Perfect</td><td>They had solved the problem.</td><td>The problem had been solved.</td></tr>
</table>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Active → Passive qilish qoidasi:</strong><br>
  1. Active ob'ekti → Passive subyektiga o'tadi<br>
  2. Active fe'li → be (to'g'ri shaklda) + past participle bo'ladi<br>
  3. Agar active subyekti muhim bo'lsa → by + [kim] deb qo'shiladi<br><br>
  Active: <em>Shakespeare wrote Hamlet.</em><br>
  Passive: <em>Hamlet was written by Shakespeare.</em></div>
</div>
`,
commonMistakes:[
  {mistake:"The window was broke yesterday.",correction:"The window was broken yesterday.",explanation:"Passive da Past Participle (V3) ishlatiladi: break → broken."},
  {mistake:"English is speak all over the world.",correction:"English is spoken all over the world.",explanation:"Passive: be + V3, V1 emas. speak → spoken."},
  {mistake:"The bridge was build in 1990.",correction:"The bridge was built in 1990.",explanation:"build → built (V3), build emas."}
],
tips:[
  "Passive har doim 'be' fe'lining zamon shakli + V3 dan iborat.",
  "Kim qilgani muhim bo'lsa, 'by + agent' qo'shiladi.",
  "Ilmiy va rasmiy matnlarda Passive ko'p ishlatiladi — unda uslub rasmiy bo'ladi."
],
formulas:[
  {label:"Present Simple Passive",text:"am/is/are + V3"},
  {label:"Past Simple Passive",text:"was/were + V3"},
  {label:"Future Passive",text:"will be + V3"}
],
dialogues:[
  {speaker:"A",text:"When was this building constructed?"},
  {speaker:"B",text:"It was built in 1920. It was designed by a famous architect."},
  {speaker:"A",text:"Is it still used as a museum?"},
  {speaker:"B",text:"Yes, it is visited by thousands of tourists every year."},
  {speaker:"A",text:"Has it been renovated recently?"},
  {speaker:"B",text:"Yes, it was renovated last year. The interior was completely redesigned."},
  {speaker:"A",text:"I heard that a new wing will be added next year."},
  {speaker:"B",text:"That's right! It will be opened to the public in 2026."}
],
writingPrompts:[
  "Describe how your favorite product (e.g., iPhone, book, car) was made. Use passive voice.",
  "Write a short news report about an event in your city. Use at least 5 passive sentences."
],
examples:[
  {en:"English is spoken all over the world.", uz:"Dunyo bo'ylab ingliz tilida gaplashiladi.", note:"PS passive — umumiy haqiqat"},
  {en:"The Eiffel Tower was built in 1889.", uz:"Eyfel minorasi 1889-yilda qurilgan.", note:"Past Simple passive"},
  {en:"My wallet has been stolen!", uz:"Hamyonim o'g'irlandi! (hali ham yo'q)", note:"Present Perfect passive — natija ko'rinadi"},
  {en:"The new hospital will be opened next month.", uz:"Yangi shifoxona keyingi oy ochiladi.", note:"Future passive — will be + PP"},
  {en:"The project is being reviewed at the moment.", uz:"Loyiha ayni vaqtda ko'rib chiqilmoqda.", note:"Present Continuous passive"},
  {en:"The book was written by a young Uzbek author.", uz:"Kitob yosh o'zbek muallif tomonidan yozilgan.", note:"by + agent"},
  {en:"Children under 16 are not allowed in this area.", uz:"16 yoshgacha bo'lgan bolalarga bu hududga kirishga ruxsat yo'q.", note:"PS passive — qoidalar"},
  {en:"Thousands of jobs have been lost due to automation.", uz:"Avtomatlashtiruv tufayli minglab ish o'rinlari yo'qoldi.", note:"PP passive — natija"},
],
exercises:[
  {
    title:"Active → Passive o'tkazing",
    desc:"Gapni Passive Voice ga o'tkazing.",
    questions:[
      {q:"They clean the office every day. → The office ___ every day.", a:"is cleaned"},
      {q:"Someone stole his bike. → His bike ___.", a:"was stolen"},
      {q:"They will announce the results. → The results ___.", a:"will be announced"},
      {q:"They have cancelled the meeting. → The meeting ___.", a:"has been cancelled"},
      {q:"A famous architect designed this building. → This building ___ by a famous architect.", a:"was designed"},
    ]
  },
  {
    title:"Passive yoki Active?",
    desc:"Gapning shakliga qarab to'g'ri variantni yozing.",
    questions:[
      {q:"The museum ___ (visit) by thousands of tourists every year.", a:"is visited"},
      {q:"The children ___ (feed) the animals at the zoo yesterday.", a:"fed"},
      {q:"This letter ___ (must/sign) by the manager.", a:"must be signed"},
      {q:"Someone ___ (break) the window last night.", a:"broke"},
      {q:"The window ___ (break) by a strong wind last night.", a:"was broken"},
    ]
  }
],
quiz:[
  {q:"'Cars are made in this factory.' — bu qaysi passive?",opts:["Past Simple","Present Continuous","Present Simple","Future"],a:2},
  {q:"'The problem ___ by the team yesterday.' To'g'ri variant:",opts:["was solved","is solved","has been solved","is being solved"],a:0},
  {q:"Passive gapda by + ??? ishlatiladi:",opts:["harakat (fe'l)","kim qildi (agent)","narsa","vaqt"],a:1},
  {q:"'English ___ all over the world.' To'g'ri passive:",opts:["speaks","is spoken","spoke","was speaking"],a:1},
  {q:"Active: 'They are repairing the road.' → Passive:",opts:["The road was repaired","The road is being repaired","The road has been repaired","The road will be repaired"],a:1},
  {q:"Future Passive formulasi qanday?",opts:["will + V","will be + V3","will have + V3","is + V-ing"],a:1},
  {q:"Passive qachon ishlatiladi?",opts:["Agent muhim bo'lganda","Agent noma'lum yoki ahamiyatsiz bo'lganda","Har doim Active'dan yaxshiroq","Doim hozirgi zamonda"],a:1},
  {q:"'The book was written by an Uzbek author.' — kim agent?",opts:["The book","Uzbek author","was written","the"],a:1},
],
vocabulary:[
  {word:"design",pos:"v",def:"loyihalanmoq, ishlab chiqilmoq",ex:"The car was designed by Italian engineers."},
  {word:"conduct",pos:"v",def:"o'tkazmoq (tadqiqot)",ex:"The study was conducted over two years."},
  {word:"announce",pos:"v",def:"e'lon qilmoq",ex:"The results will be announced tomorrow."},
  {word:"launch",pos:"v",def:"ishga tushirilmoq, joriy qilinmoq",ex:"The new app was launched last week."},
  {word:"build",pos:"v",def:"qurmoq",ex:"This bridge was built in the 19th century."},
  {word:"produce",pos:"v",def:"ishlab chiqarmoq",ex:"These cars are produced in Germany."},
  {word:"manufacture",pos:"v",def:"fabrikada ishlab chiqarmoq",ex:"The phones are manufactured in China."},
  {word:"discover",pos:"v",def:"kashf etmoq",ex:"Penicillin was discovered by Alexander Fleming."},
  {word:"invent",pos:"v",def:"ixtiro qilmoq",ex:"The telephone was invented by Graham Bell."},
  {word:"develop",pos:"v",def:"ishlab chiqish, rivojlantirmoq",ex:"This software was developed by a small team."},
  {word:"deliver",pos:"v",def:"yetkazib bermoq",ex:"The parcel was delivered this morning."},
  {word:"fix",pos:"v",def:"tuzatmoq, ta'mirlash",ex:"The problem has been fixed."},
  {word:"cancel",pos:"v",def:"bekor qilmoq",ex:"The concert was cancelled due to rain."},
  {word:"hold",pos:"v",def:"o'tkazmoq (tadbir)",ex:"The ceremony is held every year."},
  {word:"elect",pos:"v",def:"saylash",ex:"She was elected as the new president."},
  {word:"arrest",pos:"v",def:"hibsga olmoq",ex:"The suspect was arrested by police."},
  {word:"steal",pos:"v",def:"o'g'irlamoq",ex:"My bicycle was stolen last night."},
  {word:"destroy",pos:"v",def:"yo'q qilmoq, buzmoq",ex:"The old factory was destroyed by fire."},
  {word:"damage",pos:"v",def:"zarar yetkazmoq",ex:"Many buildings were damaged in the storm."},
  {word:"replace",pos:"v",def:"almashtirmoq, o'rnini bosmoq",ex:"The old system was replaced with a new one."},
  {word:"upgrade",pos:"v",def:"yangilash, yaxshilash",ex:"The software will be upgraded next month."},
  {word:"approve",pos:"v",def:"tasdiqlash, ma'qullash",ex:"The new budget has been approved."},
  {word:"reject",pos:"v",def:"rad etmoq",ex:"His application was rejected twice."},
  {word:"translate",pos:"v",def:"tarjima qilmoq",ex:"The novel was translated into 20 languages."},
  {word:"train",pos:"v",def:"o'qitmoq, mashq qildirmoq",ex:"New staff are trained during the first week."},
  {word:"promote",pos:"v",def:"lavozimga ko'tarmoq",ex:"She was promoted to manager last year."},
  {word:"establish",pos:"v",def:"tashkil etmoq, o'rnatmoq",ex:"The company was established in 1990."},
  {word:"publish",pos:"v",def:"nashr etmoq",ex:"The report was published on the official website."},
  {word:"award",pos:"v",def:"mukofotlamoq",ex:"He was awarded the best employee prize."},
  {word:"inspect",pos:"v",def:"tekshirmoq, ko'zdan kechirmoq",ex:"The building is inspected every year."},
],
speaking:["Shaharingizda nima qurilmoqda? (passive bilan)","O'tgan yilning eng muhim voqealarini gapiring (passive)","Sevimli kitobingiz yoki filmingiz qachon va kim tomonidan yozilgan? (passive)"],
modelAnswer:"Many new buildings are being built in my city. A new shopping center was opened last month near my house. New roads are being constructed to reduce traffic. The old market was renovated two years ago. English is taught in almost every school. The city center is visited by many tourists every year.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Passive Voice. Explain in Uzbek. Key: when to use it (agent unknown/unimportant, focus on object), how to form it (be + past participle in all tenses), active to passive transformation, by + agent. Give practice sentences."
},

// LESSON 10
{
id:10, month:2, week:"8-hafta", level:"B1", duration:"90 min", icon:"🌀",
title:"Conditionals (Type 0, 1, 2)", uzbekTitle:"Shart Gaplar",
color:"coral",
objectives:[
  "Zero, Type 1 va Type 2 conditional larni o'rganish",
  "Haqiqiy va xayoliy shartlarni farqlash",
  "If + Present/Past + would shakllarini to'g'ri yasash",
  "Kundalik nutqda conditional larni ishlatish"
],
theory:`
<div class="theory-intro">
  <strong>Conditionals</strong> — "agar... bo'lsa..." gaplar. Ingliz tilida 4 turi bor, lekin B1 uchun eng muhim uchtasi: Zero (doim haqiqat), Type 1 (mumkin bo'lgan kelajak), Type 2 (xayoliy hozirgi/kelajak).
</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Zero Conditional</div>
    <div class="use-title">Doim haqiqat bo'lgan narsalar</div>
    <div class="use-desc">Ilmiy qonunlar, umum haqiqatlar. Ikkala qismda ham Present Simple.</div>
    <span class="ex-sentence">If you heat water to 100°C, it boils.</span>
    <span class="ex-sentence">If it rains, the ground gets wet.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Type 1</div>
    <div class="use-title">Haqiqiy ehtimol (kelajak)</div>
    <div class="use-desc">Mumkin bo'lgan, haqiqiy shart. If + Present Simple, will + base form.</div>
    <span class="ex-sentence">If I study hard, I will pass the exam.</span>
    <span class="ex-sentence">If it rains tomorrow, we won't go to the park.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Type 2</div>
    <div class="use-title">Xayoliy/Mumkin emas (hozir yoki kelajak)</div>
    <div class="use-desc">Hozirda haqiqat emas yoki juda kam ehtimol. If + Past Simple, would + base form.</div>
    <span class="ex-sentence">If I had a million dollars, I would travel the world.</span>
    <span class="ex-sentence">If I were you, I would apologize. (were — barcha shaxslar uchun)</span>
  </div>
</div>
<div class="section-label">📐 Qiyosiy jadval</div>
<table class="structure-table">
  <tr><th>Tur</th><th>If qismi</th><th>Natija qismi</th><th>Ma'nosi</th></tr>
  <tr><td>Zero</td><td>if + Present S.</td><td>Present S.</td><td>Doim haqiqat</td></tr>
  <tr><td>Type 1</td><td>if + Present S.</td><td>will/can/may + V</td><td>Haqiqiy ehtimol</td></tr>
  <tr><td>Type 2</td><td>if + Past S.</td><td>would/could + V</td><td>Xayoliy/unreal</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Type 2 da muhim:</strong> "If I were..." — barcha shaxslar uchun (I/he/she) <strong>were</strong> ishlatiladi (was emas, garchi informal inglizda was ham bo'lsa).<br>
  ✅ "If I were rich..." ✅ "If she were here..."</div>
</div>
`,
commonMistakes:[
  {mistake:"If I will have time, I will come.",correction:"If I have time, I will come.",explanation:"if qismida will ishlatilmaydi — Present Simple kerak (Type 1)."},
  {mistake:"If I was you, I would study more.",correction:"If I were you, I would study more.",explanation:"Type 2 da barcha shaxslar uchun were ishlatiladi."},
  {mistake:"If I would be rich, I would buy a car.",correction:"If I were rich, I would buy a car.",explanation:"if qismida would ishlatilmaydi — Past Simple (were) ishlatiladi."}
],
tips:[
  "if qismida hech qachon will yoki would ishlatilmang — faqat natija qismida.",
  "Type 2 da 'If I were...' deb yodda saqlang — were barcha shaxslar uchun.",
  "Zero conditional = doimiy haqiqat, Type 1 = real ehtimol, Type 2 = xayoliy vaziyat."
],
formulas:[
  {label:"Zero Conditional",text:"If + Present Simple, Present Simple"},
  {label:"Type 1",text:"If + Present Simple, will + V1"},
  {label:"Type 2",text:"If + Past Simple, would + V1"}
],
dialogues:[
  {speaker:"A",text:"What will you do if you pass the exam?"},
  {speaker:"B",text:"If I pass, I will celebrate with my friends. What about you?"},
  {speaker:"A",text:"If I had more time, I would study harder."},
  {speaker:"B",text:"If you study every day, you will definitely pass."},
  {speaker:"A",text:"That's true. If water reaches 100°C, it boils — that's certain, but exams are unpredictable!"},
  {speaker:"B",text:"If I were you, I would stop worrying and just do your best."}
],
writingPrompts:[
  "Write about three things you would do if you had superpowers. Use Type 2 conditionals.",
  "Describe your plans for tomorrow using Type 1 conditionals (If..., I will...)."
],
examples:[
  {en:"If you mix red and blue, you get purple. (Zero)", uz:"Qizil va ko'kni aralashtirsangiz, binafsha hosil bo'ladi.", note:"Zero — ilmiy haqiqat"},
  {en:"If I finish work early, I'll meet you for dinner. (Type 1)", uz:"Agar ish erta tugasa, siz bilan kechki ovqatga chiqaman.", note:"Type 1 — haqiqiy ehtimol"},
  {en:"If I won the lottery, I would donate half to charity. (Type 2)", uz:"Agar lotereyada yutganimda, yarmini xayriyaga berardim.", note:"Type 2 — xayoliy ehtimol"},
  {en:"If it doesn't rain, we'll have a picnic in the park.", uz:"Agar yomg'ir yog'masa, parkda piknik qilamiz.", note:"Type 1 inkor bilan"},
  {en:"If I were the president, I would reduce taxes.", uz:"Agar prezident bo'lganimda, soliqlarni kamaytirar edim.", note:"Type 2 — 'were' barcha shaxslar uchun"},
  {en:"If you press this button, the machine starts.", uz:"Agar ushbu tugmani bossangiz, mashina ishga tushadi.", note:"Zero — qo'llanma"},
  {en:"I would move to another country if I had the chance.", uz:"Imkoniyatim bo'lsa, boshqa davlatga ko'chgan bo'lardim.", note:"Type 2 — if qismi oxirda ham bo'lishi mumkin"},
  {en:"If she calls, tell her I'll be there in 20 minutes.", uz:"Agar qo'ng'iroq qilsa, aytingki 20 daqiqada boraman.", note:"Type 1 — ikki kishi bilan"},
],
exercises:[
  {
    title:"To'g'ri shakl tanlang",
    desc:"Qavsdan to'g'ri fe'l shaklini hosil qiling.",
    questions:[
      {q:"If you ___ (study), you will pass. [Type 1]", a:"study"},
      {q:"If I ___ (be) taller, I would play basketball. [Type 2]", a:"were"},
      {q:"If it ___ (rain), the streets get wet. [Zero]", a:"rains"},
      {q:"She would travel more if she ___ (have) more money. [Type 2]", a:"had"},
      {q:"If you touch fire, it ___ (burn) you. [Zero]", a:"burns"},
    ]
  },
  {
    title:"Qaysi conditional?",
    desc:"Kontekstga mos conditional turini yozing: Zero / Type 1 / Type 2.",
    questions:[
      {q:"If I met the President, I'd ask for better education. → ___", a:"Type 2"},
      {q:"When the sun sets, it gets dark. → ___", a:"Zero"},
      {q:"If she studies hard, she will pass the exam. → ___", a:"Type 1"},
      {q:"If I were you, I would accept the offer. → ___", a:"Type 2"},
      {q:"If you freeze water, it turns into ice. → ___", a:"Zero"},
    ]
  }
],
quiz:[
  {q:"'If I were rich, I would buy a yacht.' — bu qaysi conditional?",opts:["Zero","Type 1","Type 2","Type 3"],a:2},
  {q:"Type 1 formulasi:",opts:["if + Past, would + V","if + Present, will + V","if + Past Perfect, would have + PP","if + Present, Present"],a:1},
  {q:"'If you heat ice, it ___.' (Zero Conditional)",opts:["will melt","melts","would melt","melted"],a:1},
  {q:"Type 2 da nima uchun 'were' ishlatiladi?",opts:["Qoidaga ko'ra — were barcha shaxslar uchun","Faqat you uchun","Faqat he/she uchun","Grammatik xato"],a:0},
  {q:"'If it rains, we ___ cancel the match.' (Type 1)",opts:["would","will","would have","had"],a:1},
  {q:"Type 1 qanday vaziyatni ifodalaydi?",opts:["Xayoliy vaziyat","Mumkin bo'lgan haqiqiy kelajak","Doimiy haqiqat","O'tmishdagi pushaymon"],a:1},
  {q:"Zero Conditional qanday vaziyatni ifodalaydi?",opts:["Mumkin bo'lgan kelajak","Xayoliy vaziyat","Doimiy ilmiy haqiqat","O'tmishdagi natija"],a:2},
  {q:"Type 2 da if qismida qaysi zamon ishlatiladi?",opts:["Present Simple","Past Simple","Present Perfect","Past Perfect"],a:1},
],
vocabulary:[
  {word:"condition",pos:"n",def:"shart, holat",ex:"One condition for the visa is a valid passport."},
  {word:"consequence",pos:"n",def:"oqibat, natija",ex:"What are the consequences if we miss the deadline?"},
  {word:"donate",pos:"v",def:"xayriya qilmoq, ehson bermoq",ex:"If I were rich, I would donate to education."},
  {word:"opportunity",pos:"n",def:"imkoniyat, fursat",ex:"If I had the opportunity, I would study abroad."},
  {word:"suppose",pos:"v",def:"faraz qilmoq",ex:"Suppose you won the lottery — what would you do?"},
  {word:"imagine",pos:"v",def:"tasavvur qilmoq",ex:"Imagine you could fly — where would you go?"},
  {word:"unless",pos:"conj",def:"agar ... bo'lmasa, faqat ... holda",ex:"I won't go unless you come too."},
  {word:"as long as",pos:"phrase",def:"agar faqat..., shu sharti bilan",ex:"I'll help you as long as you try your best."},
  {word:"provided that",pos:"phrase",def:"shu shart bilan (rasmiy)",ex:"You can borrow my car provided that you drive carefully."},
  {word:"in case",pos:"phrase",def:"ehtimol deb, agar bo'lsa",ex:"Take an umbrella in case it rains."},
  {word:"otherwise",pos:"adv",def:"aks holda, bo'lmasa",ex:"Study hard — otherwise you'll fail the exam."},
  {word:"regret",pos:"v/n",def:"afsuslanmoq / afsus",ex:"I would regret it if I didn't try."},
  {word:"risk",pos:"n/v",def:"xavf / xavf ostiga qo'ymoq",ex:"If you don't exercise, you risk health problems."},
  {word:"deal",pos:"v",def:"hal qilmoq, muomala qilmoq",ex:"How would you deal with the problem if it happened?"},
  {word:"warn",pos:"v",def:"ogohlantirmoq",ex:"I'm warning you — if you don't stop, there'll be trouble."},
  {word:"guarantee",pos:"v/n",def:"kafolatlamoq / kafolat",ex:"Hard work doesn't guarantee success, but it helps."},
  {word:"outcome",pos:"n",def:"natija, oqibat",ex:"The outcome depends on the decisions we make now."},
  {word:"realistic",pos:"adj",def:"realistik, haqiqatga yaqin",ex:"Is it realistic to expect a pay rise this year?"},
  {word:"likely",pos:"adj",def:"ehtimoliy",ex:"If you practise daily, you're likely to improve fast."},
  {word:"unlikely",pos:"adj",def:"ehtimoli kam",ex:"It's unlikely that prices will fall this year."},
  {word:"achieve",pos:"v",def:"erishmoq",ex:"If you set goals, you'll achieve more."},
  {word:"fail",pos:"v",def:"muvaffaqiyatsiz bo'lmoq",ex:"You'll fail if you don't revise."},
  {word:"pass",pos:"v",def:"o'tmoq, topshirmoq (imtihon)",ex:"If I study hard enough, I'll pass."},
  {word:"afford",pos:"v",def:"qodir bo'lmoq (moliyaviy)",ex:"If I earned more, I could afford a better flat."},
  {word:"choose",pos:"v",def:"tanlash",ex:"What would you choose if you could live anywhere?"},
  {word:"escape",pos:"v",def:"qochib ketmoq, qutulmoq",ex:"I would escape to a quiet island if I could."},
  {word:"explore",pos:"v",def:"o'rganib chiqmoq, kashf etmoq",ex:"If I had more time, I'd explore the whole country."},
  {word:"solve",pos:"v",def:"hal qilmoq, yechmoq",ex:"If we work together, we'll solve this faster."},
  {word:"prevent",pos:"v",def:"oldini olmoq, to'xtatmoq",ex:"Eating well can prevent many illnesses."},
  {word:"accept",pos:"v",def:"qabul qilmoq, rozi bo'lmoq",ex:"Would you accept the job if they offered it?"},
],
speaking:["Agar 1 million dollar bo'lganingizda nima qilardingiz? (Type 2)","Ertaga havo yaxshi bo'lsa nima qilasiz? (Type 1)","Hayotingizda qanday qoida doim ishlaydi? (Zero)"],
modelAnswer:"If I had one million dollars, I would buy a big house for my family. I would also travel around the world. If I have enough money, I will help poor people. If you heat ice, it melts. If it rains tomorrow, I will stay at home and read books. If I were a millionaire, I would start my own business.",
aiPrompt:"Expert English teacher for Uzbek B1 students. Topic: Conditionals (Zero, Type 1, Type 2). Explain in Uzbek. Key: Zero=always true facts, Type 1=real/possible future conditions, Type 2=unreal/imaginary situations. Common mistake: using would in if-clause. Practice with real-life scenarios students can relate to."
},

{
id:11, month:3, week:"9–10-hafta", level:"B1+", duration:"90 min", icon:"🔗",
title:"Linking Words — Contrast", uzbekTitle:"Bog'lovchilar: Ziddiyat",
color:"teal",
objectives:[
  "Ziddiyat bildiruvchi bog'lovchilarni o'rganish",
  "however, although, despite, in spite of, whereas, even though farqini bilish",
  "Ularni gapda to'g'ri pozitsiyada ishlatish",
  "Yozma va og'zaki nutqni boyitish"
],
theory:`
<div class="theory-intro">
  <strong>Linking words</strong> (bog'lovchilar) — gaplarni mantiqan bog'lab, fikrlarni ravon ifodalashga yordam beradi. B1 darajasida contrast (ziddiyat) bog'lovchilarini bilish juda muhim — bular yozishni va gaprishni yanada professional ko'rsatadi.
</div>
<div class="section-label">⚖️ Ziddiyat bog'lovchilari</div>
<table class="structure-table">
  <tr><th>Bog'lovchi</th><th>Keyin nima keladi?</th><th>Misol</th></tr>
  <tr><td>however</td><td>Yangi gap (vergul bilan boshlanadi)</td><td>It was raining. However, we went out.</td></tr>
  <tr><td>although / even though</td><td>Subject + Verb (to'liq gap)</td><td>Although it was cold, he swam.</td></tr>
  <tr><td>though</td><td>Subject + Verb (informal, oxirda ham)</td><td>It was cold, though.</td></tr>
  <tr><td>despite / in spite of</td><td>Noun / -ing (gap emas!)</td><td>Despite the rain, we went out.</td></tr>
  <tr><td>whereas / while</td><td>Subject + Verb (ikki teng fikr)</td><td>He is tall whereas his sister is short.</td></tr>
  <tr><td>but</td><td>Birlashtirib (coord.)</td><td>I'm tired but I need to finish.</td></tr>
  <tr><td>yet (conj.)</td><td>Rasmiy, however kabi</td><td>She tried hard, yet she failed.</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>despite / in spite of + ing yoki noun</strong> — to'liq gap bo'lmaydi!<br>
  ✅ Despite feeling tired, she continued.<br>
  ✅ Despite the bad weather, we had fun.<br>
  ❌ Despite she was tired, she continued. → Although she was tired...<br><br>
  <strong>although / even though + to'liq gap (S + V)</strong><br>
  ✅ Although she was tired, she continued.<br>
  ❌ Although the tiredness, she continued. → Despite the tiredness...</div>
</div>
`,
commonMistakes:[
  {mistake:"Despite she was tired, she continued.", correction:"Despite being tired, she continued.", explanation:"Despite never takes a full clause; it always needs a noun or -ing form."},
  {mistake:"Although the rain, we went outside.", correction:"Although it was raining, we went outside. / Despite the rain, we went outside.", explanation:"Although must be followed by a full clause (S+V), not a noun. For nouns, use despite."},
  {mistake:"I was tired. However I went to the gym.", correction:"I was tired. However, I went to the gym.", explanation:"However at the start of a sentence must be followed by a comma."}
],
tips:[
  "Use 'although/even though + full clause' and 'despite/in spite of + noun/-ing' — this is the most important distinction.",
  "Start a new sentence with 'However,' (comma after it) — don't connect it with a comma to the previous sentence.",
  "'Whereas' and 'while' compare two equal, contrasting ideas in the same sentence."
],
formulas:[
  {label:"Contrast — Full Clause", text:"Although / Even though + Subject + Verb, + Main Clause"},
  {label:"Contrast — Noun/-ing", text:"Despite / In spite of + Noun / Gerund (-ing), + Main Clause"},
  {label:"Contrast — New Sentence", text:"Sentence. However, / Nevertheless, + New Sentence (contrast)"}
],
dialogues:[
  {speaker:"A", text:"I didn't enjoy the film, even though the reviews were great."},
  {speaker:"B", text:"Really? I loved it. However, I agree the ending was weak."},
  {speaker:"A", text:"Whereas I prefer action movies, my wife loves romantic comedies."},
  {speaker:"B", text:"Same here! In spite of that, we always watch together."},
  {speaker:"A", text:"Despite having different tastes, we find something we both like."}
],
writingPrompts:[
  "Write a paragraph comparing city life and village life using at least three contrast linking words.",
  "Describe a difficult decision you made. Use 'although', 'despite', and 'however' to explain the opposing factors."
],
examples:[
  {en:"Although the film got bad reviews, it was a huge box office success.", uz:"Film yomon baho olgan bo'lsa ham, kino kassasida katta muvaffaqiyat qozondi.", note:"although + to'liq gap"},
  {en:"Despite living abroad for ten years, she still speaks perfect Uzbek.", uz:"O'n yil chet elda yashagani bilan, u hali ham mukammal o'zbek tilida gapiradi.", note:"despite + -ing"},
  {en:"I enjoyed the trip. However, it was very expensive.", uz:"Sayohatdan mamnun bo'ldim. Biroq u juda qimmat tushdi.", note:"however — yangi gap, vergul bilan"},
  {en:"He works very hard, yet he never seems to succeed.", uz:"U juda qattiq ishlaydi, biroq u hech qachon muvaffaqiyat qozona olmaydi.", note:"yet — rasmiy yet"},
  {en:"Whereas my brother loves sports, I prefer reading books.", uz:"Akam sportni yaxshi ko'rsa ham, men kitob o'qishni afzal ko'raman.", note:"whereas — ikki teng ziddiyat"},
  {en:"In spite of the heavy traffic, we arrived on time.", uz:"Og'ir tiqilinchga qaramay, biz o'z vaqtida yetib keldik.", note:"in spite of + noun"},
  {en:"Even though she had studied for months, she failed the exam.", uz:"Oylar davomida o'qigan bo'lsa ham, u imtihondan o'ta olmadi.", note:"even though — kuchliroq ziddiyat"},
],
exercises:[
  {
    title:"Bo'sh joyni to'ldiring",
    desc:"Kontekstga mos bog'lovchini yozing.",
    questions:[
      {q:"___ the cold weather, he went jogging. [despite/although]", a:"Despite"},
      {q:"She was nervous. ___, she gave an excellent presentation. [however/although]", a:"However"},
      {q:"___ I was tired, I couldn't sleep. [despite/although]", a:"Although"},
      {q:"He earned a lot, ___ he spent everything. [yet/despite]", a:"yet"},
      {q:"___ being expensive, the restaurant is always full. [despite/although]", a:"Despite"},
    ]
  },
  {
    title:"Qaysi bog'lovchi?",
    desc:"Har bir gapdagi xatoni tuzating.",
    questions:[
      {q:"Despite she was ill, she went to work. → ___ she was ill, she went to work.", a:"Although / Even though"},
      {q:"I was tired. However I continued. → I was tired. ___, I continued.", a:"However"},
      {q:"He loves sports whereas his brother hates them → not a mistake (correct). Write ___ if correct.", a:"correct"},
      {q:"In spite of the rain was heavy, we went out. → ___ the heavy rain, we went out.", a:"In spite of"},
      {q:"I like tea but my sister likes coffee. → I like tea, ___ my sister likes coffee.", a:"whereas / while"},
    ]
  }
],
quiz:[
  {q:"'Despite' dan keyin nima keladi?",opts:["To'liq gap (S+V)","Noun yoki -ing","Yangi gap, vergul bilan","Faqat noun"],a:1},
  {q:"'Although' dan keyin nima keladi?",opts:["Noun yoki -ing","To'liq gap (S+V)","Yangi gap","Faqat adjective"],a:1},
  {q:"'However' qayerdan boshlanadi?",opts:["Gapning o'rtasida","Yangi gap boshida, vergul bilan","Gapning oxirida","Fe'ldan keyin"],a:1},
  {q:"Qaysi gap to'g'ri?",opts:["Despite she was late, she came","Despite being late, she came","Despite of she was late","Despite of the late"],a:1},
  {q:"'Whereas' qanday ishlatiladi?",opts:["Ikki teng, ziddiyatli fikrni birlashtiradi","Sababni bildiradi","Natijani bildiradi","Qo'shimcha ma'lumot beradi"],a:0},
  {q:"'Despite + -ing' qanday tarjima qilinadi?",opts:["...bo'lgani uchun","...bo'lishiga qaramay","...bo'lsa ham","...bo'lganda"],a:1},
  {q:"'Even though' va 'although' farqi?",opts:["Farqi yo'q, lekin even though kuchliroq","Even though faqat rasmiy","Although faqat informal","Even though ziddiyat bildirmaydi"],a:0},
  {q:"'But' va 'however' farqi qanday?",opts:["Farqi yo'q","But ikki gapni birlashtiradi, however yangi gap boshlaydi","But faqat rasmiy","However faqat yozma nutqda"],a:1},
],
vocabulary:[
  {word:"contrast",pos:"n/v",def:"ziddiyat, farq",ex:"In contrast, the second candidate was very experienced."},
  {word:"despite",pos:"prep",def:"qaramay, bo'lsada",ex:"Despite everything, they managed to finish."},
  {word:"whereas",pos:"conj",def:"holbuki, esa (ziddiyat)",ex:"I like tea, whereas she prefers coffee."},
  {word:"nevertheless",pos:"adv",def:"shunga qaramay, baribir",ex:"It was a risk. Nevertheless, we decided to go ahead."},
  {word:"on the other hand",pos:"phrase",def:"boshqa tomondan",ex:"It's cheap. On the other hand, the quality is poor."},
  {word:"in contrast",pos:"phrase",def:"aksincha, farq qilib",ex:"He is very talkative. In contrast, she is quiet."},
  {word:"alternative",pos:"n/adj",def:"muqobil / boshqa yo'l",ex:"There must be an alternative to this expensive option."},
  {word:"advantage",pos:"n",def:"afzallik, foyda",ex:"One advantage of living in a city is better transport."},
  {word:"disadvantage",pos:"n",def:"kamchilik, nuqson",ex:"The main disadvantage is the high cost."},
  {word:"however",pos:"adv",def:"biroq, ammo (yangi gap)",ex:"I wanted to go. However, I was too tired."},
  {word:"although",pos:"conj",def:"garchi ... bo'lsa ham",ex:"Although she was nervous, she gave a great speech."},
  {word:"even though",pos:"conj",def:"hatto ... bo'lsa ham (kuchliroq)",ex:"Even though it was freezing, he went swimming."},
  {word:"in spite of",pos:"phrase",def:"... ga qaramay (+ noun/-ing)",ex:"In spite of the noise, I fell asleep."},
  {word:"yet",pos:"conj",def:"biroq, ammo (rasmiy)",ex:"She trained hard for months, yet she lost."},
  {word:"still",pos:"adv",def:"hali ham, baribir",ex:"It's expensive, but I still want to buy it."},
  {word:"though",pos:"conj/adv",def:"garchi / ammo (oxirda)",ex:"I liked the film. It was a bit long, though."},
  {word:"while",pos:"conj",def:"esa, holbuki (ziddiyat uchun ham)",ex:"He is sporty while his wife prefers reading."},
  {word:"admit",pos:"v",def:"tan olmoq",ex:"I must admit I was wrong, even though I hate saying it."},
  {word:"criticise",pos:"v",def:"tanqid qilmoq",ex:"Despite being criticised, she continued her work."},
  {word:"cope",pos:"v",def:"dosh bermoq, uddasidan chiqmoq",ex:"Despite the difficulties, they coped remarkably well."},
  {word:"overcome",pos:"v",def:"engib o'tmoq, yengmoq",ex:"She overcame her fear despite having many doubts."},
  {word:"determine",pos:"v",def:"aniqlamoq, qat'iy qaror qilmoq",ex:"Although it was tough, she was determined to finish."},
  {word:"succeed",pos:"v",def:"muvaffaqiyatga erishmoq",ex:"Despite all odds, he succeeded."},
  {word:"impressive",pos:"adj",def:"ta'sirchan, hayratlanarli",ex:"The results were impressive, despite limited resources."},
  {word:"controversial",pos:"adj",def:"bahsli, munozarali",ex:"Despite being controversial, the film won awards."},
  {word:"unexpected",pos:"adj",def:"kutilmagan",ex:"The outcome was unexpected, even though we prepared."},
  {word:"outcome",pos:"n",def:"natija, yakuniy holat",ex:"The outcome was positive, despite a slow start."},
  {word:"limitation",pos:"n",def:"cheklov, to'siq",ex:"Despite the limitations, the project was a success."},
  {word:"sacrifice",pos:"n/v",def:"qurbon bermoq, ko'nmoq",ex:"Although it required sacrifice, the result was worth it."},
  {word:"obstacle",pos:"n",def:"to'siq, qiyinlik",ex:"In spite of obstacles, she never gave up."},
],
speaking:["Shahar va qishloq hayotini solishtiring (whereas, however ishlatib)","Bir qarorni yaxshi va yomon tomoni borligini gapiring (although, despite)","Sevimli mavsumingizni tasvirlang — bir vaqtning o'zida yaxshi va yomon tomonlarini (while, whereas ishlatib)"],
modelAnswer:"City life is very different from village life. In the city, there are many opportunities for education and work, whereas in the village, life is quieter and simpler. Although the city has more entertainment options, the air quality is worse. On the other hand, the village has fresh air and beautiful nature. However, it is difficult to find good jobs there.",
aiPrompt:"Expert English teacher for Uzbek B1+ students. Topic: Contrast linking words. Explain in Uzbek. Key: although/even though + clause, despite/in spite of + noun/-ing, however (new sentence), whereas (comparison). Common mistake: despite + full clause. Give practice with real examples."
},

{
id:12, month:3, week:"10-hafta", level:"B1+", duration:"90 min", icon:"⚡",
title:"Linking Words — Cause & Effect", uzbekTitle:"Sabab va Natija Bog'lovchilari",
color:"teal",
objectives:[
  "Sabab bildiruvchi bog'lovchilarni o'rganish",
  "Natija bildiruvchi bog'lovchilarni o'rganish",
  "Qo'shimcha ma'lumot bog'lovchilarini o'rganish",
  "Barcha bog'lovchilarni birgalikda ishlatish"
],
theory:`
<div class="theory-intro">
  Linking words nutqni mantiqan tuzilishiga yordam beradi. Sabab (why?), natija (what happened?), qo'shimcha (also?) — bularni bog'lovchilar orqali ifodalash ingliz tilini professional qiladi.
</div>
<div class="section-label">🔴 Sabab (Cause) bog'lovchilari</div>
<table class="structure-table">
  <tr><th>Bog'lovchi</th><th>Keyin nima?</th><th>Misol</th></tr>
  <tr><td>because</td><td>S + V (to'liq gap)</td><td>I left early because I was tired.</td></tr>
  <tr><td>because of</td><td>Noun / -ing</td><td>I left because of the traffic.</td></tr>
  <tr><td>due to</td><td>Noun (rasmiy)</td><td>Cancelled due to bad weather.</td></tr>
  <tr><td>since / as</td><td>S + V (sabab, ma'lum)</td><td>Since it was raining, we stayed in.</td></tr>
  <tr><td>owing to</td><td>Noun (juda rasmiy)</td><td>Owing to delays, the flight was late.</td></tr>
</table>
<div class="section-label">🟢 Natija (Effect) bog'lovchilari</div>
<table class="structure-table">
  <tr><th>Bog'lovchi</th><th>Ishlatilishi</th><th>Misol</th></tr>
  <tr><td>therefore</td><td>Yangi gap (rasmiy)</td><td>I was ill. Therefore, I couldn't come.</td></tr>
  <tr><td>consequently</td><td>Yangi gap (rasmiy)</td><td>He didn't study. Consequently, he failed.</td></tr>
  <tr><td>as a result</td><td>Yangi gap</td><td>She worked hard. As a result, she got promoted.</td></tr>
  <tr><td>so</td><td>Gapda (informal)</td><td>It was raining, so we stayed in.</td></tr>
  <tr><td>thus</td><td>Yangi gap (juda rasmiy)</td><td>The data was incomplete, thus unreliable.</td></tr>
</table>
<div class="section-label">🔵 Qo'shimcha (Addition) bog'lovchilari</div>
<table class="structure-table">
  <tr><th>Bog'lovchi</th><th>Misol</th></tr>
  <tr><td>furthermore / moreover</td><td>Furthermore, the cost was too high.</td></tr>
  <tr><td>in addition (to)</td><td>In addition to the salary, we offer benefits.</td></tr>
  <tr><td>besides</td><td>Besides, it's too far to walk.</td></tr>
  <tr><td>not only... but also</td><td>Not only is she smart, but she's also kind.</td></tr>
  <tr><td>what's more</td><td>It's fast. What's more, it's affordable.</td></tr>
</table>
`,
commonMistakes:[
  {mistake:"I left because of I was tired.", correction:"I left because I was tired. / I left because of the tiredness.", explanation:"Because is followed by a full clause (S+V); because of is followed by a noun or -ing."},
  {mistake:"It was raining. Therefore we stayed home.", correction:"It was raining. Therefore, we stayed home.", explanation:"Therefore at the start of a sentence needs a comma after it (formal style)."},
  {mistake:"Due to the weather was bad, the flight was delayed.", correction:"Due to the bad weather, the flight was delayed. / Because the weather was bad, the flight was delayed.", explanation:"Due to is followed by a noun, not a full clause. Use 'because' + clause instead."}
],
tips:[
  "Use 'because + clause' and 'because of + noun' — the most common exam mistake.",
  "For formal writing, prefer 'therefore', 'consequently', and 'due to' over 'so' and 'because'.",
  "'Not only...but also' inverts the subject and auxiliary: Not only did she win, but she also broke records."
],
formulas:[
  {label:"Cause — Clause", text:"Because / Since / As + Subject + Verb, + Result Clause"},
  {label:"Cause — Noun", text:"Because of / Due to / Owing to + Noun / Gerund, + Result"},
  {label:"Effect/Result", text:"Cause. Therefore / Consequently / As a result, + Effect"}
],
dialogues:[
  {speaker:"A", text:"Why didn't you come to the party last night?"},
  {speaker:"B", text:"I didn't go because I was exhausted. I'd been working all day."},
  {speaker:"A", text:"Due to the overtime, I suppose?"},
  {speaker:"B", text:"Exactly. Consequently, I couldn't even keep my eyes open."},
  {speaker:"A", text:"As a result of the project deadline, I've been stressed too."}
],
writingPrompts:[
  "Write a short essay explaining the causes and effects of global warming. Use at least three cause/effect linking words.",
  "Describe a time when a small decision led to a big result. Use 'because of', 'therefore', and 'as a result'."
],
examples:[
  {en:"The project failed because of poor planning.", uz:"Loyiha yomon rejalashtiruv tufayli muvaffaqiyatsiz yakunlandi.", note:"because of + noun"},
  {en:"Since everyone agreed, we moved forward with the plan.", uz:"Hamma rozi bo'lganligi uchun, biz reja bo'yicha oldinga harakat qildik.", note:"since — sabab (ma'lum)"},
  {en:"She missed the train. As a result, she was two hours late.", uz:"U poezdga ulgura olmadi. Natijada, u ikki soat kechikdi.", note:"as a result — natija"},
  {en:"He didn't sleep well. Therefore, he felt tired all day.", uz:"U yaxshi uxlamadi. Shuning uchun, u kun bo'yi charchagan his qildi.", note:"therefore — rasmiy natija"},
  {en:"The event was cancelled due to heavy snowfall.", uz:"Tadbir kuchli qor yog'ishi tufayli bekor qilindi.", note:"due to + noun — rasmiy"},
  {en:"Not only did she pass the exam, but she also got the highest score.", uz:"U nafaqat imtihondan o'tdi, balki eng yuqori ball ham oldi.", note:"not only...but also — inverted word order!"},
  {en:"Furthermore, the company offered free training to employees.", uz:"Bundan tashqari, kompaniya xodimlarga bepul trening taklif qildi.", note:"furthermore — qo'shimcha (rasmiy)"},
],
exercises:[
  {
    title:"To'g'ri bog'lovchini tanlang",
    desc:"Kontekstga mos bog'lovchini yozing.",
    questions:[
      {q:"I cancelled the meeting ___ a family emergency. [because/because of]", a:"because of"},
      {q:"She worked hard. ___, she got promoted. [Therefore/Although]", a:"Therefore"},
      {q:"___ the restaurant was expensive, the food was excellent. [Despite/Because]", a:"Despite"},
      {q:"___ the snow, the match was cancelled. [Due to/Because]", a:"Due to"},
      {q:"The results were poor. ___, more training is needed. [However/Consequently]", a:"Consequently"},
    ]
  },
  {
    title:"Sabab yoki natija?",
    desc:"Gaplarni sabab-natija bog'lovchilari bilan to'ldiring.",
    questions:[
      {q:"He missed the bus. ___, he was late for work. [Therefore/However]", a:"Therefore"},
      {q:"The match was cancelled ___ heavy rain. [because/because of]", a:"because of"},
      {q:"___ she studied hard, she passed easily. [Because/Despite]", a:"Because"},
      {q:"The company lost money. ___, it closed down. [Consequently/However]", a:"Consequently"},
      {q:"___ the price was high, many people bought it. [Although/Because]", a:"Although"},
    ]
  }
],
quiz:[
  {q:"'because of' dan keyin nima keladi?",opts:["To'liq gap","Noun yoki -ing","Yangi gap","Adjective"],a:1},
  {q:"Rasmiy natija bildiruvchi bog'lovchi:",opts:["so","and","therefore","but"],a:2},
  {q:"'furthermore' nima ma'noni bildiradi?",opts:["Ziddiyat","Qo'shimcha ma'lumot","Sabab","Natija"],a:1},
  {q:"'Not only did she win, but she also broke the record.' — Bu qanday?",opts:["Oddiy qo'shimcha","Not only...but also — emphatic addition","Ziddiyat","Sabab"],a:1},
  {q:"'due to' qachon ishlatiladi?",opts:["Informal gaplarda","Rasmiy gaplarda, noun + sabab","Natija bildirish uchun","Ziddiyat uchun"],a:1},
  {q:"'since' bilan qaysi so'z o'xshash?",opts:["but","however","because","so"],a:2},
  {q:"'so' va 'therefore' farqi?",opts:["Farqi yo'q","so informal, therefore formal","so formal, therefore informal","so faqat yozma nutqda"],a:1},
  {q:"'consequently' ma'nosi:",opts:["Bundan tashqari","Natijada, shuning uchun","Qaramasdan","Aksincha"],a:1},
],
vocabulary:[
  {word:"consequently",pos:"adv",def:"natijada, shuning uchun",ex:"He ignored the advice. Consequently, the project failed."},
  {word:"furthermore",pos:"adv",def:"bundan tashqari, qolaversa",ex:"The plan is expensive. Furthermore, it's risky."},
  {word:"owing to",pos:"prep",def:"... tufayli, ... sababli (rasmiy)",ex:"Owing to staff shortages, service was slow."},
  {word:"as a result",pos:"phrase",def:"natijada",ex:"She trained every day. As a result, she won the competition."},
  {word:"therefore",pos:"adv",def:"shuning uchun, demak",ex:"I was tired; therefore, I went to bed early."},
  {word:"because",pos:"conj",def:"chunki",ex:"I stayed home because it was raining."},
  {word:"because of",pos:"phrase",def:"... sababli (+ noun)",ex:"I stayed home because of the rain."},
  {word:"since",pos:"conj",def:"chunki (sabab), ... dan beri",ex:"Since you're here, you can help me."},
  {word:"as",pos:"conj",def:"chunki, bo'lgani uchun",ex:"As it was getting late, we left."},
  {word:"due to",pos:"phrase",def:"... tufayli (rasmiy)",ex:"The flight was delayed due to bad weather."},
  {word:"lead to",pos:"phrase",def:"olib kelmoq, sabab bo'lmoq",ex:"Too much stress can lead to health problems."},
  {word:"result in",pos:"phrase",def:"natija bermoq",ex:"Hard work often results in success."},
  {word:"cause",pos:"v/n",def:"sabab bo'lmoq / sabab",ex:"The storm caused significant damage to the roof."},
  {word:"affect",pos:"v",def:"ta'sir qilmoq",ex:"Lack of sleep affects your concentration."},
  {word:"influence",pos:"v/n",def:"ta'sir etmoq / ta'sir",ex:"Social media influences our decisions."},
  {word:"contribute to",pos:"phrase",def:"hissa qo'shmoq, sababchi bo'lmoq",ex:"Poor diet contributes to many illnesses."},
  {word:"trigger",pos:"v",def:"boshlashga sabab bo'lmoq, qo'zg'atmoq",ex:"The news triggered a strong reaction."},
  {word:"so",pos:"conj",def:"shuning uchun (informal)",ex:"I was hungry, so I made a sandwich."},
  {word:"thus",pos:"adv",def:"shu tarzda, natijada (rasmiy)",ex:"Prices rose; thus many people cut back."},
  {word:"hence",pos:"adv",def:"shu sababdan (juda rasmiy)",ex:"He missed the deadline; hence the penalty."},
  {word:"moreover",pos:"adv",def:"bundan tashqari, ustiga ustak",ex:"The food was excellent. Moreover, the price was low."},
  {word:"in addition",pos:"phrase",def:"qo'shimcha ravishda",ex:"In addition, we offer free delivery."},
  {word:"besides",pos:"adv/prep",def:"bundan tashqari / ... dan tashqari",ex:"I don't want to go out. Besides, it's raining."},
  {word:"not only...but also",pos:"phrase",def:"nafaqat... balki ham",ex:"She is not only smart but also very hardworking."},
  {word:"respond",pos:"v",def:"javob bermoq, munosabat bildirmoq",ex:"How did the management respond to the crisis?"},
  {word:"resolve",pos:"v",def:"hal qilmoq, bartaraf etmoq",ex:"The issue was resolved quickly as a result of teamwork."},
  {word:"reduce",pos:"v",def:"kamaytirmoq",ex:"Exercise reduces the risk of heart disease."},
  {word:"increase",pos:"v",def:"oshirmoq, ko'paytirmoq",ex:"The policy increased prices significantly."},
  {word:"impact",pos:"n/v",def:"ta'sir / ta'sir qilmoq",ex:"Social media has a huge impact on young people."},
  {word:"factor",pos:"n",def:"omil, sabab",ex:"Many factors contribute to climate change."},
],
speaking:["Biror muammoni va uning sababini gapiring (because, due to)","Biror qarorning natijasini tushuntiring (therefore, as a result)","Kechagi kundagi uchta muhim voqeani sabab-natija bog'lovchilari bilan ayting (since, consequently)"],
modelAnswer:"Traffic congestion is a serious problem in my city. This happens because there are too many cars on the roads. As a result, people spend hours in traffic every day. The government is building new roads, therefore the situation will improve. Since more people are moving to the city, the problem is getting worse.",
aiPrompt:"Expert English teacher for Uzbek B1+ students. Topic: Cause/Effect/Addition linking words. Explain in Uzbek. Focus: because vs because of (clause vs noun), so vs therefore (informal vs formal), furthermore/moreover/in addition (addition). Practice with essay-style sentences."
},

{
id:13, month:3, week:"11-hafta", level:"B1+", duration:"90 min", icon:"💬",
title:"Reported Speech", uzbekTitle:"Bilvosita Nutq",
color:"teal",
objectives:[
  "Reported Speech ni qachon va nima uchun ishlatishni tushunish",
  "Backshift qoidasini to'liq o'rganish (Present→Past, will→would)",
  "Reporting verbs bilan turli ma'nolarni ifodalash",
  "So'roq va buyruqlarni Reported Speech ga o'tkazish"
],
theory:`
<div class="theory-intro">
  <strong>Reported Speech</strong> (bilvosita nutq) — boshqa birovning so'zlarini aynan takrorlamasdan, o'z tilimizda yetkazish usuli. "He said, 'I am tired'" → "He said he was tired." Bu grammatikada <strong>backshift</strong> (zamon orqaga surish) muhim.
</div>
<div class="section-label">📐 Backshift qoidasi — Zamonlar orqaga suriladi</div>
<table class="structure-table">
  <tr><th>Direct (asl nutq)</th><th>Reported (bilvosita)</th><th>Misol</th></tr>
  <tr><td>Present Simple</td><td>→ Past Simple</td><td>"I work here." → He said he worked there.</td></tr>
  <tr><td>Present Continuous</td><td>→ Past Continuous</td><td>"I am leaving." → She said she was leaving.</td></tr>
  <tr><td>Past Simple</td><td>→ Past Perfect</td><td>"I saw it." → He said he had seen it.</td></tr>
  <tr><td>Present Perfect</td><td>→ Past Perfect</td><td>"I have finished." → She said she had finished.</td></tr>
  <tr><td>will</td><td>→ would</td><td>"I will call." → He said he would call.</td></tr>
  <tr><td>can</td><td>→ could</td><td>"I can help." → She said she could help.</td></tr>
  <tr><td>must</td><td>→ had to</td><td>"I must go." → He said he had to go.</td></tr>
</table>
<div class="section-label">📢 Reporting verbs</div>
<table class="structure-table">
  <tr><th>Verb</th><th>Keyin nima?</th><th>Misol</th></tr>
  <tr><td>say</td><td>that + clause</td><td>She said (that) she was tired.</td></tr>
  <tr><td>tell + person</td><td>that + clause</td><td>He told me he would be late.</td></tr>
  <tr><td>ask</td><td>if/whether + clause</td><td>She asked if I was ready.</td></tr>
  <tr><td>suggest</td><td>-ing / that S + should</td><td>He suggested going by taxi.</td></tr>
  <tr><td>advise</td><td>object + to + V</td><td>She advised me to rest.</td></tr>
  <tr><td>warn</td><td>object + not to + V</td><td>He warned us not to swim there.</td></tr>
  <tr><td>promise</td><td>to + V / that</td><td>She promised to come early.</td></tr>
  <tr><td>refuse</td><td>to + V</td><td>He refused to answer.</td></tr>
</table>
<div class="section-label">❓ So'roqlarni Reported Speech ga o'tkazish</div>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text">So'roqni bilvositaga o'tkazganda: <strong>so'roq tartibi o'zgaradi (SVO bo'ladi, yordamchi fe'l olib tashlanadi)</strong><br>
  ✅ "Where do you live?" → She asked where I lived. (did olib tashlandi, so'roq tartibi yo'q)<br>
  ✅ "Are you happy?" → He asked if I was happy. (are olib tashlandi, if qo'shildi)<br>
  ❌ She asked where did I live. (xato — did olib tashlanmadi)</div>
</div>
`,
commonMistakes:[
  {mistake:"He said he is tired.", correction:"He said he was tired.", explanation:"When the reporting verb is past (said), the tense must backshift: present → past."},
  {mistake:"She asked where did I live.", correction:"She asked where I lived.", explanation:"In reported questions, the word order becomes subject + verb (no auxiliary inversion)."},
  {mistake:"He told that he was busy.", correction:"He said that he was busy. / He told me that he was busy.", explanation:"Tell requires an object (tell someone). Say does not need an object."}
],
tips:[
  "After a past reporting verb (said/told), always shift the tense back one step.",
  "Reported questions use normal SVO order — no 'did', no question mark.",
  "Commands become 'told/asked + object + to + verb' or 'not to + verb' for negatives."
],
formulas:[
  {label:"Statement", text:'Subject + said/told (object) + (that) + Subject + backshifted verb + ...'},
  {label:"Question (Yes/No)", text:"Subject + asked + (object) + if/whether + Subject + verb (SVO order)"},
  {label:"Question (Wh-)", text:"Subject + asked + (object) + wh-word + Subject + verb (SVO order)"},
  {label:"Command", text:"Subject + told/ordered/asked + object + (not) to + base verb"}
],
dialogues:[
  {speaker:"A", text:"What did he say about the meeting?"},
  {speaker:"B", text:"He said that he would be ten minutes late."},
  {speaker:"A", text:"Did he explain why?"},
  {speaker:"B", text:"Yes, he said the traffic had been terrible. He also asked if we could start without him."},
  {speaker:"A", text:"I told him we would wait. I also warned him not to be late next time!"}
],
writingPrompts:[
  "Write a news report about a press conference with a famous person. Use reported speech to convey what they said.",
  "Recall a conversation you had yesterday and rewrite it entirely in reported speech."
],
examples:[
  {en:"'I love this city.' → He said he loved that city.", uz:"'Men bu shaharni yaxshi ko'raman.' → U o'sha shaharni yaxshi ko'rishini aytdi.", note:"love→loved, this→that (backshift)"},
  {en:"'I will help you.' → She said she would help me.", uz:"'Men sizga yordam beraman.' → U menga yordam berishini aytdi.", note:"will→would (backshift)"},
  {en:"'Have you finished?' → She asked if I had finished.", uz:"'Tugatdingizmi?' → U tugatganim-yo'qligimni so'radi.", note:"have→had, so'roq→if"},
  {en:"'Don't open the window.' → He told me not to open the window.", uz:"'Derazani ochmang.' → U menga derazani ochmasligimni aytdi.", note:"Buyruq inkor → not to + V"},
  {en:"'I'm studying medicine.' → She said she was studying medicine.", uz:"'Men tibbiyot o'qiyapman.' → U tibbiyot o'qiyotganini aytdi.", note:"am studying→was studying"},
  {en:"'We must leave immediately.' → They said they had to leave immediately.", uz:"'Biz darhol ketishimiz kerak.' → Ular darhol ketishlari zarurligini aytdi.", note:"must→had to"},
  {en:"He warned us not to touch the equipment.", uz:"U bizga uskunaga tegmasligimizni ogohlantirdi.", note:"warn + object + not to + V"},
],
exercises:[
  {
    title:"Direct → Reported Speech",
    desc:"Gapni Reported Speech ga o'tkazing.",
    questions:[
      {q:"'I work in London.' → He said he ___ in London.", a:"worked"},
      {q:"'I will be there at 5.' → She said she ___ there at 5.", a:"would be"},
      {q:"'Have you seen this film?' → He asked if I ___ that film.", a:"had seen"},
      {q:"'You must rest.' → The doctor told me I ___ rest.", a:"had to"},
      {q:"'Don't smoke here.' → She told us not ___ there.", a:"to smoke"},
    ]
  },
  {
    title:"Reported Speech — So'roq va Buyruq",
    desc:"Quyidagi gaplarni bilvositaga o'tkazing.",
    questions:[
      {q:"'Are you happy?' → She asked if I ___ happy.", a:"was"},
      {q:"'Where do you live?' → He asked where I ___.", a:"lived"},
      {q:"'Close the door!' → She ordered me ___ the door.", a:"to close"},
      {q:"'Don't be late!' → He warned us ___ be late.", a:"not to"},
      {q:"'I have finished my work.' → She said she ___ her work.", a:"had finished"},
    ]
  }
],
quiz:[
  {q:"Direct: 'I can swim.' → Reported: She said she ___ swim.",opts:["can","could","would","might"],a:1},
  {q:"Reported Speech da so'roq qanday o'zgaradi?",opts:["So'roq tartibi saqlanadi","So'roq tartib to'g'ridan-to'g'ri gap tartibiga o'tadi","Yordamchi fe'l saqlanadi","O'zgarmaydi"],a:1},
  {q:"'say' va 'tell' farqi:",opts:["Farq yo'q","tell + object kerak (tell me), say + object shart emas","say + object kerak, tell emas","Ikkalasi bir xil"],a:1},
  {q:"'I am tired.' → She said she ___ tired.",opts:["is","has been","was","were"],a:2},
  {q:"Backshift: 'will' → ?",opts:["shall","would","could","should"],a:1},
  {q:"Buyruqni Reported ga o'tkazish:",opts:["say + to V","told + object + to V","ask + that + clause","say + that + V"],a:1},
  {q:"'this' Reported da qaysiga o'zgaradi?",opts:["that","these","here","it"],a:0},
  {q:"'now' Reported da qaysiga o'zgaradi?",opts:["then","now","today","soon"],a:0},
],
vocabulary:[
  {word:"claim",pos:"v",def:"da'vo qilmoq, ta'kidlamoq",ex:"He claimed he had never seen her before."},
  {word:"deny",pos:"v",def:"inkor qilmoq, rad etmoq",ex:"She denied taking the money."},
  {word:"confirm",pos:"v",def:"tasdiqlash",ex:"He confirmed that the meeting was at 3."},
  {word:"insist",pos:"v",def:"qat'iy talap qilmoq, turishmoq",ex:"She insisted that she was right."},
  {word:"admit",pos:"v",def:"tan olmoq, iqror bo'lmoq",ex:"He admitted he had made a serious mistake."},
  {word:"suggest",pos:"v",def:"taklif qilmoq",ex:"She suggested going to a restaurant."},
  {word:"advise",pos:"v",def:"maslahat bermoq",ex:"The doctor advised me to rest for a week."},
  {word:"warn",pos:"v",def:"ogohlantirmoq",ex:"He warned us not to touch the wires."},
  {word:"promise",pos:"v",def:"va'da bermoq",ex:"She promised to call me as soon as she arrived."},
  {word:"refuse",pos:"v",def:"rad etmoq, bosh tortmoq",ex:"He refused to answer any questions."},
  {word:"agree",pos:"v",def:"rozi bo'lmoq, kelishmoq",ex:"She agreed to meet on Monday."},
  {word:"disagree",pos:"v",def:"rozi bo'lmaslik, qo'shilmaslik",ex:"He disagreed with what she had said."},
  {word:"explain",pos:"v",def:"tushuntirmoq",ex:"She explained that the bus had been cancelled."},
  {word:"announce",pos:"v",def:"e'lon qilmoq",ex:"The manager announced that the office would close early."},
  {word:"mention",pos:"v",def:"tilga olmoq, eslatmoq",ex:"He mentioned that he was looking for a new job."},
  {word:"remind",pos:"v",def:"eslatmoq",ex:"She reminded me to bring my passport."},
  {word:"order",pos:"v",def:"buyruq bermoq",ex:"The officer ordered the soldiers to stop."},
  {word:"beg",pos:"v",def:"yalvormoq, iltimos qilmoq",ex:"He begged her to forgive him."},
  {word:"complain",pos:"v",def:"shikoyat qilmoq",ex:"She complained that the room was too cold."},
  {word:"reply",pos:"v",def:"javob bermoq",ex:"He replied that he would be there at nine."},
  {word:"wonder",pos:"v",def:"qiziqmoq, hayron qolmoq",ex:"She wondered whether the test had been cancelled."},
  {word:"ask",pos:"v",def:"so'ramoq",ex:"He asked if I had eaten."},
  {word:"say",pos:"v",def:"demoq, aytmoq",ex:"She said she was busy."},
  {word:"tell",pos:"v",def:"aytmoq (+ kishi)",ex:"He told me he would be late."},
  {word:"accuse",pos:"v",def:"ayblamoq",ex:"She accused him of lying."},
  {word:"congratulate",pos:"v",def:"tabriklamoq",ex:"He congratulated her on passing the exam."},
  {word:"threaten",pos:"v",def:"tahdid qilmoq",ex:"He threatened to leave if nothing changed."},
  {word:"persuade",pos:"v",def:"ko'ndirmoq, ishontirmoq",ex:"She persuaded him to stay a little longer."},
  {word:"encourage",pos:"v",def:"rag'batlashtirmoq, dalda bermoq",ex:"My teacher encouraged me to apply for the course."},
  {word:"prevent",pos:"v",def:"to'sqinlik qilmoq, oldini olmoq",ex:"He prevented her from making a big mistake."},
],
speaking:["Do'stingiz/oilangiz kecha nima dedi? RS da ayting.","Biror mashxur iqtibosni o'z so'zlaringiz bilan yetkazing.","O'qituvchingiz kecha darsda nimalar dedi? 3-4 gapni bilvosita nutqda ayting."],
modelAnswer:"Yesterday, my friend told me that he was going to start a new job. He said that he had found a good position in a company. My mother asked me if I had done my homework. My father said that he would buy a new car next month. My teacher told us that we should practice English every day.",
aiPrompt:"Expert English teacher for Uzbek B1+ students. Topic: Reported Speech. Explain in Uzbek. Key: backshift rules (all tenses), say vs tell, reported questions (no inversion, if/whether), reporting verbs (advise/warn/suggest + special patterns). Common mistakes: keeping original tense, keeping question word order."
},

{
id:14, month:3, week:"12-hafta", level:"B1+", duration:"90 min", icon:"🧩",
title:"Relative Clauses", uzbekTitle:"Aniqlovchi Gaplar",
color:"teal",
objectives:[
  "Defining va non-defining relative clauses farqini o'rganish",
  "who, which, that, where, whose, whom ishlatishni bilish",
  "Vergul qachon qo'yilishini o'rganish",
  "Murakkab gaplarni ravon tuzish"
],
theory:`
<div class="theory-intro">
  <strong>Relative clauses</strong> — ism yoki olmoshni aniqlaydigan, qo'shimcha ma'lumot beradigan gaplar. Inglizcha murakkab gaplar tuzishda muhim. Ikki turi bor: <strong>defining</strong> (aniqlovchi) va <strong>non-defining</strong> (qo'shimcha ma'lumot beradigan).
</div>
<div class="section-label">📌 Relative Pronouns</div>
<table class="structure-table">
  <tr><th>Olmosh</th><th>Nima uchun?</th><th>Misol</th></tr>
  <tr><td>who / whom</td><td>Odamlar uchun</td><td>The man who called you is here.</td></tr>
  <tr><td>which</td><td>Narsalar / hayvonlar</td><td>The book which I read was amazing.</td></tr>
  <tr><td>that</td><td>Odamlar va narsalar (faqat defining)</td><td>The film that I saw was excellent.</td></tr>
  <tr><td>whose</td><td>Kimniki / nisiniki (egalik)</td><td>The woman whose bag was stolen called the police.</td></tr>
  <tr><td>where</td><td>Joylar uchun</td><td>The city where I grew up is beautiful.</td></tr>
  <tr><td>when</td><td>Vaqt uchun</td><td>The year when I graduated was 2020.</td></tr>
</table>
<div class="section-label">⚖️ Defining vs Non-defining</div>
<table class="structure-table">
  <tr><th></th><th>Defining (aniqlovchi)</th><th>Non-defining (qo'shimcha)</th></tr>
  <tr><td>Ma'nosi</td><td>Qaysi ekanini aniqlab beradi — zaruriy ma'lumot</td><td>Qo'shimcha ma'lumot — olib tashlansa gap hali ham to'liq</td></tr>
  <tr><td>Vergul</td><td>Yo'q</td><td>Ha, vergul bilan</td></tr>
  <tr><td>that</td><td>Ishlatsa bo'ladi</td><td>Ishlatilmaydi!</td></tr>
  <tr><td>Misol</td><td>The woman who won the prize is my aunt. (qaysi ayol?)</td><td>My aunt, who lives in London, won the prize. (ayni shu — qo'shimcha)</td></tr>
</table>
<div class="warning-box">
  <div class="warning-icon">⚠️</div>
  <div class="warning-text"><strong>Non-defining da 'that' ISHLATILMAYDI!</strong><br>
  ❌ My brother, that lives in London, is a doctor.<br>
  ✅ My brother, who lives in London, is a doctor.<br><br>
  <strong>Defining da olmoshni tushirib qoldirsa bo'ladi (object bo'lsa):</strong><br>
  ✅ The book (that) I read was great. → that tushirildi</div>
</div>
`,
commonMistakes:[
  {mistake:"My brother, that lives in London, is a doctor.", correction:"My brother, who lives in London, is a doctor.", explanation:"In non-defining relative clauses (with commas), you cannot use 'that' — only who/which/whose."},
  {mistake:"The woman which lives next door is a nurse.", correction:"The woman who lives next door is a nurse.", explanation:"Use 'who' (not 'which') for people. 'Which' is for things and animals."},
  {mistake:"The book who I read was interesting.", correction:"The book that/which I read was interesting.", explanation:"Use 'which' or 'that' (not 'who') for objects and things."}
],
tips:[
  "Non-defining clauses need commas; defining clauses don't — this changes the meaning!",
  "You can omit the relative pronoun in defining clauses when it acts as the object (The film I saw was great).",
  "Never use 'that' in non-defining relative clauses (with commas)."
],
formulas:[
  {label:"Defining (no commas)", text:"Noun + who/which/that/where/when + defining information (essential)"},
  {label:"Non-Defining (commas)", text:"Noun, + who/which/whose/where/when + extra information (non-essential)"},
  {label:"Possession", text:"Person/Thing + whose + noun + verb + ... (the person whose car was stolen)"}
],
dialogues:[
  {speaker:"A", text:"Do you know the woman who just walked in?"},
  {speaker:"B", text:"Yes, that's my colleague whose presentation won an award."},
  {speaker:"A", text:"The one who gave the talk about AI?"},
  {speaker:"B", text:"Exactly. She's the person whose work I truly admire. She's also someone who never shows off."},
  {speaker:"A", text:"The company where she works must be proud of her."}
],
writingPrompts:[
  "Describe three important people in your life using defining and non-defining relative clauses.",
  "Write about a city you love. Use 'which', 'where', and 'whose' to add rich details about its landmarks, people, and culture."
],
examples:[
  {en:"The man who designed this building won a major prize.", uz:"Ushbu binoni loyihalagan erkak katta mukofot oldi.", note:"who — odam, defining"},
  {en:"Have you seen the film which won the Oscar this year?", uz:"Bu yil Oskar olgan filmni ko'rdingizmi?", note:"which — narsa, defining"},
  {en:"My teacher, who has been teaching for 30 years, retired last month.", uz:"O'qituvchim, u 30 yildan beri o'qitirib keldi, o'tgan oy nafaqaga chiqdi.", note:"non-defining, vergullar bilan"},
  {en:"The city where I was born no longer exists.", uz:"Men tug'ilgan shahar endi mavjud emas.", note:"where — joy"},
  {en:"She's the colleague whose idea saved the project.", uz:"U loyihani qutqargan g'oyasi bo'lgan hamkasbi.", note:"whose — egalik"},
  {en:"2020, when the pandemic started, changed everything.", uz:"2020-yil, pandamiya boshlangan yil, hamma narsani o'zgartirdi.", note:"when — vaqt"},
  {en:"The car that/which I bought last year broke down twice.", uz:"O'tgan yil sotib olgan mashina ikki marta buzilib qoldi.", note:"that/which — narsa, defining"},
  {en:"Tashkent, which is the capital of Uzbekistan, has grown rapidly.", uz:"Toshkent, O'zbekistonning poytaxti, tezlik bilan rivojlandi.", note:"non-defining, which (that emas)"},
],
exercises:[
  {
    title:"To'g'ri relative pronoun tanlang",
    desc:"who, which, that, whose, where yozib to'ldiring.",
    questions:[
      {q:"The woman ___ helped me was very kind.", a:"who"},
      {q:"The hotel ___ we stayed was beautiful.", a:"where"},
      {q:"She is the student ___ essay got the highest score.", a:"whose"},
      {q:"I need the report ___ was sent yesterday.", a:"that / which"},
      {q:"My brother, ___ is a doctor, lives in Spain.", a:"who"},
    ]
  },
  {
    title:"Defining yoki Non-defining?",
    desc:"Vergul kerakmi yoki yo'qmi? To'g'ri variantni yozing.",
    questions:[
      {q:"The teacher ___ (who/that) teaches math is very kind. [defining]", a:"who / that"},
      {q:"My mother, ___ (who/that) is a nurse, works at the hospital. [vergul kerak, that emas]", a:"who"},
      {q:"The house ___ (where/which) I grew up is now a museum.", a:"where"},
      {q:"The book, ___ (which/that) I bought yesterday, is great. [non-defining]", a:"which"},
      {q:"The man ___ (who/whose) car was stolen reported it to police.", a:"whose"},
    ]
  }
],
quiz:[
  {q:"Non-defining relative clause da 'that' ishlatilsa bo'ladimi?",opts:["Ha, har doim","Yo'q, faqat who/which/whose","Ha, faqat narsalar uchun","Ha, faqat odamlar uchun"],a:1},
  {q:"Non-defining va Defining farqi:",opts:["Faqat vergulda","Non-defining qo'shimcha ma'lumot beradi, olib tashlansa gap to'liq; defining aniqlab beradi","Non-defining faqat who bilan","Farqi yo'q"],a:1},
  {q:"'The boy ___ bike was stolen...' To'g'ri variant:",opts:["who","which","whose","that"],a:2},
  {q:"'The city where I grew up...' — 'where' bu yerda:",opts:["Joyni aniqlab beradi","Vaqtni bildiradi","Odamni bildiradi","Egalikni bildiradi"],a:0},
  {q:"Defining da relative pronoun tushirilsa bo'ladimi?",opts:["Yo'q, hech qachon","Ha, agar u ob'ekt bo'lsa","Ha, har doim","Faqat whose da"],a:1},
  {q:"'that' qachon ishlatilmaydi?",opts:["Defining da","Non-defining da","Odamlar uchun","Narsalar uchun"],a:1},
  {q:"'whom' nima uchun ishlatiladi?",opts:["Egalik uchun","Ob'ekt sifatida (rasmiy odam)","Joy uchun","Vaqt uchun"],a:1},
  {q:"Relative clause dan keyin vergul qo'yilishini nima belgilaydi?",opts:["Gap uzunligi","Defining yoki non-defining ekani","Fe'l turi","Olmosh turi"],a:1},
],
vocabulary:[
  {word:"define",pos:"v",def:"ta'riflash, aniq belgilash",ex:"Can you define what you mean by 'success'?"},
  {word:"qualify",pos:"v",def:"aniq belgilash, sifatini ko'rsatish",ex:"She is the only one who qualifies for this role."},
  {word:"colleague",pos:"n",def:"hamkasb",ex:"My colleague, whose name is Ali, is very experienced."},
  {word:"identify",pos:"v",def:"aniqlash, kimligini bilish",ex:"Can you identify the person who called?"},
  {word:"describe",pos:"v",def:"tasvirlash, ta'riflash",ex:"Describe the place where you grew up."},
  {word:"recommend",pos:"v",def:"tavsiya etmoq",ex:"This is the restaurant that I always recommend."},
  {word:"mention",pos:"v",def:"tilga olmoq",ex:"The book (that) I mentioned is now a film."},
  {word:"specialise",pos:"v",def:"mutaxassis bo'lmoq, ixtisoslashmoq",ex:"She's a doctor who specialises in children's health."},
  {word:"admire",pos:"v",def:"hayran bo'lmoq, hurmat qilmoq",ex:"He's a leader whose courage I truly admire."},
  {word:"inspire",pos:"v",def:"ilhomlashtirmoq",ex:"She's the teacher who inspired me most."},
  {word:"resident",pos:"n",def:"yashovchi, aholi",ex:"The residents who live near the factory have complained."},
  {word:"founder",pos:"n",def:"asoschisi, ta'sischi",ex:"She's the founder whose idea changed the industry."},
  {word:"candidate",pos:"n",def:"nomzod",ex:"The candidate who scored highest got the job."},
  {word:"location",pos:"n",def:"joylashuv, manzil",ex:"I found the place where the accident happened."},
  {word:"occasion",pos:"n",def:"munosabat, voqea",ex:"I remember the day when they first met."},
  {word:"landmark",pos:"n",def:"mashhur joy, ko'zga ko'ringan bino",ex:"This is the bridge that has become a local landmark."},
  {word:"heritage",pos:"n",def:"meros, tarixiy boylik",ex:"Samarkand, which is a UNESCO heritage site, is stunning."},
  {word:"belong",pos:"v",def:"tegishli bo'lmoq",ex:"The man whose wallet I found called the next day."},
  {word:"reputation",pos:"n",def:"obro', shuhrat",ex:"She's an author whose reputation is worldwide."},
  {word:"contribution",pos:"n",def:"hissa, ulush",ex:"This is the scientist whose contribution changed medicine."},
  {word:"represent",pos:"v",def:"vakillik qilmoq, ifodalash",ex:"She is the official who represents our city."},
  {word:"establish",pos:"v",def:"tashkil etmoq",ex:"This is the company where she first worked."},
  {word:"apply",pos:"v",def:"murojaat qilmoq",ex:"The rule that applies here is different."},
  {word:"introduce",pos:"v",def:"taqdim etmoq, kiritmoq",ex:"She's the colleague who introduced me to this career."},
  {word:"express",pos:"v",def:"ifodalash, bildirmoq",ex:"That's a style of writing that expresses emotion well."},
  {word:"ancient",pos:"adj",def:"qadimgi, ilk",ex:"This is the city where ancient trade routes crossed."},
  {word:"talented",pos:"adj",def:"iste'dodli",ex:"He's an athlete whose talent is extraordinary."},
  {word:"complex",pos:"adj",def:"murakkab, qiyin",ex:"It's a concept that is difficult to explain simply."},
  {word:"remarkable",pos:"adj",def:"ajoyib, alohida",ex:"She's the person who made this remarkable discovery."},
  {word:"mention",pos:"v",def:"eslatmoq, tilga olmoq",ex:"The place (that) he mentioned was a small café."},
],
speaking:["O'zingiz yaxshi ko'rgan joy haqida gapiring (relative clauses ishlatib)","Hayotingizda muhim bo'lgan biror kishini tasvirlang (who, whose)","Sevimli filmingiz yoki kitobingizni tasvirlab bering — qahramonlari, joylari va hikoyasi haqida who/which/where ishlatib"],
modelAnswer:"I really like the park which is located near my house. It is a place where I can relax and think. The person who goes with me most often is my best friend. There is a cafe that serves delicious coffee near the park. The trees, which are very old, make the place beautiful. I love places where I can feel peaceful.",
aiPrompt:"Expert English teacher for Uzbek B1+ students. Topic: Relative Clauses. Explain in Uzbek. Key: defining vs non-defining (commas, that not allowed in non-defining), relative pronouns (who/which/that/whose/where/when), when to omit the pronoun (object position). Give plenty of contrasting examples."
},

{
id:15, month:4, week:"13–14-hafta", level:"B2", duration:"90 min", icon:"🚀",
title:"Conditional Type 3 + Mixed", uzbekTitle:"3-tur va Aralash Shartlar",
color:"purple",
objectives:[
  "Type 3 Conditional ni o'rganish (o'tmish xayoliy shart)",
  "Mixed Conditionals ni tushunish",
  "Regret va natija ifodalashni bilish",
  "B2 darajasiga mos murakkab gaplar tuzish"
],
theory:`
<div class="theory-intro">
  <strong>Type 3 Conditional</strong> — o'tmishda boshqacha bo'lgan bo'lsa, natija ham boshqacha bo'lardi. Bu <em>pushaymonlik va afsos</em> bildirish uchun ishlatiladi. <strong>Mixed Conditionals</strong> — o'tgan shart, hozirgi natija (yoki aksi).
</div>
<div class="use-cards">
  <div class="use-card">
    <div class="use-num">Type 3</div>
    <div class="use-title">O'tgan xayoliy shart → O'tgan natija</div>
    <div class="use-desc">Agar o'tmishda boshqacha bo'lganda, o'sha paytda natija ham boshqacha bo'lardi.</div>
    <span class="ex-sentence">If I had studied harder, I would have passed the exam.</span>
    <span class="ex-sentence">If she had left earlier, she wouldn't have missed the train.</span>
  </div>
  <div class="use-card">
    <div class="use-num">Mixed (Type 2+3)</div>
    <div class="use-title">O'tgan shart → Hozirgi natija</div>
    <div class="use-desc">Agar o'tmishda boshqacha bo'lganda, hozir ham boshqacha bo'lardi.</div>
    <span class="ex-sentence">If I had studied medicine, I would be a doctor now.</span>
    <span class="ex-sentence">If she hadn't moved abroad, she wouldn't be fluent in English today.</span>
  </div>
</div>
<div class="section-label">📐 Shakllar</div>
<table class="structure-table">
  <tr><th>Tur</th><th>If qismi</th><th>Natija qismi</th></tr>
  <tr><td>Type 3</td><td>if + Past Perfect (had + PP)</td><td>would have + PP</td></tr>
  <tr><td>Mixed (past→present)</td><td>if + Past Perfect (had + PP)</td><td>would + base form (hozir)</td></tr>
</table>
`,
commonMistakes:[
  {mistake:"If I would have studied, I would have passed.", correction:"If I had studied, I would have passed.", explanation:"Type 3 if qismida 'would' ishlatilmaydi — 'had + PP' ishlatiladi."},
  {mistake:"If I had studied, I had passed the exam.", correction:"If I had studied, I would have passed the exam.", explanation:"Natija qismida 'would have + PP' kerak, faqat 'had' emas."},
  {mistake:"If I would be rich, I would travel.", correction:"If I were rich, I would travel. (Type 2)", explanation:"Bu Type 3 emas — real bo'lmagan hozirgi shart uchun Type 2 ishlatiladi."}
],
tips:[
  "Type 3 da 'if' qismida 'had + PP', natija qismida 'would have + PP' — hech qachon 'would' ni 'if' qismiga qo'ymang.",
  "Mixed conditional (past→present): o'tmishdagi shart hozirgi natijaga olib keladi. If + had + PP, would + V1.",
  "Pushaymonlik bildirishda 'If only I had...' yoki 'I wish I had...' ham ishlatishingiz mumkin."
],
formulas:[
  {label:"Type 3 — Full", text:"If + subject + had + V3, subject + would have + V3"},
  {label:"Mixed (past→present)", text:"If + subject + had + V3, subject + would + V1"},
  {label:"Type 3 — Question", text:"Would + subject + have + V3 + if + subject + had + V3?"}
],
dialogues:[
  {speaker:"A", text:"You look upset. What happened?"},
  {speaker:"B", text:"I failed my driving test. If I had practiced more, I would have passed."},
  {speaker:"A", text:"Don't be too hard on yourself. If you hadn't been so nervous, you might have done better."},
  {speaker:"B", text:"That's true. If I had gotten more sleep the night before, I would have been more focused."},
  {speaker:"A", text:"Exactly. And think — if you pass next time, you'll be a more careful driver in the long run."}
],
writingPrompts:[
  "Write about a decision you regret. Use at least 3 Type 3 conditional sentences to explain how things would have been different.",
  "Write 2 paragraphs: In paragraph 1, describe a past event that didn't happen (Type 3). In paragraph 2, explain how your present would be different if that event had happened (Mixed conditional)."
],
examples:[
  {en:"If I had woken up earlier, I wouldn't have missed the bus.", uz:"Agar ertaroq turganimda, avtobusdaan qolmasdim.", note:"Type 3 — o'tgan xayoliy"},
  {en:"She would have got the job if she had prepared better.", uz:"U yaxshiroq tayyorlanganda ish olgan bo'lardi.", note:"Type 3 — if qismi oxirda"},
  {en:"If I had taken that job offer, I would be living in New York now.", uz:"Agar o'sha ish taklifini qabul qilganimda, hozir Nyu-Yorkda yashar edim.", note:"Mixed — o'tgan shart, hozirgi natija"},
  {en:"I wouldn't be so tired today if I hadn't stayed up so late last night.", uz:"Agar kecha shu qadar kech yotmasam, bugun buncha charchamagan bo'lardim.", note:"Mixed — hozirgi holat, o'tgan sabab"},
  {en:"If she hadn't met him, her life would have been very different.", uz:"Agar u u kishini uchratamaganida, uning hayoti juda boshqacha bo'lgan bo'lardi.", note:"Type 3 — life regret"},
],
exercises:[
  {
    title:"Type 3 yasang",
    desc:"Fe'llarni to'g'ri shaklda yozing.",
    questions:[
      {q:"If I ___ (study), I ___ (pass) the test.", a:"had studied / would have passed"},
      {q:"She ___ (not/miss) the train if she ___ (leave) earlier.", a:"wouldn't have missed / had left"},
      {q:"If we ___ (take) a taxi, we ___ (arrive) on time.", a:"had taken / would have arrived"},
      {q:"He ___ (not/fall) if you ___ (catch) him.", a:"wouldn't have fallen / had caught"},
      {q:"If she ___ (not/be) late, she ___ (see) the beginning.", a:"hadn't been / would have seen"},
      {q:"They ___ (win) if they ___ (train) harder.", a:"would have won / had trained"},
    ]
  },
  {
    title:"Mixed Conditional",
    desc:"O'tgan shart → hozirgi natija. To'g'ri shaklni yozing.",
    questions:[
      {q:"If I ___ (study) medicine, I ___ (be) a doctor now.", a:"had studied / would be"},
      {q:"She ___ (not/be) fluent today if she ___ (not/practice) every day.", a:"wouldn't be / hadn't practiced"},
      {q:"If they ___ (invest) earlier, they ___ (have) more money now.", a:"had invested / would have"},
      {q:"I ___ (not/live) here if I ___ (not/get) that job.", a:"wouldn't live / hadn't got"},
    ]
  }
],
quiz:[
  {q:"Type 3 if qismi:",opts:["if + Past Simple","if + Present Perfect","if + Past Perfect","if + would"],a:2},
  {q:"'If I had known, I ___ told you.' To'g'ri variant:",opts:["will have","would have","had","would"],a:1},
  {q:"Mixed Conditional (past→present) misoli:",opts:["If I had money, I would travel","If I had studied, I would have passed","If I had chosen differently, I would be happier now","If it rains, I'll stay home"],a:2},
  {q:"'would have + PP' formulasi qaysi conditional uchun?",opts:["Type 1","Type 2","Type 3","Zero"],a:2},
  {q:"Type 3 da if qismida qanday xato ko'p uchraydi?",opts:["would ishlatish","had ishlatish","have ishlatish","was ishlatish"],a:0},
  {q:"Mixed conditional qanday ma'noni beradi?",opts:["O'tmish shart → hozirgi natija","O'tmish shart → o'tmish natija","Hozirgi shart → kelajak natija","Hozirgi shart → hozirgi natija"],a:0},
  {q:"'If only I had studied harder.' — bu qanday ma'noda?",opts:["Pushaymonlik — o'qimaganga","Kelajakdagi niyat","Reja","Odat"],a:0},
  {q:"'I wish I had taken that job.' — qanday ma'noda?",opts:["Ishni oldi","Ishni olmaganiga pushaymon","Hali o'ylayapti","Ishni rejalashtirgan"],a:1},
],
vocabulary:[
  {word:"regret",pos:"n/v",def:"pushaymonlik / afsuslanmoq",ex:"I regret not taking that opportunity."},
  {word:"outcome",pos:"n",def:"natija, oqibat",ex:"The outcome might have been different."},
  {word:"alternative",pos:"n/adj",def:"muqobil, boshqa yo'l",ex:"What would you have done as an alternative?"},
  {word:"opportunity",pos:"n",def:"imkoniyat, fursat",ex:"If I had taken that opportunity, I'd be richer now."},
  {word:"mistake",pos:"n",def:"xato, yanglishish",ex:"I shouldn't have made that mistake."},
  {word:"decision",pos:"n",def:"qaror",ex:"Looking back, that was the wrong decision."},
  {word:"consequence",pos:"n",def:"oqibat",ex:"He didn't consider the consequences of his actions."},
  {word:"benefit",pos:"v/n",def:"foydalanmoq / foyda",ex:"If I had exercised more, I would have benefited greatly."},
  {word:"accept",pos:"v",def:"qabul qilmoq",ex:"I wish I had accepted their offer."},
  {word:"turn down",pos:"phrase",def:"rad etmoq",ex:"She regrets turning down that promotion."},
  {word:"miss",pos:"v",def:"o'tkazib yubormoq, qo'msaydigan",ex:"If I hadn't missed the bus, I'd have been on time."},
  {word:"invest",pos:"v",def:"investitsiya qilmoq",ex:"If I had invested earlier, I'd have more savings now."},
  {word:"warn",pos:"v",def:"ogohlantirmoq",ex:"If they had warned me, I would have prepared better."},
  {word:"prevent",pos:"v",def:"oldini olmoq",ex:"It could have been prevented if we'd acted sooner."},
  {word:"avoid",pos:"v",def:"qochmoq, saqlanmoq",ex:"We could have avoided the problem with better planning."},
  {word:"realise",pos:"v",def:"anglamoq",ex:"If only I had realised sooner."},
  {word:"imagine",pos:"v",def:"tasavvur qilmoq",ex:"Imagine how different life would be if you had chosen differently."},
  {word:"suppose",pos:"v",def:"faraz qilmoq",ex:"Suppose you had never left your hometown — where would you be?"},
  {word:"achieve",pos:"v",def:"erishmoq",ex:"She would have achieved more if she hadn't given up."},
  {word:"succeed",pos:"v",def:"muvaffaqiyatga erishmoq",ex:"He would have succeeded if he'd had more support."},
  {word:"recover",pos:"v",def:"tiklash, tiklanmoq",ex:"She would have recovered faster if she had rested."},
  {word:"influence",pos:"v",def:"ta'sir etmoq",ex:"That teacher influenced my whole life path."},
  {word:"appreciate",pos:"v",def:"qadrlamoq, minnatdor bo'lmoq",ex:"I wish I had appreciated what I had at the time."},
  {word:"afford",pos:"v",def:"qodir bo'lmoq (moliyaviy)",ex:"If I had saved money, I could have afforded that trip."},
  {word:"turn out",pos:"phrase",def:"natija bo'lmoq",ex:"Things would have turned out differently if we'd planned better."},
  {word:"look back",pos:"phrase",def:"orqaga nazar solmoq",ex:"Looking back, I wish I had worked harder."},
  {word:"make up for",pos:"phrase",def:"qoplab bermoq, o'rnini to'ldirmoq",ex:"It's too late to make up for lost time."},
  {word:"go ahead",pos:"phrase",def:"davom ettirmoq, amalga oshirmoq",ex:"If I had gone ahead with the plan, I'd be successful now."},
  {word:"risk",pos:"n/v",def:"xavf / xavf ostiga qo'ymoq",ex:"If I had taken the risk, it might have paid off."},
  {word:"path",pos:"n",def:"yo'l, hayot yo'nalishi",ex:"My life path would have been different if I had studied abroad."},
],
speaking:["Hayotingizda nima qilmaganimga pushaymon bo'lasiz? (Type 3)","Agar boshqa mutaxassislik tanlasangiz, hayotingiz qanday bo'lardi? (Mixed)","O'tmishda qanday imkoniyatni qo'ldan boy berdingiz va agar shu imkoniyatni olganingizda hozir qanday bo'lardi? (Mixed)"],
modelAnswer:"If I had started learning English earlier, I would have been fluent by now. If I had studied harder at school, I would have entered a better university. I wish I had traveled more when I was younger. If I hadn't spent so much time on social media, I would have read more books. If I were more confident, I would have applied for that job.",
aiPrompt:"Expert English teacher for Uzbek B2 students. Topic: Type 3 and Mixed Conditionals. Explain in Uzbek. Key: Type 3 = if + past perfect, would have + pp (regret about past); Mixed = if + past perfect, would + base (past cause, present result). Practice with emotional, life-related scenarios."
},

{
id:16, month:4, week:"15–16-hafta", level:"B2", duration:"90 min", icon:"🎯",
title:"Advanced Modals & B2 Review", uzbekTitle:"Murakkab Modallar va Yakuniy Takror",
color:"purple",
objectives:[
  "Murakkab modal ifodalarni o'rganish (must have, can't have, should have)",
  "B2 darajasiga xos inversiyalar va cleft sentences ni o'rganish",
  "IELTS Speaking uchun zaruriy iboralarni o'rganish",
  "4 oylik o'rganishni mustahkamlash"
],
theory:`
<div class="theory-intro">
  B2 darajasida modallar o'tmish haqida xulosa chiqarish va afsus bildirish uchun ishlatiladi. Bu ingliz tilining "dedektiv" grammatikasi — voqeani ko'rmay turib xulosa qilish.
</div>
<div class="section-label">🔍 Advanced Modals — O'tmish haqida xulosa</div>
<table class="structure-table">
  <tr><th>Ifoda</th><th>Ma'nosi</th><th>Misol</th></tr>
  <tr><td>must have + PP</td><td>Xulosa: shunday bo'lgan bo'lishi kerak</td><td>He must have left — his bag is gone.</td></tr>
  <tr><td>can't/couldn't have + PP</td><td>Imkonsiz: shunday bo'la olmasdi</td><td>She can't have done it — she was abroad.</td></tr>
  <tr><td>might/may have + PP</td><td>Ehtimol shunday bo'lgan bo'lishi mumkin</td><td>They might have missed the train.</td></tr>
  <tr><td>should have + PP</td><td>Afsus: shunday qilish kerak edi (qilinmadi)</td><td>I should have studied harder.</td></tr>
  <tr><td>shouldn't have + PP</td><td>Afsus: qilmaslik kerak edi (qilindi)</td><td>You shouldn't have eaten so much.</td></tr>
  <tr><td>could have + PP</td><td>Imkoniyat bor edi, lekin foydalanilmadi</td><td>You could have called me!</td></tr>
  <tr><td>would have + PP</td><td>Type 3 Conditional natija</td><td>I would have helped if I'd known.</td></tr>
</table>
<div class="section-label">✨ B2 Advanced Grammar — Inversions</div>
<div class="tip-box">
  <div class="warning-icon">💡</div>
  <div class="tip-text"><strong>Inversions</strong> — gapni ta'kidlash uchun so'z tartibini o'zgartirish. Rasmiy uslub va IELTS uchun muhim.<br><br>
  <strong>Never have I seen</strong> such a beautiful city. (normal: I have never seen)<br>
  <strong>Not only did she win</strong>, but she also broke the record.<br>
  <strong>Rarely do we find</strong> such dedication in young people.<br>
  <strong>Had I known</strong> earlier, I would have acted differently. (= If I had known)</div>
</div>
<div class="section-label">🗣️ IELTS Speaking B2 — Muhim iboralar</div>
<table class="structure-table">
  <tr><th>Vazifat</th><th>Iboralar</th></tr>
  <tr><td>Vaqt olish</td><td>That's a really interesting question... / Let me think about that for a moment...</td></tr>
  <tr><td>Fikr bildirish</td><td>In my opinion... / From my perspective... / As far as I'm concerned...</td></tr>
  <tr><td>Taqqoslash</td><td>Compared to... / In contrast to... / Whereas... / On the other hand...</td></tr>
  <tr><td>Misol keltirish</td><td>For instance... / For example... / To illustrate this...</td></tr>
  <tr><td>Xulosa</td><td>Overall... / To sum up... / All things considered...</td></tr>
  <tr><td>Rozi bo'lmagan holda</td><td>That's a valid point, however... / I see what you mean, but...</td></tr>
</table>
`,
commonMistakes:[
  {mistake:"He must be left early — I saw him at 5 PM.", correction:"He must have left early — I saw him at 5 PM.", explanation:"O'tmish haqida xulosa chiqarishda 'must + have + V3' kerak, 'must + V1' emas."},
  {mistake:"She can't be done it — she wasn't there.", correction:"She can't have done it — she wasn't there.", explanation:"O'tmishdagi imkonsizlik uchun 'can't + have + V3' ishlatiladi."},
  {mistake:"I should studied harder.", correction:"I should have studied harder.", explanation:"'Should' dan keyin o'tmish afsus uchun 'have + V3' kerak, faqat 'V2' emas."}
],
tips:[
  "'Must have' = kuchli ishonch (men ishonaman), 'might have' = zaif ishonch (ehtimol). Farqni esda saqlang!",
  "Inversiya faqat rasmiy yozma nutq va IELTS Speakingda ishlatiladi. So'zlashuvda oddiy tartib ma'qul.",
  "IELTS Speakingda 'That's a great question...' deyish sizga o'ylash uchun vaqt beradi va tabiiy eshitiladi."
],
formulas:[
  {label:"Past Deduction (must)", text:"subject + must + have + V3 (shunday bo'lgan bo'lishi kerak)"},
  {label:"Past Deduction (can't)", text:"subject + can't/couldn't + have + V3 (bunday bo'la olmasdi)"},
  {label:"Past Regret (should)", text:"subject + should/shouldn't + have + V3 (qilish/qilmaslik kerak edi)"}
],
dialogues:[
  {speaker:"A", text:"John looks exhausted today."},
  {speaker:"B", text:"He must have stayed up all night working on the project."},
  {speaker:"A", text:"He can't have finished it already — it's only Tuesday."},
  {speaker:"B", text:"You're right. He should have asked for an extension instead of pulling an all-nighter."},
  {speaker:"A", text:"I agree. He could have planned his time better."}
],
writingPrompts:[
  "You arrive home and find the door open, a chair knocked over, and your laptop missing. Write 5 sentences using advanced modals (must have, can't have, might have, should have) to explain what happened.",
  "Write an IELTS Part 2 answer: 'Describe a time you regretted a decision.' Use at least 3 advanced modal structures and 1 inversion."
],
examples:[
  {en:"He must have worked all night — there are dark circles under his eyes.", uz:"U butun kechani ishlagan bo'lishi kerak — ko'zlarining ostida halqa bor.", note:"must have — dalilga asoslangan xulosa"},
  {en:"She can't have stolen it — she's the most honest person I know.", uz:"U uni o'g'irlay olmagan bo'lishi kerak — u bilimdagilarning eng haloli.", note:"can't have — imkonsizlik"},
  {en:"I should have brought an umbrella — now I'm completely soaked!", uz:"Soyabon olib kelishim kerak edi — hozir butunlay ho'l bo'ldim!", note:"should have — afsus"},
  {en:"You could have told me earlier — I would have helped!", uz:"Avvalroq aytishingiz mumkin edi — yordam berardim!", note:"could have — o'tgan imkoniyat"},
  {en:"Never have I tasted food so delicious as Uzbek plov.", uz:"Hech qachon o'zbek oshi kabi mazali taom tatib ko'rmaganman.", note:"Inversion — emphatic"},
  {en:"Not only is she talented, but she also works incredibly hard.", uz:"U nafaqat iste'dodli, balki u inanilmas darajada ham ishlaydi.", note:"Not only...but also inversion"},
  {en:"Had I known about the traffic, I would have left earlier.", uz:"Tiqilinch haqida bilganimda, ertaroq yo'lga chiqqan bo'lardim.", note:"Had I = If I had — formal inversion"},
  {en:"From my perspective, technology has improved our quality of life enormously.", uz:"Mening nuqtai nazarimdan, texnologiya hayot sifatimizni juda yaxshiladi.", note:"IELTS Speaking iborasi"},
],
exercises:[
  {
    title:"Advanced Modal ishlatish",
    desc:"Kontekstga mos to'g'ri modal ifodani tanlang.",
    questions:[
      {q:"He looks pale. He ___ (must/should) have slept badly.", a:"must have"},
      {q:"She's a vegetarian — she ___ (can't/might) have ordered the steak.", a:"can't have"},
      {q:"I ___ (should/could) have called earlier — I'm so sorry.", a:"should have"},
      {q:"You ___ (could/should) have taken the shortcut — it was faster!", a:"could have"},
      {q:"They ___ (might/must) have cancelled — we haven't heard anything.", a:"might have"},
    ]
  },
  {
    title:"Inversiya bilan gap tuzing",
    desc:"Berilgan gaplarni inversiya bilan qayta yozing.",
    questions:[
      {q:"I have never seen such beauty. → ___ have I seen such beauty.", a:"Never"},
      {q:"She not only won but also set a record. → Not only ___ she win but also set a record.", a:"did"},
      {q:"We rarely find such talent. → Rarely ___ we find such talent.", a:"do"},
      {q:"If I had known, I would have come. → ___ I known, I would have come.", a:"Had"},
      {q:"I seldom eat out. → Seldom ___ I eat out.", a:"do"},
    ]
  }
],
quiz:[
  {q:"'I should have studied more.' Ma'nosi:",opts:["Imkoniyat bor edi, lekin foydalanilmadi","O'qish kerak edi, lekin o'qilmadi (afsus)","Hali o'qish kerak","Ehtimol o'qigan"],a:1},
  {q:"'He must have been tired.' — bu:",opts:["Buyruq — u charchashi kerak edi","O'tmish haqida mantiqiy xulosa","Kelajak ehtimollik","Shart"],a:1},
  {q:"'Not only did she pass, but she also...' — bu:",opts:["Ziddiyat","Sabab","Emphatic addition (inversiya)","So'roq"],a:2},
  {q:"'Had I known...' bu nimaning qisqartirilgani?",opts:["If I had known","I had known","I knew","If I knew"],a:0},
  {q:"IELTS Speaking da vaqt olish uchun:",opts:["I don't know","That's a really interesting question...","Yes","No"],a:1},
  {q:"'must have + PP' qanday ma'noda?",opts:["Majburiyat","Dalilga asoslangan mantiqiy xulosa","Ehtimollik","Taklif"],a:1},
  {q:"'could have + PP' qanday ma'noda?",opts:["O'tmishda foydalanilmagan imkoniyat","Majburiyat","Taqiq","Ehtimollik"],a:0},
  {q:"IELTS Speakingda 'In my opinion...' dan keyin nima deyish mumkin?",opts:["And that's it","From my perspective, ...","Yes or no","I don't know"],a:1},
],
vocabulary:[
  {word:"dedication",pos:"n",def:"fidoyilik, bag'ishlanish",ex:"Rarely do we find such dedication."},
  {word:"perspective",pos:"n",def:"nuqtai nazar, ko'rinish",ex:"From my perspective, education is the key."},
  {word:"illustrate",pos:"v",def:"misol bilan tushuntirmoq",ex:"To illustrate this point, let me tell you a story."},
  {word:"overall",pos:"adv",def:"umuman olganda",ex:"Overall, I think the course was very helpful."},
  {word:"deduce",pos:"v",def:"xulosa chiqarmoq, mulohaza qilmoq",ex:"From the evidence, we can deduce what must have happened."},
  {word:"assumption",pos:"n",def:"faraz, taxmin",ex:"My assumption is that he must have been delayed."},
  {word:"evidence",pos:"n",def:"dalil, ko'rsatkich",ex:"The evidence suggests she can't have been there."},
  {word:"inference",pos:"n",def:"xulosa (mantiqiy), faraz",ex:"The inference is that he must have taken the wrong route."},
  {word:"emphasise",pos:"v",def:"ta'kidlamoq, urg'u bermoq",ex:"Never have I wanted to emphasise this more."},
  {word:"sophisticated",pos:"adj",def:"murakkab, oliy darajadagi",ex:"Her use of language has become very sophisticated."},
  {word:"fluent",pos:"adj",def:"ravon, bemalol gaplasha oluvchi",ex:"He became fluent after just two years of study."},
  {word:"coherent",pos:"adj",def:"izchil, mantiqiy",ex:"Her argument was clear and coherent."},
  {word:"concise",pos:"adj",def:"qisqa va aniq",ex:"A good IELTS answer is concise and well-structured."},
  {word:"elaborate",pos:"v",def:"batafsil tushuntirmoq, kengaytirmoq",ex:"Could you elaborate on that point?"},
  {word:"sum up",pos:"phrase",def:"xulosa qilmoq, jamlash",ex:"To sum up, the course has been a great success."},
  {word:"all things considered",pos:"phrase",def:"hamma narsani hisobga olganda",ex:"All things considered, it was a very productive year."},
  {word:"for instance",pos:"phrase",def:"masalan",ex:"For instance, consider the impact of social media."},
  {word:"on the whole",pos:"phrase",def:"umuman olganda, asosan",ex:"On the whole, I agree with your view."},
  {word:"as far as I'm concerned",pos:"phrase",def:"mening fikrimcha, mening nazarimda",ex:"As far as I'm concerned, education is a right."},
  {word:"it's worth noting",pos:"phrase",def:"ta'kidlash joizki, e'tibor berish kerak",ex:"It's worth noting that the results varied considerably."},
  {word:"tend to",pos:"phrase",def:"moyil bo'lmoq, odatda shunday qilmoq",ex:"People tend to underestimate how hard learning is."},
  {word:"justify",pos:"v",def:"asoslash, haqqoniy ekanini ko'rsatmoq",ex:"Can you justify why you made that decision?"},
  {word:"acknowledge",pos:"v",def:"tan olmoq, e'tirof etmoq",ex:"I must acknowledge that I could have done better."},
  {word:"inevitable",pos:"adj",def:"muqarrar, oldini olish mumkin emas",ex:"Change is inevitable — we must adapt."},
  {word:"significant",pos:"adj",def:"muhim, ahamiyatli",ex:"This has been a significant step in your learning."},
  {word:"remarkable",pos:"adj",def:"ajoyib, e'tiborga loyiq",ex:"Your progress has been truly remarkable."},
  {word:"assess",pos:"v",def:"baholamoq, o'lchash",ex:"Let's assess how far you've come since Lesson 1."},
  {word:"reflect on",pos:"phrase",def:"o'ylab ko'rmoq, tahlil qilmoq",ex:"I often reflect on what I should have done differently."},
  {word:"accomplishment",pos:"n",def:"yutuq, erishilgan narsa",ex:"Completing this course is a real accomplishment."},
  {word:"proficiency",pos:"n",def:"bilim darajasi, mahorat",ex:"Your English proficiency has reached B2 level."},
],
speaking:["Kecha/o'tgan hafta bo'lgan biror voqeani gapiring va must have/can't have iboralarini ishlating.","IELTS Part 2: 'Describe a person who has influenced your life' — 2 daqiqa gapiring.","4 oy ingliz o'rganish haqida fikringizni bildiring (IELTS iboralari bilan)."],
modelAnswer:"Last week, I took an important exam. I must have studied more because some questions were very difficult. I might have made a few mistakes, but I think I passed. The exam should have been easier according to my teacher. I need to work harder for the next exam. You must always be prepared if you want to succeed.",
aiPrompt:"Expert English teacher for Uzbek B2 students. Final review lesson. Topics: advanced modals (must/can't/should/could + have + PP for past deductions and regret), inversion structures, IELTS speaking phrases. Help student practice using all these in natural conversation. Be encouraging — they've come a long way from A2 to B2!"
},
];
