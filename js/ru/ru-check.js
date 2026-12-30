/* Ruscha javoblarni tekshirish: sof funksiyalar, holat, tarmoq va ekranga tegmaydi.
   clean               — {qo'shimcha} va [в] belgilarini olib tashlash
   plain, norm, stress — urg'uli matn bilan ishlash
   check               — yozilgan javob: to'g'ri/xato, farqi va sababi (tip)
   order               — gap tuzish uchun aralashtirilgan so'zlar
   heard               — ovoz tanish natijasini kutilgan gap bilan solishtirish
   latin               — lotincha yozilganini aniqlash */
const RuCheck=(function(){

/* ── Matnni tekislash ── */
const ACUTE='\u0301';
const INVISIBLE=/[\u200B-\u200D\u2060\uFEFF\u00AD]/g;
const setOf=s=>new Set(s.split(' '));
const escHtml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Data'da o'zgaradigan qo'shimcha {..}, bog'lovchi so'z [..] ichida: "[в] Ташке́нт{е}" */
const clean=s=>String(s??'').replace(/[{}[\]]/g,'');

/* й va ё ham ikki belgidan (и+˘, е+¨) iborat bo'lishi mumkin: faqat urg'u olinadi, qolgani qayta yig'iladi */
const plain=s=>clean(s).normalize('NFD').replace(/[\u0300\u0301]/g,'').normalize('NFC');

/* Lotin harfi kirillnikiga aynan o'xshasa, o'quvchi buni ko'ra olmaydi, shuning uchun xato sanalmaydi */
const TWINS={a:'а',c:'с',e:'е',o:'о',p:'р',x:'х',y:'у',k:'к',A:'А',B:'В',C:'С',E:'Е',H:'Н',K:'К',M:'М',O:'О',P:'Р',T:'Т',X:'Х',Y:'У','ë':'ё','Ë':'Ё'};
const LATIN=/[A-Za-zËë]/;
const untwin=s=>s.replace(/[\p{L}]+/gu,w=>{
  if(!LATIN.test(w)||[...w].some(c=>/\p{Script=Latin}/u.test(c)&&!TWINS[c]))return w;
  return [...w].map(c=>TWINS[c]||c).join('');
});
const norm=s=>untwin(plain(String(s??'').replace(INVISIBLE,''))).toLowerCase().replace(/ё/g,'е')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();

/* Urg'uli unli ajratiladi. ё doim urg'uli, shuning uchun ko'p bo'g'inli so'zda u ham belgilanadi */
function stress(s){
  const mark=v=>`<span class="ru-st">${v}</span>`;
  return escHtml(clean(s).normalize('NFC')).replace(/[\u0400-\u04FF\u0301]+/g,w=>{
    if(w.includes(ACUTE))return w.replace(/[аеёиоуыэюя]\u0301/gi,mark);
    return (w.match(/[аеёиоуыэюя]/gi)||[]).length>1?w.replace(/ё/i,mark):w;
  });
}

const hasCyrillic=s=>/[\u0400-\u04FF]/.test(s);
/* Bitta-ikkita o'xshash harf (a, c, oe) kirill deb olinadi, "papa" esa lotincha yozilgan so'z */
function latin(s){
  const text=plain(s);
  return (text.match(/\p{L}+/gu)||[]).some(w=>{
    if(!/\p{Script=Latin}/u.test(w))return false;
    return /\p{Script=Latin}/u.test(untwin(w))||(!hasCyrillic(text)&&w.length>2);
  });
}

/* ── Taqqoslash ── */
/* Matn → {shown: bo'shliq bilan ajratilgan asl so'zlar, list: [{w, src}]}. "по-ру́сски" ikki so'z, bitta asl so'z */
const oclock=t=>t.replace(/(\d{1,2}):00(?!\d)/g,(_,h)=>`${Number(h)} ${/^0?1$|^21$/.test(h)?'час':/^(0?[234]|2[234])$/.test(h)?'часа':'часов'}`); // 9:00 = 9 часо́в
function tokens(text){
  const shown=clean(text).trim().split(/\s+/).filter(Boolean);
  return{shown,list:shown.flatMap((t,src)=>norm(oclock(t)).split(' ').filter(Boolean).map(w=>({w,src})))};
}
const joined=t=>t.list.map(x=>x.w).join(' ');
/* Gapning k-so'zi, urg'usi bilan, tinishsiz */
const said=(t,k)=>bare(t.shown[t.list[k].src]);
const bare=t=>String(t||'').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}\u0301]+$/gu,'');

/* Harflar farqi; yonma-yon ikki harf almashsa ham bitta xato */
function distance(a,b){
  const d=Array.from({length:a.length+1},(_,i)=>[i]);
  for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[a.length][b.length];
}
function samePrefix(a,b){let n=0;while(n<a.length&&n<b.length&&a[n]===b[n])n++;return n}

const PREPS=setOf('в во на с со из от до к ко о об у по за под над при для без перед между через около после кроме мимо напротив');
const PREP_PAIR={'во':'в','со':'с','ко':'к','об':'о'};
const samePrep=(a,b)=>(PREP_PAIR[a]||a)===(PREP_PAIR[b]||b);

/* Ikki so'zni almashtirish narxi: bir xil 0, o'xshash so'z arzon, boshqa so'z o'chirib-qo'shishdan sal arzon */
function swapCost(a,b){
  if(a===b)return 0;
  if(PREPS.has(a)&&PREPS.has(b))return 1;
  if(PREPS.has(a)||PREPS.has(b))return 2.1;
  const n=Math.max(a.length,b.length);
  return samePrefix(a,b)>=Math.max(2,n-3)||distance(a,b)<=Math.ceil(n/4)?1:1.9;
}
/* So'zma-so'z moslash → {cost, ops:[[given raqami|-1, right raqami|-1]]} */
function align(g,r){
  const n=g.length,m=r.length,D=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n;i>=0;i--)for(let j=m;j>=0;j--){
    if(i===n)D[i][j]=m-j;
    else if(j===m)D[i][j]=n-i;
    else D[i][j]=Math.min(D[i+1][j]+1,D[i][j+1]+1,D[i+1][j+1]+swapCost(g[i].w,r[j].w));
  }
  const ops=[];
  for(let i=0,j=0;i<n||j<m;){
    if(i<n&&j<m&&D[i][j]===D[i+1][j+1]+swapCost(g[i].w,r[j].w))ops.push([i++,j++]);
    else if(i<n&&D[i][j]===D[i+1][j]+1)ops.push([i++,-1]);
    else ops.push([-1,j++]);
  }
  return{cost:D[0][0],ops};
}
/* Asl so'zlar, mos kelmagani belgilangan: [{t, off}] */
function mark(t,ops,side,g,r){
  const off=new Set();
  ops.forEach(([i,j])=>{
    const at=side?j:i;
    if(at>=0&&!(i>=0&&j>=0&&g.list[i].w===r.list[j].w))off.add(t.list[at].src);
  });
  return t.shown.map((x,i)=>({t:x,off:off.has(i)}));
}

/* ── Sababni topish ── */
const GENDER={'мой':'m','моя':'f','мое':'n','мои':'pl','твой':'m','твоя':'f','твое':'n','твои':'pl','наш':'m','наша':'f','наше':'n','наши':'pl',
  'ваш':'m','ваша':'f','ваше':'n','ваши':'pl','этот':'m','эта':'f','это':'n','эти':'pl','какой':'m','какая':'f','какое':'n','какие':'pl'};
