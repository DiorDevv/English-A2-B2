/* ── Oynalar asosi ──
   openModal() yangi oyna ochadi. Eski oynalar (body ostidagi #…Modal) ham shu yerdan klaviatura bilan
   boshqariladi: fokus ichkarida qoladi, Esc yopadi, yopilgach fokus ochgan tugmaga qaytadi. */
const DIALOGS='body > [id$="Modal"], body > .daily-overlay';
const FOCUSABLE='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';

/* Tab ichkaridan chiqib ketmasin */
function trapTab(box,e){
  const list=[...box.querySelectorAll(FOCUSABLE)].filter(el=>el.getClientRects().length);
  if(!list.length){e.preventDefault();return}
  const first=list[0],last=list[list.length-1],cur=document.activeElement;
  if(!box.contains(cur)||(e.shiftKey?(cur===first||cur===box):cur===last)){e.preventDefault();(e.shiftKey?last:first).focus()}
}

/* {id, title, body: HTML satri yoki element, actions:[{label, primary, onClick(close)}], sheet: telefonda pastdan, onClose}
   → {el, body, close}. body satri faqat o'z matnimiz: foydalanuvchi matni esc() orqali. */
function openModal({id='uiModal',title,body='',actions=[],sheet=false,onClose}){
  document.getElementById(id)?.remove();
  const el=document.createElement('div');
  el.id=id;el.className='modal'+(sheet?' sheet':'');
  el.innerHTML=`<div class="modal-box"><div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" aria-label="Yopish">${icon('x')}</button></div><div class="modal-body"></div></div>`;
  const box=el.firstChild,content=box.querySelector('.modal-body');
  let open=true;
  const close=()=>{if(!open)return;open=false;el.remove();if(onClose)onClose()};
  if(typeof body==='string')content.innerHTML=body;else content.append(body);
  if(actions.length){
    const foot=box.appendChild(document.createElement('div'));foot.className='modal-foot';
    actions.forEach(a=>{
      const b=foot.appendChild(document.createElement('button'));
      b.type='button';b.className=(a.primary?'btn':'btn-2')+' btn-s';b.textContent=a.label;
      b.addEventListener('click',()=>a.onClick?a.onClick(close):close());
    });
  }
  box.querySelector('.icon-btn').addEventListener('click',close);
  el.addEventListener('click',e=>{if(e.target===el)close()});
  document.body.append(el);
  return {el,body:content,close};
}

/* Oynani o'z yo'li bilan yopish: fonga bosilgandek; tinglovchisi bo'lmasa shunchaki olib tashlanadi */
function dismissDialog(el){
  el.dispatchEvent(new MouseEvent('click'));
  if(el.isConnected)el.remove();
}

(function(){
  const openers=new Map();
  /* Oxirgi marta oynadan tashqarida turgan fokus: oyna ochilishi bilan o'z maydoniga fokus qo'yishi mumkin */
  let last=null;
  document.addEventListener('focusin',e=>{if(!e.target.closest(DIALOGS))last=e.target});
  const top=()=>[...document.querySelectorAll(DIALOGS)].pop();
  function opened(el){
    openers.set(el,last);
    if(!el.hasAttribute('role')){
      el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
      const name=el.querySelector('h1,h2,h3,span,div>div');
      el.setAttribute('aria-label',(name?name.textContent.trim().slice(0,60):'')||'Oyna');
    }
    if(!el.contains(document.activeElement)){el.tabIndex=-1;el.focus({preventScroll:true})}
  }
  function closed(el){
    const from=openers.get(el);openers.delete(el);
    if(from&&from.isConnected&&!top())from.focus({preventScroll:true});
  }
  new MutationObserver(list=>{
    list.forEach(m=>m.removedNodes.forEach(n=>{if(openers.has(n))closed(n)}));
    list.forEach(m=>m.addedNodes.forEach(n=>{if(n.isConnected&&n.nodeType===1&&n.matches(DIALOGS)&&!openers.has(n))opened(n)}));
  }).observe(document.body,{childList:true});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Tab'&&e.key!=='Escape')return;
    const el=top();if(!el)return;
    if(e.key==='Tab')trapTab(el,e);
    else if(el.id==='tutorModal')closeTutor();
    else dismissDialog(el);
  });
})();
