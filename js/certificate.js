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

  const FAM='"LL Mark","LL Sans",system-ui,sans-serif';

  /* Matnni maxW ga sig'adigan qatorlarga bo'ladi */
  function wrap(x,text,maxW){
    const lines=[];let line='';
    text.split(/\s+/).forEach(w=>{const t=line?line+' '+w:w;if(line&&x.measureText(t).width>maxW){lines.push(line);line=w}else line=t});
    if(line)lines.push(line);
    return lines;
  }
  /* Ism: avval bir qatorda kichrayadi, keyin ikki-uch qatorga bo'linadi. Juda uzun so'z harfdan bo'linadi */
  function fitName(x,name,maxW){
    const fits=(size,max)=>{
      x.font=`600 ${size}px ${FAM}`;
      const lines=wrap(x,name,maxW);
      return lines.length<=max&&lines.every(l=>x.measureText(l).width<=maxW)?{size,lines}:null;
    };
    for(let s=84;s>=60;s-=4){const r=fits(s,1);if(r)return r}
    for(let s=60;s>=40;s-=4){const r=fits(s,2);if(r)return r}
    for(let s=52;s>=36;s-=4){const r=fits(s,3);if(r)return r}
    const lines=[];let line='';
    for(const ch of name){if(x.measureText(line+ch).width>maxW){lines.push(line);line=''}line+=ch}
    if(line)lines.push(line);
    return {size:36,lines:lines.length>3?[...lines.slice(0,2),lines[2].slice(0,-2)+'…']:lines};
  }

  /* Shrift tayyor bo'lmasa canvas tizim shriftida chizib qo'yadi. Tarmoq osilib qolsa 4 soniyadan ko'p kutilmaydi */
  function fontsReady(){
    if(!document.fonts?.load)return Promise.resolve();
    const load=Promise.all(['400','600','650'].map(w=>document.fonts.load(`${w} 80px "LL Sans"`)).concat(document.fonts.load('600 80px "LL Mark"','ʻ')));
    return Promise.race([load,new Promise(r=>setTimeout(r,4000))]).catch(()=>{});
  }

  /* Kurs yo'li: 22 ta chiziqcha, sertifikat berilgan darslar oltin rangda */
  function drawPath(x,isMine,line,gold){
    const all=window.ALL_LESSONS_DATA||[],X0=130,RX=1340,YB=900,RY=750;
    const T=i=>Math.PI/2*i/all.length,at=t=>[X0+RX*(1-Math.cos(t)),YB-RY*Math.sin(t)];
    const seg=(a,b,color,w)=>{x.beginPath();x.ellipse(X0+RX,YB,RX,RY,0,Math.PI+a,Math.PI+b);x.strokeStyle=color;x.lineWidth=w;x.stroke()};
    seg(0,Math.PI/2,line,2);
    all.forEach((l,i)=>{
      const t=T(i+.5),[px,py]=at(t),nx=Math.cos(t)*RY,ny=Math.sin(t)*RX,len=Math.hypot(nx,ny),mine=isMine(l),k=mine?26:16;
      if(mine)seg(T(i),T(i+1)+(i<all.length-1?.002:0),gold,9);
      x.beginPath();x.moveTo(px,py);x.lineTo(px+nx/len*k,py+ny/len*k);
      x.strokeStyle=mine?gold:line;x.lineWidth=mine?4:2;x.stroke();
    });
  }

  async function draw(scope){
    await fontsReady();
    const user=(typeof gu==='function'&&gu())||{};
    const name=String(user.name||user.email||'O\'quvchi').trim();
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
    const ink='#15201d',soft='#4a5651',gold='#a07014',goldInk='#775106',line='#9aa59e';
    const stretch=v=>{if('fontStretch' in x)x.fontStretch=v};
    const put=(text,px,y,size,weight,color)=>{x.fillStyle=color;x.font=`${weight} ${size}px ${FAM}`;x.fillText(text,px,y)};
    x.fillStyle='#fbfbf8';x.fillRect(0,0,W,H);
    const ids=new Set(lessons.map(l=>l.id));
    drawPath(x,l=>ids.has(l.id),line,gold);

    x.textAlign='left';x.textBaseline='alphabetic';
    const L=560,maxW=W-L-130;
    stretch('expanded');
    put('LinguaLevel',130,136,34,650,goldInk);
    put('Sertifikat',130,232,84,600,ink);
    const fit=fitName(x,name,maxW);
    const top=600-(fit.lines.length-1)*fit.size*.7;
    fit.lines.forEach((l,i)=>put(l,L,top+i*fit.size*1.16,fit.size,600,ink));
    const nameEnd=top+(fit.lines.length-1)*fit.size*1.16;
    stretch('normal');
    x.font=`400 34px ${FAM}`;
    wrap(x,`${course} bo'yicha ${lessons.length} ta darsni muvaffaqiyatli tamomladi.`,maxW).forEach((l,i)=>put(l,L,nameEnd+72+i*50,34,400,soft));

    x.fillStyle=line;x.fillRect(130,940,W-260,2);
    [[130,'Daraja',level,goldInk],[L,'Sana',date,ink],[1060,'Sertifikat raqami',certId(name,scope),ink]].forEach(([px,label,val,color])=>{
      put(label,px,988,26,400,soft);
      stretch('semi-expanded');put(val,px,1036,38,600,color);stretch('normal');
    });
    x.textAlign='right';put(location.host||'lingualevel.vercel.app',W-130,116,26,400,soft);
    return c;
  }

  window.showCertificate=async function(scope){
    if(!window.isCertificateEarned(scope)){
      window.toast?.('Sertifikat uchun avval barcha darslarni tugating','warning');
      return;
    }
    const canvas=await draw(scope);
    const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
    if(!blob){window.toast?.('Sertifikat rasmini tayyorlab bo\'lmadi. Qayta urinib ko\'ring.','error');return}
    const file=new File([blob],`lingualevel-sertifikat-${scope}.png`,{type:'image/png'});
    const canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}));
    const save=()=>{
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    };
    const share=()=>navigator.share({files:[file],title:'LinguaLevel sertifikati',text:'Men LinguaLevel’da ingliz tili kursini tamomladim!'}).catch(()=>{});

    /* data: manzil, chunki nginx CSP (img-src) blob: rasmlarni to'sadi */
    const img=new Image(W,H);
    img.className='cert-img';img.alt='LinguaLevel sertifikati';img.src=canvas.toDataURL('image/png');
    openModal({id:'certModal',title:'Sertifikatingiz tayyor',body:img,
      actions:[...(canShare?[{label:'Ulashish',onClick:share}]:[]),{label:'Yuklab olish',primary:true,onClick:save}]});
    if(typeof celebrate==='function')celebrate();
  };
})();
