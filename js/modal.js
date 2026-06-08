let zIndex=1000;
const openModals=[];

function esc(str){
  const d=document.createElement('div');
  d.textContent=str;
  return d.innerHTML;
}

export function showModal({title,content,buttons=[],width='480px',onClose}){
  const overlay=document.createElement('div');
  overlay.style.cssText=`position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:${++zIndex};display:flex;align-items:center;justify-content:center;animation:fadeIn .2s`;
  overlay.onclick=e=>{if(e.target===overlay)close()};

  const box=document.createElement('div');
  box.style.cssText=`background:var(--bg-card,#1E293B);border-radius:16px;padding:0;width:min(${width},90vw);max-height:85vh;display:flex;flex-direction:column;box-shadow:0 25px 50px rgba(0,0,0,0.4);animation:slideUp .25s`;

  let headerHTML='';
  if(title){
    headerHTML=`<div style="padding:20px 24px 0;display:flex;justify-content:space-between;align-items:center">
      <h3 style="margin:0;color:var(--text,#E2E8F0);font-size:18px">${esc(title)}</h3>
      <button id="modal-close-btn" style="background:none;border:none;color:var(--text-muted,#64748B);font-size:22px;cursor:pointer;padding:4px 8px;border-radius:8px">&times;</button>
    </div>`;
  }

  let buttonsHTML='';
  if(buttons.length){
    buttonsHTML=`<div style="display:flex;gap:8px;justify-content:flex-end;padding:16px 24px;border-top:1px solid var(--border,#334155)">`;
    for(const btn of buttons){
      const style=btn.variant==='primary'
        ?'background:var(--accent,#C9A96E);color:#0F172A;font-weight:600'
        :'background:var(--bg-hover,#334155);color:var(--text,#E2E8F0)';
      buttonsHTML+=`<button data-action="${btn.action||''}" style="${style};border:none;padding:8px 20px;border-radius:10px;cursor:pointer;font-size:14px">${esc(btn.label)}</button>`;
    }
    buttonsHTML+='</div>';
  }

  box.innerHTML=headerHTML+
    `<div style="padding:${title?'16px 24px 0':'24px 24px 0'};overflow-y:auto;flex:1">${typeof content==='string'?content:''}</div>`+
    buttonsHTML;

  overlay.appendChild(box);
  document.body.appendChild(overlay);

  const idx=openModals.length;
  openModals.push(overlay);
  document.body.style.overflow='hidden';

  function close(){
    overlay.remove();
    openModals.splice(openModals.indexOf(overlay),1);
    if(!openModals.length) document.body.style.overflow='';
    if(onClose) onClose();
  }

  const closeBtn=box.querySelector('#modal-close-btn');
  if(closeBtn) closeBtn.onclick=close;

  for(const btn of box.querySelectorAll('[data-action]')){
    btn.onclick=()=>{
      const action=btn.getAttribute('data-action');
      const b=buttons.find(b=>b.action===action);
      if(b?.onClick) b.onClick(close);
      else close();
    };
  }

  document.addEventListener('keydown',_keyHandler=function(e){
    if(e.key==='Escape') close();
  },{once:true});

  overlay._cleanup=()=>document.removeEventListener('keydown',_keyHandler);

  if(typeof content==='function'){
    const contentArea=box.querySelector('div[style*="overflow-y"]');
    if(contentArea) content(contentArea,close);
  }

  return {close,overlay,element:box};
}

export function showConfirm({title,message,confirmLabel='Ha',cancelLabel='Yo\'q',onConfirm,variant='danger'}){
  const confirmColor=variant==='danger'?'#EF4444':variant==='primary'?'#C9A96E':'#64748B';
  return showModal({
    title,
    content:`<p style="color:var(--text-muted,#94A3B8);margin:8px 0 16px">${esc(message)}</p>`,
    buttons:[
      {label:cancelLabel,action:'cancel',onClick:close=>close()},
      {label:confirmLabel,action:'confirm',variant:'primary',onClick:close=>{close();if(onConfirm)onConfirm()}}
    ],
    width:'400px'
  });
}

export function showToast(message,type='info',duration=3000){
  const colors={success:'#22C55E',error:'#EF4444',warning:'#F59E0B',info:'#3B82F6'};
  const color=colors[type]||colors.info;
  const toast=document.createElement('div');
  toast.textContent=message;
  toast.style.cssText=`position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:${color};color:#fff;padding:12px 24px;border-radius:12px;font-size:14px;font-weight:500;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.3);animation:slideUp .3s;max-width:90vw`;
  document.body.appendChild(toast);
  setTimeout(()=>{toast.style.opacity='0';toast.style.transition='opacity .3s';setTimeout(()=>toast.remove(),300)},duration);
}

export default {showModal,showConfirm,showToast};