const GENDER_UZ={m:"erkak jinsida (он)",f:"ayol jinsida (она́)",n:"o'rta jinsda (оно́)",pl:"ko'plikda (они́)"};
const ADJ_END=/(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/;
const adjGender=e=>/й$/.test(e)?'m':/я$/.test(e)?'f':/[ое]е$/.test(e)?'n':'pl';
const PERSONS=[['я','-у/-ю',/[ую]$/],['ты','-ешь/-ишь',/[еи]шь$/],['он она оно кто','-ет/-ит',/[еи]т$/],['мы','-ем/-им',/[еи]м$/],['вы','-ете/-ите',/[еи]те$/],['они','-ут/-ют yoki -ат/-ят',/[уюая]т$/]];
const VERB_END=/(ешь|ишь|ете|ите|ет|ит|ем|им|ут|ют|ат|ят|у|ю)$/;
const VERB_TAIL=/^(ешь|ишь|ете|ите|ет|ит|ем|им|ут|ют|ат|ят|у|ю|[аеияо]?ть)$/;
const NOUN_TAIL=/^(|м|ая|яя|ую|юю|ое|ее|ые|а|я|о|е|у|ю|и|ы|ь|й|ой|ей|ом|ем|ам|ям|ах|ях|ов|ев|ами|ями|ии|ие|ия|ию|ий|его|ого|ему|ому|им|ым)$/;
const LOCATIVE_U=setOf('саду лесу мосту году углу полу шкафу аэропорту порту краю льду снегу берегу');
const WORDS_ALONE=setOf('рядом потому я ты он она оно они мы вы кто что не нет да и а но или где там тут здесь это');

/* Fe'l kim bilan kelgani: gapdagi olmosh va qo'shimcha bir-biriga mos bo'lsa */
function personOf(r,j){
  const all=r.list.map(x=>x.w),w=all[j];
  return PERSONS.find(([who,,re])=>{
    if(!re.test(w))return false;
    const at=all.findIndex(x=>who.split(' ').includes(x));
    if(at<0)return false;
    /* "Я чита́ю кни́гу": fe'l allaqachon aytilgan, bu ot. "Я живу́ и рабо́таю": yana fe'l */
    return /^(и|а|но|не)$/.test(all[j-1]||'')||!all.slice(at+1,j).some(x=>re.test(x));
  });
}
/* So'zdan oldingi predlog (orada sifat yoki мой/моя turishi mumkin) */
function prepBefore(list,j){
  for(let k=j-1;k>=0&&k>=j-2;k--){
    if(PREPS.has(list[k].w))return k;
    if(!/(.ыми|.ими|ом|ем|ой|ей|ую|юю|ый|ий|ая|ое|ые|ие|ых|их|ого|его|ому|ему|ым|им)$|^(мою|твою|нашу|вашу|эту)$/.test(list[k].w))return -1;
  }
  return -1;
}
const phrase=(r,from,to)=>r.shown.slice(r.list[from].src,r.list[to].src+1).map(bare).join(' ');

/* Yolg'on sabab aytishdan ko'ra jim turiladi: gapning o'zida dalil bo'lsagina izoh beriladi */
const FORMS={'я':'меня мне мной мною','ты':'тебя тебе тобой','он':'его ему им него нему ним нем','она':'ее ей нее ней','мы':'нас нам нами','вы':'вас вам вами','они':'их им ими них ним ними'};
const ONE={'один':'m','одна':'f','одно':'n'};
const TIME_WORDS=setOf('дома вчера сегодня завтра всегда иногда никогда тогда когда куда туда сюда утра вечера');
const WHO_GENDER={'он':'m','она':'f','оно':'n','они':'pl'};
/* "я" shaklida o'zak undoshi almashadigan fe'llar */
const SHIFT={'люблю':'люб','вижу':'вид','сижу':'сид','хожу':'ход','езжу':'езд','готовлю':'готов','куплю':'куп','сплю':'сп','прошу':'прос','пишу':'пис','плачу':'плат','встречу':'встрет'};
const FIXED=setOf('кафе метро кино такси радио пальто кофе меню интервью');
const DAYS=/^(понедельник|вторник|сред|четверг|пятниц|суббот|воскресень|час|минут|утр|вечер|раз|год)/;
const NOT_PAST=/^(стол|школ|дел(?!а[лт])|сел|зал|журнал|канал|отдел|футбол|угол|масл|числ|кресл|пол|мыл[оа]$|урал|материал|вокзал|сигнал|финал|апрел|недел)/;
const TAKES_NI=/^(дай|дам$|принес|возьми|покаж|чита|прочита|вид|виж|увид|увиж|зна|люб|куп|покупа|хочу|хоче|хоти|слуша|смотр|посмотр|изуча|пью|пьё|пье|ем$|ест$|ешь$|едим|едите|едят|дела|сдела|пиш|пис|напиш|учу|учи|ищ|беру|бере|возьм|готов|помн|понима|жду|жде|встреча|открыва|закрыва|продаю|продае|рису|мою$|моет)/;
const MOVES=/^(иду|иде|идти|еду|еде|ехать|хож|ход|езж|езд|пойд|пойт|поед|поех|шел|шла|шли|пошел|пошла|пошли|приех|приед)/;
const BEFORE_INF=/^(хочу|хоче|хоти|могу|може|можно|нельзя|нужно|надо|люб|буд[уе]|умею|умее|долж(ен|н[аы])|нач(ал|н)|начина|забыл|успел|смог|решил|привык|устал|перестал|продолжа|готов[аы]?$|рад[аы]?$)/;
const DESCRIBES=/(.ыми|.ими|ый|ий|ой|ая|яя|ое|ее|ые|ие|ую|юю|ого|его|ых|их|ому|ему|ом|ем)$|^(мо|тво|сво)[йяеиюё]$|^(наш|ваш)[аеиу]?$|^эт(от|а|о|и|у)$/;

/* Yurish fe'llari: piyoda/ulovda va hozir bir tomonga/doim. Bitta harf farq qilsa ham (идём — е́дем) bu imlo emas, ma'no */
function travelTip(a,b,right){
  const kind=w=>{const m=moveOf(w);return m&&/^(foot|ride)$/.test(m.root)&&(!m.pre||(!m.often&&/^(по|при)$/.test(m.pre)))?[0,m.root,m.pre||(m.often?'often':'once')]:null},x=kind(a),y=kind(b);
  if(!x||!y||String(x)===String(y))return'';
  const how=x[1]!==y[1]?" Piyoda: идти́, ulovda: е́хать.":'',when=x[2]!==y[2]&&/once|often/.test(x[2])&&/once|often/.test(y[2])?" Hozir bir tomonga: иду́, е́ду. Doim yoki borib-kelish: хожу́, е́зжу.":'';
  return how||when?`Bu yerda «${right}» kerak.${how}${when}`:'';
}
/* ── A2: old qo'shimchali harakat fe'llari ── "вы́шел" → {pre:'вы', root:'foot', often:false, past:'л'} */
const PRE='(при|у|во|в|вы|пере|до|подо|под|ото|от|зо|за|про|по|со|с)?ъ?';
const MOVE=[['foot',0,'(?:ид(?:у|ешь|ет|ем|ете|ут|ти)|шел|шл[аио]|й?ти|й?д(?:у|ешь|ет|ем|ете|ут)|йд(?:и|ите))'],['foot',1,'(?:хожу|ход(?:ишь|ит|им|ите|ят|ить|ил[аио]?|и))'],['ride',0,'(?:ехал[аио]?|ехать|ед(?:у|ешь|ет|ем|ете|ут))'],['ride',1,'(?:езжа(?:ю|ешь|ет|ем|ете|ют|ть|л[аио]?|й|йте)|езжу|езд(?:ишь|ит|им|ите|ят|ить|ил[аи]?))'],
  ['fly',0,'(?:лете(?:л[аио]?|ть)|лечу|лет(?:ишь|ит|им|ите|ят))'],['fly',1,'лета(?:ю|ешь|ет|ем|ете|ют|ть|л[аио]?)'],['carry',0,'нес(?:у|ешь|ет|ем|ете|ут|ти|л[аио]|и|ите)?'],['carry',1,'(?:ношу|нос(?:ишь|ит|им|ите|ят|ить|ил[аио]?))'],
  ['drive',0,'вез(?:у|ешь|ет|ем|ете|ут|ти|л[аио]|и|ите)?'],['drive',1,'воз(?:ишь|ит|им|ите|ят|ить|ил[аио]?)'],['lead',0,'(?:вел[аио]?|вести|вед(?:у|ешь|ет|ем|ете|ут|и|ите))'],['lead',1,'вод(?:ишь|ит|им|ите|ят|ить|ил[аио]?)']].map(([root,often,re])=>({root,often:!!often,re:new RegExp(`^${PRE}${re}$`)}));
const PRE_SAME={'во':'в','подо':'под','ото':'от','зо':'за','со':'с'};
const PRE_UZ={'при':'yetib kelish','у':'ketish','в':'ichkariga kirish','вы':'tashqariga chiqish','пере':"kesib o'tish yoki ko'chish",'до':'oxirigacha yetib borish','под':'yaqinlashish','от':'uzoqlashish','за':"yo'l-yo'lakay kirish",'про':"yonidan yoki ichidan o'tish",'по':"yo'lga tushish"};
const CARRY_UZ={'при':'olib kelish','у':'olib ketish','от':'eltib berish'};
const WAY_UZ={foot:'piyoda',ride:'ulovda',fly:'uchib',carry:"qo'lda",drive:'ulovda',lead:'yetaklab'};
function moveOf(w){
  if(/^(нести|дети|пути|в|у)$/.test(w)&&w!=='нести')return null;
  for(const m of MOVE){const x=w.match(m.re);if(x&&!(m.root==='foot'&&/^(ти|д(у|ешь|ет|ем|ете|ут))$/.test(w)))return{pre:PRE_SAME[x[1]]||x[1]||'',root:m.root,often:m.often}}
  return null;
}
const isCarry=m=>/^(carry|drive|lead)$/.test(m.root);
const MOVE_PAST=/(шел|шл[аио]|ехал[аио]?|л[аио]|лете?л|ходил|нес|вез|вел|[аи]л)$/;
function moveTip(a,b,right){
  const x=moveOf(a),y=moveOf(b);
  if(y&&a===b+'л'&&/(нес|вез)$/.test(b))return`Erkak haqida o'tgan zamon qisqa, -л siz: «${right}».`;
  if(!x||!y||isCarry(x)!==isCarry(y)||(!x.pre!==!y.pre))return'';
  if(x.pre!==y.pre){
    const mean=isCarry(y)?CARRY_UZ:PRE_UZ;
    if(!mean[y.pre])return'';
    return`Bu yerda «${right}» kerak: ${y.pre}- — ${mean[y.pre]}${x.root!==y.root?', '+WAY_UZ[y.root]:''}.${mean[x.pre]?` ${x.pre[0].toUpperCase()+x.pre.slice(1)}- esa ${mean[x.pre]}.`:''}`;
  }
  if(x.root!==y.root&&isCarry(y)&&/^(пере|про|по|за|под)$/.test(y.pre))return''; // "перевёл де́ньги, перенёс встре́чу": ko'chma ma'no
  if(x.root!==y.root)return isCarry(y)?`Bu yerda «${right}» kerak. Нести́ — qo'lda, везти́ — ulovda, вести́ — odam yoki hayvonni yetaklab.`
    :y.pre==='пере'?`Bu yerda «${right}» kerak. Ko'chani piyoda kesib o'tish: перейти́, yangi uyga ko'chish: перее́хать.`
    :`Bu yerda «${right}» kerak. Piyoda: идти́, ulovda: е́хать${x.root==='fly'||y.root==='fly'?', uchib: лете́ть':''}.`;
  if(x.often!==y.often&&y.pre==='при'&&!isCarry(y)&&MOVE_PAST.test(a)&&MOVE_PAST.test(b))return y.often?`Bu yerda «${right}»: kelib ketdi yoki doim kelardi. Bir marta kelgan, hozir shu yerda: пришёл, прие́хал.`:`Bu yerda «${right}»: bir marta keldi. Приходи́л, приезжа́л — kelib ketdi yoki doim kelardi.`;
  const tense=w=>MOVE_PAST.test(w)?1:/(ть|ти)$/.test(w)?2:3;
  if(x.often!==y.often&&tense(a)!==tense(b))return'';
  if(x.often!==y.often)return y.pre?(y.often?`Bu yerda takror yoki jarayon shakli kerak: «${right}».`:`Bu yerda bir marta, tugagan ish: «${right}».`)
    :isCarry(y)?`Bu yerda «${right}» kerak. Hozir bir tomonga: несу́, везу́, веду́. Doim yoki borib-kelish: ношу́, вожу́.`:'';
  const X=MOVE_PAST.test(a)&&a.match(/([аои]?)$/)[1],Y=MOVE_PAST.test(b)&&b.match(/([аои]?)$/)[1];
  if(X!==false&&Y!==false&&X!==Y)return`O'tgan zamonda qo'shimcha kim haqida ekaniga bog'liq (erkak: ${y.root==='foot'&&!y.often?'шёл':/^(carry|drive)$/.test(y.root)?'принёс, -л siz':'-л'}, ayol -ла, ko'plik -ли): «${right}».`;
  return'';
}
/* Old qo'shimchaga mos predlog: вы́шел из, вошёл в, дошёл до ... */
const PRE_PREP={'вы':'из','в':'в','до':'до','под':'к','от':'от'};
function movePrepTip(r,j){
  const W=r.list.map(x=>x.w),b=PREP_PAIR[W[j]]||W[j];
  for(let k=j-1;k>=0&&k>=j-2;k--){
    const m=moveOf(W[k]);
    if(m)return m.pre&&PRE_PREP[m.pre]===b?`${m.pre[0].toUpperCase()+m.pre.slice(1)}- (${isCarry(m)?'olib ':''}${PRE_UZ[m.pre]}) bilan «${b}» keladi: ${phrase(r,k,Math.max(j,nounAfter(r,j)>=0?nounAfter(r,j):Math.min(j+1,W.length-1)))}.`:'';
  }
  return'';
}
/* "Turibdi" uch xil, "qo'ydi" ham */
const STAND=[[/^сто(ит|ят|ял[аио]?|ю|ять)$/,/^лежа?(ит|ат|ал[аио]?|у|ать|л[аио]?)$/,/^вис(ит|ят|ел[аио]?|еть)$/],[/^(?:по)?став(ил[аи]?|ить|лю|ишь|ит|им|ите|ят|ь|ьте)$/,/^(?:полож(ил[аи]?|ить|у|ишь|ит|им|ите|ат|и)|кла(д(у|ешь|ет|ем|ете|ут|и|ите)|л[аи]?|сть))$/,/^(?:повес(ил[аи]?|ить|ишь|ит|им|ите|ят|ь|ьте)|веша(ю|ешь|ет|ем|ете|ют|ть|л[аи]?|й|йте))$/]];
function standTip(a,b,right){
  for(let n=0;n<2;n++){
    const x=STAND[n].findIndex(re=>re.test(a)),y=STAND[n].findIndex(re=>re.test(b));
    if(y>=0&&x!==y&&(x>=0||(n===0&&a==='есть')))return n?`Bu yerda «${right}» kerak. Поста́вить — tik qo'yish, положи́ть — yotqizib qo'yish, пове́сить — osish.`
      :`Bu yerda «${right}» kerak. Стои́т — tik turibdi, лежи́т — yotibdi, виси́т — osilib turibdi.`;
  }
  return'';
}
const QUANTITY=/^(много|мало|несколько|сколько|немного|столько|хватит|хватает|хватило)$/;
const pluralOf=b=>/(ов|ев|ей)$/.test(b)||(/[^аеиоуыэюяйь]$/.test(b)&&(!/(ит|ет|ят|ат|ут|ют|им|ем|[аяиуе]л)$/.test(b)||/(минут|конфет|газет|котлет|проблем|систем|тем|кресел|чисел)$/.test(b))&&b!=='человек'); // "мно́го книг, друзе́й"; "мно́го воды́" birlik

/* Fe'l juftlari: [jarayon yoki takror, bir marta va tugagan]. Bitta harf farq qilsa ham (де́лал — сде́лал) bu imlo emas */
const ASPECT=[[/^дела/,/^сдела/],[/^чита/,/^(про|до)чита/],[/^пи(ш|с)/,/^напи(ш|с)/],[/^покупа/,/^куп/],[/^говор/,/^ска(з|ж)/],[/^(бра|бер)/,/^(взя|возьм)/],[/^звон/,/^позвон/],[/^готов/,/^приготов/],[/^смотр/,/^посмотр/],
  [/^открыва/,/^откр(ы(?!ва)|о)/],[/^закрыва/,/^закр(ы(?!ва)|о)/],[/^помога/,/^помо(ч|г(?!а)|ж)/],[/^приход/,/^при(ш|д|й)/],[/^приезжа/,/^прие(х|д)/],[/^да(ва|ю|е)/,/^да(ть|м$|шь$|ст$|д|л|й)/],[/^показыва/,/^пока(з(?!ыва)|ж)/],
  [/^(мыть|мыл|мо[юе])/,/^(по|вы)м(ы|о)/],[/^убира/,/^уб(р|ер)/],[/^пла(т|ч)/,/^запла(т|ч)/],[/^забыва/,/^заб(ы(?!ва)|уд)/],[/^уч[ауи]/,/^выуч/],[/^(пить|пил|пь)/,/^вып/],[/^начина/,/^нач(а|н)/],[/^отвеча/,/^ответ/],[/^спрашива/,/^спрос|^спрош/],
  [/^встреча/,/^встрет/],[/^понима/,/^пон(я|им(?!а)|ял)/],[/^реша/,/^реш(?!а)/],[/^стро/,/^постро/],[/^гуля/,/^погуля/],[/^обеда/,/^пообеда/],[/^ужина/,/^поужина/],[/^стира/,/^постира/],[/^игра/,/^поигра/],[/^жд/,/^подожд/],[/^приноси|^приношу/,/^принес/],
  [/^клад|^клал|^класть/,/^полож/],[/^став(?!а)/,/^постав/],[/^веша/,/^повес/],[/^вста(ва|ю|е)/,/^вста(н|л|ть)/],[/^включа/,/^включ(?!а)/],[/^выключа/,/^выключ(?!а)/],[/^нажима/,/^наж(м|а)/],[/^теря/,/^потеря/],[/^опаздыва/,/^опозда/],
  [/^оставля/,/^остав(?!ля)/],[/^заполня/,/^заполн(?!я)/],[/^получа/,/^получ(?!а)/],[/^снима/,/^сн(я|им(?!а))/]];
const isPast=w=>!NOT_PAST.test(w)&&/[аяиеыу]л[аои]?$/.test(w),isFuture=w=>/^(завтра|послезавтра|скоро)$/.test(w)||/^буд[уе]/.test(w);
function aspectOf(w){
  for(let n=0;n<ASPECT.length;n++){const k=ASPECT[n].findIndex(re=>re.test(w));if(k>=0&&(isPast(w)||/(ть|чь|ти|те|й|и|ю|у|шь|т|м)$/.test(w)))return{n,done:k===1}}
  return null;
}
const COMMAND=/(й|и|ь)(те)?$/;
const START=/^(нача|начн|начин|продолж|переста|законч|кончи|привык|устал|уме|научи)/,DONE=/^(забыл|успе|смог)/;
function aspectTip(a,b,words,j,right,r){
  const INF=/(ть|чь|ти)$/;
  if(INF.test(b)&&INF.test(a)){
    const k=words.slice(0,j).findLastIndex(w=>START.test(w)||DONE.test(w)||w==='нельзя'),A=aspectOf(a),B=aspectOf(b),pair=A&&B&&A.n===B.n&&A.done!==B.done,PRE=/^(с|за|по|при|на|вы|про|от|вы|у)$/;
    if(k>=0&&j-k<=3&&!words.slice(k+1,j).some(w=>INF.test(w))){
      const w=words[k],name=said(r,k).toLowerCase();
      const more=pair?A.done:a.endsWith(b)&&PRE.test(a.slice(0,-b.length)),less=pair?B.done:b.endsWith(a)&&PRE.test(b.slice(0,-a.length));
      if(w==='нельзя'){if(more||less)return`Нельзя́ + jarayon so'zi: mumkin emas, taqiq. Нельзя́ + natija so'zi: iloji yo'q. Bu yerda «${right}».`}
      else if(START.test(w)&&more)return`«${name}» dan keyin faqat jarayon so'zi keladi: «${right}».`;
      else if(DONE.test(w)&&less)return`«${name}» dan keyin natija so'zi keladi (bir marta, tugagan ish): «${right}».`;
    }
  }
  const x=aspectOf(a),y=aspectOf(b);
  if(/^(при(шлось|дется)|хочется|хотелось)$/.test(words[j-1])&&infForm(a)&&infForm(b))return''; // ikkala tur ham bo'laveradi
  if(!x||!y||x.n!==y.n||(/(ть|чь|ти)$/.test(a)&&!/(ть|чь|ти)$/.test(b)))return'';
  const before=words.slice(Math.max(0,j-3),j);
  if(x.done&&!y.done){
    if(before.some(w=>/^буд[уе]/.test(w)))return`«Бу́ду» bilan faqat jarayon so'zi keladi: «${right}».`;
    if(words[j-1]==='не'&&/(й|и)(те)?$/.test(b)&&/(й|и|ь)(те)?$/.test(a))return`"Qilma(ng)" deyish uchun не + jarayon so'zi: не ${right}.`;
    return`Bu yerda jarayon yoki takror so'zi kerak (nima bilan band edi, tez-tez): «${right}».`;
  }
  if(!x.done&&y.done&&words[j-1]==='не'&&/^(забуд|потеря|опозда|упад)[а-я]*(те|ь|й|и)$/.test(b)&&COMMAND.test(a))return`"Ehtiyot bo'ling" ma'nosida не + natija so'zi: не ${right}.`;
  if(!x.done&&y.done)return isPast(a)&&!isPast(b)&&VERB_END.test(b)?`Kelasi zamon kerak: bir marta, oxiriga yetadi: «${right}».`:`Bu yerda natija so'zi kerak (bir marta, tugagan ish): «${right}».`;
  /* Bir xil juft a'zosi, zamoni boshqa: "за́втра позвони́л" */
  if(isPast(a)&&!isPast(b)&&VERB_END.test(b)&&!COMMAND.test(b))return y.done?`-л o'tgan zamon. Bu yerda kelasi zamon kerak: «${right}».`:`-л o'tgan zamon. Bu yerda hozirgi zamon kerak: «${right}».`;
  if(COMMAND.test(b)&&b===a+'те')return`Siz (вы) deb murojaat qilinganda oxiriga -те qo'shiladi: «${right}».`;
  if(COMMAND.test(a)&&a===b+'те')return`Sen (ты) deb murojaat qilinganda -те qo'shilmaydi: «${right}».`;
  return'';
}
/* "Menga kerak / yoqadi" gapi va kimga? savolini talab qiladigan fe'llar */
const FEELS=/^(нуж(ен|на|но|ны)|надо|нрав(ится|ятся|ил.*)|понрав.*|скучно|холодно|жарко|интересно|трудно|легко|больно|весело)$/;
const TO_WHOM=/^(по)?(звон|помога|помог|помоч)|^(на)?пи(ш|с)|^(по)?дар|^ска(ж|з)|^(говор|отвеч|ответ|дай|дам$|даю|дал|дать|пока(ж|з)|совет|обеща)/;
const TO_ME={'мне':'menga','тебе':'senga','ему':'unga','ей':'unga','нам':'bizga','вам':'sizga','им':'ularga'};
const NEED={'нужен':"Kerakli narsa erkak jinsida (он)",'нужна':"Kerakli narsa ayol jinsida (она́)",'нужно':"Fe'l oldida va o'rta jins (оно́) bilan",'нужны':"Kerakli narsalar ko'plikda (они́)"};

/* ── A2: sifat va egalik so'zi ot bilan birga o'zgaradi ── */
const MOD_END='ый|ий|ой|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ым|им|ом|ем|ей|ую|юю|ых|их|ыми|ими';
const MODS=[/^(мо|тво|сво)(й|я|е|и|его|ей|ему|им|ем|ю|их|ими)$/,/^(наш|ваш)(|а|е|и|его|ей|ему|им|ем|у|их|ими)$/,/^(эт)(от|а|о|и|ого|ой|ому|им|ом|у|их|ими)$/,new RegExp(`^(.{2,}?)ь?(${MOD_END})$`)];
function modOf(w){
  for(let n=0;n<MODS.length;n++){const m=w.match(MODS[n]);if(m)return{stem:m[1],end:m[2],sure:n<3||!/^(ом|ем|ой|ей)$/.test(m[2])}}
  return null;
}
/* Sifatdan keyingi ot raqami yoki -1 */
function nounAfter(t,j){
  const list=t.list,apart=k=>/[.,!?;:…]$/.test(t.shown[list[k].src]); // "до́рого, пожа́луйста": tinish bilan ajralgan so'z ot emas
  let k=j+1;
  if(apart(j))return -1;
  while(k<list.length&&!apart(k)&&k<j+3&&modOf(list[k].w)&&k+1<list.length&&!/^(я|ты|он|она|мы|вы|они|его|ее|их)$/.test(list[k].w)&&(modOf(list[k].w).sure||(/([аяыиеую]|ой|ей|ом|ем)$/.test(list[k+1].w)&&!/(ешь|ете|ите|ют|ть|ти|[аяиеыу]л[аои]?)$/.test(list[k+1].w)&&!WORDS_ALONE.has(list[k+1].w))))k++; // мое́й мла́дшей сестры́
  return k<list.length&&!PREPS.has(list[k].w)&&!WORDS_ALONE.has(list[k].w)?k:-1;
}
const MONTH=/^(январ|феврал|март|апрел|ма[йяе]$|июн|июл|август|сентябр|октябр|ноябр|декабр)/;
function modifierTip(a,b,r,j,at){
  const x=modOf(a),y=modOf(b),k=nounAfter(r,j);
  if(!x||!y||k<0||x.stem!==y.stem||x.end===y.end)return null;
  const noun=r.list[k].w,prep=at>=0?r.list[at].w:'',full=phrase(r,at>=0?at:j,k),e=y.end;
  const kind=t=>/^(ыми|ими)$/.test(t)?'with':/^(ого|его)$/.test(t)?'gen':/^(ому|ему)$/.test(t)?'dat':/^(ым|им)$/.test(t)?'ins':/^(ом|ем)$/.test(t)?'loc':/^(ой|ей)$/.test(t)?'fem':/^(ых|их)$/.test(t)?'many':'';
  const type=kind(e),was=kind(x.end);
  if(!type||type===was)return null; // "в хоро́шом": qo'shimcha to'g'ri tanlangan, imlosi xato
  if(MONTH.test(noun)&&type==='gen'&&!prep)return`Qachon? savoliga sana -ого oladi: ${full}.`;
  if(type==='many'){const q=headBefore(r.list,j);return`Ko'plikda oldidagi so'z ham o'zgaradi, bu yerda -ых/-их: ${q>=0&&q>=j-2&&!prep&&(QUANTITY.test(r.list[q].w)||r.list[q].w==='нет')?phrase(r,q,k):full}.`}
  if(type==='with'&&/(ами|ями|ьми)$/.test(noun))return`Ko'plikda oldidagi so'z ham o'zgaradi, "bilan" ma'nosida -ыми/-ими: ${full}.`;
  if(type==='with'||(type==='ins'&&/[ая]м$/.test(noun)))return type==='with'?'':`Ko'plikda oldidagi so'z ham o'zgaradi, -ga ma'nosida -ым/-им: ${full}.`;
  const start=was?'':"Faqat ot emas, oldidagi so'z ham o'zgaradi. ";
  if(type==='loc'&&/^(в|во|на|о|об)$/.test(prep)&&/[еиу]$/.test(noun))
    return was==='ins'?`-ым/-им «bilan» ma'nosida. Bu yerda -ом/-ем kerak: ${full}.`:`${start}Erkak va o'rta rodda bu yerda -ом/-ем: ${full}.`;
  if(type==='fem'&&/([еиы]|ой|ей|ью)$/.test(noun)&&(prep||y.stem.length<4||x.sure))return`${start}Ayol rodidagi so'z oldida -ой/-ей: ${full}.`;
  if(type==='gen'&&/[ая]$/.test(noun))return`${start}Erkak va o'rta rodda bu yerda -ого/-его: ${full}.`;
  if(type==='dat'&&/[уюе]$/.test(noun))return`${start}Erkak va o'rta rodda bu yerda -ому/-ему: ${full}.`;
  if(type==='ins'&&/(ом|ем)$/.test(noun))return was==='loc'?`Otda -ом, uning oldidagi sifatda esa -ым/-им: ${full}.`:`${start}Erkak va o'rta rodda bu yerda -ым/-им: ${full}.`;
  return'';
}
/* ── A2: -ся ── */
const SELF=/(у|ю|шь|т|м|те|ть|ти|чь|л|ла|ло|ли|й|и)(ся|сь)$/;
const verbStem=w=>w.replace(/(ешь|ишь|ете|ите|ет|ит|ем|им|ут|ют|ат|ят|у|ю|[аяиеыуо]?ть|ти|[аяиеыу]?л[аои]?|йте|й|и)$/,'');
function selfTip(a,b,right){
  const x=SELF.test(a),y=SELF.test(b),A=a.replace(/с[яь]$/,''),B=b.replace(/с[яь]$/,'');
  const ova=B.match(/^(.+)у(ю|ешь|ет|ем|ете|ют)$/);
  if(ova&&(x?A:a)===`${ova[1]}ова${ova[2]}`)return`-овать bilan tugagan fe'lda -ова- o'rniga -у- keladi: «${right}».`;
  if(!x&&!y)return'';
  if(x&&y){
    if(A===B)return`Unlidan keyin -сь, undoshdan keyin -ся: «${right}».`;
    if(/ть$/.test(A)&&A===B+'ь')return`Kim qilayotgani aytilsa -тся, ь siz: «${right}».`;
    if(/ть$/.test(B)&&B===A+'ь')return`Fe'lning -ть shakli kerak, shuning uchun -ться: «${right}».`;
    return'';
  }
  /* Ikkalasi bitta fe'l bo'lsagina: "встре́ча — встре́тимся", "футбо́л" emas */
  const root=verbStem(B);
  if(root===B||root.length<2||verbStem(A)!==root||WORDS_ALONE.has(A)||WORDS_ALONE.has(B)||(/л[аои]?$/.test(B)&&NOT_PAST.test(B)))return'';
  const learn=/^уч/.test(B);
  if(y)return`Fe'l oxirida -ся (-сь) kerak: «${right}».${learn?" Учи́ться — o'qish, учи́ть — nimanidir o'rganish.":''}`;
  return`Bu yerda -ся (-сь) kerak emas: «${right}».${learn?" Учи́ть — nimanidir o'rganish, учи́ться — o'qish.":''}`;
}
/* "Bilan" shaklini «с» siz oladigan fe'llar */
const WITHOUT_S=/^(доволе|доволь|интерес|занима|заним|польз|увлек|горж)/;
/* ── A2: qiyos va sana ── */
const COMPARE=/^(лучше|хуже|больше|меньше|дешевле|дороже|старше|моложе|младше|выше|ниже|раньше|позже|чаще|реже|легче|проще|ближе|дальше|тише|громче|короче|шире|уже|чище|моложе)$|^(интересн|удобн|красив|вкусн|быстр|медленн|холодн|тепл|сильн|умн|добр|важн|нужн|трудн|сложн|длинн|полезн|опасн|весел|спокойн|свет[л]|темн|нов|стар|свеж|вежлив|серьезн)ее$/;
/* -ее: "удо́бнее" qiyos, "си́нее, хоро́шее" esa o'rta roddagi sifat */
const SOFT=/^(син|последн|соседн|домашн|летн|зимн|осенн|весенн|вечерн|утренн|средн|верхн|нижн|ранн|поздн|древн|сегодняшн|вчерашн|завтрашн|лишн|внутренн|внешн|задн|передн|дальн|ближн|крайн|искренн|здешн|прежн|давн)ее$/;
const isCompare=w=>COMPARE.test(w)||(/[^аеиоуыэюяжшщчцьй]ее$/.test(w)&&w.length>4&&!SOFT.test(w));
const ORDINAL={'первого':1,'второго':2,'третьего':3,'четвертого':4,'пятого':5,'шестого':6,'седьмого':7,'восьмого':8,'девятого':9,'десятого':10,'одиннадцатого':11,'двенадцатого':12};
function compareTip(g,r,missing,extra){
  const G=g.list.map(x=>x.w),W=r.list.map(x=>x.w),c=W.findIndex(w=>isCompare(w));
  if(c<0)return'';
  const word=said,chem=W.indexOf('чем',c),gc=G.findIndex(w=>isCompare(w)),wrong=gc>=0&&/^(из|от|с|до)$/.test(G[gc+1]||'')?gc+1:-1;
  if(extra.some(i=>G[i]==='более'&&isCompare(G[i+1]||'')))return`«Бо́лее» ortiqcha: «${word(r,c)}» ning o'zida "-roq" ma'nosi bor.`;
  if(wrong>=0&&extra.includes(wrong)){
    if(chem>=0&&!G.includes('чем'))return`Qiyosda "-dan" «${G[wrong]}» emas, «чем» bilan aytiladi: ${phrase(r,chem,Math.min(chem+1,W.length-1))}.`;
    if(chem<0&&W[c+1]&&!PREPS.has(W[c+1]))return`Qiyosda «${G[wrong]}» qo'yilmaydi: ${phrase(r,c,c+1)}.`;
  }
  if(chem<0&&extra.some(i=>G[i]==='чем'&&i===gc+1)&&W[c+1])return`«Чем» dan keyin so'z bosh shaklda turadi. «Чем» siz esa: ${phrase(r,c,c+1)}.`;
  return'';
}
/* Soat: "yetti yarim" = полови́на восьмо́го */
function halfTip(a,b,W,j,r){
  if(!/^(половина|четверть|половине)$/.test(W[j-1]||'')||!ORDINAL[b])return'';
  const mine=ORDINAL[a]||NUMBER[a]||(/^\d+$/.test(a)?Number(a):0),full=phrase(r,j-1,j);
  if(!mine||mine>12)return'';
  if(mine%12===ORDINAL[b]-1)return`Ruschada keyingi soat aytiladi: ${full}.`;
  return ORDINAL[a]?'':`«${said(r,j-1)}» dan keyin tartib son -ого bilan keladi: ${full}.`;
}
/* Odam oldiga к, odam oldida у */
const PERSON=/^(врач|доктор|друг|друз|брат|сест|мам|пап|родител|директор|начальник|сосед|учител|бабушк|дедушк|коллег|анн[аеуы]|али$|ольг|мадин|тимур|стоматолог|терапевт|клиент|мастер|парикмахер|дяд|тет[яеию]|сын|доч|муж|жен|подруг|адвокат|нотариус|менеджер|сотрудник|нему|ней|ним|них|нее|него|мне|меня|тебе|тебя|нам|нас|вам|вас)/;

/* Qayerda? va qayerga? juftlari: [qayerda, qayerga] */
const PLACES=[['дома','домой'],['где','куда'],['там','туда'],['здесь','сюда'],['тут','сюда']];
const PLACE_UZ={'дома':'до́ма = uyda','домой':'домо́й = uyga','где':'где = qayerda','куда':'куда́ = qayerga','там':'там = u yerda','туда':'туда́ = u yerga','здесь':'здесь = bu yerda','тут':'тут = bu yerda','сюда':'сюда́ = bu yerga'};

/* So'zni boshqarayotgan oldingi so'z raqami: orada faqat sifat yoki мой/моя bo'lishi mumkin */
function headBefore(list,j){
  let k=j-1;
  while(k>=0&&DESCRIBES.test(list[k].w)&&!QUANTITY.test(list[k].w)&&!PREPS.has(list[k].w)&&!TAKES_NI.test(list[k].w))k--;
  return k;
}

/* ── A2, 37-44 ── */
const PUT=w=>STAND[1].some(re=>re.test(w))||/^(сел[аи]?|сяд[а-я]+|сесть|сажусь|садись|садитесь|лег|легл[аи]|ляг[а-я]*|лечь|ложусь|ложись|ложитесь)$/.test(w);
/* Ko'plik: -ах/-ях, -ами/-ями, -ам/-ям */
const manyKind=w=>w.length<4||/^(потом|самим)$/.test(w)?'':/[ая]х$/.test(w)?'in':/([ая]|дь|ть)ми$/.test(w)&&!/^(вами|нами|сами)$/.test(w)?'with':/[ая]м$/.test(w)?'to':'';
function manyTip(a,b,words,j,at,head,right,r){
  const t=manyKind(b),p=samePrefix(a,b);
  if(!t||t===manyKind(a)||modOf(a)?.sure&&!NOUN_TAIL.test(a.slice(p))||WORDS_ALONE.has(a)||p<3||!(NOUN_TAIL.test(a.slice(p))||/^друг/.test(a)))return'';
  const prep=at>=0?words[at]:'',full=at>=0?phrase(r,at,j):`«${right}»`;
  if(t==='in')return/^(в|во|на)$/.test(prep)?`Qayerda? savoliga ko'plikda -ах/-ях: ${full}.`:/^(о|об)$/.test(prep)?`"Haqida" ma'nosida ko'plikda -ах/-ях: ${full}.`:'';
  if(t==='with'){
    if(/^(с|со)$/.test(prep))return`"Bilan" ma'nosida ko'plikda -ами/-ями${/ьми$/.test(b)?' (де́ти, лю́ди: -ьми)':''}: ${full}.`;
    if(/^(под|над|за|перед|между)$/.test(prep)||(!prep&&WITHOUT_S.test(head)))return`«${prep?said(r,at).toLowerCase():said(r,words.lastIndexOf(head,j))}» dan keyin ko'plikda -ами/-ями: ${full}.`;
    return'';
  }
  if(/^(к|ко|по)$/.test(prep))return`«${prep}» dan keyin ko'plikda -ам/-ям: ${full}.`;
  return!prep&&TO_WHOM.test(head)?`Kimga? savoliga ko'plikda -ам/-ям: ${full}.`:'';
}
const OWN=/^сво(й|я|е|и|его|ей|ему|им|ем|ю|их|ими)$/,MINE=/^(мо|тво)(й|я|е|и|его|ей|ему|им|ем|ю|их|ими)$|^(наш|ваш)(|а|е|и|его|ей|ему|им|ем|у|их|ими)$/,THEIRS=/^(его|ее|их)$/,SELF_WORD=/^(себя|себе|собой)$/;
const pastForm=w=>isPast(w)||(MOVE_PAST.test(w)&&!!moveOf(w)),infForm=w=>/(ть|ти|чь)$/.test(w);
/* Bir fe'lning boshqa shakli: придёшь ~ пришёл, помо́жешь ~ помо́г */
function sameVerb(a,b){
  const x=aspectOf(a),y=aspectOf(b),m=moveOf(a),n=moveOf(b);
  return(x&&y&&x.n===y.n)||(m&&n&&m.root===n.root&&m.pre===n.pre)||samePrefix(a,b)>=Math.max(3,Math.min(a.length,b.length)-3);
}
/* Qisqa sifat: [erkak, ayol, o'rta, ko'plik] */
const SHORT=['занят занята занято заняты','согласен согласна согласно согласны','доволен довольна довольно довольны','готов готова готово готовы','болен больна больно больны','уверен уверена уверено уверены','свободен свободна свободно свободны','рад рада радо рады','должен должна должно должны','прав права право правы','здоров здорова здорово здоровы','похож похожа похоже похожи','знаком знакома знакомо знакомы'].map(x=>x.split(' '));
const KOTOR=/^котор(ый|ая|ое|ые|ого|ому|ым|ом|ой|ую|ых|ыми)$/;
/* кото́рый oxiridan rod: -ым ham erkak, ham ko'plik bo'lishi mumkin → '' */
const kotorKind=(w,prep)=>{const e=w.slice(5);return/^(ая|ой|ую)$/.test(e)?'f':/^(ые|ых|ыми)$/.test(e)?'pl':e==='ым'?(/^(с|со|над|под|за|перед|между)$/.test(prep)?'m':''):'m'};
function clauseTip(a,b,words,j,right,r){
  if(KOTOR.test(b)){
    if(a==='что')return`Oldidagi so'zni tasvirlaganda «что» emas, «кото́рый» shakli keladi: «${right}».`;
    if(KOTOR.test(a)&&words.indexOf('который')!==0){
      const p=PREPS.has(words[j-1])?words[j-1]:'',x=kotorKind(a,p),y=kotorKind(b,p),n=j-1-(p?1:0),full=p?phrase(r,j-1,j):right;
      if(n<0)return'';
      const born=/^который$/.test(b)?"erkak jinsi":b==='которое'?"o'rta jins":'',mixed=/^котор(ый|ое)$/.test(a)&&born;
      if(((x&&y&&x!==y)||mixed)&&words[n].length>2&&!KOTOR.test(words[n]))return`«Кото́рый» rodi va soni tasvirlanayotgan so'zga qaraydi (${born||{f:'ayol jinsi',m:"erkak yoki o'rta jins",pl:"ko'plik"}[y]}): «${full}».`;
      if(x&&x===y)return p?`«Кото́рый» shakli oldidagi predlogga qarab o'zgaradi: «${full}».`:`«Кото́рый» shakli o'z gapidagi savolga qaraydi (kim? kimni? kimga?): «${full}».`;
      return'';
    }
  }
  const short=SHORT.find(f=>f.includes(b));
  if(short&&a!==b){
    /* "Я свобо́дный": gapiruvchi erkakmi, ayolmi — noma'lum, bitta shakl aytib yuborilmaydi */
    const mine=b===short[1]&&words.includes('я')?'.':`: «${right}».`;
    if(short.includes(a))return b===short[3]&&words.includes('вы')&&!words.includes('они')?`«Вы» bilan bitta odamga ham ko'plik shakli: «${right}».`:b===short[2]||a===short[2]?'':`Qisqa shakl egaga qarab o'zgaradi (erkak, ayol -а, ko'plik -ы/-и)${mine}`;
    if(/(ый|ий|ой|ая|ое|ые|ие)$/.test(a)&&!/^рад/.test(a)&&b!==short[2]&&[short[0],short[1].slice(0,-1)].some(x=>[x,x+'н'].includes(a.slice(0,-2))))return`Hozirgi holat qisqa shaklda aytiladi, -ый/-ая siz${mine}`;
  }
  const how=words.lastIndexOf('как',j-1);
  if(how>1&&words[how-1]==='тем'&&words[how-2]==='перед'&&j-how<4&&infForm(b)&&!infForm(a)&&(VERB_END.test(a)||pastForm(a))&&sameVerb(a,b))return`«Пе́ред тем как» dan keyin, ikkala ishni bitta odam qilsa, fe'l -ть shaklida: «${right}».`;
  if(words[j+1]==='как'&&((a==='того'&&b==='тем'&&words[j-1]==='перед')||(a==='тем'&&b==='того'&&words[j-1]==='после')))return`Tayyor qolip: ${phrase(r,j-1,j+1)}.`;
  const k=words.lastIndexOf('чтобы',j-1);
  if(k>=0&&!r.list.slice(k,j).some(x=>/[,.!?;]$/.test(r.shown[x.src]))&&sameVerb(a,b)){
    if((pastForm(b)||/^(помог|смог)$/.test(b))&&!pastForm(a)&&(VERB_END.test(a)||infForm(a)))return`«Что́бы» dan keyin boshqa odam qiladigan ish -л shaklida, bu o'tgan zamon emas: «${right}».`;
    if(infForm(b)&&!infForm(a)&&(VERB_END.test(a)||pastForm(a))&&!words.slice(k+1,j).some(w=>infForm(w)||pastForm(w)))return`«Что́бы» dan keyin, ikkala ishni bitta odam qilsa, fe'l -ть shaklida: «${right}».`;
  }
  if(/^(детями|людями)$/.test(a)&&/^(детьми|людьми)$/.test(b))return`Ikki istisno: де́ти → детьми́, лю́ди → людьми́. Bu yerda «${right}».`;
  if(OWN.test(b)&&(THEIRS.test(a)||MINE.test(a)))return`Narsa gap egasining o'ziniki, shuning uchun «${right}».${THEIRS.test(a)?` «${{'его':'Его́','ее':'Её','их':'Их'}[a]}» boshqa odamnikini bildiradi.`:''}`;
  if(OWN.test(a)&&THEIRS.test(b)&&j>0&&words.slice(0,j).some(w=>/^(он|она|они)$/.test(w)))return`«Свой» gap egasining o'ziniki degani. Bu yerda boshqa odamniki: «${right}».`;
  if(OWN.test(a)&&j===0&&(THEIRS.test(b)||/^(мой|моя|мое|мои|твой|твоя|твое|твои|наш|наша|наше|наши|ваш|ваша|ваше|ваши)$/.test(b)))return`«Свой» gap egasining oldida turmaydi: «${right}».`;
  if(SELF_WORD.test(a)&&SELF_WORD.test(b))return`Себя́ — o'zini, себе́ — o'ziga (о себе́ — o'zi haqida), с собо́й — o'zi bilan. Bu yerda «${right}».`;
  if(SELF_WORD.test(b)&&(FORMS[a]||Object.values(FORMS).some(f=>f.split(' ').includes(a))))return`"O'zi" gap egasiga qaytsa, hamma shaxsda себя́, себе́, собо́й: «${right}».`;
  if(/^друг(а|у|ом|е)?$/.test(a)&&/^друг(а|у|ом|е)$/.test(b)&&(words[j-1]==='друг'||(PREPS.has(words[j-1])&&words[j-2]==='друг')))return`Birinchi «друг» o'zgarmaydi, ikkinchisi savolga qaraydi (кого́? кому́? с кем?): ${phrase(r,words.lastIndexOf('друг',j-1),j)}.`;
  if((a==='нигде'&&b==='никуда')||(a==='никуда'&&b==='нигде'))return b==='никуда'?'Qayerga? savoliga «никуда́», «нигде́» esa qayerda? savoliga.':'Qayerda? savoliga «нигде́», «никуда́» esa qayerga? savoliga.';
  const asks=/^(кто|кого|кому|кем|ком|что|чего|чему|чем|где|куда|откуда|когда|как|как(ой|ая|ое|ие|ого|ому|ую|их|им|ом))$/;
  if(asks.test(words[j-1]||'')){
    if(b==='нибудь'&&a==='то')return`-нибудь: qaysi biri bo'lsa ham farqi yo'q (savol, buyruq, kelasi ish). -то: aniq bor, lekin noma'lum. Bu yerda «${right}».`;
    if(b==='то'&&a==='нибудь')return`-то: aniq bor, lekin kim yoki nimaligi noma'lum. -нибудь: qaysi biri bo'lsa ham farqi yo'q. Bu yerda «${right}».`;
    if(b==='то'&&/^(того|тому|тем|том)$/.test(a))return`-то o'zgarmaydi, faqat oldidagi so'z o'zgaradi: «${right}».`;
  }
  if(/^лож(ил[аи]?|ить|у|ишь|ит|им|ите|ат)$/.test(a)&&/^(клад|клал|класть|полож)/.test(b))return`«Ложи́ть» ko'chada aytiladi, lekin savodsiz hisoblanadi. To'g'risi: класть (кладу́), bir marta положи́ть. Bu yerda «${right}».`;
  if(/^уме(ю|ешь|ет|ем|ете|ют)$/.test(a)&&/^мо(гу|жешь|жет|жем|жете|гут)$/.test(b)||/^мо(гу|жешь|жет|жем|жете|гут)$/.test(a)&&/^уме(ю|ешь|ет|ем|ете|ют)$/.test(b))return`Уме́ю — o'rganganman, qo'limdan keladi. Могу́ — hozir imkonim bor. Bu yerda «${right}».`;
  return'';
}
/* Butun gapga qarab topiladigan xatolar: predlog o'rni, ikki inkor, что/что́бы, е́сли/ли */
function wholeTip(g,r){
  const G=g.list.map(x=>x.w),W=r.list.map(x=>x.w);
  const n=W.findIndex((w,k)=>w==='ни'&&PREPS.has(W[k+1])&&W[k+2]);
  if(n>=0&&!G.includes('ни')&&G.includes('ни'+W[n+2]))return`Predlog «ни» bilan so'zning o'rtasiga tushadi: ${phrase(r,n,n+2)}.`;
  const d=W.findIndex((w,k)=>w==='друг'&&PREPS.has(W[k+1])&&/^друг/.test(W[k+2]||''));
  if(d>=0){const e=G.findIndex((w,k)=>w==='друг'&&/^друг/.test(G[k+1]||''));if(e>=0)return`"Bir-biri" da predlog o'rtaga tushadi: ${phrase(r,d,d+2)}.`}
  const no=W.indexOf('не'),NI=/^ни(кто|что|кого|чего|кому|чему|кем|чем|когда|где|куда|как(ой|ая|ое|ие|ого|ому|им|их|ую|ом))?$/,own=G.find(w=>NI.test(w)&&W.includes(w));
  if(no>=0&&own&&!G.includes('не')&&!G.includes('нет')&&no+1<W.length)return`Ruschada ham ikki inkor kerak: «${said(r,W.indexOf(own)).toLowerCase()}» bor gapda fe'l oldiga «не» qo'yiladi: ${phrase(r,no,no+1)}.`;
  const c=W.indexOf('чтобы');
  if(c>=0&&!G.includes('чтобы')){
    const f=G.findIndex((w,k)=>w==='для'&&infForm(G[k+1]||''));
    if(f>=0&&infForm(W[c+1]||'')&&!W.includes('для'))return`«Для» dan keyin fe'l kelmaydi. Fe'l oldida «что́бы»: ${phrase(r,c,c+1)}.`;
    if(G.includes('что')&&!W.includes('что'))return"Istak, iltimos yoki maqsad aytilganda «что» emas, «что́бы» keladi. «Что» faqat xabar uchun.";
    if(/^хо(ч|т)/.test(W[c-1]||'')&&G.includes(W[c-1])&&!G.includes('что')&&pastForm(W.slice(c+1).find(w=>pastForm(w))||''))return`Boshqa odam qilishini istasangiz: ${said(r,c-1).toLowerCase()}, что́бы ... -л.`;
  }
  if(c<0&&G.includes('чтобы')&&W.includes('что')&&!G.includes('что'))return'«Что» xabar uchun (bor narsa), «что́бы» esa istak va maqsad uchun. Bu yerda «что».';
  /* кото́рый: predlogi va ortiqcha "u" */
  const one=T=>{const k=T.findIndex(w=>KOTOR.test(w));return k>=0&&T.findLastIndex(w=>KOTOR.test(w))===k?k:-1},kr=one(W),kg=one(G);
  if(kr>=0&&kg>=0){
    const pr=PREPS.has(W[kr-1])?W[kr-1]:'',pg=PREPS.has(G[kg-1])?G[kg-1]:'';
    const again=G.findIndex((w,k)=>k>kg&&/^(он|она|оно|они|его|ее|их|ему|ей|им|него|нее|них|нему|ней|ним|ними|нем)$/.test(w)&&!W.includes(w)),shownG=(x,y)=>g.shown.slice(g.list[x].src,g.list[y].src+1).map(bare).join(' ');
    if(pr&&!pg){
      const tail=again>0&&PREPS.has(G[again-1])&&samePrep(G[again-1],pr)?` «${shownG(again-1,again)}» esa ortiqcha.`:'';
      return`Predlog «кото́рый» ning oldida turadi: ${phrase(r,kr-1,kr)}.${tail}`;
    }
    if(!pr&&pg&&!W.includes(pg))return`Bu yerda «${said(r,kr)}» oldiga predlog qo'yilmaydi.`;
    if(again>0&&G.length===W.length+1)return`«Кото́рый» ning o'zi "u" o'rnida turibdi, «${shownG(again,again)}» ortiqcha.`;
  }
  const has=(T,...x)=>T.findIndex((w,k)=>x.every((y,n)=>T[k+n]===y));
  for(const x of [['перед','тем','как'],['после','того','как']]){const k=has(W,...x);if(k>=0&&has(G,x[0],'как')>=0)return`Qolip uch so'zdan: ${phrase(r,k,k+2)}.`}
  const bt=has(W,'перед','тем','как'),bg=has(G,'перед','тем','как');
  if(bt>=0&&bg>=0&&infForm(W[bt+3]||'')&&/^(я|ты|он|она|мы|вы|они)$/.test(G[bg+3]||'')&&G[bg+4]&&(VERB_END.test(G[bg+4])||pastForm(G[bg+4]))&&sameVerb(G[bg+4],W[bt+3]))return`«Пе́ред тем как» dan keyin, ikkala ishni bitta odam qilsa, fe'l egasiz va -ть shaklida: ${phrase(r,bt,bt+3)}.`;
  if(W.includes('хотя')&&G.includes('хотя')){const k=G.findIndex(w=>/^(но|однако)$/.test(w));if(k>=0&&!W.includes(G[k]))return`«Хотя́» bor gapda «${G[k]==='но'?'но':'одна́ко'}» qo'yilmaydi: bittasi yetadi.`}
  const why=has(W,'так','как');
  if(why>=0&&has(G,'так','как')<0){
    if(G.includes('поэтому')&&!W.includes('поэтому'))return'«Так как» sababdan oldin keladi (...gani uchun), «поэ́тому» esa natijadan oldin (shuning uchun).';
    if(why===0&&has(G,'потому','что')===0)return'Sabab gap boshida tursa «потому́ что» emas, «так как» keladi.';
  }
  if(W.includes('поэтому')&&!G.includes('поэтому')&&why<0&&(has(G,'так','как')>=0||(has(G,'потому','что')>=0&&has(W,'потому','что')<0)))return`«Поэ́тому» natijadan oldin keladi (shuning uchun), «${has(G,'так','как')>=0?'так как':'потому́ что'}» esa sababdan oldin.`;
  /* "..., пока́ он не придёт" = -guncha */
  const until=W.indexOf('пока'),not=W.indexOf('не',until+1);
  if(until>=0&&not>until&&not-until<4&&G.includes('пока')&&!G.includes('не')&&(until===0||/,$/.test(r.shown[r.list[until-1].src]))&&W[not+1]&&(aspectOf(W[not+1])?.done||(moveOf(W[not+1])?.pre&&!moveOf(W[not+1]).often)))return`"-guncha" ma'nosida «пока́» bilan «не» ham keladi: ${phrase(r,until,not+1)}.`;
  const q=W.indexOf('ли');
  if(q>0&&G.includes('если')&&!W.includes('если')&&!G.includes('ли'))return`"-mi, yo'qmi" ma'nosida «е́сли» emas, «ли», u fe'ldan keyin turadi: ${phrase(r,q-1,q)}.`;
  const s=W.indexOf('себя');
  if(s>0&&/^чувств/.test(W[s-1])&&G.includes(W[s-1])&&!G.some(w=>SELF_WORD.test(w)||w==='меня'))return`Ahvol aytilganda «себя́» shart: ${phrase(r,s-1,s)}.`;
  return'';
}

/* Bir xil o'zak, boshqa qo'shimcha → izoh; qo'shimcha xato, lekin sababi noaniq → ''; qo'shimchaga aloqasi yo'q → null */
function endingTip(g,r,i,j){
  const a=g.list[i].w,b=r.list[j].w,right=said(r,j);
  const words=r.list.map(x=>x.w),near=prepBefore(r.list,j),pair=near<0&&words[j-1]==='и'?words.lastIndexOf('между',j-2):-1,at=pair>=0&&j-pair<6?pair:near,h=headBefore(r.list,j),head=h>=0?words[h]:'';
  /* "Нет, ..." javob, "нет маши́ны" esa yo'qlik */
  const none=head==='нет'&&!/[,.!]$/.test(r.shown[r.list[h].src]);
  const count=/^\d+$/.test(head)?Number(head):Object.hasOwn(NUMBER,head)?NUMBER[head]:null;
  const changes=at>=0||none||count!==null;

  /* "не́ был вре́мени": yo'q narsa bilan fe'l doim bir xil turadi */
  if(words[j-1]==='не'&&((b==='было'&&/^был[аи]?$/.test(a))||(b==='будет'&&/^буд/.test(a)))){
    const lack=words.includes('у')||r.list.slice(j+1,j+4).some(x=>/[аяыи]$/.test(x.w)&&!WORDS_ALONE.has(x.w)&&!/ли$/.test(x.w));
    if(lack)return`Yo'q narsa haqida doim ${b==='было'?'«не́ было»':'«не бу́дет»'}, narsaning rodi va soniga qaramaydi.`;
  }
  if(a==='всё'&&b==='все')return`«Все» — hammasi, ko'plik: все друзья́. «Всё» — hamma narsa. Bu yerda «${right}».`;
  if(Object.hasOwn(OBLIQUE,b)&&!(at>=0&&/^(из|от|до|без|для|у|с|со|около|после)$/.test(words[at])&&/и$/.test(b)))return'';
  /* "сде́лала — сде́лана", "закры́л — закры́т": ega va ish almashadi, imlo emas */
  if((/(а|я|е)н[аоы]?$/.test(b)||/(кры|мы|би|ня|зя|де)т[аоы]?$/.test(b))&&/л[аои]?$/.test(a)&&samePrefix(a,b)>=Math.max(3,b.replace(/[аоы]$/,'').length-1))return'';
  if(/л[аои]?с[ья]$/.test(a)&&/тся$/.test(b)&&samePrefix(a,b)>2)return'';
  const late=clauseTip(a,b,words,j,right,r);
  if(late)return late;
  const many=manyTip(a,b,words,j,at,head,right,r);
  if(many)return many;
  const way=moveTip(a,b,right)||standTip(a,b,right);
  if(way)return way;
  const from=moveOf(a),into=moveOf(b);
  if(from&&into&&from.root!==into.root&&isCarry(from)&&isCarry(into))return''; // "перевёз — перевёл": imlo emas
  if(((QUANTITY.test(head)&&!/^во?$/.test(words[h-1]||''))||none)&&!modOf(a)&&!modOf(b)?.sure&&((samePrefix(a,b)>1&&a!==b.replace(/й$/,'и'))||(/^человек/.test(a)&&b==='людей'))&&pluralOf(b)&&!WORDS_ALONE.has(a)&&(b!=='денег'||/^деньг/.test(a)))
    return`«${said(r,h).toLowerCase()}» dan keyin ko'plikning maxsus shakli keladi (-ов/-ев, -ей yoki oxiri tushadi): ${phrase(r,h,j)}.`;
  if(QUANTITY.test(head)&&!/^во?$/.test(words[h-1]||'')&&!modOf(a)&&!modOf(b)&&!WORDS_ALONE.has(a)&&!WORDS_ALONE.has(b)&&(b==='времени'?/^врем/.test(a):samePrefix(a,b)>=b.length-1&&/[аяыи]$/.test(b)&&/[аяоеь]$|[^аеиоуыэюя]$/.test(a)&&!/л[аи]$/.test(b)))
    return`«${said(r,h).toLowerCase()}» dan keyin so'z oxiri o'zgaradi: ${phrase(r,h,j)}.`;
  if(count>4&&b==='дней'&&/^д(ень|ни|ня)$/.test(a)&&(count%10>4||count%10===0||(count%100>10&&count%100<20)))return`5 va undan katta sondan keyin so'z boshqa shaklda: ${phrase(r,h,j)}.`;
  const half=halfTip(a,b,words,j,r);
  if(half)return half;
  if(MONTH.test(b)&&MONTH.test(a)&&at<0&&j>0&&/(ое|ее|ого|его)$|^\d+$/.test(words[j-1])&&/[ая]$/.test(b)&&(a.slice(0,3)===b.slice(0,3)||(/^ма[йяею]$/.test(a)&&/^ма[йяею]$/.test(b))))return`Sanada oy nomi -а/-я oladi: ${phrase(r,j-1,j)}.`;
  if(/(ое|ее)$/.test(b)&&MONTH.test(words[j+1]||'')&&ADJ_END.test(a)&&a.slice(0,-2)===b.slice(0,-2))return`Bugungi sana o'rta rodda aytiladi (число́): ${phrase(r,j,j+1)}.`;
  if(a==='очень'&&/^сам(ый|ая|ое|ые)$/.test(b))return`"Eng" = ${right}, «о́чень» esa "juda".`;
  if(words[j-1]==='чем'&&at<0&&words.some(w=>isCompare(w))){
    if(Object.entries(FORMS).some(([n,f])=>n===b&&f.split(' ').includes(a)))return`«Чем» dan keyin so'z bosh shaklda turadi: чем ${right}.`;
    if(samePrefix(a,b)>1&&samePrefix(a,b)>=b.length-1&&/([аяоеь]|[^аеиоуыэюя])$/.test(b)&&/([аяыиуюе]|ом|ой)$/.test(a)&&!modOf(b))return`«Чем» dan keyin so'z bosh shaklda turadi: чем ${right}.`;
  }
  const self=at<0&&selfTip(a,b,right);
  if(self)return self;
  if((a==='два'&&b==='две')||(a==='две'&&b==='два'))return b==='две'?`«Две» ayol jinsidagi so'z bilan keladi: ${phrase(r,j,Math.min(j+1,r.list.length-1))}.`:`«Два» erkak va o'rta jinsdagi so'z bilan keladi: ${phrase(r,j,Math.min(j+1,r.list.length-1))}.`;
  if(PLACES.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x)))return`${PLACES.some(x=>x[1]===b)?'Qayerga?':'Qayerda?'} savoliga: «${right}». ${PLACE_UZ[a][0].toUpperCase()+PLACE_UZ[a].slice(1)}, ${PLACE_UZ[b]}.`;
  if(b==='домой'&&/^дом[еу]?$/.test(a))return`Qayerga? savoliga: «${right}». "Uyga" bitta so'z, oldiga «в» qo'yilmaydi.`;
  if(ONE[a]&&ONE[b])return`Bu yerdagi so'z ${GENDER_UZ[ONE[b]]}, shuning uchun «${right}».`;
  if(a==='нет'&&b==='не')return`Inkorda so'z oldiga «не» qo'yiladi. «Нет» — "yo'q" degan javob.`;
  if((a==='кто'&&b==='что')||(a==='что'&&b==='кто'))return'«Кто» = kim (odam), «что» = nima (narsa).';
  if(WHO_GENDER[a]&&WHO_GENDER[b])return`Bu yerda gap ${GENDER_UZ[WHO_GENDER[b]].replace(/ \(.*/,'')}gi so'z yoki odam haqida: «${right}».`.replace("ko'plikdagi so'z yoki odam","bir nechta odam yoki narsa");
  if(FORMS[a]&&TO_ME[b]&&FORMS[a].split(' ').includes(b)&&words.some(w=>FEELS.test(w)))return`"${TO_ME[b][0].toUpperCase()+TO_ME[b].slice(1)} kerak, yoqadi" ma'nosida «${a}» emas, «${right.toLowerCase()}».`;
  if(NEED[a]&&NEED[b])return`${NEED[b]}: «${right}».`;
  if(/^нрав(ится|ятся)$/.test(a)&&/^нрав(ится|ятся)$/.test(b))return`${b==='нравится'?"Bitta narsa yoki fe'l":"Ko'p narsa"} yoqsa: «${right}».`;
  if(FORMS[a]&&FORMS[a].split(' ').includes(b))return`Bu yerda «${a}» shakli o'zgaradi: «${right}».`;
  if(b==='это'||a==='это')return null;
  const mod=modifierTip(a,b,r,j,at);
  if(mod)return mod;
  if(GENDER[a]&&GENDER[b]&&a.slice(0,2)===b.slice(0,2))return changes?'':`Bu yerdagi so'z ${GENDER_UZ[GENDER[b]]}, shuning uchun «${right}».`;
  if(WORDS_ALONE.has(a)||WORDS_ALONE.has(b))return null;

  const kind=aspectTip(a,b,words,j,right,r);
  if(kind)return kind;
  if(SHIFT[b]&&words.includes('я')&&a!==b&&new RegExp(`^${SHIFT[b]}[иь]?[ую]$`).test(a))return`«я» bilan o'zakdagi undosh o'zgaradi: «${right}». Boshqa shaxslarda bunday emas.`;
  /* хочу́ + -ть */
  if(/(ть|ти|чь)$/.test(b)&&at<0){
    const k=words.slice(0,j).findLastIndex(w=>BEFORE_INF.test(w)),stem=b.replace(/(ать|ять|ить|еть|ть|ти|чь)$/,'');
    if(k>=0&&j-k<=3&&stem.length>1&&(a.startsWith(stem.slice(0,-1))||sameVerb(a,b))&&(VERB_END.test(a)||/л[аои]?$/.test(a)))return`«${said(r,k)}» dan keyin fe'l -ть shaklida turadi: «${right}».`;
  }
  if(/^(утром|днем|вечером|ночью|летом|зимой|весной|осенью)$/.test(b)&&samePrefix(a,b)>2)return`Qachon? savoliga: «${right}».`;
  /* A1 da olmosh tashlanmaydi: "вы" siz -те bu iltimos */
  if(/(ть|ти|чь)$/.test(a)&&/[ий]те$/.test(b)&&!words.includes('вы')&&samePrefix(a,b)>2)return`Iltimos yoki buyruq shakli kerak (-йте/-ите): «${right}».`;
  const vb=at<0&&!possess(b)&&b.match(VERB_END);
  if(vb){
    const stem=b.slice(0,vb.index),tail=a.startsWith(stem)?a.slice(stem.length):null,who=personOf(r,j);
    const verb=who||!/[ую]$/.test(b); // -у/-ю otda ham bo'ladi: кни́гу
    if(verb&&stem.length>1&&tail!==null&&(VERB_TAIL.test(tail)||(who&&NOUN_TAIL.test(tail)&&!(/[ую]$/.test(b)&&(b==='всю'||words[j-1]==='благодаря'))))){
      const name=who&&said(r,words.findIndex(w=>who[0].split(' ').includes(w))).toLowerCase();
      if(/ть$/.test(tail))return`Fe'l lug'atdagi shaklda qolgan. ${who?`«${name}» bilan: `:'Kim qilishiga moslang: '}«${right}».`;
      if(who&&who[2].test(a))return`Bu fe'lning qo'shimchasi boshqa guruhdan: «${right}».`;
      if(who)return`«${name}» bilan fe'l ${who[1]} qo'shimchasini oladi: «${right}».`;
      if(/[еи]т$/.test(b))return`Bitta odam (он, она́) haqida: fe'l -ет/-ит bilan tugaydi: «${right}».`;
      if(/[уюая]т$/.test(b))return`Bir necha odam (они́) haqida: fe'l -ут/-ют yoki -ат/-ят bilan tugaydi: «${right}».`;
      return'';
    }
    if(who&&tail!==null&&b!=='всю'&&words[j-1]!=='благодаря')return null; // "живёш": qo'shimcha to'g'ri tanlangan, imlosi xato
  }
  const pb=at<0&&!NOT_PAST.test(b)&&b.match(/^(.*[аяиеуы])л(|а|о|и)$/);
  if(pb&&pb[1].length>1){
    if(new RegExp(`^${pb[1]}л(|а|о|и)$`).test(a))return`O'tgan zamonda qo'shimcha kim haqida ekaniga bog'liq (-л erkak, -ла ayol, -ли ko'plik): «${right}».`;
    if(a.startsWith(pb[1])&&/^(ю|ешь|ет|ем|ете|ют|ть)$/.test(a.slice(pb[1].length)))return`O'tgan zamon kerak: -ть o'rniga -л qo'yiladi: «${right}».`;
  }

  const p=samePrefix(a,b);
  if(p<2||p<Math.min(3,b.length-1))return null;
  if(FIXED.has(b))return`Bu so'z hech qachon o'zgarmaydi: «${right}».`;
  const ea=a.match(ADJ_END),eb=b.match(ADJ_END),sameAdj=(x,y)=>x&&y&&a.slice(0,x.index)===b.slice(0,y.index);
  if(sameAdj(ea,eb)&&adjGender(ea[1])!==adjGender(eb[1]))return changes?'':`Bu yerdagi so'z ${GENDER_UZ[adjGender(eb[1])]}, sifat ham shunga mos: «${right}».`;
  if(ea&&/о$/.test(b)&&a.slice(0,ea.index)===b.slice(0,-1)&&at<0)return`«Qanday?» savoliga javob -о bilan tugaydi: «${right}».`;
  if(a.at(-1)===b.at(-1)&&a.length===b.length&&a.at(-2)!==b.at(-2)&&!ea)return null; // farq so'z ichida: imlo
  /* "е́дем на неде́лю" muddat, "несмотря́ на пого́ду" to'siq: qayerga? emas */
  if(at>=0&&words[at]==='на'&&(words[at-1]==='несмотря'||/^(недел|месяц|час|минут|день|дня|год)/.test(b)&&!/[еи]$/.test(b)))return'';
  if(at>=0&&/^(в|во|на)$/.test(words[at])&&!DAYS.test(b)&&(/[еи]$/.test(a)||(LOCATIVE_U.has(a)&&a.slice(0,-1)===b))&&!/[еи]$|[ая]х$/.test(b)&&words.some((w,k)=>MOVES.test(w)||(k<at&&PUT(w))))
    return`Qayerga? savoliga (-ga ma'nosi): ${phrase(r,at,j)}. «${said(g,i)}» esa qayerda? savoliga javob.`;
  const ta=a.slice(p),tb=b.slice(p);
  if(!NOUN_TAIL.test(ta)||!NOUN_TAIL.test(tb))return null;
  const base=/[аяоеьй]$/.test(a)||/[^аеиоуыэюя]$/.test(a); // so'z bosh shaklda qolganga o'xshaydi
  if(at>=0){
    const prep=words[at],full=phrase(r,at,j),named=`«${said(r,at).toLowerCase()}»`;
    if(/^(в|во|на)$/.test(prep)){
      if(/^(среду|пятницу|субботу)$/.test(b))return`Kun aytilganda (qachon?) -а o'rniga -у: ${full}.`;
      if(/^(понедельник|вторник|четверг|воскресенье)$/.test(b))return`Kun aytilganda (qachon?) bu so'z o'zgarmaydi: ${full}.`;
      if(DAYS.test(b))return'';
      if(LOCATIVE_U.has(b))return`Bu so'z istisno: -da ma'nosida -у oladi: ${full}.`;
      if(/[ую]$/.test(b))return words.some(w=>MOVES.test(w))?`Qayerga? savoliga (-ga ma'nosi): ${full}.`:'';
      if(/ии$/.test(b)&&/и[еяю]$/.test(a))return`Lug'atda -ия yoki -ие bilan tugagan so'z -da ma'nosida -ии oladi: ${full}.`;
      if(/[еи]$/.test(b))return`Bu yerda -da ma'nosi kerak: ${full}. Qo'shimchaga qarang: -${/ии$/.test(b)?'ии':b.at(-1)}.`;
      return'';
    }
    /* "под столо́м" qayerda?, "под стол" qayerga? */
    if(/^(под|над|за|перед|между)$/.test(prep)){
      const INS=/(ом|ем|ой|ей|ью|ами|ями)$/,plain=b.length>a.length&&b.startsWith(a.replace(/й$/,'')); // "дом" ham -ом bilan tugaydi
      if(INS.test(b)&&(plain||!INS.test(a)))return`${/^(под|над)$/.test(prep)?'Qayerda? savoliga ':''}${named} dan keyin so'z -ом/-ем yoki -ой/-ей oladi: ${full}.`;
      if(/^(под|за)$/.test(prep)&&/(ом|ем|ой|ей)$/.test(a)&&/([ую]|[^аеиоуыэюя])$/.test(b)&&!/^(час|день|год|месяц|недел|минут)/.test(b)&&words.some(w=>STAND[1].some(re=>re.test(w))||moveOf(w)))return`Qayerga? savoliga: ${full}. -ом/-ой shakli «qayerda?» uchun.`;
      return'';
    }
    if(/^(о|об)$/.test(prep)&&/[еи]$/.test(b))return`${named} (haqida) dan keyin so'z -е yoki -и bilan tugaydi: ${full}.`;
    if(/^(из|от|до|без|для|у|с|со|около|после|кроме|мимо|напротив)$/.test(prep)&&/[аяыи]$/.test(b)&&base)return`${named} dan keyin so'z oxiri o'zgaradi (-а/-я yoki -ы/-и): ${full}.`;
    if(/^(к|ко)$/.test(prep)&&/[уюеи]$/.test(b)&&base)return`${named} dan keyin (kimga? nimaga?) so'z -у/-ю yoki -е bilan tugaydi: ${full}.`;
    if(/^(с|со)$/.test(prep)&&/(ом|ем|ой|ей|ью)$/.test(b))return`«Bilan» ma'nosida ${named} dan keyin -ом/-ем yoki -ой/-ей: ${full}.`;
    return'';
  }
  if(none)return/[аяыи]$/.test(b)&&base?`«нет» dan keyin so'z oxiri o'zgaradi (-а/-я yoki -ы/-и): ${phrase(r,h,j)}.`:'';
  if(count!==null){
    const last=count%100>10&&count%100<20?0:count%10;
    if(last>1&&last<5&&/[аяыи]$/.test(b))return`2, 3, 4 dan keyin so'z -а/-я yoki -ы/-и oladi: ${phrase(r,h,j)}.`;
    if((!last||last>4)&&count>4)return`5 va undan katta sondan keyin so'z boshqa shaklda: ${phrase(r,h,j)}.`;
    return'';
  }
  /* -ni: sifatda -ую faqat shunda bo'ladi, otda esa oldidagi fe'lga qaraladi */
  if(/^(мою|твою|свою|нашу|вашу|эту)$/.test(b)||(/(ую|юю)$/.test(b)&&ea))return`Bu yerda -ni ma'nosi, ayol jinsidagi so'z oldida: «${right}».`;
  /* "Да́йте мне кни́гу": fe'l bilan ot orasida kimga? so'zi turishi mumkin */
  let v=h;
  while(v>0&&(TO_ME[words[v]]||words[v]==='пожалуйста'))v=headBefore(r.list,v);
  const object=TAKES_NI.test(v>=0?words[v]:'')||(v!==h&&TO_WHOM.test(words[v]));
  /* Kimga? — fe'l oldinda ("звоню́ бра́ту") yoki "ну́жно, нра́вится" gapda */
  const fem=/[ая]$/.test(a)&&/[ую]$/.test(b); // пра́вда → пра́вду (-ni) ham, бра́та → бра́ту (-ga) ham bo'lishi mumkin
  const whom=TO_WHOM.test(head)&&(!fem||/^(по)?звон|^помо/.test(head)),feels=j<2&&words.slice(j+1,j+4).some(w=>FEELS.test(w));
  if(/[уюеи]$/.test(b)&&/([аяь]|[^аеиоуыэюя])$/.test(a)&&!GENDER[b]&&!/^(мо|тво|наш|ваш)/.test(b)&&(whom||(feels&&!fem)))return`Kimga? savoliga so'z -у/-ю (erkak) yoki -е (ayol) bilan tugaydi: «${right}».`;
  /* Kim bo'lib? va nima bilan? — predlogsiz -ом/-ой */
  const root=a.replace(/[аяоеьй]$/,'').replace(/е(?=[^аеиоуыэюя]$)/,''),instr=(b.startsWith(root)&&/^(ом|ем|ой|ей)$/.test(b.slice(root.length)))||(/ь$/.test(a)&&b===a+'ю');
  if(instr&&!/(ой|ей|ый|ий|ая|яя|ом|ем)$/.test(a)&&!GENDER[b]){
    if(/^(работа|был|буд|быть|стать|стал|стан)/.test(head))return`Kasb "kim bo'lib?" savoliga -ом/-ем yoki -ой/-ей oladi: «${right}».`;
    if(WITHOUT_S.test(head))return`«${said(r,h)}» dan keyin so'z -ом/-ем yoki -ой/-ей oladi: «${right}».`;
    if(aspectOf(head)||/^(ем|ест|едят|режу|рису|плати)/.test(head))return`"Nima bilan?" (asbob) savoliga so'z -ом/-ем yoki -ой/-ей oladi, «с» siz: «${right}».`;
  }
  if(object&&/(ов|ев|ей)$/.test(b)&&/[ыия]$/.test(a)&&a.slice(0,-1)!==b.slice(0,-1)&&!modOf(b)?.sure)return`-ni ma'nosida odamlar (ko'plik) -ов/-ев yoki -ей oladi: «${right}».`;
  if(object&&/[ую]$/.test(b)&&/[аяеыи]$/.test(a))return`Bu yerda -ni ma'nosi: -а → -у, -я → -ю: «${right}».`;
  if(object&&/[^аеиоуыэюя]$/.test(b)&&/^[ауюяе]$/.test(ta)&&!tb)return`Jonsiz erkak jinsidagi so'z -ni ma'nosida o'zgarmaydi: «${right}».`;
  if(object&&/[ая]$/.test(b)&&/[^аеиоуыэюя]$/.test(a)&&r.list.length>j-h)return/^[ая]$/.test(tb)?`-ni ma'nosida odam va hayvon (erkak jinsi) -а/-я oladi: «${right}».`:'';
  /* Ko'plik: oldida ko'plikdagi sifat/мои́ yoki "э́то" turibdi */
  const prev=words[j-1]||'';
  if(/[ыиая]$/.test(b)&&!/[ыи]$/.test(a)&&(/(ые|ие)$/.test(prev)||GENDER[prev]==='pl'))return`Bu yerda ko'plik kerak: «${right}».`;
  if(/[ыи]$/.test(b)&&prev==='это'&&base)return`Bu yerda ko'plik kerak: «${right}».`;
  return'';
}
/* Predlog almashgan */
function prepTip(g,r,i,j){
  const a=g.list[i].w,b=r.list[j].w,next=Math.min(j+1,r.list.length-1),full=phrase(r,j,next);
  const n=nounAfter(r,j),who=n>=0?n:next;
  if(/^(в|во|на)$/.test(a)&&/^(к|ко|у)$/.test(b)&&PERSON.test(r.list[who].w))return b==='у'?`Odam oldida bo'lsa «у»: ${phrase(r,j,who)}. «${a}» joy uchun.`:`Odam oldiga borilsa «${b}»: ${phrase(r,j,who)}. «${a}» joy uchun.`;
  const move=!samePrep(a,b)&&movePrepTip(r,j);
  if(move)return move;
  if(samePrep(a,b))return`Talaffuz qulay bo'lishi uchun bu yerda «${b}»: ${full}.`;
  const why=!/^(в|во|на)$/.test(a)||!/[еиу]$/.test(r.list[next].w)?'':b==='на'
    ?" «на» ustida ma'nosida va рабо́та, ры́нок, у́лица kabi so'zlar bilan keladi.":/^во?$/.test(b)?" «в» ichida ma'nosida, shahar va mamlakat bilan keladi.":'';
  return`Bu yerda «${said(r,j).toLowerCase()}» kerak, «${a}» emas: ${full}.${why}`;
}

