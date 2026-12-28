// Speaking, Audio & Chat module
(function(){

let _drillActiveType = null;
let shadowSentences=[],shadowIdx=0,shadowScores=[];

window.renderAI=function(){
  const l=currentLesson,panel=document.getElementById('panel-ai');
  const hasSA=('webkitSpeechRecognition' in window)||('SpeechRecognition' in window);
  if(!panel||!l) return;
  try {
    panel.innerHTML=`
    <div class="ai-intro">
      <div class="ai-avatar">🤖</div>
      <div class="ai-intro-text">
        <strong>AI O'qituvchi</strong> — <em>${l.title}</em> mavzusini chuqur o'rganishga yordam beradi.<br>
        Savol bering, inglizcha yozing yoki <strong>gaplashing</strong>.
      </div>
    </div>
    <div class="ai-mode-toggle">
      <button class="mode-btn ${aiMode==='chat'?'active':''}" onclick="switchAIMode('chat')">💬 Yozma chat</button>
      <button class="mode-btn ${aiMode==='speaking'?'active':''}" onclick="switchAIMode('speaking')"${hasSA?'':' title="Brauzeringiz ovozni qo\'llamaydi"'}>🎙️ Speaking</button>
    </div>
    ${aiMode==='speaking'?renderSpeakingMode(l):renderChatMode(l)}`;
  } catch(e) {
    console.error('AI render error (template):', e);
    panel.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--text3)"><p>⚠️ AI o\'qituvchini yuklashda xatolik</p><p style="font-size:var(--fs-s);opacity:0.6">'+e.message+'</p></div>';
    return;
  }
  if(aiMode==='speaking')setTimeout(renderSpeakProgress,50);
  if(aiMode==='chat'){
    try {
    const inp=document.getElementById('chatInput');
    if(inp){
      inp.replaceWith(inp.cloneNode(true));
      const newInp=document.getElementById('chatInput');
      newInp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage();}});
      newInp.addEventListener('input',()=>{const c=document.getElementById('charCount');if(c)c.textContent=newInp.value.length+' harf';});
    }
    const area=document.getElementById('chatArea');
    if(area&&chatHistory.length){
      chatHistory.forEach(m=>{
        const d=document.createElement('div');
        d.className='chat-msg '+(m.role==='user'?'user':'ai');
        if(m.role==='assistant') d.innerHTML='<div class="ai-msg-content">'+renderMarkdown(m.content)+'</div>'+buildMsgActions(m.content);
        else d.textContent=m.content;
        area.appendChild(d);
      });
      area.scrollTop=area.scrollHeight;
    } else if(area&&chatHistory.length===0){
      area.innerHTML='<div class="ai-empty-state"><div class="empty-icon">🤖</div>Salom! Savol bering yoki tugmalardan birini bosing.</div>';
    }
    } catch(e) {
      console.error('AI render error (chat):', e);
    }
  }
};

function renderChatMode(l){
  const cats=[
    {label:'Grammatika',prompts:[`${l.title} nima va qachon ishlatiladi?`,`Keng tarqalgan xatolar va ulardan qochish yo'llari`,`${l.title} uchun qoida jadvalini ko'rsating`]},
    {label:'Mashq',prompts:['Menga 5 ta bo\'sh joy to\'ldirish mashqi bering','Men yozgan gaplarni tekshiring va tuzating','O\'zimni sinab ko\'rish uchun test savol bering']},
    {label:'Suhbat',prompts:[`"${(l.examples||[])[0]?.en||'I am learning English'}" gapini tahlil qiling`,'Inglizcha gapira boshlayman, tekshiring','Real hayotdan misol bering']},
  ];
  const hasMic=('webkitSpeechRecognition' in window)||('SpeechRecognition' in window);
  return `
    ${cats.map(c=>`<div class="qp-category">${c.label}</div><div class="qp-row">${c.prompts.map(p=>`<button class="qp-btn" onclick="sendQuickPrompt('${p.replace(/'/g,"\\'").replace(/"/g,'&quot;')}')">${p}</button>`).join('')}</div>`).join('')}
    <div class="chat-toolbar">
      <button class="toolbar-btn" onclick="clearChat()">🗑 Tozalash</button>
      <button class="toolbar-btn" id="autoReadBtn" onclick="toggleAutoRead()">🔊 Avtooqish</button>
      ${hasMic?`<button class="toolbar-btn" id="dictateToggle" onclick="toggleDictate()">🎤 Diktovka</button>`:''}
      <button class="toolbar-btn" onclick="showVoiceSettings()">🔧 Ovoz sozlash</button>
      <span id="charCount" class="chat-char-count">0 harf</span>
    </div>
    <div class="chat-area" id="chatArea" style="min-height:200px;max-height:380px"></div>
    <div class="chat-input-row">
      <textarea class="chat-input" id="chatInput" placeholder="Savol bering yoki inglizcha yozing..." rows="2"></textarea>
      ${hasMic?`<button class="mic-btn" id="micBtn" onclick="startMicInput()" title="Gapiring">🎙️</button>`:''}
      <button class="send-btn" id="sendBtn" onclick="sendMessage()">Yuborish →</button>
    </div>`;
}

