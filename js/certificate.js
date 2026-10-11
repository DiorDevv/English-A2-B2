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
    if(document.fonts&&document.fonts.ready)try{await document.fonts.ready}catch(e){}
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
    const gold='#C9A96E',goldL='#E8C98A',ink='#1C1A17';
    const serif='"Playfair Display", Georgia, serif',sans='"DM Sans", system-ui, sans-serif';

    // Paper
    const bg=x.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#FBF8F1');bg.addColorStop(1,'#F1EADB');
    x.fillStyle=bg;x.fillRect(0,0,W,H);
    // Corner glow
    const g1=x.createRadialGradient(0,0,0,0,0,700);g1.addColorStop(0,'rgba(201,169,110,.22)');g1.addColorStop(1,'rgba(201,169,110,0)');
    x.fillStyle=g1;x.fillRect(0,0,W,H);
    const g2=x.createRadialGradient(W,H,0,W,H,700);g2.addColorStop(0,'rgba(155,143,232,.14)');g2.addColorStop(1,'rgba(155,143,232,0)');
    x.fillStyle=g2;x.fillRect(0,0,W,H);
    // Frames
    x.strokeStyle=gold;x.lineWidth=6;x.strokeRect(40,40,W-80,H-80);
    x.strokeStyle='rgba(201,169,110,.55)';x.lineWidth=2;x.strokeRect(62,62,W-124,H-124);

    x.textAlign='center';x.textBaseline='alphabetic';
    // Brand
    x.fillStyle=gold;x.font=`700 30px ${sans}`;x.fillText('L I N G U A L E V E L',W/2,170);
    // Title
    x.fillStyle=ink;x.font=`800 104px ${serif}`;x.fillText('Sertifikat',W/2,290);
    x.fillStyle='#7D776D';x.font=`400 30px ${sans}`;x.fillText('Ushbu sertifikat bilan tasdiqlanadiki',W/2,370);
    // Name
    x.fillStyle=ink;x.font=`700 84px ${serif}`;
    let fs=84;while(x.measureText(name).width>W-360&&fs>44){fs-=4;x.font=`700 ${fs}px ${serif}`}
    x.fillText(name,W/2,480);
    const nw=Math.min(x.measureText(name).width+120,W-300);
    const ul=x.createLinearGradient(W/2-nw/2,0,W/2+nw/2,0);ul.addColorStop(0,'rgba(201,169,110,0)');ul.addColorStop(.5,gold);ul.addColorStop(1,'rgba(201,169,110,0)');
    x.fillStyle=ul;x.fillRect(W/2-nw/2,505,nw,3);
    // Body
    x.fillStyle='#57524A';x.font=`400 32px ${sans}`;
    wrapCenter(x,`${course} bo'yicha ${lessons.length} ta darsni muvaffaqiyatli tamomladi.`,W/2,590,W-420,46);
    // Level seal
    const sx=W/2,sy=790,r=92;
    const sg=x.createLinearGradient(sx-r,sy-r,sx+r,sy+r);sg.addColorStop(0,goldL);sg.addColorStop(1,'#A67C42');
    x.beginPath();x.arc(sx,sy,r,0,Math.PI*2);x.fillStyle=sg;x.fill();
    x.beginPath();x.arc(sx,sy,r-12,0,Math.PI*2);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;x.stroke();
    x.fillStyle='#FFFFFF';x.font=`800 58px ${serif}`;x.fillText(level,sx,sy+12);
    x.font=`600 15px ${sans}`;x.fillText('DARAJA',sx,sy+44);
    // Footer: date / id
    x.fillStyle=ink;x.font=`600 28px ${sans}`;
    x.fillText(date,360,960);x.fillText(certId(name,scope),W-360,960);
    x.strokeStyle='rgba(28,26,23,.25)';x.lineWidth=2;
    x.beginPath();x.moveTo(220,980);x.lineTo(500,980);x.moveTo(W-500,980);x.lineTo(W-220,980);x.stroke();
    x.fillStyle='#7D776D';x.font=`400 20px ${sans}`;
    x.fillText('Sana',360,1012);x.fillText('Sertifikat raqami',W-360,1012);
    x.fillStyle='#9A9388';x.font=`400 18px ${sans}`;x.fillText(location.host||'lingualevel.vercel.app',W/2,1050);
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
      <div class="daily-head"><div class="daily-title">🎓 Sertifikatingiz tayyor</div><button type="button" class="daily-x" aria-label="Yopish">✕</button></div>
      <img class="cert-img" src="${url}" alt="LinguaLevel sertifikati">
      <div class="cert-actions">
        <a class="daily-btn" href="${url}" download="${file.name}">⬇️ Yuklab olish</a>
        ${canShare?'<button type="button" class="pn-btn" data-share>📤 Ulashish</button>':''}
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
