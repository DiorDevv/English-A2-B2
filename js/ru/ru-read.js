/* Ruscha matnning o'zbekcha lotinda O'QILISHI: read("Как его́ зову́т?") → "kak yivó zavút?"
   Sof funksiya. Kirish urg'usi U+0301 bilan; {..} va [..] belgilari tashlanadi, kirill bo'lmagan matn o'zgarmaydi.
   Qarorlar:
   — ж zh, х kh, ц ts, ч ch, ш va щ sh, ы ham й ham y (но́вый → nóvyy); ь yozilmaydi (учи́тель → uchítil)
   — urg'u faqat ko'p bo'g'inli so'zda ko'rsatiladi; bir bo'g'inlida faqat urg'u yordamchi so'zga o'tsa: не́ был → né byl
   — urg'usiz о → a, е → i (yi), я → i (yi), ча/ща → chi/shi (часы́ → chisý)
   — so'z oxirida е → e, я → ya: в шко́ле → f shkóle, вре́мя → vrémya; -ят/-ям/-ях/-ями ham ya
   — undoshdan keyin е → e (ме́сто → mésta), faqat нет → nyet; ж, ш, ц dan keyin и → i (жить → zhit)
   — predlog keyingi so'z bilan birga o'qiladi, alohida yoziladi: в ба́нке → v bánke, с дру́гом → z drúgam; же, бы ham shunday
   — но qisqarmaydi (no), -то yuklamasi ta: что́-то → shtó-ta (defisli so'zda urg'u doim ko'rsatiladi)
   — qo'sh undosh faqat so'z boshida yoki urg'uli unlidan keyin, unli oldida qoladi: А́нна → ánna, Росси́я → rasíya */