function renderSpeakingMode(l){
  const topics=l.speaking||[`${l.title} haqida 3 gap gapiring`,`Kun davomida ${l.title} ishlatadigan holatlarni tasvirlang`,'O\'zingiz haqida inglizcha gapirib bering'];
  const hasRec=!!(navigator.mediaDevices?.getUserMedia);
  const history=getSpeakHistory();
  const hCount=history.filter(h=>h.status==='done').length;
  return `
    <div id="speakProgressBadge" style="margin-bottom:.5rem"></div>
    <div class="speaking-mode">
      <div class="speak-top-bar">
        <div class="speak-stats-display">
          <span class="speak-stat" id="speakTimer">⏱ 0:00</span>
          <span class="speak-stat" id="speakWords">📝 0 so'z</span>
          <span class="speak-stat">📊 ${hCount} ta mashq</span>
        </div>
        <div class="speak-status" id="speakStatus">Mavzu tanlang va inglizcha gapiring</div>
        <div class="speak-controls">
          <button class="speak-record-btn" id="speakBtn" onclick="toggleSpeaking()">🎤 Gapira boshlash</button>
          <button class="speak-2-btn" onclick="loadDrill('repeat')" title="Takrorlash">🔄 Repeat</button>
          <button class="speak-2-btn" onclick="loadDrill('read')" title="O'qish">📖 Read-aloud</button>
          <button class="speak-2-btn" onclick="loadDrill('shadow')" title="Shadowing">🔊 Shadowing</button>
          <button class="speak-2-btn" onclick="loadDrill('qa')" title="Savol-javob">❓ Q&A</button>
          <button class="speak-2-btn" onclick="loadPronunciation()" title="Talaffuz">🔊 Pron</button>
          <button class="speak-2-btn" onclick="loadDialogue()" title="Dialogue">💬 Dialogue</button>
          <button class="speak-2-btn" onclick="loadIntonation()" title="Intonatsiya">🎵 Stress</button>
          <button class="speak-2-btn" onclick="loadListening()" title="Listening">👂 Listening</button>
          <button class="speak-2-btn" onclick="typeof loadWriting==='function'?loadWriting():window.toast('Writing yuklanmadi','warning')" title="Writing">✍️ Writing</button>
          <button class="speak-2-btn" onclick="typeof showGrammarCheck==='function'?showGrammarCheck():window.toast('Grammar checker yuklanmadi','warning')" title="Grammar">📝 Grammar</button>
          <button class="speak-2-btn" onclick="qzShowReview()" title="Xatolar">🎯 Xatolar</button>
        </div>
      </div>
      ${audioUrl?`<div class="speak-playback"><audio controls src="${window.esc(audioUrl)}"></audio><button class="toolbar-btn" onclick="clearRecording()">🗑 O'chirish</button></div>`:''}
    </div>
    <div class="qp-category" style="margin-top:.5rem">Mavzular</div>
    <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:.5rem">
      ${topics.map((t,i)=>`<button class="qp-btn" style="text-align:left;padding:7px 12px;border-radius:8px;font-size:var(--fs-s)" onclick="startSpeakWithTopic(${JSON.stringify(t).replace(/"/g,'&quot;').replace(/'/g,'&#39;')})">${i+1}. ${window.esc(t)}</button>`).join('')}
    </div>
    ${history.length>0?`<div class="qp-category" style="margin-top:.5rem">Speaking tarixi</div>
    <div class="speak-history-list">    ${history.slice(-5).reverse().map(h=>`
      <div class="speak-history-item" onclick="viewSpeakHistory('${window.esc(h.id)}')">
        <span>${window.esc(h.topic.substring(0,30))}...</span>
        <span style="color:var(--text3);font-size:var(--fs-xs)">${window.esc(h.date)} · ${window.esc(String(h.duration))}s · ${window.esc(String(h.words))} so'z</span>
        <span>${h.score?`<span class="speak-score-badge">${h.score}/10</span>`:''}</span>
      </div>`).join('')}</div>`:''}
    <div class="qp-category" style="margin-top:.5rem">Maslahat</div>
    <div style="font-size:var(--fs-s);color:var(--c-text-2);line-height:1.6;padding:8px 12px;background:var(--c-surface-2);border-radius:8px;margin-bottom:.5rem">
      <strong>Mustaqil speaking:</strong> 1) Mavzuni tanlang 2) <strong>🎤 Gapira boshlash</strong> tugmasini bosing 3) Inglizcha gapiring 4) O'zingizni yozib oling 5) Yozuvni tinglang va xatolarni toping 6) Qayta urinib ko'ring
    </div>
    <div class="qp-category" style="margin-top:.5rem">Foydali iboralar</div>
    <div class="qp-row" style="margin-bottom:.5rem">
      ${["Vaqt olish iboralari","Noaniqliklarda nima deyish?","IELTS Speaking Part 2 tips","Pronunciation xatolarimni tuzating","Model javob ko'rsating"].map(p=>`<button class="qp-btn" onclick="sendQuickPrompt('${p}')">${p}</button>`).join('')}
    </div>
    <div class="chat-area" id="chatArea" style="min-height:180px;max-height:350px"></div>
    <div class="chat-input-row">
      <textarea class="chat-input" id="chatInput" placeholder="Yozib yuborishingiz mumkin..." rows="2"></textarea>
      <button class="send-btn" id="sendBtn" onclick="sendMessage()">Yuborish →</button>
    </div>`;
}

window.switchAIMode=function(mode){aiMode=mode;renderAI();};
window.toggleAutoRead=function(){autoRead=!autoRead;const b=document.getElementById('autoReadBtn');if(b)b.classList.toggle('active',autoRead);};
window.toggleDictate=function(){const b=document.getElementById('dictateToggle');if(recognitionActive){stopRecognition();if(b)b.classList.remove('active');}else{startMicInput();if(b)b.classList.add('active');}};

window.showVoiceSettings=function(){
  const voices=window.speechSynthesis?.getVoices().filter(v=>v.lang.startsWith('en'))||[];
  const opts=voices.map((v,i)=>`<option value="${i}" ${i===ttsVoiceIdx?'selected':''}>${v.name}</option>`).join('');
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem">
      <div class="section-label" style="margin-bottom:1rem">Ovoz sozlash</div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div><label style="font-size:var(--fs-s);color:var(--text3)">Ovoz turi:</label>
        <select id="voiceSelect" class="ex-input" style="width:100%;background:var(--bg3);border:1px solid var(--c-line-strong);border-radius:8px;padding:6px 10px;color:var(--text);font-size:var(--fs-s);margin-top:4px">
          ${opts||'<option>Ovozlar topilmadi</option>'}
        </select></div>
        <div><label style="font-size:var(--fs-s);color:var(--text3)">Tezlik: <span id="rateVal">0.9</span></label>
        <input type="range" id="rateRange" min="0.3" max="2" step="0.1" value="0.9" style="width:100%;margin-top:4px" oninput="document.getElementById('rateVal').textContent=this.value"></div>
        <div><label style="font-size:var(--fs-s);color:var(--text3)">Pitch: <span id="pitchVal">1.0</span></label>
        <input type="range" id="pitchRange" min="0.5" max="2" step="0.1" value="1.0" style="width:100%;margin-top:4px" oninput="document.getElementById('pitchVal').textContent=this.value"></div>
        <button class="check-btn" onclick="applyVoiceSettings();document.getElementById('voiceModal')?.remove()">✓ Saqlash</button>
        <button class="check-btn" style="background:transparent;color:var(--text3);border:1px solid var(--c-line-strong)" onclick="document.getElementById('voiceModal')?.remove()">Bekor qilish</button>
      </div>
    </div>`;
  const modal=document.createElement('div');
  modal.id='voiceModal';
  modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';
  modal.innerHTML=`<div style="max-width:400px;width:100%">${html}</div>`;
  modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
  document.body.appendChild(modal);
};