/* Lotincha yozilgan javobni kirillga o'girish: "ya jivu", "z ;bde" (inglizcha klaviaturada ruscha terilgan) */
const TRANSLIT=[['shch','щ'],['sch','щ'],['sh','ш'],['ch','ч'],['zh','ж'],['kh','х'],['ts','ц'],['yo','е'],['yu','ю'],['ju','ю'],['ya','я'],['ye','е'],['a','а'],['b','б'],['c','ц'],['d','д'],['e','е'],['f','ф'],['g','г'],['h','х'],['i','и'],['j','ж'],['k','к'],['l','л'],['m','м'],['n','н'],['o','о'],['p','п'],['q','к'],['r','р'],['s','с'],['t','т'],['u','у'],['v','в'],['w','в'],['x','х'],['y','и'],['z','з']];
const QWERTY="qwertyuiop[]asdfghjkl;'zxcvbnm,.`",YCUKEN='йцукенгшщзхъфывапролджэячсмитьбюё';
const loose=s=>s.replace(/[ьъ]/g,'').replace(/[йы]/g,'и').replace(/э/g,'е').replace(/щ/g,'ш');
const fromTranslit=s=>loose(norm(plain(s).toLowerCase().replace(/['’‘ʻʼ`]/g,'').replace(/[a-z]+/g,w=>{
  let out='';
  while(w){const [k,v]=TRANSLIT.find(([x])=>w.startsWith(x));out+=v;w=w.slice(k.length)}
  return out;
})));
const fromLayout=s=>norm([...String(s).toLowerCase()].map(c=>{const i=QWERTY.indexOf(c);return i<0?c:YCUKEN[i]}).join(''));