const RuRead=(function(){

const A='\u0301';
const VOWEL=/[аеёиоуыэюя]/;
const setOf=s=>new Set(s.split(' '));

/* Keyingi so'zga yopishadigan so'zlar va oldingi so'zga yopishadigan yuklamalar */
const PREPS=setOf('в с к из без от под над об перед через');
const PARTICLES=setOf('же ж бы б');
/* Urg'usiz bir bo'g'inli so'zlar (но, же, для kabilar qisqarmaydi, shuning uchun bu yerda yo'q) */
const WEAK=setOf('не о об от по под до со во ко без');

const VOICED={'п':'б','ф':'в','к':'г','т':'д','ш':'ж','с':'з'};
const DEAF={'б':'п','в':'ф','г':'к','д':'т','ж':'ш','з':'с'};
const CONS={'б':'b','в':'v','г':'g','д':'d','ж':'zh','з':'z','й':'y','к':'k','л':'l','м':'m','н':'n','п':'p','р':'r','с':'s','т':'t','ф':'f','х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'sh'};
const VOW={'а':'a','о':'o','у':'u','ы':'y','э':'e','и':'i','е':'e','ё':'o','ю':'u','я':'a'};

/* г bu so'zlarda v bo'lmaydi (мно́го, до́рого), qolgan -ого/-его da bo'ladi */
const KEEP_G=/^(не|на)?(мн|дор|стр|уб|пол|отл|л)?ого$/;

/* Yozilishidan boshqacha aytiladigan so'zlar: kirillchada qayta yoziladi, keyin umumiy qoida ishlaydi */
const RESPELL=[
  [/^(ни)?что(?=\u0301?(бы)?$)/,'$1што'],
  [/^коне́чно$/,'коне́шно'],[/ску́чн/,'ску́шн'],[/яи́чниц/,'яи́шниц'],[/наро́чно/,'наро́шно'],
  [/сего́дн/,'сево́дн'],[/^пожа́луйста$/,'пожа́луста'],[/здра́вств/,'здра́ств'],[/чу́вств/,'чу́ств'],
  [/лу́чш/,'лу́тш'],[/^бог$/,'бох'],[/оди́ннадц/,'оди́нац'],[/дцати́/,'цыти́'],[/десят$/,'десит'],[/^за́нят$/,'за́нит'],
  [/стьд/,'зд'],[/стьс/,'сьс'],[/счастли́/,'щисли́'],[/жале́/,'жиле́'],[/лошад(?=[её])/,'лошид'],[/пло́щад/,'пло́щид'],
  [/интерне́т/,'интэрне́т'],[/прое́кт/,'проэ́кт'],[/компью́тер/,'компью́тэр'],[/ме́неджер/,'ме́нэджэр'],[/сви́тер/,'сви́тэр'],[/бутербро́д/,'бутэрбро́д'],
  [/рентге́н/,'ринге́н'],[/ко́лледж/,'ко́лидж'],[/хо́бби/,'хо́би']
];
/* Undoshlar birikmasi */
const CLUSTERS=[
  [/ть?ся$/,'ца'],[/[дт]ц/g,'ц'],[/цц/g,'ц'],[/лнц/g,'нц'],[/рдц/g,'рц'],
  [/стн/g,'сн'],[/здн/g,'зн'],[/[нс][тд]ск/g,m=>m[0]==='н'?'нск':'ск'],
  [/с?[сзж]ч/g,'щ'],[/(?:сс?|з)ш/g,'ш'],[/зж|жж/g,'ж'],[/г(?=[кч])/g,'х']
];

/* Urg'udan keyingi qo'shimchalar: я va ча/ща bularda a bo'lib qoladi (хо́дят, горя́чая) */
const YA_END=/^(я|т|м|х|ми|ца)$/;
const CHA_END=/^(я|м|ми|х|ть?|ца|ю.*|е.*)$/;

/* Bitta so'z. next — birga aytiladigan keyingi so'zning birinchi harfi ('' bo'lsa so'z shu yerda tugaydi),
   dash — defisli so'zning qismi (кто́-то → któ-ta: urg'u bir bo'g'inlida ham ko'rinadi) */
function word(src,next,dash){
  const bare=src.replaceAll(A,'');
  if(bare==='нет')return 'nyet';
  const many=(bare.match(/[аеёиоуыэюя]/g)||[]).length>1;
  const weak=WEAK.has(bare)&&bare===src;
  let w=src;
  for(const [re,to] of RESPELL)w=w.replace(re,to);
  if(!KEEP_G.test(bare))w=w.replace(/([ое]\u0301?)го(?=\u0301?(ся)?$)/,'$1во');
  for(const [re,to] of CLUSTERS)w=w.replace(re,to);

  /* Harflar: {c, st: urg'uli} */
  const L=[];
  for(const c of w)if(c===A){if(L.length)L[L.length-1].st=true}else L.push({c,st:false});
  const marked=L.some(x=>x.st);
  const show=many||dash||(marked&&(WEAK.has(bare)||bare==='на'||bare==='за'));
  const full=!many&&!weak;
  if(!marked)for(const x of L)if(x.c==='ё')x.st=true;

  /* Qo'sh undosh */
  const keep=/^(отт|подд)/.test(bare);
  for(let i=L.length-1;i>1;i--){
    const c=L[i].c;
    if(c!==L[i-1].c||VOWEL.test(c)||(keep&&i<4))continue;
    if(!(L[i-2].st&&i+1<L.length&&VOWEL.test(L[i+1].c)))L.splice(i,1);
  }

  /* Jaranglashish va jarangsizlanish: o'ngdan chapga, ь orqali ham */
  let after=next;
  for(let i=L.length-1;i>=0;i--){
    const x=L[i];
    if(x.c==='ь'||x.c==='ъ')continue;
    if(DEAF[x.c]&&(!after||/[кпстхфшщчц]/.test(after)))x.c=DEAF[x.c];
    else if(VOICED[x.c]&&after&&/[бгджз]/.test(after))x.c=VOICED[x.c];
    after=x.c;
  }

  let out='',passed=false; // passed — urg'uli unli o'tdi
  for(let i=0;i<L.length;i++){
    const {c,st}=L[i],p=i?L[i-1].c:'';
    if(CONS[c]){out+=CONS[c];continue}
    if(!VOW[c])continue; // ь, ъ
    const strong=st||full,last=i===L.length-1;
    const open=!p||VOWEL.test(p)||p==='ь'||p==='ъ'; // oldida y eshitiladi
    const rest=L.slice(i+1,i+5).map(x=>x.c).join(''); // qo'shimchani tanish uchun yetarli
    let v=VOW[c],y='';
    if(c==='о'){
      if(p==='ь')y='y';
      if(!strong&&!(last&&many&&VOWEL.test(p)))v='a'; // ра́дио
    }else if(c==='е'){
      if(open)y='y';
      if(!strong&&!(last&&many))v='i';
    }else if(c==='я'){
      y='y';
      if(!strong&&!last&&!(passed&&YA_END.test(rest))){v='i';if(!open)y=''}
    }else if(c==='ё'||c==='ю'){
      if(!/[жшчщ]/.test(p))y='y';
    }else if(c==='и'){
      if(p==='ь')y='y';
    }else if(c==='а'&&!strong&&/[чщ]/.test(p)&&!last&&!(passed&&CHA_END.test(rest)))v='i';
    if(st)passed=true;
    out+=y+v+(st&&show?A:'');
  }
  return out;
}

const WORD=/[а-яё][а-яё\u0301]*/gi;
function read(text){
  const s=String(text??'').replace(/[{}[\]]/g,'').normalize('NFC');
  const ws=[...s.matchAll(WORD)].map(m=>({w:m[0].toLowerCase(),at:m.index,end:m.index+m[0].length}));
  let out='',pos=0;
  ws.forEach((x,i)=>{
    const n=ws[i+1],gap=n?s.slice(x.end,n.at):'';
    const joined=n&&(gap==='-'||(/^\s+$/.test(gap)&&(PREPS.has(x.w.replaceAll(A,''))||PARTICLES.has(n.w))));
    const before=s.slice(pos,x.at),dashed=i>0&&before==='-';
    out+=before+(dashed&&x.w==='то'?'ta':x.w==='что'&&/^\s+$/.test(before)&&ws[i-1]?.w.replaceAll(A,'')==='потому'?'shta':word(x.w,joined?n.w[0]:'',dashed||gap==='-'));
    pos=x.end;
  });
  return (out+s.slice(pos)).normalize('NFC');
}

return{read};
})();
if(typeof window!=='undefined')window.RuRead=RuRead;