window.applyVoiceSettings=function(){
  const sel=document.getElementById('voiceSelect');
  const rate=document.getElementById('rateRange');
  const pitch=document.getElementById('pitchRange');
  if(sel) ttsVoiceIdx=parseInt(sel.value);
  if(rate) window.__speakRate=parseFloat(rate.value);
  if(pitch) window.__speakPitch=parseFloat(pitch.value);
};

window.startMicInput=function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert('Chrome ishlatib ko\'ring.');return;}
  if(recognitionActive){stopRecognition();return;}
  const rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=false;
  currentRecognition=rec;recognitionActive=true;
  const mic=document.getElementById('micBtn'),btn=document.getElementById('dictateToggle');
  if(mic)mic.classList.add('recording');
  const inp=document.getElementById('chatInput');
  const ov=inp?inp.value:'';
  rec.onresult=e=>{
    let interim='',final='';
    for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)final+=e.results[i][0].transcript;else interim+=e.results[i][0].transcript;}
    if(inp)inp.value=ov+(final||interim);
    const c=document.getElementById('charCount');if(c&&inp)c.textContent=inp.value.length+' harf';
  };
  rec.onend=()=>{recognitionActive=false;if(mic)mic.classList.remove('recording');if(btn)btn.classList.remove('active');};
  rec.onerror=()=>{recognitionActive=false;if(mic)mic.classList.remove('recording');if(btn)btn.classList.remove('active');};
  rec.start();
};

window.stopRecognition=function(){if(currentRecognition){currentRecognition.stop();currentRecognition=null;}recognitionActive=false;};

window.toggleSpeaking=async function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){window.toast('Ovozli kiritish faqat Chrome va Android da ishlaydi','warning');return;}
  const btn=document.getElementById('speakBtn');
  const status=document.getElementById('speakStatus');
  const timerEl=document.getElementById('speakTimer');
  const wordEl=document.getElementById('speakWords');

  if(speakRecognition){
    speakRecognition.stop();speakRecognition=null;
    btn.textContent='🎤 Gapira boshlash';btn.classList.remove('recording');
    if(speakTimer){clearInterval(speakTimer);speakTimer=null;}
    if(silenceTimer){clearTimeout(silenceTimer);silenceTimer=null;}
    if(status)status.textContent='⏳ Tahlil qilinmoqda...';
    stopMediaRecorder();
    if(speakTranscript.trim()){
      const wc=speakTranscript.trim().split(/\s+/).length;
      const sec=speakSeconds;
      const hId=Date.now().toString();
      saveSpeakHistory(speakTranscript,sec,wc,hId);
      if (_drillActiveType && wc > 0) {
        xpAward('drill', ({repeat:'🔄 Repeat drill',read:'📖 Read-aloud',qa:'❓ Q&A',shadow:'🔊 Shadowing'}[_drillActiveType] || _drillActiveType));
      }
      if (_drillActiveType === 'shadow' && typeof window.calcShadowScore === 'function') {
        const target = document.getElementById('shadowText')?.textContent || speakTranscript;
        const sc = window.calcShadowScore(speakTranscript, target);
        if (status) status.textContent = `🔊 Shadowing: ${sc}% moslik`;
        const sm = document.getElementById('shadowModal');
        if (sm) { setTimeout(() => { showShadowCard(); }, 500); }
      }
      if (_drillActiveType === 'qa' && window._qaState) {
        const qi = window._qaState.idx;
        const wc = speakTranscript.trim().split(/\s+/).length;
        const score = Math.min(100, wc * 10 + (speakSeconds > 10 ? 20 : speakSeconds * 2));
        window._qaState.scores[qi] = score;
        if (status) status.textContent = `✅ Javob ${qi+1}: ${score}%`;
        window._qaState.idx++;
        setTimeout(() => { _drillActiveType = 'qa'; loadDrill('qa'); }, 1000);
      }
      _drillActiveType = null;
      if(wordEl)wordEl.textContent=`📝 ${wc} so'z`;
      if(status)status.textContent='✅ Yozib olindi! Natijani baholang.';
      setTimeout(()=>showSelfEval(speakTranscript,sec,wc,hId),300);
    } else {
      _drillActiveType = null;
      if(status)status.textContent='Hech narsa eshitilmadi. Yana urinib ko\'ring.';
    }
    return;
  }

  speakTranscript='';speakSeconds=0;speakWordCount=0;
  if(timerEl)timerEl.textContent='⏱ 0:00';
  if(wordEl)wordEl.textContent='📝 0 so\'z';

  const rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=true;
  speakRecognition=rec;
  btn.textContent='⏹ To\'xtatish';btn.classList.add('recording');
  if(status)status.textContent='🔴 Tinglayapman... Inglizcha gapiring!';

  speakStartTime=Date.now();
  speakTimer=setInterval(()=>{
    speakSeconds=Math.floor((Date.now()-speakStartTime)/1000);
    const m=Math.floor(speakSeconds/60),s=speakSeconds%60;
    if(timerEl)timerEl.textContent=`⏱ ${m}:${s.toString().padStart(2,'0')}`;
    const wc=speakTranscript.trim().split(/\s+/).filter(w=>w).length;
    if(wordEl)wordEl.textContent=`📝 ${wc} so'z`;
  },500);

  rec.onresult=e=>{
    let all='';
    for(let i=0;i<e.results.length;i++)all+=e.results[i][0].transcript+' ';
    speakTranscript=all.trim();
    if(status)status.textContent='🔴 Eshitildi: "'+speakTranscript.slice(-80)+'"';
    if(silenceTimer){clearTimeout(silenceTimer);}
    silenceTimer=setTimeout(()=>{
      if(speakRecognition){
        speakRecognition.stop();
        if(status)status.textContent='⏸️ Sukut — avtomatik to\'xtatildi';
      }
    },3000);
  };
  rec.onerror=(err)=>{
    speakRecognition=null;btn.textContent='🎤 Gapira boshlash';btn.classList.remove('recording');
    if(speakTimer){clearInterval(speakTimer);speakTimer=null;}
    if(status)status.textContent='Xato: '+(err?.error||'Mikrofon ishlamadi');
  };
  rec.start();
  startMediaRecorder();
};

