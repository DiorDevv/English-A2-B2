window.applyTtsSettings=function(){
  const s=window.gst?.();
  if(!s)return;
  if(typeof s.ttsVoiceIdx==='number')ttsVoiceIdx=s.ttsVoiceIdx;
  if(typeof s.ttsRate==='number')window.__speakRate=s.ttsRate;
  if(typeof s.ttsPitch==='number')window.__speakPitch=s.ttsPitch;
  if(typeof s.autoRead==='boolean'){autoRead=s.autoRead;const b=document.getElementById('autoReadBtn');if(b)b.classList.toggle('active',autoRead)}
};

window.toggleTheme = function() {
  const resolved = document.documentElement.getAttribute('data-mode') === 'light' ? 'light' : 'dark';
  window.setMode(resolved === 'light' ? 'dark' : 'light');
};