function latinTip(given,answers){
  const hit=answers.find(a=>fromTranslit(given)===loose(norm(a)));
  if(hit)return`Gap to'g'ri, lekin lotincha yozilgan. Ruscha harflar bilan yozing: ${hit}`;
  if(answers.some(a=>fromLayout(given.trim().replace(/[.,]$/,''))===norm(a)||fromLayout(given)===norm(a)))return'Klaviatura inglizchada qolgan: ruschaga (РУ) almashtirib, qayta yozing.';
  return'Lotin harflari bor. Klaviaturani ruschaga (РУ) almashtirib, kirill harflarida yozing.';
}

/* → {tip, grammar}: grammar bo'lsa, farq bitta harf bo'lsa ham "deyarli to'g'ri" emas */
/* Sababi grammatika (imlo emas): "deyarli to'g'ri" deyilmaydi */
const rule=tip=>({tip,grammar:true});
function explain(g,r,ops){
  const bad=ops.filter(([i,j])=>i<0||j<0||g.list[i].w!==r.list[j].w);
  const word=said;
  const sorted=t=>t.list.map(x=>x.w).sort().join(' ');
  const whole=wholeTip(g,r);
  if(whole)return rule(whole);
  if(sorted(g)===sorted(r)&&/ потому что .+/.test(joined(r))&&/(^| )потому что$/.test(joined(g)))return rule(`«Потому́ что» sababdan oldin turadi: ${r.shown.join(' ')}`);
  /* "бра́та кни́га": o'zbekcha tartib. O'ngda ikki ot yonma-yon, ikkinchisi -ning shaklida */
  if(sorted(g)===sorted(r)){
    const G=g.list.map(x=>x.w),W=r.list.map(x=>x.w),plainNoun=w=>w.length>2&&!WORDS_ALONE.has(w)&&!PREPS.has(w)&&!GENDER[w]&&!DESCRIBES.test(w)&&(!VERB_END.test(w)||/^(кабин|бил|сов|отв|интерн|пак|цв|предм|буф|порт|серв)[её]т$|^(брат|салат|сын|аппарат|результат)$/.test(w))&&!TIME_WORDS.has(w)&&!/(ть|ти)$/.test(w)&&(NOT_PAST.test(w)||!/[аяиеыу]л[аои]?$/.test(w));
    const j=W.findIndex((w,k)=>k+1<W.length&&G[k]===W[k+1]&&G[k+1]===w&&W.every((v,n)=>n===k||n===k+1||v===G[n]));
    if(j>=0&&plainNoun(W[j])&&plainNoun(W[j+1])&&/[аяыи]$/.test(W[j+1]))return rule(`Tartib o'zbekchaga teskari: avval narsa, keyin egasi (-ning): ${phrase(r,j,j+1)}.`);
  }
  if(sorted(g)===sorted(r))return rule(`So'zlar to'g'ri, tartibi boshqacha: ${r.shown.join(' ')}`);
  const pairs=bad.filter(([i,j])=>i>=0&&j>=0),missing=bad.filter(([i])=>i<0).map(x=>x[1]),extra=bad.filter(([,j])=>j<0).map(x=>x[0]);
  const cmp=compareTip(g,r,missing,extra);
  if(cmp)return rule(cmp);
  /* "в пе́рвое ма́я": sana predlogsiz */
  const date=r.list.findIndex((x,j)=>/(ого|его)$/.test(x.w)&&MONTH.test(r.list[j+1]?.w||'')&&!(j>0&&PREPS.has(r.list[j-1].w)));
  if(date>=0&&extra.some(i=>/^(в|во|на)$/.test(g.list[i].w)&&modOf(g.list[i+1]?.w||'')?.stem===modOf(r.list[date].w).stem))return rule(`Sana oldiga predlog qo'yilmaydi, qachon? savoliga -ого: ${phrase(r,date,date+1)}.`);
  for(const [i,j] of pairs){const tip=travelTip(g.list[i].w,r.list[j].w,word(r,j));if(tip)return{tip,grammar:true}}
  for(const [i,j] of pairs)if(PREPS.has(g.list[i].w)&&PREPS.has(r.list[j].w))return rule(prepTip(g,r,i,j));
  /* по-ру́сски → порусски: so'zlar yopishib yozilgan, yetishmayotgan so'z emas */
  if(joined(g).replace(/ /g,'')===joined(r).replace(/ /g,''))return{tip:`Harflar to'g'ri, so'zlar ajratilishi boshqacha: ${r.shown.join(' ')}`,grammar:false};
  /* "о́коло с до́мом" */
  const odd=extra.find(i=>/^со?$/.test(g.list[i].w)&&/^(около|напротив|мимо)$/.test(g.list[i-1]?.w||'')&&r.list.some(x=>x.w===g.list[i-1].w));
  if(odd!==undefined){const k=r.list.findIndex(x=>x.w===g.list[odd-1].w);return rule(`«${word(r,k)}» dan keyin «с» qo'yilmaydi: ${phrase(r,k,Math.max(nounAfter(r,k),Math.min(k+1,r.list.length-1)))}.`)}
  const lostPrep=missing.find(j=>PREPS.has(r.list[j].w));
  if(lostPrep!==undefined&&r.list[lostPrep].w==='по'&&/ски$/.test(r.list[lostPrep+1]?.w||''))return rule(`«Qaysi tilda?» savoliga boshida по-, oxirida -ски: ${phrase(r,lostPrep,lostPrep+1)}.`);
  if(lostPrep!==undefined&&movePrepTip(r,lostPrep))return rule(movePrepTip(r,lostPrep));
  if(lostPrep!==undefined&&r.list[lostPrep].w==='у'&&r.list.some(x=>x.w==='есть'||x.w==='нет'))return rule(`"Menda bor / yo'q" qolipi «у» bilan boshlanadi: ${phrase(r,lostPrep,Math.min(lostPrep+1,r.list.length-1))}.`);
  if(lostPrep!==undefined)return rule(`«${word(r,lostPrep)}» tushib qolgan: ${phrase(r,lostPrep,Math.min(lostPrep+(r.list[lostPrep+1]?.src===r.list[lostPrep].src?2:1),r.list.length-1))}.${/^(в|во|на|из|с|со|у|к|о|об|от|до)$/.test(r.list[lostPrep].w)?" O'zbekcha qo'shimcha o'rnida ruschada oldiga alohida so'z ham kerak.":''}`);
  /* "кни́гы", "живу́т хорошы": harf qoidasi */
  for(const [i,j] of pairs){
    const x=g.list[i].w,y=r.list[j].w,k=samePrefix(x,y);
    if(distance(x,y)===1&&x.length===y.length&&/[гкхжшщч]/.test(x[k-1]||'')&&x[k]==='ы'&&y[k]==='и')return{tip:`Г, к, х, ж, ш, щ, ч dan keyin ы yozilmaydi, и yoziladi: «${word(r,j)}».`,grammar:false};
  }
  let silent=false;
  for(const [i,j] of pairs){const tip=endingTip(g,r,i,j);if(tip)return{tip,grammar:true};if(tip==='')silent=true}
  if(silent)return rule('');
  if(missing.length&&!pairs.length&&!extra.length)return rule(`So'z yetishmaydi: ${missing.map(j=>`«${word(r,j)}»`).join(', ')}.`);
  if(extra.length&&!pairs.length&&!missing.length){
    const x=g.list[extra[0]].w,left=g.list[extra[0]-1]?.w,to=ops.find(([i])=>i===extra[0]+1)?.[1];
    if(extra.length===1&&/^буд[уе]/.test(x)&&to>=0&&aspectOf(r.list[to].w)?.done&&!isPast(r.list[to].w)&&VERB_END.test(r.list[to].w))return rule(`«${word(g,extra[0])}» ortiqcha: «${word(r,to)}» ning o'zi kelasi zamon.`);
    if(extra.length===1&&/^со?$/.test(x)&&!r.list.some(y=>/^со?$/.test(y.w))&&to>=0&&/(ом|ем|ой|ей|ью|ами|ями|ым|им)$/.test(r.list[to].w))return WITHOUT_S.test(r.list[to-1]?.w||'')?{tip:`Bu ${/^довол/.test(r.list[to-1].w)?"so'zdan":"fe'ldan"} keyin «с» qo'yilmaydi: ${phrase(r,to-1,Math.max(to,nounAfter(r,to)>=0&&modOf(r.list[to].w)?.sure?nounAfter(r,to):to))}.`,grammar:true}:{tip:`Asbob bilan qilinganda «с» qo'yilmaydi: «${word(r,to)}». «С» — odam yoki narsa bilan birga.`,grammar:true};
    if(extra.length===1&&/^котор/.test(left||'')&&FORMS[x])return rule(`«${word(g,extra[0]-1)}» ning o'zi "u" o'rnida turibdi, «${word(g,extra[0])}» ortiqcha.`);
    if(extra.some(i=>/^(есть|быть|является|являюсь)$/.test(g.list[i].w))&&!r.list.some(x=>x.w==='у'||/^б[уы]/.test(x.w)))return rule(`«${word(g,extra[0])}» ortiqcha: hozirgi zamonda ruschada "-man, -dir" aytilmaydi.`);
    return rule(`Ortiqcha so'z: ${extra.map(i=>`«${word(g,i)}»`).join(', ')}.`);
  }
  if(bad.length===1&&pairs.length){
    const [i,j]=pairs[0],a=g.list[i].w,b=r.list[j].w;
    if(!WORDS_ALONE.has(a)&&!WORDS_ALONE.has(b)&&b.length>2&&distance(a,b)===1&&![a,b].every(w=>/^(чем|тем|все[хм]?|весь|всю|вся)$/.test(w))&&!(isCompare(b)&&ADJ_END.test(a)&&!/ее$/.test(a)))return{tip:`Imlo: bitta harf farq qiladi. To'g'risi «${word(r,j)}».`,grammar:false};
    return rule(samePrefix(a,b)>2?'':`Bu yerda boshqa so'z kerak: «${word(r,j)}».`);
  }
  if(missing.length&&g.list.length<r.list.length)return rule(`So'z yetishmaydi: ${missing.map(j=>`«${word(r,j)}»`).join(', ')}.`);
  return rule('');
}