window.getAudioMime=function(){
  if(typeof MediaRecorder==='undefined') return null;
  const types=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/mp4;codecs=mp4a.40.2','audio/aac','audio/ogg;codecs=opus'];
  for(const t of types){if(MediaRecorder.isTypeSupported(t)) return t}
  return 'audio/webm';
};

window.getAudioExt=function(mime){
  if(mime.includes('mp4')) return '.mp4';
  if(mime.includes('aac')) return '.aac';
  if(mime.includes('ogg')) return '.ogg';
  return '.webm';
};

window.startMediaRecorder=function(){
  if(typeof MediaRecorder==='undefined') return;
  if(!navigator.mediaDevices?.getUserMedia){window.toast("Brauzeringiz mikrofonni qo'llab-quvvatlamaydi",'error');return}
  navigator.mediaDevices.getUserMedia({audio:true}).catch(()=>{}).then(stream=>{
    if(!stream) return;
    audioChunks=[];
    const mime=getAudioMime();
    if(!mime){stream.getTracks().forEach(t=>t.stop());return}
    try{
      mediaRecorder=new MediaRecorder(stream,{mimeType:mime});
      mediaRecorder.ondataavailable=e=>{if(e.data.size>0)audioChunks.push(e.data);};
      mediaRecorder.onstop=()=>{
        const blob=new Blob(audioChunks,{type:mime});
        if(audioUrl) URL.revokeObjectURL(audioUrl);
        audioUrl=URL.createObjectURL(blob);
        const pb=document.querySelector('.speak-playback');
        if(pb){
          pb.innerHTML=`<audio controls src="${audioUrl}"></audio><button class="toolbar-btn" onclick="clearRecording()">🗑 O'chirish</button>`;
        }
        const ext=getAudioExt(mime);
        const token=gt();
        if(blob.size>100&&token){
          const params=new URLSearchParams({
            lessonId:currentLesson?.id||'',
            duration:String(Math.round(speakSeconds||0)),
            words:String(speakTranscript.trim().split(/\s+/).length||0)
          });
          const url=API+'/speaking/upload-blob/'+ext.substring(1)+'?'+params;
          fetch(url,{method:'POST',headers:{'Authorization':'Bearer '+token,'X-Transcript':(speakTranscript||'').substring(0,2000),'Content-Type':'application/octet-stream'},body:blob}).then(async r=>{const txt=await r.text();let d;try{d=JSON.parse(txt)}catch{throw new Error('Server xatoligi')}if(!r.ok)throw new Error(d.error||'Server xatoligi');return d}).then(resp=>{
            if(resp?.id&&_lastSpeakId){
              const h=getSpeakHistory();
              const idx=h.findIndex(x=>x.id===_lastSpeakId);
              if(idx>=0){h[idx].serverId=resp.id;localStorage.setItem(LS+'speakHistory',JSON.stringify(h));markDirty();}
            }
          }).catch(()=>{window.toast('Audio yuklashda xatolik','error')}).finally(()=>{
            try{stream.getTracks().forEach(t=>t.stop())}catch(e){}
          });
        }else{
          try{stream.getTracks().forEach(t=>t.stop())}catch(e){}
        }
      };
      mediaRecorder.start();
    }catch(e){
      stream.getTracks().forEach(t=>t.stop());
    }
  }).catch(()=>{});
};

window.stopMediaRecorder=function(){
  if(mediaRecorder&&mediaRecorder.state!=='inactive'){
    mediaRecorder.stop();mediaRecorder=null;
  }
};

window.clearRecording=function(){
  if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null;}
  const pb=document.querySelector('.speak-playback');
  if(pb)pb.innerHTML='';
};

