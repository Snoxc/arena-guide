/* Scroll regions, live edge fades and shared tooltips from AI-Media, in vanilla JS. */
(()=>{'use strict';const $=s=>document.querySelector(s);
const side=$('#sidebar'),rail=$('.right-rail');
if(side){const scroll=document.createElement('div');scroll.className='media-rail-scroll';for(const el of [...side.children])if(!el.classList.contains('drawer-header'))scroll.append(el);side.append(scroll);}
// Keep the last widget visible once it reaches the bottom of the viewport.
const offers=document.querySelector('.guide-offers');
if(offers && rail){
 const wide=matchMedia('(min-width:1280px)');
 const placeOffers=()=>wide.matches ? rail.prepend(offers) : document.querySelector('.quick-start').after(offers);
 placeOffers();
 wide.addEventListener('change',placeOffers);
}
if(rail){
 const measure=()=>rail.style.setProperty('--widgets-height',rail.offsetHeight+'px');
 new ResizeObserver(measure).observe(rail);
 measure();
}
for(const el of document.querySelectorAll('.media-rail-scroll')){let raf;const update=()=>{if(raf)return;raf=requestAnimationFrame(()=>{el.style.setProperty('--fade-top',Math.min(24,el.scrollTop)+'px');el.style.setProperty('--fade-bottom',Math.max(0,Math.min(36,el.scrollHeight-el.clientHeight-el.scrollTop))+'px');raf=0})};el.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(el);new MutationObserver(update).observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});addEventListener('resize',update);update();}
// Feedback lives inside the player, with its retry action in the same centred card.
const frame=$('.video-frame'),message=$('#video-message'),retry=$('#video-retry');if(frame&&message&&retry){const feedback=document.createElement('div');feedback.id='video-feedback';feedback.hidden=true;feedback.append(message,retry);frame.append(feedback);}
const tip=document.createElement('div');tip.className='media-tooltip';tip.id='media-tooltip';tip.role='tooltip';tip.setAttribute('popover','manual');tip.hidden=true;document.body.append(tip);let target,timer,oldDescription;
function hide(){clearTimeout(timer);if(target){if(oldDescription===null)target.removeAttribute('aria-describedby');else target.setAttribute('aria-describedby',oldDescription)}target=null;tip.hidePopover?.();tip.hidden=true;}
function show(el){if(!el.isConnected||!el.getClientRects().length)return;const text=el.getAttribute('aria-label')||el.dataset.tooltip;if(!text)return;tip.textContent=text;tip.hidden=false;tip.showPopover?.();const r=el.getBoundingClientRect(),b=tip.getBoundingClientRect();const compact=el.closest('.sidebar')&&document.body.classList.contains('media-nav-collapsed');tip.style.left=Math.max(8,Math.min(compact?r.right+6:r.left+(r.width-b.width)/2,innerWidth-b.width-8))+'px';tip.style.top=Math.max(8,compact?Math.min(r.top+(r.height-b.height)/2,innerHeight-b.height-8):(r.bottom+b.height+16<innerHeight?r.bottom+8:r.top-b.height-8))+'px';oldDescription=el.getAttribute('aria-describedby');el.setAttribute('aria-describedby',[oldDescription,tip.id].filter(Boolean).join(' '));}
const selector='#media-collapse,#snow-toggle,.chapter-toolbar button,.bottom-nav a,.bottom-nav button,[data-tooltip],.sidebar .nav-items>a';
for(const el of document.querySelectorAll(selector)){if(el.title&&!el.dataset.tooltip)el.dataset.tooltip=el.title;el.removeAttribute('title');}
function enter(e,keyboard=false){if(!keyboard&&(e.pointerType==='touch'||!matchMedia('(hover:hover)').matches))return;const el=e.target.closest?.(selector);if(!el||(!el.getAttribute('aria-label')&&!el.dataset.tooltip))return;if(el.closest('.sidebar')&&(!document.body.classList.contains('media-nav-collapsed')||innerWidth<=1024))return;if(keyboard&&!el.matches(':focus-visible'))return;if(el===target)return;hide();target=el;oldDescription=el.getAttribute('aria-describedby');timer=setTimeout(()=>show(el),keyboard?0:350);}
document.addEventListener('pointerover',enter);document.addEventListener('pointerout',e=>{if(target&&!target.contains(e.relatedTarget))hide()});document.addEventListener('focusin',e=>enter(e,true));document.addEventListener('focusout',hide);document.addEventListener('pointerdown',hide,true);document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});addEventListener('scroll',hide,true);addEventListener('resize',hide);
})();
(()=>{
 const snow=document.querySelector('#snow-toggle'), menu=document.querySelector('#shop-menu-dialog nav')||document.querySelector('#sidebar nav');
 if(!snow||!menu)return;
 const button=document.createElement('button');
 button.type='button';
 button.className='media-drawer-snow';
 const label=document.createElement('span');
 button.append(snow.querySelector('.ui-icon').cloneNode(true),label);
 const update=()=>{label.textContent=snow.getAttribute('aria-label');button.setAttribute('aria-pressed',snow.getAttribute('aria-pressed'))};
 update();
 new MutationObserver(update).observe(snow,{attributes:true,attributeFilter:['aria-pressed','aria-label']});
 button.onclick=()=>snow.click();
 menu.append(button);
})();