/* ── Suhbatda o'z ismi ── "Меня́ зову́т Али́" kutilsa ham, odam o'z ismini aytadi. Faqat suhbat navbatida (bot berilgan) ishlaydi:
   tanishtiruv o'rnidagi ism kutilgan ismga almashtiriladi, qolgan so'zlar odatdagidek tekshiriladi */
const GREETING=setOf('здравствуйте здравствуй привет добрый доброе день вечер утро очень приятно салам ассалому алейкум');
const SURNAME=/(ов|ев|ова|ева|ин|ина|ий|ая|заде|оглы|угли|кызы|кизи)$/;
const NOT_NAME=/^(тоже|здесь|тут|там|сейчас|дома|хорошо|плохо|рад|рада|готов.*|из|сам|сама|был.*|работал.*|жил.*|студент.*|врач.*|учител.*|продав.*|инженер.*|водител.*|повар.*|менеджер.*|программист.*|аналитик.*|бухгалтер.*|директор.*|пенсионер.*|школьни.*|сосед.*|друг.*|подруг.*|брат.*|сестр.*|мам.*|пап.*|муж.*|жен.*|человек|спасибо|пожалуйста|.*[ий]те|.*но|.*ть|пока|давай|нельзя|свидания|дела|потом|завтра|вчера|сегодня|узбек.*|русск.*|новый|новая|большой|большая|имя|зовут|есть)$/;
const isName=w=>w.length>1&&/^[а-я]+$/.test(w)&&!WORDS_ALONE.has(w)&&!PREPS.has(w)&&!GREETING.has(w)&&!GENDER[w]&&!NOT_NAME.test(w)&&!Object.hasOwn(NUMBER,w);
const capital=(t,x)=>/^[^\p{L}]*\p{Lu}/u.test(t.shown[x.src]);
/* Tanishtiruvdagi ism boshlanadigan joy yoki -1. fits: shu so'z ism bo'la oladimi */
function nameAt(t,fits,third){
  const w=t.list.map(x=>x.w);
  /* "я Мали́ка" dan keyin gap tugaydi; "я роди́лся в ...", "я ка́ждый день ..." ism emas */
  const ends=i=>i>=w.length||/[.!?,;]$/.test(t.shown[t.list[i-1].src])||/^(здравствуйте|привет|очень|доброе|добрый|из|а|и|рад|рада)$/.test(w[i]);
  const closed=i=>ends(i+1)||(i+1<w.length&&isName(w[i+1])&&(SURNAME.test(w[i+1])||capital(t,t.list[i+1]))&&ends(i+2));
  return w.findIndex((x,i)=>i>0&&fits(t.list[i])&&(
    (w[i-1]==='зовут'&&w.includes('меня'))||(w[i-1]==='меня'&&w[i+1]==='зовут')||(closed(i)&&((w[i-1]==='я'&&!/[ую]$/.test(x))||(third&&w[i-1]==='это')))));
}
/* loose (ovoz): "Меня́ зову́т ..." kutilgan joyda "Я Мали́ка" yoki ismning o'zi ham tushunarli javob */
function ownName(g,answers,bot,loose){
  if(!bot)return g;
  const third=/кто|зовут/.test(norm(bot)),names=new Set();
  let called=true;
  answers.forEach(x=>{
    const t=tokens(x),i=nameAt(t,y=>capital(t,y),third);
    if(i>=0){names.add(t.list[i].w);called=called&&/зовут/.test(joined(t))}
  });
  if(!names.size)return g;
  let i=nameAt(g,y=>isName(y.w)||names.has(y.w),third);
  if(i<0){ // faqat ismning o'zi: "Дильшо́д", "Здра́вствуйте! Мали́ка"
    const rest=g.list.filter(x=>!GREETING.has(x.w));
    if(!rest.length||rest.length>2||!rest.every(x=>isName(x.w))||(rest[1]&&!capital(g,rest[1])&&!SURNAME.test(rest[1].w)))return g;
    i=g.list.indexOf(rest[0]);
  }
  const next=g.list[i+1],two=next&&isName(next.w)&&(SURNAME.test(next.w)||capital(g,next));
  const name=names.has(g.list[i].w)?g.list[i].w:[...names][0];
  const src=g.list[i].src,short=loose&&called&&!g.list.some(x=>x.w==='зовут'),from=short&&g.list[i-1]?.w==='я'?i-1:i;
  const intro=short&&g.list[i-1]?.w!=='это'?[{w:'меня',src},{w:'зовут',src}]:[];
  return{shown:g.shown,own:true,list:[...g.list.slice(0,from),...intro,{w:name,src},...g.list.slice(i+(two?2:1))]};
}