window.loadDrill=function(type){
  const l=currentLesson;
  const status=document.getElementById('speakStatus');
  const inp=document.getElementById('chatInput');
  const btn=document.querySelector('.speak-record-btn');
  _drillActiveType = type;
  if(type==='repeat'){
    const text=(l.examples||[])[0]?.en||'I am learning English';
    speakText(text,null);
    if(status)status.textContent='🔄 Takrorlang: "'+text+'"';
    if(inp)inp.value='Repeat drill — takrorlash: "'+text+'"';
    if(btn)btn.click();
  }else if(type==='read'){
    const text=(l.examples||[]).slice(0,2).map(e=>e.en).join('. ');
    if(status)status.textContent='📖 O\'qing: "'+text.slice(0,60)+'..."';
    if(inp)inp.value='Read-aloud — o\'qish: "'+text+'"';
    if(btn)btn.click();
  }else if(type==='qa'){
    if (!window._qaState) window._qaState = { questions: [], idx: 0, scores: [] };
    const qs = l.speaking || ['Tell me about yourself', 'Describe your daily routine', 'What are your future plans?'];
    if (window._qaState.questions.length === 0) window._qaState.questions = qs;
    window._qaState.idx = window._qaState.idx || 0;
    const qi = window._qaState.idx;
    if (qi >= qs.length) {
      const avg = window._qaState.scores.length ? Math.round(window._qaState.scores.reduce((a,b)=>a+b,0) / window._qaState.scores.length) : 0;
      window.toast(`🎉 Barcha ${qs.length} savol tugadi! O'rtacha ball: ${avg}%`, 'success');
      window._qaState = { questions: [], idx: 0, scores: [] };
      if (status) status.textContent = '✅ Q&A tugadi!';
      return;
    }
    const q = qs[qi];
    if (status) status.textContent = `❓ Savol ${qi+1}/${qs.length}: "${q}"`;
    if (inp) inp.value = `Q&A ${qi+1}/${qs.length}: ${q}`;
    if (btn) btn.click();
  }else if(type==='shadow'){
    startShadowing();
  }
};

function startShadowing(){
  const l=currentLesson;
  shadowSentences=l.examples?.filter(e=>e.en)||[];
  if(!shadowSentences.length){window.toast('Bu darsda misollar yo\'q','warning');return;}
  shadowIdx=0; shadowScores=[];
  const status=document.getElementById('speakStatus');
  if(status)status.textContent='🔊 Shadowing — tinglang va takrorlang';
  showShadowCard();
}

function showShadowCard(){
  const s=shadowSentences[shadowIdx];
  if(!s){window.toast('Barcha jumlahar tugadi! 🎉','success');return;}
  const prevScore = shadowScores[shadowIdx];
  const avgScore = shadowScores.length ? Math.round(shadowScores.reduce((a,b)=>a+b,0)/shadowScores.length) : null;
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:80vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <h2>Shadowing</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="this.closest('#shadowModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.8rem">${shadowIdx+1}/${shadowSentences.length} · Tinglang va takrorlang${avgScore !== null ? ` · ⭐ O'rtacha ${avgScore}%` : ''}</div>
      ${prevScore !== undefined ? `<div style="text-align:center;margin-bottom:.5rem;font-size:var(--fs-s);color:${prevScore >= 80 ? 'var(--green)' : prevScore >= 50 ? 'var(--amber)' : 'var(--red)'}">Oxirgi urinish: ${prevScore}%</div>` : ''}
      <div style="background:var(--bg3);border-radius:10px;padding:1rem;text-align:center;font-size:var(--fs-m);color:var(--text2);line-height:1.6;margin-bottom:.8rem" id="shadowText">${s.en}</div>
      <div style="display:flex;gap:6px;margin-bottom:.5rem">
        <button class="check-btn" style="flex:1;font-size:var(--fs-s)" onclick="speakText(document.getElementById('shadowText').textContent,null)">🔊 Tinglash</button>
        <button class="check-btn" style="flex:1;font-size:var(--fs-s);" onclick="var _st=(document.getElementById('shadowText')?.textContent||'');document.getElementById('shadowModal')?.remove();const inp=document.getElementById('chatInput');if(inp)inp.value='Shadowing: '+_st;document.querySelector('.speak-record-btn')?.click();setTimeout(function(){var _el=document.getElementById('speakStatus');if(_el)_el.textContent='🔊 Takrorlang: &quot;'+_st.slice(0,60)+'&quot;'},200)">🎤 Takrorlash</button>
      </div>
      ${s.uz?`<div style="font-size:var(--fs-s);color:var(--text3);background:var(--c-surface-2);border-radius:8px;padding:.6rem .8rem;margin-bottom:.5rem">${s.uz}</div>`:''}
      <div style="display:flex;gap:6px">
        <button class="toolbar-btn" style="flex:1" onclick="shadowIdx=Math.max(0,shadowIdx-1);showShadowCard()" ${shadowIdx===0?'disabled':''}>◀ Oldingi</button>
        <button class="toolbar-btn" style="flex:1" onclick="_shadowNext()" ${shadowIdx>=shadowSentences.length-1?'disabled':''}>Keyingi ▶</button>
      </div>
      <div style="margin-top:.5rem">
        <div style="display:flex;gap:3px;justify-content:center">${shadowScores.map((sc,i)=>`<span style="width:12px;height:12px;border-radius:3px;background:${sc>=80?'var(--green)':sc>=50?'var(--amber)':'var(--red)'}" title="${i+1}: ${sc}%"></span>`).join('')}${Array.from({length:shadowSentences.length-shadowScores.length},(_,i)=>`<span style="width:12px;height:12px;border-radius:3px;background:var(--bg3);border:1px solid var(--border2)"></span>`).join('')}</div>
      </div>
    </div>`;
  const modal=document.getElementById('shadowModal')||(()=>{const m=document.createElement('div');m.id='shadowModal';m.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(m);return m;})();
  modal.innerHTML=`<div style="max-width:440px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  setTimeout(()=>speakText(s.en,null),300);
}

window._shadowNext = function() {
  shadowIdx = Math.min(shadowSentences.length - 1, shadowIdx + 1);
  showShadowCard();
};

