export const $=(s,root=document)=>root.querySelector(s);
export const $$=(s,root=document)=>[...root.querySelectorAll(s)];
export function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2100)}
export function modal(title,body,buttons=[],options={}){
 const {onDismiss,dismissible=true}=options;
 const wrap=document.createElement('div');wrap.className='modal-backdrop';
 wrap.innerHTML=`<section class="modal" role="dialog" aria-modal="true" aria-label="${title}"><h2>${title}</h2><div class="modal-body">${body}</div><div class="modal-actions"></div></section>`;
 const previous=document.activeElement;
 const close=()=>{wrap.remove();document.removeEventListener('keydown',onKey,true);if(previous&&document.contains(previous))previous.focus?.();};
 const dismiss=()=>{if(!dismissible)return;close();onDismiss?.();};
 const onKey=e=>{if(e.key==='Escape'){e.stopPropagation();dismiss();}};
 const actions=$('.modal-actions',wrap);
 buttons.forEach(b=>{const el=document.createElement('button');el.className='btn '+(b.primary?'primary':'');el.textContent=b.label;el.addEventListener('click',()=>{close();b.onClick?.()});actions.append(el)});
 // Clicking outside or pressing Escape counts as the dismiss action (for pause: resume), never a silent close.
 wrap.addEventListener('click',e=>{if(e.target===wrap)dismiss()});
 document.addEventListener('keydown',onKey,true);
 document.body.append(wrap);
 (actions.querySelector('.primary')||actions.querySelector('button'))?.focus();
 wrap.close=close;
 return wrap;
}
export function formatTime(seconds){return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`}
