/* In-game confirmation, compatible with embedded mobile browsers. */
window.PokenConfirm=({title,text,confirmLabel='Reiniciar',onConfirm})=>{
 const old=document.getElementById('gameConfirm');if(old)old.remove();
 const overlay=document.createElement('div');overlay.id='gameConfirm';overlay.className='game-confirm';
 overlay.innerHTML='<section role="alertdialog" aria-modal="true" aria-labelledby="confirmTitle"><h2 id="confirmTitle"></h2><p></p><div><button type="button" class="cancel">Cancelar</button><button type="button" class="accept"></button></div></section>';
 overlay.querySelector('h2').textContent=title;overlay.querySelector('p').textContent=text;
 const cancel=overlay.querySelector('.cancel'),accept=overlay.querySelector('.accept');
 accept.textContent=confirmLabel;
 const close=()=>{overlay.remove();document.removeEventListener('keydown',key);};
 const key=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();close();}};
 cancel.onclick=close;accept.onclick=()=>{close();onConfirm();};
 document.addEventListener('keydown',key,true);document.body.append(overlay);cancel.focus();
};