window.calcShadowScore = function(transcript, targetSentence) {
  const t = (transcript||'').toLowerCase().trim();
  const s = targetSentence.toLowerCase().trim();
  const tw = t.split(/\s+/).filter(w=>w), sw = s.split(/\s+/).filter(w=>w);
  if (!tw.length || !sw.length) return 0;
  let matched = 0;
  sw.forEach(w => { if (tw.includes(w)) matched++; });
  const score = Math.round((matched / sw.length) * 100);
  if (shadowScores.length <= shadowIdx) shadowScores.length = shadowIdx + 1;
  shadowScores[shadowIdx] = Math.max(shadowScores[shadowIdx] || 0, score);
  return score;
};

window.startSpeakWithTopic=function(topic){
  const btn=document.getElementById('speakBtn');
  const status=document.getElementById('speakStatus');
  const inp=document.getElementById('chatInput');
  if(btn&&btn.textContent.includes('Gapira')) toggleSpeaking();
  if(status)status.textContent='🗣️ Mavzu: "'+topic.slice(0,60)+'"';
  if(inp)inp.value='Speaking: '+topic;
};

window.getSpeakHistory=function(){return gll('speakHistory')||[]};

window.saveSpeakHistory=function(transcript,duration,words,id){
  const history=getSpeakHistory();
  _lastSpeakId=id||Date.now().toString();
  history.push({
    id:_lastSpeakId,
    date:getDate(),
    lessonId:currentLesson?.id||0,
    lessonTitle:currentLesson?.title||'',
    topic:transcript.substring(0,50),
    transcript,
    duration,
    words,
    score:null,
    status:'done'
  });
  if(history.length>50) history.splice(0,history.length-50);
  sll('speakHistory',history);
  recordActivity('speaking');
  if (currentLesson?.id) setSpeakDone(currentLesson.id);
  xpAward('speaking', currentLesson?.title + ' — speaking');
};

