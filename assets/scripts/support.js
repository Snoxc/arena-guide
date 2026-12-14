(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const settings = window.GUIDE_STORE_SETTINGS || {};
  const trigger = $('#support-toggle');
  const dialog = $('#support-dialog');
  const media = matchMedia('(max-width:1024px)');
  const saved = $('#saved-toggle'), anchor = $('#saved-home'), menu = $('#mobile-menu');
  function syncNavigation(){
    if (!saved || !anchor || !menu) return;
    if (media.matches) menu.before(saved); else anchor.after(saved);
  }
  syncNavigation();
  if(media.addEventListener) media.addEventListener('change',syncNavigation); else media.addListener(syncNavigation);
  const drawer = $('#drawer-saved');
  drawer?.addEventListener('click',()=>{$('#menu-close')?.click();saved?.click();});
  // A short, downward-only gesture dismisses a sheet; upward expansion is disabled.
  window.agBindSheetGrip = (grip, sheet) => {
    if (!grip || !sheet) return;
    let drag = null;
    const finish = (e, cancelled=false) => {
      if(!drag || drag.id!==e.pointerId)return;
      const dy=Math.max(0,e.clientY-drag.y);drag=null;
      sheet.style.removeProperty('transform');
      if(!cancelled && dy>75 && sheet.open)sheet.close();
    };
    grip.addEventListener('pointerdown',e=>{if(!media.matches||e.button!==0)return;drag={id:e.pointerId,y:e.clientY};grip.setPointerCapture(e.pointerId);});
    grip.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;sheet.style.transform=`translateY(${Math.min(180,Math.max(0,e.clientY-drag.y))}px)`;});
    grip.addEventListener('pointerup',e=>finish(e));grip.addEventListener('pointercancel',e=>finish(e,true));
    grip.addEventListener('lostpointercapture',e=>finish(e,true));
    sheet.addEventListener('close',()=>{drag=null;sheet.style.removeProperty('transform');},{once:true});
  };
  if(!dialog || !trigger) return;
  $('#support-telegram').href = settings.telegramUrl || 'https://t.me/snoxcoff';
  $('#support-telegram-name').textContent = settings.telegramLabel || '@snoxcoff';
  const phone = settings.maxPhone || '+79160933963';
  $('#support-phone').textContent = phone;
  const directMax = settings.maxProfileUrl || '';
  $('#support-max-link').href = directMax || settings.maxWebUrl || 'https://web.max.ru/';
  const maxInfo = $('#support-max-info'), maxButton = $('#support-max-toggle'), status = $('#support-copy-status');
  function reset(){ maxInfo.hidden=true; maxButton.setAttribute('aria-expanded','false'); status.textContent=''; }
  trigger.addEventListener('click',()=>{if(dialog.open)return;reset();dialog.showModal();trigger.setAttribute('aria-expanded','true');$('#support-close').focus({preventScroll:true});});
  window.agBindSheetGrip(dialog.querySelector('.ag-sheet-grip'),dialog);
  $('#support-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');reset();if(trigger.getClientRects().length)trigger.focus({preventScroll:true});});
  dialog.addEventListener('click', e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  maxButton.addEventListener('click',()=>{maxInfo.hidden=!maxInfo.hidden;maxButton.setAttribute('aria-expanded',String(!maxInfo.hidden));if(!maxInfo.hidden)maxInfo.scrollIntoView({block:'nearest'});});
  $('#support-copy').addEventListener('click',async()=>{let copied=false;try{await navigator.clipboard.writeText(phone);copied=true;}catch{}if(!copied){const selection=window.getSelection();const range=document.createRange();range.selectNodeContents($('#support-phone'));selection.removeAllRanges();selection.addRange(range);try{copied=document.execCommand('copy');}catch{}}status.textContent=copied?'Номер скопирован':'Номер выделен. Скопируйте его вручную.';});
})();