const BLANK=/_{2,}/;
/* "ending" savolida (q: "в ба́нк___") faqat qo'shimcha, butun so'z yoki butun gap yozilsa ham qabul qilinadi */
function wholeForms(q,full,end){
  if(typeof q!=='string'||!BLANK.test(q))return[];
  const sentence=full||q.replace(BLANK,end),part=q.match(/[\p{L}\u0301-]+_{2,}/u);
  return part?[part[0].replace(BLANK,end),sentence]:[sentence];
}

const sonPair=(g,r)=>{const e=sonList(r.list,true),m=sonList(g.list,true,e.tags,r.list.some(y=>/^час/.test(y.w)));return[{...g,list:m.list},{...r,list:e.list}]};
/* given: o'quvchi yozgani. Savol obyekti to'liq berilsa (q, full), qo'shimcha savolida sabab ham aniqroq chiqadi */
function check(given,{a,alt=[],q,full,bot,son}={}){
  const text=String(given??''),answers=[a,...(alt||[])].filter(x=>x!=null&&norm(x)).map(String);
  const g=ownName(tokens(text),answers,bot),key=joined(g);
  /* Savolning o'zi "мой" li gap bo'lsa, uni ko'chirib yozish javob emas */
  if(typeof q==='string'&&key&&` ${norm(clean(q))} `.includes(` ${key} `))g.asked=true;
  /* "Я взял ___ телефо́н": bitta so'z yozilganda ega savoldan olinadi */
  if(typeof q==='string'&&g.list.length===1&&possess(g.list[0].w)&&/(^|[\s(«"])_{2,}/.test(q)){
    const r=tokens(full||q.replace(BLANK,bare(a))),mine=tokens(q.replace(BLANK,bare(text)));
    if(possess(norm(String(a??'')))&&joined({list:ownSwap(mine.list,r)})===joined(r))return{ok:true,near:false,diff:{given:g.shown.map(t=>({t,off:false})),right:tokens(a).shown.map(t=>({t,off:false}))},tip:''};
  }
  const accepted=[...answers,...wholeForms(q,full,String(a??''))];
  const hit=key&&accepted.find(x=>{const r=tokens(x);if(joined(r)===key&&!allClash(g,r).length)return true;const mine=joined(adapt(g,r));return mine===joined(r)||(r.list.some(y=>y.w==='бы')&&wouldForms(r).includes(mine))||(!!son&&(([m,e])=>joined(m)===joined(e))(sonPair(adapt(g,r),r)))});
  if(hit)return{ok:true,near:false,diff:{given:g.shown.map(t=>({t,off:false})),right:tokens(hit).shown.map(t=>({t,off:false}))},tip:''};
  if(!key||!answers.length)return{ok:false,near:false,diff:{given:[],right:tokens(answers[0]).shown.map(t=>({t,off:true}))},tip:'Javob hali yozilmagan.'};

  let best=null;
  answers.forEach(x=>{
    const [mine,r]=son?sonPair(adapt(g,tokens(x)),tokens(x)):[adapt(g,tokens(x)),tokens(x)],al=align(mine.list,r.list),far=distance(joined(mine),joined(r));
    if(!best||al.cost<best.al.cost||(al.cost===best.al.cost&&far<best.far))best={r,al,far,mine};
  });
  const {r,al,far,mine}=best;
  const diff={given:mark(mine,al.ops,0,mine,r),right:mark(r,al.ops,1,mine,r)};
  if(latin(text))return{ok:false,near:false,diff,tip:latinTip(text,answers)};
  /* Faqat qo'shimcha yozilgan: sabab butun gapga qo'yib ko'riladi */
  if(typeof q==='string'&&/[\p{L}\u0301]_{2,}/u.test(q)&&g.list.length===1&&key.length<=4){
    const g2=tokens(q.replace(BLANK,bare(text))),r2=tokens(full||q.replace(BLANK,bare(a)));
    return{ok:false,near:false,diff,tip:explain(g2,r2,align(g2.list,r2.list).ops).tip};
  }
  if(mine.tip)return{ok:false,near:false,diff,tip:mine.tip};
  const {tip,grammar}=explain(mine,r,al.ops);
  return{ok:false,near:!grammar&&far===1&&joined(r).length>2,diff,tip};
}

/* ── Gap tuzish ── */
const LOWER_FIRST=setOf('я ты он она оно они мы вы это этот эта эти мой моя мое мои твой твоя твое наш наша наше наши ваш ваша ваше ваши где кто что как когда почему куда откуда какой какая какое какие в на из у с о по да нет не и а но или здесь тут там сейчас сегодня завтра вчера потом теперь');
/* Urug' (seed) matniga bog'liq aralashtirish: qayta chizilganda so'zlar joyi almashmaydi */
function shuffle(items,seed){
  let h=2166136261;
  for(const c of seed)h=Math.imul(h^c.codePointAt(0),16777619);
  const out=[...items];
  for(let i=out.length-1;i>0;i--){
    h=Math.imul(h^(h>>>15),2246822507)+i;
    const j=(h>>>0)%(i+1);
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
/* alt berilsa, boshlang'ich tartib boshqa to'g'ri javoblarga ham teng bo'lmaydi */
function order(a,extra=[],alt=[]){
  const right=clean(a).trim().split(/\s+/).map(bare).filter(Boolean);
  if(right.length&&LOWER_FIRST.has(norm(right[0])))right[0]=right[0].toLowerCase(); // bosh harf birinchi so'zni aytib qo'ymasin
  const own=right.map(norm).join(' '),words=[...right,...(extra||[]).map(clean)],others=new Set((extra||[]).map(norm)),good=new Set([own,...(alt||[]).map(norm)]);
  const gives=list=>{
    const w=list.map(norm);
    return good.has(w.slice(0,right.length).join(' '))||good.has(w.filter(x=>!others.has(x)).join(' '));
  };
  for(let k=0;k<20;k++){const mixed=shuffle(words,k+own);if(!gives(mixed))return mixed}
  return words.length>1?[...words.slice(1),words[0]]:words;
}

/* ── Ovoz tanish natijasi ── */
const NUMBER={'ноль':0,'нуль':0,'один':1,'одна':1,'одно':1,'два':2,'две':2,'три':3,'четыре':4,'пять':5,'шесть':6,'семь':7,'восемь':8,'девять':9,'десять':10,
  'одиннадцать':11,'двенадцать':12,'тринадцать':13,'четырнадцать':14,'пятнадцать':15,'шестнадцать':16,'семнадцать':17,'восемнадцать':18,'девятнадцать':19,
  'двадцать':20,'тридцать':30,'сорок':40,'пятьдесят':50,'шестьдесят':60,'семьдесят':70,'восемьдесят':80,'девяносто':90,
  'сто':100,'двести':200,'триста':300,'четыреста':400,'пятьсот':500,'шестьсот':600,'семьсот':700,'восемьсот':800,'девятьсот':900,'тысяча':1000,'тысячи':1000,'тысяч':1000};
/* Yozilishi har xil sonlar bitta ko'rinishga keladi: "два́дцать пять" = "25", "две ты́сячи" = "2 000" */
function numbers(list){
  const out=[];
  let open=null; // yig'ilayotgan son: {w, src, last: oxirgi qo'shilgan xona}
  list.forEach(x=>{
    const digits=/^\d+$/.test(x.w),v=digits?Number(x.w):Object.hasOwn(NUMBER,x.w)?NUMBER[x.w]:null;
    if(v===null){open=null;out.push(x);return}
    const sum=open?Number(open.w):0;
    const join=w=>{open.w=String(w);open.parts.push(x)};
    if(open&&v===1000&&!digits&&sum>0&&sum<1000){join(sum*1000);open.last=1000;open.digits=false;return}
    if(open&&digits&&open.digits&&x.w.length===3){join(open.w+x.w);return}
    if(open&&digits&&open.last===1000&&!open.digits&&v>0&&v<1000){join(sum+v);open.last=1;return}
    if(open&&!digits&&!open.digits&&v>0&&v<open.last&&(open.last>=100?v<open.last:open.last>=20&&v<10)){join(sum+v);open.last=v;return}
    open={w:String(v),src:x.src,last:v,digits,parts:[x]};
    out.push(open);
  });
  return out;
}
const QUESTION=setOf('где куда откуда когда почему кто что сколько как');
const PRONOUN=/^(я|ты|он|она|оно|мы|вы|они)$/;
/* Tartib son: "пе́рвого" → {n:1, end:'ого'} */
const ORDER_STEMS={'перв':1,'втор':2,'трет':3,'четверт':4,'пят':5,'шест':6,'седьм':7,'восьм':8,'девят':9,'десят':10,'одиннадцат':11,'двенадцат':12,'тринадцат':13,'четырнадцат':14,'пятнадцат':15,'шестнадцат':16,'семнадцат':17,'восемнадцат':18,'девятнадцат':19,
  'двадцат':20,'тридцат':30,'сороков':40,'пятидесят':50,'шестидесят':60,'семидесят':70,'восьмидесят':80,'девяност':90,'сот':100,'тысячн':1000,'двухтысячн':2000};
function ordinalOf(w){
  const m=w.match(/^(.+?)(?:(ый|ий|ой|ая|ое|ые|ого|ому|ым|ом|ую|ых)|ь(я|е|его|ему|им|ем|ей|ю|и|их))$/);
  return m&&Object.hasOwn(ORDER_STEMS,m[1])&&(m[1]==='трет'?m[3]||m[2]==='ий':m[2])?{n:ORDER_STEMS[m[1]],end:m[2]||m[3]}:null;
}
/* Kelishikdagi son: "двух", "пяти́". "2 ты́сяч", "к 5 часа́м" deb yozish to'g'ri */
const OBLIQUE={'двух':2,'двум':2,'двумя':2,'трех':3,'трем':3,'тремя':3,'четырех':4,'четырем':4,'четырьмя':4,'пяти':5,'шести':6,'семи':7,'восьми':8,'девяти':9,'десяти':10,'одиннадцати':11,'двенадцати':12,'пятнадцати':15,'двадцати':20,'тридцати':30,'сорока':40,'пятидесяти':50};
function obliqueDigits(list,r,loose){
  const out=[...list];
  let from=0;
  r.list.forEach((y,j)=>{
    const n=OBLIQUE[y.w],unit=n>=20&&OBLIQUE[r.list[j+1]?.w]<10?OBLIQUE[r.list[j+1].w]:0;
    if(!Object.hasOwn(OBLIQUE,y.w)||(n<10&&OBLIQUE[r.list[j-1]?.w]>=20))return;
    const i=out.findIndex((x,k)=>k>=from&&x.w===String(n+unit));
    if(i<0)return;
    const hours=loose&&/^час/.test(out[i+1]?.w||'')&&out[i+1].src===out[i].src&&!/^час/.test(r.list[j+(unit?2:1)]?.w||''); // ovoz "9:00" deb yozadi
    out.splice(i,hours?2:1,{...out[i],w:y.w},...(unit?[{...out[i],w:r.list[j+1].w}]:[]));
    from=i+1;
  });
  return out;
}
/* "Я бы пришёл" = "я пришёл бы", "б" = "бы"; "е́сли бы" li gapda ikki bo'lak o'rni almashsa ham to'g'ri */
function wouldForms(r){
  const cut=[[]];
  r.list.forEach((x,k)=>{cut.at(-1).push(x.w);if(/,$/.test(r.shown[x.src])&&r.list[k+1]&&r.list[k+1].src!==x.src)cut.push([])});
  const VERB=w=>pastForm(w)||/^(мог|помог|смог)$/.test(w);
  const forms=cut.map(p=>{
    const k=p.indexOf('бы'),v=p.findIndex(VERB);
    if(k<0||p[k-1]==='если'||p.indexOf('бы',k+1)>=0||v<0)return[p.join(' ')];
    const rest=p.filter((_,n)=>n!==k),at=rest.findIndex(VERB),pre=rest[at-1]==='не'?at-1:at; // "я бы не пришёл", "не бы" emas
    return[p.join(' '),[...rest.slice(0,at+1),'бы',...rest.slice(at+1)].join(' '),...(pre>0?[[...rest.slice(0,pre),'бы',...rest.slice(pre)].join(' ')]:[])];
  });
  let all=[''];
  if(forms.length>4)return[];
  forms.forEach(f=>{all=all.flatMap(x=>f.map(y=>(x+' '+y).trim()))});
  if(cut.length===2&&cut.some(p=>p[0]==='если'&&p[1]==='бы'))forms[1].forEach(y=>forms[0].forEach(x=>all.push(y+' '+x)));
  return all;
}
/* ── son:true navbat ── javobdagi istalgan son mos: sonlar "#" ga, ular sanagan so'z ("дня", "дней") bitta ko'rinishga keltiriladi.
   strict (yozma): son shakli (#o kelishik, #r tartib) va sanalgan so'z shakli songa mos bo'lishi shart */
const COUNTED=['день дня дней','год года лет','час часа часов','минута минуты минут','неделя недели недель','месяц месяца месяцев','раз раза раз','человек человека человек','ребенок ребенка детей','рубль рубля рублей','сум сума сумов','доллар доллара долларов','процент процента процентов','гость гостя гостей','друг друга друзей','брат брата братьев','сестра сестры сестер','комната комнаты комнат','билет билета билетов'].map(x=>x.split(' '));
const COLLECT=/^(двое|трое|четверо|пятеро|шестеро)$/,HALF=/^(полтора|полторы|половин[ауые]|полчаса|полгода)$/,BIG=/^(миллион|миллиард|тысяч|сот)(|а|и|у|ов|ам|ами|ей|ен|н[яюие])$/;
const BENT=/^(одного|одному|одной|одним|одном|двоих|троих|двоим|троим|полутора|ста|девяноста|(три|четыр|шест|сем|восем|девят)надцати|(шести|семи|восьми)десяти|(двух|трех|четырех|пяти|шести|семи|восьми|девяти)сот)$/;
/* → {tag, n} yoki null */
function sonOf({w,parts}){
  if(DIGIT.test(w))return{tag:!parts||parts.some(y=>DIGIT.test(y.w))?'?':'',n:Number(w)};
  if(Object.hasOwn(NUMBER,w)||w==='одну')return{tag:'',n:NUMBER[w]??1};
  if(COLLECT.test(w)||BIG.test(w))return{tag:'',n:5};
  if(HALF.test(w)||(/^пол/.test(w)&&Object.hasOwn(ORDINAL,w.slice(3))))return{tag:'',n:2};
  if(Object.hasOwn(OBLIQUE,w)||BENT.test(w))return{tag:'o',n:null};
  const o=ordinalOf(w);
  return o&&{tag:'r'+o.end,n:null};
}
function sonList(list,strict,tags=[],hours=true){
  const out=[],found=[];
  let run=null,k=0;
  const close=()=>{if(run){const tag=strict?run.tag==='?'?tags[k]??'':run.tag:'';k++;found.push(tag);run.token.w='#'+tag;run.token.n=run.n;run=null}};
  numbers(list).forEach(x=>{
    const v=sonOf(x);
    if(v){if(run){run.tag=v.tag==='?'?run.tag:v.tag;run.n=v.n}else{run={token:{...x},...v};out.push(run.token)}return}
    if(run&&run.tag==='?'&&TAIL.test(x.w)&&x.src===run.token.src)return; // "5-го"
    close();
    if(!hours&&/^час/.test(x.w)&&out.at(-1)?.w[0]==='#'&&out.at(-1).src===x.src)return; // "9:00" — javobda "часо́в" yo'q
    const prev=out.at(-1),row=COUNTED.findIndex(f=>f.includes(x.w)||(/[ая]$/.test(f[0])&&x.w===f[0].slice(0,-1)+(/а$/.test(f[0])?'у':'ю')));
    if(prev?.w[0]==='#'&&MONTH.test(x.w)){out.push({...x,w:strict&&!/[ая]$/.test(x.w)?x.w:'января'});return}
    if(row>=0&&/^(на|за|через)$/.test(prev?.w||'')&&row<6&&!COUNTED[row].slice(1).includes(x.w)){out.push({...x,w:'#',n:1},{...x,w:'@'+row});found.push('');k++;return} // "на год" = "на # лет"
    if(row>=0&&prev?.w[0]==='#'){
      const n=prev.n,last=n%100>10&&n%100<20?0:n%10,form=last===1?0:last>1&&last<5?1:2,f=COUNTED[row];
      const fits=!strict||n==null||(form?x.w===f[form]:x.w!==f[1]&&(x.w!==f[2]||f[2]===f[0]));
      out.push({...x,w:fits&&(!strict||n!=null)?'@'+row:x.w});return;
    }
    out.push(x);
  });
  close();
  return{list:out,tags:found};
}
/* Kutilgan gapdagi sonlar, tartib sonlar bilan: "два́дцать пе́рвого" = 21 */
function numberGroups(list){
  const out=[];
  numbers(list).forEach(x=>{
    const o=x.parts?null:ordinalOf(x.w),prev=out.at(-1);
    if(x.parts||!o){out.push(x);return}
    if(prev?.parts&&!prev.end&&!prev.digits&&(prev.last>=100?o.n<prev.last:prev.last>=20&&o.n<10))out[out.length-1]={w:String(Number(prev.w)+o.n),end:o.end,parts:[...prev.parts,x]};
    else out.push({w:String(o.n),end:o.end,parts:[x]});
  });
  return out.filter(x=>x.parts);
}
/* Yozma javobda "5" = "пять", "1 ма́я" = "пе́рвого ма́я", "1-го" = "пе́рвого": o'quvchi raqam bilan yozgan son kutilgan yozuvga keltiriladi.
   Ikkalasi ham so'z bilan bo'lsa tegilmaydi: два/две, ты́сячи/ты́сяч, оди́н/пе́рвое farqi xatoligicha qoladi.
   loose (ovoz): raqam yonidagi qo'shimchani ovoz tanish o'zi yozadi, shuning uchun u tekshirilmaydi */
const DIGIT=/^\d+$/,TAIL=/^(ый|ий|ой|й|ая|я|ое|е|ые|ого|его|го|ому|ему|му|ым|им|ом|ем|м|ую|ю|ых|их|х)$/;
function matchNumbers(g,r,loose){
  const after=(list,src)=>list.find(x=>x.src>src)?.w,free=numberGroups(r.list),mine=numbers(g.list.flatMap(x=>{
    const m=x.w.match(/^(\d+)([а-я]+)$/);
    return m&&TAIL.test(m[2])?[{w:m[1],src:x.src},{w:m[2],src:x.src}]:[x];
  })),list=[];
  for(let i=0;i<mine.length;i++){
    const x=mine[i];
    if(!x.parts){list.push(x);continue}
    const next=mine[i+1],tail=next&&!next.parts&&next.src===x.parts.at(-1).src&&TAIL.test(next.w)?next.w:'';
    const fits=y=>{
      const theirs=y.parts.map(z=>z.w),spelled=theirs.filter(w=>!DIGIT.test(w)),said=x.parts.map(z=>z.w).filter(w=>!DIGIT.test(w));
      if(Number(y.w)!==Number(x.w))return false;
      if(y.end)return !said.length&&(!tail||loose||y.end.endsWith(tail));
      return !tail&&(said.length<x.parts.length||spelled.length<theirs.length)&&(!spelled.length||said.every(w=>spelled.includes(w)));
    };
    /* "пе́рвый день пе́рвого сентября́": yonidagi so'zi bir xil bo'lgan son afzal */
    const beside=free.findIndex(y=>fits(y)&&after(r.list,y.parts.at(-1).src)===after(g.list,x.parts.at(-1).src)),at=beside>=0?beside:free.findIndex(fits);
    if(at<0){list.push(...x.parts);continue}
    list.push(...free.splice(at,1)[0].parts.map(z=>({w:z.w,src:x.src})));
    if(tail)i++;
  }
  return{...g,list};
}
/* O'quvchi yozganining teng ko'riladigan shakllari kutilgan yozuvga keltiriladi: raqamlar, "удо́бней" = "удо́бнее", "пол 8" = "полвосьмо́го" */
/* Ovoz tanish "недалеко́" ni "не далеко" deb ajratadi (yoki aksi), "ни с кем" bilan "не с кем" ni almashtiradi */
function splitNot(list,want){
  const W=want.map(x=>x.w),whole=new Set(W.filter(w=>/^не.{3,}/.test(w))),apart=new Set(W.filter((w,k)=>W[k-1]==='не'&&w.length>2)),out=[];
  for(let i=0;i<list.length;i++){
    const x=list[i],next=list[i+1]?.w;
    if(x.w==='не'&&next&&whole.has('не'+next)&&!apart.has(next)){out.push({...x,w:'не'+next});i++}
    else if(/^не.{3,}/.test(x.w)&&apart.has(x.w.slice(2))&&!whole.has(x.w))out.push({...x,w:'не'},{...x,w:x.w.slice(2)});
    else out.push(x);
  }
  const who=/^(кого|кому|кем|ком|чего|чему|чем)$/,at=t=>t.findIndex((x,k)=>/^н[еи]$/.test(x.w)&&PREPS.has(t[k+1]?.w)&&who.test(t[k+2]?.w||'')),p=at(want),q=at(out);
  if(p>=0&&q>=0&&out[q].w!==want[p].w){
    const fixed=out.map((x,k)=>k===q?{...x,w:want[p].w}:x),count=t=>t.filter(x=>x.w==='не').length;
    if(count(fixed)===count(want))return fixed; // "не с кем говорю" da ikkinchi inkor yo'q: tegilmaydi
  }
  return out;
}
/* "ни с кем" → 1, "не с кем" → -1, boshqasi 0 */
const nobody=t=>{const k=t.findIndex((x,n)=>/^н[еи]$/.test(x.w)&&PREPS.has(t[n+1]?.w)&&/^(кого|кому|кем|ком|чего|чему|чем)$/.test(t[n+2]?.w||''));return k<0?0:t[k].w==='ни'?1:-1};
/* ── "Я взял мою́ су́мку" = "Я взял свою́ су́мку" ── Ega я, ты, мы, вы bo'lsa ikkalasi ham to'g'ri. Он, она́, они́ da ma'no boshqa: tegilmaydi */
const OWNERS={'я':'мо','ты':'тво','мы':'наш','вы':'ваш'},TO_OWNER={'мне':'я','тебе':'ты','нам':'мы','вам':'вы'};
const possess=w=>{const m=w.match(/^(мо|тво|сво)(й|я|е|и|его|ей|ему|им|ем|ю|их|ими)$/)||w.match(/^(наш|ваш)(|а|е|и|его|ей|ему|им|ем|у|их|ими)$/);return m&&{who:m[1],end:{'':'й','а':'я','у':'ю'}[m[2]]??m[2]}};
const possessive=(who,end)=>who+(/ш$/.test(who)?{'й':'','я':'а','ю':'у'}[end]??end:end);
const stressed=(who,end)=>/ш$/.test(who)?who[0]+'а\u0301'+possessive(who,end).slice(2):possessive(who,end).replace(end==='ими'?/и/:/[еиюя](?=[^аеиоуюя]*$)|у$|о$/,'$&\u0301');
/* Shu so'z turgan gap bo'lagining egasi: aniq bo'lmasa '' */
function ownerAt(r,j){
  const stop=k=>/[,.!?;:—–]$/.test(r.shown[r.list[k].src])&&r.list[k+1]?.src!==r.list[k].src;
  let from=j,to=j;
  while(from>0&&!stop(from-1))from--;
  while(to<r.list.length-1&&!stop(to))to++;
  const part=r.list.slice(from,to+1).map(x=>x.w),at=j-from,heads=part.filter(w=>/^(я|ты|он|она|оно|они|мы|вы|кто)$/.test(w)),before=part.slice(0,at),verb=w=>VERB_END.test(w)||pastForm(w)||infForm(w)||COMMAND.test(w)&&!!aspectOf(w);
  if(heads.length>1)return'';
  /* "Я попроси́л вас взять свой зонт": kimniki ekani ikki xil tushuniladi */
  if(part.some(infForm)&&heads.length&&part.some(w=>/^(меня|тебя|его|ее|нас|вас|их|мне|тебе|ему|ей|нам|вам|им)$/.test(w)))return'';
  const end=possess(part[at]).end;
  if(end==='я'||(/^(й|е|и)$/.test(end)&&before.includes('и')&&!before.includes('себя')))return''; // "я и мой брат"
  if(/^(й|е|и)$/.test(end)&&!before.some(verb)&&!(part.slice(at+2).some(verb)&&heads.length&&part.indexOf(heads[0])>at))return''; // "я твой друг"
  if(heads.length)return OWNERS[heads[0]]?heads[0]:'';
  const need=part.find((w,k)=>TO_OWNER[w]&&k<at),inf=before.some(infForm);
  if(need)return inf&&part.some(w=>/^(надо|нужно|можно|нельзя|пора)$/.test(w))?TO_OWNER[need]:'';
  const v=before.find(w=>!/^(не|сейчас|сегодня|завтра|пожалуйста)$/.test(w))||'';
  if(/(й|и|ь)те$/.test(v)||/[еи]те$/.test(v))return'вы';
  if(!aspectOf(v)&&!moveOf(v)&&!/([аяе]ю|ешь|ишь|[аяе]ем)$/.test(v))return'';
  return/(ешь|ишь)$/.test(v)?'ты':/(ем|им)$/.test(v)?'мы':/[ую]$/.test(v)?'я':/[йи]$/.test(v)?'ты':'';
}
function ownSwap(list,r,loose){
  if(!list.some(x=>possess(x.w)))return list;
  const out=[...list],near=(x,y)=>x&&y&&(x.w===y.w||(x.w.length>3&&samePrefix(x.w,y.w)>=3));
  r.list.forEach((y,j)=>{
    const want=possess(y.w);
    if(!want)return;
    const i=out.findIndex((x,k)=>{const have=possess(x.w);return have&&have.who!==want.who&&(have.who==='сво')!==(want.who==='сво')&&(near(out[k+1],r.list[j+1])||(!r.list[j+1]&&near(out[k-1],r.list[j-1])))});
    if(i<0)return;
    const have=possess(out[i].w),owner=ownerAt(r,j);
    if(owner&&OWNERS[owner]===(want.who==='сво'?have.who:want.who)){
      out[i]={...out[i],w:possessive(want.who,have.end)};
      /* "со свое́й" = "с мое́й", lekin "с свое́й" va "со мое́й" xato (ovozda kechiriladi) */
      const p=out[i-1]?.w,q=r.list[j-1]?.w,need=have.who==='сво'?'со':'с';
      if(/^со?$/.test(p||'')&&/^со?$/.test(q||'')){
        const fine=loose||p===need;
        out[i-1]={...out[i-1],w:fine?q:q==='с'?'со':'с'};
        if(!fine)out.tip=`Talaffuz qulay bo'lishi uchun bu yerda «${need}»: ${need} ${stressed(have.who,have.end)}.`;
      }
    }
  });
  return out;
}
/* "всё" deb aniq yozilgan, kutilgani esa "все" (ko'plik). Aksi kechiriladi: ё o'rniga е yozish odatiy */
function allClash(g,r){
  const all=t=>t.list.filter(x=>x.w==='все'),raw=(t,x)=>plain(bare(t.shown[x.src])).toLowerCase(),G=all(g),W=all(r);
  return G.length===W.length?G.filter((x,k)=>raw(g,x)==='всё'&&raw(r,W[k])==='все'):[];
}
function adapt(g,r,loose){
  const half=r.list.find(x=>/^пол/.test(x.w)&&Object.hasOwn(ORDINAL,x.w.slice(3)))?.w,n=half&&ORDINAL[half.slice(3)];
  let list=g.list;
  if(half)list=list.flatMap((x,i)=>{
    const next=list[i+1]?.w,prev=list[i-1]?.w,mine=w=>w===String(n)||(loose&&w===half.slice(3));
    if(x.w==='пол'+n||(x.w==='пол'&&next&&mine(next)))return[{...x,w:half}];
    return prev==='пол'&&mine(x.w)?[]:[x];
  });
  /* Ovoz tanish "полови́на восьмо́го" ni "7:30" deb yozadi */
  if(loose){
    const k=r.list.findIndex((x,i)=>/^половин[ауе]$/.test(x.w)&&Object.hasOwn(ORDINAL,r.list[i+1]?.w||'')),hour=k>=0?ORDINAL[r.list[k+1].w]:n;
    const i=hour?list.findIndex((x,q)=>x.w!==''&&/^\d{1,2}$/.test(x.w)&&list[q+1]?.w==='30'&&list[q+1].src===x.src&&Number(x.w)<25&&Number(x.w)%12===hour-1):-1;
    if(i>=0)list=[...list.slice(0,i),...(k>=0?[{...list[i],w:r.list[k].w},{...list[i],w:r.list[k+1].w}]:[{...list[i],w:half}]),...list.slice(i+2)];
  }
  if(!g.asked)list=ownSwap(list,r,loose);
  const tip=list.tip;
  if(!loose){const x=allClash({...g,list},r);if(x.length)list=list.map(y=>x.includes(y)?{...y,w:'всё'}:y)}
  if(list.some(x=>DIGIT.test(x.w)))list=obliqueDigits(list,r,loose);
  if(r.list.some(x=>x.w==='бы'))list=list.map(x=>x.w==='б'?{...x,w:'бы'}:x);
  if(loose)list=splitNot(list,r.list);
  const m=matchNumbers({...g,list},r,loose),oral=new Set(r.list.map(x=>x.w).filter((w,i,all)=>/ее$/.test(w)&&isCompare(w)&&!PREPS.has(all[i-1])));
  return{...m,tip,list:m.list.map(x=>/ей$/.test(x.w)&&oral.has(x.w.slice(0,-1)+'е')?{...x,w:x.w.slice(0,-1)+'е'}:x)};
}
const FILLERS=/^(ну+|э+|а{2,}|э+м+|м+|хм+|вот|значит|типа|короче)$/;
const sayTokens=text=>tokens(String(text??'').replace(/(\d)[ \u00A0](?=000(?!\d))/g,'$1'));
/* Ovoz tanish chiziqchani tashlab yuboradi: "порусски" = "по-русски" */
const sayWords=t=>numbers(t.list.flatMap(x=>/^по.{3,}ски$/.test(x.w)?[{...x,w:'по'},{...x,w:x.w.slice(2)}]:[x]));
const spoken=text=>{const t=sayTokens(text);return{...t,list:sayWords(t)}};
/* Eshitilishi bir xil yozuvlar: urg'usiz о/а, е/и, jarangsizlashgan oxirgi undosh, -ого, -ться */
const sound=w=>w.replace(/ть?ся$/,'ца').replace(/([ое])го$/,'$1во').replace(/[ьъ]/g,'').replace(/о/g,'а').replace(/[еыэ]/g,'и').replace(/я(?=.)/g,'и').replace(/й$/,'и').replace(/ии+$/,'и')
  .replace(/[бвгджз]$/,c=>({'б':'п','в':'ф','г':'к','д':'т','ж':'ш','з':'с'}[c]));
/* Eshitilgan so'z kutilganiga qanchalik mos: 1 — o'sha so'z, 0.5 — o'zagi bir xil, 0 — boshqa */
function likeness(a,b){
  if(a===b||(PREPS.has(a)&&PREPS.has(b)&&samePrep(a,b)))return 1;
  const short=w=>/\d/.test(w)||PREPS.has(w)||WORDS_ALONE.has(w)||GENDER[w];
  if(short(a)||short(b)||Math.min(a.length,b.length)<3)return 0;
  if(sound(a)===sound(b))return 1;
  const p=samePrefix(a,b),n=Math.max(a.length,b.length),one=distance(a,b)===1;
  if(p>=Math.max(3,n-3))return one&&p<Math.min(a.length,b.length)-1?1:0.5;
  return one&&n>4?1:0;
}
const weight=w=>PREPS.has(w)||WORDS_ALONE.has(w)?0.5:1;

/* Kalit o'zagi : unga bir harf yaqin, lekin boshqa ma'noli haqiqiy so'zlar. Ovoz xatosi deb kechirilmaydi.
   "отчет:ответ" ataylab yo'q: u saytdagi 17, 23, 38-darslar xulqini o'zgartirardi */
const CONFUSED='ответ:отчет ветер:вечер привет:придет,прилет хотим:ходим плавать:плакать плака:плава спать:стать,статья отдал:отдел мечта:места,месте выходные:выгодн выгодн:выходн договор:поговор долго:договор отмен:обмен повар:товар,подар товар:повар позже:пожел,пожен устал:встал,стал,остал юрист:триста болит:боит дешев:дерев пенси:песн продав:подав приход:природ,провод прост:рост помож:похож,подож,полож уточн:точны юбиле:билет получ:полчас,поруч купили:купал,курил остал:устал,встал,достал,стал течет:мечет протек:проект разбит:развит оплач:плач оплат:плать,платф попро:вопро взять:зять обеща:обеда,общаюсь разбер:размер болел:болтл вместе:месте посчита:почита исправ:справа,справк,справедл сразу:разу метро:петро пожар:повар,подар помню:помою радио:радо только:столько жалко:жарко,балкон равно:рано,давно давно:равно,рано скажу:сажу,скалу проверю:поверю поверил:провер стран:станци,стано похож:помож,подож плачу:плану молча:полчас роман:коман отказ:оказа неправ:направо спеши:специ счасть:часть тобой:собой просит:прочит,бросит читаю:считаю честн:местн,шест,лестн редко:рекой массаж:пассаж погуля:популяр костр:остр,постр сидел:видел,сделал бежал:лежал'
  .split(' ').map(x=>x.split(':')).map(([k,v])=>[k,v.split(',')]);
const confused=(k,w)=>CONFUSED.some(([stem,others])=>k.startsWith(stem)&&others.some(o=>w.startsWith(o)));
function keyHeard(key,list){
  return String(key).split(/[|/]/).some(one=>{
    const parts=spoken(one).list.map(x=>x.w);
    return parts.length>0&&parts.every(k=>list.some(({w})=>{
      if(k.length<3||/\d/.test(k))return w===k||(PREPS.has(k)&&PREPS.has(w)&&samePrep(k,w));
      return w.startsWith(k)||sound(w).startsWith(sound(k))||(k.length>4&&!confused(k,w)&&[-1,0,1].some(d=>distance(w.slice(0,k.length+d),k)<=1));
    }));
  });
}
/* в o'rniga на (yoki aksi) shu so'zning oldida aytilgan: ma'no buziladi, so'zlar soni yetarli bo'lsa ham o'tmaydi */
function wrongPrep(r,h){
  const place=/^(в|во|на)$/;
  return r.list.findIndex((x,j)=>place.test(x.w)&&r.list[j+1]&&h.some((y,i)=>place.test(y.w)&&!samePrep(x.w,y.w)&&h[i+1]&&likeness(h[i+1].w,r.list[j+1].w)>0)
    &&!h.some((y,i)=>samePrep(x.w,y.w)&&h[i+1]&&likeness(h[i+1].w,r.list[j+1].w)>0));
}

/* Suhbatdosh gapini takrorlash javob emas. Salom so'zlari hisobga olinmaydi: ikkala tomon ham salomlashadi */
function isEcho(transcript,bot,score,own,answers){
  const words=t=>spoken(t).list.map(x=>x.w).filter(w=>!GREETING.has(w)&&!FILLERS.test(w)),mine=words(transcript);
  if(!mine.length)return false;
  const said=mine.join(' '),parts=[bot,...String(bot).split(/[.!?…]+/)].map(words).filter(p=>p.length);
  /* Qisqa javob ("Есть.") savolning ichida ham bor: ball to'liq chiqsa ham, faqat aynan shunday javob bo'lsa o'tadi ("До за́втра!") */
  if(parts.some(p=>p.join(' ')===said)&&(own||!answers.some(x=>words(x).join(' ')===said)))return true;
  if(score>=1||own)return false;
  if(mine.length>2&&` ${parts[0]?.join(' ')} `.includes(` ${said} `))return true;
  return parts.some(p=>{
    if(mine.length>p.length+1)return false;
    const e=heard(said,{a:p.join(' ')});
    return e.score>=0.9&&e.score>score;
  });
}
function heard(transcript,{a,alt=[],keys=[],bot,son}={}){
  const answers=[a,...(alt||[])].filter(x=>x!=null&&norm(x)).map(String);
  const said=ownName(sayTokens(transcript),answers,bot,true),all=sayWords(said);
  const values=t=>numberGroups(t.list).map(y=>y.w+(y.end?'-':'')); // tartib son sanoq sondan farq qiladi
  const known=new Set(answers.flatMap(x=>values(sayTokens(x)))); // javoblarning birida bor sonlar
  let best=null;
  answers.forEach(x=>{
    const r=spoken(x);
    if(son)r.list=sonList(r.list).list;
    const wanted=new Set(r.list.map(y=>y.w));
    const matched=adapt(said,sayTokens(x),true),mine=sayWords(matched);
    const h=(son?sonList(mine,false,[],r.list.some(y=>y.w==='@2')).list:mine).filter(y=>wanted.has(y.w)||!FILLERS.test(y.w)),free=new Set(h.keys());
    const got=new Array(r.list.length).fill(0);
    /* Avval aniq moslar olinadi, keyin o'xshashlari: tartib muhim emas, har so'z bir marta ishlatiladi */
    [1,0.5].forEach(level=>r.list.forEach((y,j)=>{
      if(got[j])return;
      const exact=level===1?[...free].find(i=>h[i].w===y.w):undefined;
      const i=exact??[...free].find(k=>likeness(h[k].w,y.w)>=level);
      if(i!==undefined){free.delete(i);got[j]=level}
    }));
    const swapped=wrongPrep(r,h);
    if(swapped>=0)got[swapped]=0;
    const total=r.list.reduce((n,y)=>n+weight(y.w),0),sum=r.list.reduce((n,y,j)=>n+weight(y.w)*got[j],0);
    const score=Math.round(sum/total*100)/100;
    /* Kutilgan joy aytilmay, boshqasi aytilgan: "здесь" o'rniga "в Самарка́нде" */
    const otherPlace=r.list.some((y,j)=>!got[j]&&(weight(y.w)===1||/^(здесь|тут|там)$/.test(y.w)))
      &&h.some((y,i)=>i>0&&free.has(i)&&/^(в|во|на)$/.test(h[i-1].w)&&/[еиу]$/.test(y.w));
    /* Son yoki sana boshqa: "5 ма́я" — "пе́рвого ма́я" emas, qolgan so'zlar mos kelsa ham */
    const need=values(sayTokens(x)),have=values(matched),less=(p,q)=>{const rest=[...q];return p.some(v=>{const k=rest.indexOf(v);if(k>=0)rest.splice(k,1);return k<0})},otherNumber=!son&&((less(need,have)&&less(have,need))||(known.size>0&&have.some(v=>!known.has(v))));
    /* keys yo'q joyda aynan shu gap kutiladi: "Где он рабо́тает?" o'rniga "Где вы рабо́таете?" boshqa savol */
    const otherPerson=!(keys&&keys.length)&&r.list.some((y,j)=>got[j]<1&&(PRONOUN.test(y.w)
      ?h.some((z,i)=>free.has(i)&&PRONOUN.test(z.w))
      :VERB_END.test(y.w)&&h.some(z=>VERB_END.test(z.w)&&likeness(z.w,y.w)===0.5)));
    const no=t=>t.some(y=>y.w==='не');
    /* "далеко́" — "недалеко́": ma'no teskari, qolgan so'zlar mos kelsa ham */
    const opposite=r.list.some((y,j)=>got[j]<1&&h.some((z,i)=>free.has(i)&&z.w.length>3&&y.w.length>3&&(y.w==='не'+z.w||z.w==='не'+y.w)))||nobody(r.list)*nobody(h)===-1
      ||r.list.some((y,j)=>got[j]<1&&OBLIQUE[y.w]&&h.some((z,i)=>free.has(i)&&(OBLIQUE[z.w]||(DIGIT.test(z.w)?Number(z.w):NUMBER[z.w])||OBLIQUE[y.w])!==OBLIQUE[y.w]))
      /* "Он взял его́ телефо́н" — "свой телефо́н" emas */
      ||r.list.some((y,j)=>got[j]<1&&h.some((z,i)=>free.has(i)&&((OWN.test(y.w)&&THEIRS.test(z.w))||(THEIRS.test(y.w)&&OWN.test(z.w))||(r.list.some(x=>/^(он|она|они)$/.test(x.w))&&((OWN.test(y.w)&&MINE.test(z.w))||(MINE.test(y.w)&&OWN.test(z.w)))))));
    /* "не" yoki so'roq so'zi tushib qolsa, gapning ma'nosi boshqa: "Он рабо́тает" — "Где он рабо́тает?" emas */
    const sense=swapped<0&&no(r.list)===no(h)&&r.list.every((y,j)=>got[j]||!QUESTION.has(y.w))&&!otherPlace&&!otherPerson&&!otherNumber&&!opposite;
    const missed=[...new Set(r.list.flatMap((y,j)=>got[j]<1?[y.src]:[]))].map(s=>bare(r.shown[s]));
    const pass=sense&&score>=(keys&&keys.length?0.5:0.75);
    if(!best||pass&&!best.pass||pass===best.pass&&score>best.score)best={pass,score,missed,mine};
  });
  if(!best||!all.length)return{ok:false,score:0,missed:best?best.missed:[]};
  const echo=bot&&isEcho(transcript,bot,best.score,said.own,answers);
  return{ok:!echo&&best.pass&&(keys||[]).every(k=>keyHeard(k,best.mine)||keyHeard(k,all)),score:best.score,missed:best.missed};
}

return{clean,plain,norm,stress,check,order,heard,latin};
})();
if(typeof window!=='undefined')window.RuCheck=RuCheck;