window.viewSpeakHistory=function(id){
  const history=getSpeakHistory();
  const h=history.find(x=>x.id===id);
  if(!h) return;
  const eid=window.esc(h.id),etr=window.esc(h.transcript),escId=JSON.stringify(h.id),escTr=JSON.stringify(h.transcript);
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:70vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:var(--fs-s);font-weight:600;color:var(--text)">📋 Speaking natijasi</span>
        <button class="toolbar-btn" onclick="this.closest('#historyModal')?.remove()">Yopish</button>
      </div>
      <div style="font-size:var(--fs-s);color:var(--text3);margin-bottom:.5rem">${window.esc(h.date)} · ${window.esc(String(h.duration))}s · ${window.esc(String(h.words))} so'z · ${window.esc(h.lessonTitle||'')}</div>
      <div style="background:var(--bg3);border-radius:8px;padding:.8rem;font-size:var(--fs-s);color:var(--text2);margin-bottom:.5rem;line-height:1.6">"${etr}"</div>
      <div style="display:flex;gap:6px">
        ${h.score?`<span style="display:flex;align-items:center;gap:4px;background:color-mix(in srgb,var(--c-ok) 12%,transparent);padding:4px 10px;border-radius:6px;font-size:var(--fs-s);color:var(--c-ok)">⭐ ${h.score}/10</span>`:`<select id="selfScore" class="ex-input" style="font-size:var(--fs-xs);padding:4px 8px;background:var(--bg3);border:1px solid var(--c-line-strong);border-radius:6px;color:var(--text);cursor:pointer" onchange="setSpeakScoreSafe(${escId},this.value)"><option value="">⭐ Baho qo'yish</option>${[1,2,3,4,5,6,7,8,9,10].map(s=>`<option value="${s}">${s}/10</option>`).join('')}</select>`}
        <button class="check-btn" style="font-size:var(--fs-s);padding:6px 16px" onclick="var tr=${escTr};this.closest('#historyModal')?.remove();sendQuickPrompt('Men gapirgan gapni tahlil qiling va baho bering: \"'+tr+'\"')">🔍 Tahlil qilish</button>
        <button class="check-btn" style="font-size:var(--fs-s);padding:6px 16px;background:transparent;color:var(--text3);border:1px solid var(--c-line-strong)" onclick="deleteSpeakHistory(${escId});this.closest('#historyModal')?.remove()">🗑 O'chirish</button>
      </div>
    </div>`;
  const modal=document.createElement('div');
  modal.id='historyModal';
  modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';
  modal.innerHTML=`<div style="max-width:500px;width:100%">${html}</div>`;
  modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
  document.body.appendChild(modal);
};

window.setSpeakScore=function(id,score){
  if(!score) return;
  const h=getSpeakHistory().map(x=>x.id===id?{...x,score:parseInt(score)}:x);
  localStorage.setItem(LS+'speakHistory',JSON.stringify(h));markDirty();
  document.getElementById('historyModal')?.remove();
  viewSpeakHistory(id);
  const token=gt();
  const entry=getSpeakHistory().find(x=>x.id===id);
  const sid=entry?.serverId||id;
  if(token)fetch(API+'/speaking/score',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({historyId:sid,score:parseInt(score)})}).catch(()=>{window.toast('Ball saqlashda xatolik','error')});
};

window.setSpeakScoreSafe=function(idJson,score){setSpeakScore(JSON.parse(idJson),score)};

window.deleteSpeakHistory=function(id){
  const h=getSpeakHistory().filter(x=>x.id!==id);
  localStorage.setItem(LS+'speakHistory',JSON.stringify(h));
  markSpeakDeleted(id);markDirty();syncImmediate(); // serverdagi nusxadan qaytib kelmasin
  if(aiMode==='speaking') renderAI();
};

window.showSelfEval=function(transcript,duration,words,historyId){
  const l=currentLesson;
  const checkItems=[
    {key:'fluency',label:'Ravon gapirdim (pauzalarsiz)'},
    {key:'grammar',label:`${l?.title||''} grammatikasini ishlatdim`},
    {key:'vocab',label:'Yangi so\'zlar ishlatdim'},
    {key:'duration',label:'30+ soniya gapirdim'},
    {key:'coherence',label:'Mantiqiy ketma-ket ketdi'},
  ];
  const modelAnswer=l?.modelAnswer||'';
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:80vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <h2>O'z-o'zini baholash</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="this.closest('#evalModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-s);color:var(--text3);margin-bottom:.5rem">${duration}s · ${words} so'z</div>
      <div style="background:var(--bg3);border-radius:8px;padding:.8rem;font-size:var(--fs-s);color:var(--text2);margin-bottom:1rem;line-height:1.6">"${window.esc(transcript)}"</div>
      ${audioUrl?`<div style="margin-bottom:1rem"><audio controls src="${window.esc(audioUrl)}" style="width:100%"></audio></div>`:''}
      <div style="margin-bottom:1rem">
        <div style="font-size:var(--fs-s);font-weight:600;color:var(--text);margin-bottom:6px">⭐ Umumiy baho</div>
        <div style="display:flex;gap:4px;flex-wrap:wrap">${[1,2,3,4,5,6,7,8,9,10].map(s=>`<button class="score-btn" data-score="${s}" onclick="document.querySelectorAll('.score-btn').forEach(b=>b.classList.toggle('selected',b.dataset.score==='${s}'));this.dataset.score='${s}'" style="width:44px;height:44px;border-radius:8px;border:1px solid var(--border2);background:var(--bg3);color:var(--text3);font-size:var(--fs-s);font-weight:600;cursor:pointer;">${s}</button>`).join('')}</div>
      </div>
      <div style="margin-bottom:1rem">
        <div style="font-size:var(--fs-s);font-weight:600;color:var(--text);margin-bottom:6px">✅ Tekshirish ro'yxati</div>
        ${checkItems.map((c,i)=>`<label style="display:flex;align-items:center;gap:8px;padding:6px 0;font-size:var(--fs-s);color:var(--text2);cursor:pointer"><input type="checkbox" class="eval-check" data-key="${c.key}" style="width:16px;height:16px;accent-color:var(--green)">${c.label}</label>`).join('')}
      </div>
      ${modelAnswer?`<details style="margin-bottom:1rem;border:1px solid var(--border2);border-radius:8px;padding:.6rem .8rem"><summary style="font-size:var(--fs-s);font-weight:600;color:var(--teal);cursor:pointer">📖 Namunaviy javob ko'rsatish</summary><div style="font-size:var(--fs-s);color:var(--text2);line-height:1.6;margin-top:8px;padding-top:8px;border-top:1px solid var(--border2)">${modelAnswer}</div></details>`:''}
      <button class="check-btn" style="width:100%" onclick="submitSelfEval('${historyId}')">✓ Baholashni saqlash</button>
    </div>`;
  const modal=document.createElement('div');
  modal.id='evalModal';
  modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';
  modal.innerHTML=`<div style="max-width:500px;width:100%">${html}</div>`;
  modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
  document.body.appendChild(modal);
};

window.submitSelfEval=function(historyId){
  const scoreBtn=document.querySelector('.score-btn.selected');
  const score=scoreBtn?parseInt(scoreBtn.dataset.score):0;
  const checks=Array.from(document.querySelectorAll('.eval-check:checked')).map(c=>c.dataset.key);
  const h=getSpeakHistory().map(x=>x.id===historyId?{...x,score,checks,selfEval:true}:x);
  localStorage.setItem(LS+'speakHistory',JSON.stringify(h));markDirty();
  const token=gt();
  const entry=getSpeakHistory().find(x=>x.id===historyId);
  const sid=entry?.serverId||historyId;
  if(token)fetch(API+'/speaking/score',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({historyId:sid,score,checks:checks.join(',')})}).catch(()=>{window.toast('Baho saqlashda xatolik','error')});
  document.getElementById('evalModal')?.remove();
  window.toast('Baho saqlandi ⭐','success');
  xpAward('speakingScore', 'Speaking baholash: ' + score + '/10', score * 10);
  if (score >= 8) xpAward('speakingHigh', 'Yuqori speaking ball: ' + score + '/10');
  renderAI();
};

window.speakText=function(text,btn){
  if(!window.speechSynthesis) return;
  if(isSpeaking){window.speechSynthesis.cancel();isSpeaking=false;if(btn){btn.textContent='🔊 Eshitish';btn.classList.remove('tts-btn speaking');}return;}
  const clean=text.replace(/[*_`#]/g,'').replace(/\n+/g,' ').trim().substring(0,800);
  const utt=new SpeechSynthesisUtterance(clean);
  utt.lang='en-US';
  utt.rate=window.__speakRate||0.9;
  utt.pitch=window.__speakPitch||1.0;
  const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'));
  if(voices.length) utt.voice=voices[ttsVoiceIdx%voices.length];
  isSpeaking=true;
  if(btn){btn.textContent='⏹ To\'xtatish';btn.classList.add('speaking');}
  utt.onend=()=>{isSpeaking=false;if(btn){btn.textContent='🔊 Eshitish';btn.classList.remove('speaking');}};
  utt.onerror=()=>{isSpeaking=false;if(btn){btn.textContent='🔊 Eshitish';btn.classList.remove('speaking');}};
  window.speechSynthesis.speak(utt);
};

window.buildMsgActions=function(text,isAI=true){
  if(!isAI) return '';
  const safe=encodeURIComponent(text.substring(0,2000));
  const div=document.createElement('div');
  div.className='msg-actions';
  const ttsBtn=div.appendChild(document.createElement('button'));
  ttsBtn.className='msg-action-btn tts-btn';
  ttsBtn.textContent='🔊 Eshitish';
  ttsBtn.onclick=()=>speakText(decodeURIComponent(safe),ttsBtn);
  const copyBtn=div.appendChild(document.createElement('button'));
  copyBtn.className='msg-action-btn';
  copyBtn.textContent='📋 Nusxa';
  copyBtn.onclick=()=>copyMsg(copyBtn,decodeURIComponent(safe));
  return div.outerHTML;
};

