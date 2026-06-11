window.applyTtsSettings=function(){
  const s=window.gst?.();
  if(!s)return;
  if(typeof s.ttsVoiceIdx==='number')ttsVoiceIdx=s.ttsVoiceIdx;
  if(typeof s.ttsRate==='number')window.__speakRate=s.ttsRate;
  if(typeof s.ttsPitch==='number')window.__speakPitch=s.ttsPitch;
  if(typeof s.autoRead==='boolean'){autoRead=s.autoRead;const b=document.getElementById('autoReadBtn');if(b)b.classList.toggle('active',autoRead)}
};

window.toggleTheme = function() {
  const current = localStorage.getItem('eng_theme') || 'gold';
  if (current === 'light') {
    localStorage.setItem('eng_theme', 'gold');
    document.documentElement.setAttribute('data-theme', 'gold');
  } else {
    localStorage.setItem('eng_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  }
};
