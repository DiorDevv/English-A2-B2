/* ── Sertifikat ──
   Generated in the browser on a <canvas> when a month (or the whole course)
   is complete. Can be downloaded as PNG or shared via the Web Share API. */
(function(){
  const W=1600,H=1130;

  function lessonsOf(scope){
    const all=window.ALL_LESSONS_DATA||[];
    return scope==='all'?all:all.filter(l=>(l.month||l.m)===scope);
  }
  window.isCertificateEarned=function(scope){
    const ls=lessonsOf(scope);
    const done=typeof getDone==='function'?getDone():[];
    return ls.length>0&&ls.every(l=>done.includes(l.id));
  };

  function certId(name,scope){
    let h=2166136261;
    const s=name+'|'+scope+'|'+((typeof gu==='function'&&gu()?.id)||'');
    for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
    return 'LL-'+(h>>>0).toString(36).toUpperCase().padStart(7,'0');
  }

  function wrapCenter(ctx,text,x,y,maxW,lineH){
    const words=text.split(' ');let line='',lines=[];
    words.forEach(w=>{const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t});
    if(line)lines.push(line);
    lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lineH));
    return lines.length;
  }

  async function draw(scope){
    if(document.fonts&&document.fonts.load)try{await Promise.all([document.fonts.load('600 80px "LL Sans"'),document.fonts.load('600 80px "LL Mark"','ʻ')])}catch(e){}
    const user=(typeof gu==='function'&&gu())||{};
    const name=(user.name||user.email||'O\'quvchi').trim();
    const M=scope==='all'?null:CFG.MONTHS[scope];
    const lessons=lessonsOf(scope);
    const course=scope==='all'?'Ingliz tili A1 → B2 to\'liq kursi':`${CFG.monthTitle(scope)} (${M.levels})`;
    const level=scope==='all'?'B2':M.levels.split('→').pop().trim();
    const UZ_MONTHS=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
    const now=new Date();
    const date=`${now.getDate()}-${UZ_MONTHS[now.getMonth()]}, ${now.getFullYear()}`;

    const c=document.createElement('canvas');c.width=W;c.height=H;
    const x=c.getContext('2d');
    /* Rasm har doim yorug' chiqadi (chop etish uchun), shuning uchun ranglar tokenlardan olinmaydi */
    const ink='#15201d',soft='#4a5651',gold='#775106',line='#c4c9c0',fam='"LL Mark","LL Sans",system-ui,sans-serif';
    const put=(text,px,y,size,weight,color)=>{x.fillStyle=color;x.font=`${weight} ${size}px ${fam}`;x.fillText(text,px,y)};
    x.fillStyle='#fbfbf8';x.fillRect(0,0,W,H);
    x.strokeStyle=gold;x.lineWidth=3;x.strokeRect(48,48,W-96,H-96);

    x.textAlign='center';x.textBaseline='alphabetic';
    if('fontStretch' in x)x.fontStretch='expanded';
    put('LinguaLevel',W/2,165,34,650,gold);
    put('Sertifikat',W/2,290,100,600,ink);
    let fs=80;x.font=`600 ${fs}px ${fam}`;
    while(x.measureText(name).width>W-360&&fs>44){fs-=4;x.font=`600 ${fs}px ${fam}`}
    put(name,W/2,490,fs,600,ink);
    if('fontStretch' in x)x.fontStretch='normal';
    put('Ushbu sertifikat bilan tasdiqlanadiki',W/2,372,30,400,soft);
    x.fillStyle=line;x.fillRect(W/2-300,525,600,2);
    x.fillStyle=soft;x.font=`400 32px ${fam}`;
    wrapCenter(x,`${course} bo'yicha ${lessons.length} ta darsni muvaffaqiyatli tamomladi.`,W/2,595,W-420,46);
    put(level,W/2,810,120,600,gold);
    put('daraja',W/2,856,28,400,soft);
    put(date,360,960,28,600,ink);put(certId(name,scope),W-360,960,28,600,ink);
    x.fillStyle=line;x.fillRect(220,980,280,2);x.fillRect(W-500,980,280,2);
    put('Sana',360,1014,22,400,soft);put('Sertifikat raqami',W-360,1014,22,400,soft);
    put(location.host||'lingualevel.vercel.app',W/2,1040,22,400,soft);
    return c;
  }

  window.showCertificate=async function(scope){
    if(!window.isCertificateEarned(scope)){
      window.toast?.('🔒 Sertifikat uchun avval barcha darslarni tugating','warning');
      return;
    }
    const canvas=await draw(scope);
    const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
    const url=URL.createObjectURL(blob);
    const file=new File([blob],`lingualevel-sertifikat-${scope}.png`,{type:'image/png'});
    const canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}));

    document.getElementById('certModal')?.remove();
    const ov=document.createElement('div');
    ov.id='certModal';ov.className='daily-overlay';
    ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Sertifikat');
    ov.innerHTML=`<div class="daily-modal cert-modal">
      <div class="daily-head"><div class="daily-title">Sertifikatingiz tayyor</div><button type="button" class="icon-btn daily-x" aria-label="Yopish">${icon('x')}</button></div>
      <img class="cert-img" src="${url}" alt="LinguaLevel sertifikati">
      <div class="cert-actions">
        <a class="daily-btn" href="${url}" download="${file.name}">Yuklab olish</a>
        ${canShare?'<button type="button" class="pn-btn" data-share>Ulashish</button>':''}
      </div></div>`;
    document.body.appendChild(ov);
    const close=()=>{ov.remove();URL.revokeObjectURL(url)};
    ov.querySelector('.daily-x').onclick=close;
    ov.addEventListener('click',e=>{if(e.target===ov)close()});
    ov.querySelector('[data-share]')?.addEventListener('click',()=>{
      navigator.share({files:[file],title:'LinguaLevel sertifikati',text:'Men LinguaLevel’da ingliz tili kursini tamomladim! 🎓'}).catch(()=>{});
    });
    if(typeof celebrate==='function')celebrate();
  };
})();