window.copyMsg=function(btn,text){
  navigator.clipboard.writeText(text.replace(/\\n/g,'\n')).then(()=>{
    btn.textContent='✓ Nusxa olindi';btn.classList.add('copied');
    setTimeout(()=>{btn.textContent='📋 Nusxa';btn.classList.remove('copied');},2000);
  });
};

window.clearChat=function(){
  chatHistory=[];
  const area=document.getElementById('chatArea');
  if(area) area.innerHTML='<div class="ai-empty-state"><div class="empty-icon">🤖</div>Suhbat tozalandi.</div>';
  if(window.speechSynthesis) window.speechSynthesis.cancel();
};

window.renderMarkdown=function(text){
  if(!text) return '';
  let html=text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/^✅\s*(.+)$/gm,'<div class="correct-block">✅ $1</div>')
    .replace(/^❌\s*(.+)$/gm,'<div class="wrong-block">❌ $1</div>')
    .replace(/^###\s+(.+)$/gm,'<div class="block-h">$1</div>')
    .replace(/^##\s+(.+)$/gm,'<div class="block-h">$1</div>')
    .replace(/^#\s+(.+)$/gm,'<div class="block-h">$1</div>')
    .replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/__(.+?)__/g,'<strong>$1</strong>')
    .replace(/_(.+?)_/g,'<em>$1</em>')
    .replace(/`([^`]+)`/g,'<code>$1</code>')
    .replace(/^&gt;\s*(.+)$/gm,'<blockquote>$1</blockquote>')
    .replace(/^[\-\*]\s+(.+)$/gm,'<li>$1</li>')
    .replace(/^(\d+)\.\s+(.+)$/gm,'<li>$2</li>')
    .replace(/(<li>.*?<\/li>\s*)+/gs,m=>'<ul>'+m+'</ul>')
    .replace(/\n{2,}/g,'</p><p>')
    .replace(/\n/g,'<br>');
  return '<p>'+html+'</p>';
};

window.sendQuickPrompt=function(text){
  const inp=document.getElementById('chatInput');
  if(inp){inp.value=text;sendMessage();}
};

window.sendMessage=async function(){
  const inp=document.getElementById('chatInput');
  const btn=document.getElementById('sendBtn');
  const area=document.getElementById('chatArea');
  const text=inp?.value.trim();
  if(!text||!area) return;
  inp.value='';
  const cnt=document.getElementById('charCount');
  if(cnt)cnt.textContent='0 harf';
  btn.disabled=true;
  if(window.speechSynthesis) window.speechSynthesis.cancel();
  const empty=area.querySelector('.ai-empty-state');
  if(empty) empty.remove();
  const userDiv=document.createElement('div');
  userDiv.className='chat-msg user';userDiv.textContent=text;
  area.appendChild(userDiv);
  const loadDiv=document.createElement('div');
  loadDiv.className='chat-msg ai loading';
  loadDiv.innerHTML='<div class="typing-dots"><span></span><span></span><span></span></div>';
  area.appendChild(loadDiv);
  area.scrollTop=area.scrollHeight;
  chatHistory.push({role:'user',content:text});
  xpAward('aiChat', 'AI chat: savol yuborildi');
  const lessonPrompt = (currentLesson && currentLesson.aiPrompt) ? currentLesson.aiPrompt : (currentLesson ? `You are an English teacher assistant helping a student learn "${currentLesson.title}".` : 'You are an English teacher assistant.');
  const sys=lessonPrompt+`\n\nFormatting:
- Use **bold** for important terms
- Use ✅ for correct, ❌ for wrong examples (one per line)  
- Use ### for headings
- When evaluating speaking, use this SCORE format:
  **Fluency:** 7/10 — brief comment
  **Grammar:** 6/10 — brief comment
  **Vocabulary:** 7/10 — brief comment  
  **Pronunciation:** 8/10 — brief comment
  **Coherence:** 7/10 — brief comment
  **Overall:** 7/10
  Then give a **Model Answer** (namunaviy javob) after scoring.
- Keep responses practical`;
  try{
    const d=await af('/ai/chat',{method:'POST',body:JSON.stringify({messages:chatHistory.slice(-12),system:sys})});
    if(!d)return;
    const reply=d.content?.[0]?.text||"Kechirasiz, javob olinmadi.";
    chatHistory.push({role:'assistant',content:reply});
    loadDiv.classList.remove('loading');
    loadDiv.innerHTML='<div class="ai-msg-content">'+renderMarkdown(reply)+'</div>'+buildMsgActions(reply,true);
    if(autoRead) speakText(reply,null);
    const sc=reply.match(/\*\*Overall:\*\*\s*(\d+)/i);
    if(sc&&sc[1]&&_lastSpeakId){
      const score=parseInt(sc[1]);
      const h=getSpeakHistory();
      const idx=h.findIndex(x=>x.id===_lastSpeakId);
      if(idx>=0){
        h[idx].score=score;
        localStorage.setItem(LS+'speakHistory',JSON.stringify(h));markDirty();
        const sid=h[idx].serverId||_lastSpeakId;
        af('/speaking/score',{method:'POST',body:JSON.stringify({historyId:sid,score})}).catch(()=>{window.toast('AI baholashda xatolik','error')});
      }
      _lastSpeakId=null;
    }
  } catch(e){
    loadDiv.classList.remove('loading');
    loadDiv.innerHTML='<div style="color:var(--red);font-size:var(--fs-s)">⚠️ '+window.esc(e.message||'Xatolik yuz berdi')+'</div>';
  }
  btn.disabled=false;
  area.scrollTop=area.scrollHeight;
};
})();
