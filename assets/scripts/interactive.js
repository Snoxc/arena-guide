(() => {
'use strict';
const cfg=window.ARENA_CONTENT, $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const get=(key,def)=>{try{return JSON.parse(localStorage.getItem('arena-v5-'+key))??def}catch{return def}}, set=(key,v)=>{try{localStorage.setItem('arena-v5-'+key,JSON.stringify(v))}catch{}};
$('#guide-notice').hidden=cfg.updateNotice===false;
const chapters=all('.chapter').map(el=>({id:el.id,title:el.querySelector('h2').textContent.trim(),el}));
const valid=new Set(chapters.map(c=>c.id));const storedSet=k=>new Set((Array.isArray(get(k,[]))?get(k,[]):[]).filter(id=>valid.has(id)));let done=storedSet('done'),saved=storedSet('saved');
function toggleSet(key,id){let items=key==='done'?done:saved;if(!valid.has(id))return;items.has(id)?items.delete(id):items.add(id);set(key,[...items]);renderLearning();}
const favoritesDialog=$('#favorites-dialog'), favoritesToggle=$('#saved-toggle');
// Completed chapters: shared state, separate expandable lists for mobile and desktop.
const progressPanels=all('.progress-summary').map(panel=>{
 const details=make('details','completed-details'), summary=make('summary','completed-toggle'), label=make('span','completed-label');
 const chevron=$('.nav-chevron').cloneNode(true);chevron.classList.remove('nav-chevron');chevron.classList.add('completed-chevron');
 summary.append(label,chevron);const list=make('div','completed-list');details.append(summary,list);panel.append(details);details.open=done.size>0;
 return {details,label,list,previousCount:done.size};
});
function renderCompleted(){
 for(const p of progressPanels){
  p.label.textContent=`Пройдено ${done.size} из ${chapters.length}`;p.label.setAttribute('data-completed-count','');if(!done.size)p.details.open=false;
  if(!p.previousCount&&done.size)p.details.open=true;
  p.previousCount=done.size;
  p.list.replaceChildren();
  if(!done.size){p.list.append(make('p','completed-empty','Отмечайте главы галочкой — они появятся здесь.'));continue;}
  for(const c of chapters.filter(c=>done.has(c.id))){
   const a=make('a','completed-link');a.href='#'+c.id;
   const check=c.el.querySelector('.lesson-done .ui-icon').cloneNode(true);
   const arrow=$('.nav-chevron').cloneNode(true);arrow.classList.remove('nav-chevron');arrow.classList.add('completed-arrow');
   a.append(check,make('span','completed-name',c.title),arrow);
   a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();window.navigateSearch(c.id)});
   p.list.append(a);
  }
 }
}
function renderLearning(){
 renderCompleted();
 const pct=Math.round(done.size/Math.max(chapters.length,1)*100);
 all('[data-learning-pct]').forEach(e=>e.textContent=pct+'%');
 all('[data-learning-fill]').forEach(e=>{e.style.width=pct+'%';e.parentElement.setAttribute('aria-valuenow',String(pct));e.parentElement.setAttribute('aria-valuetext',`${done.size} из ${chapters.length} разделов пройдено`)});
 const count=$('#saved-count');count.textContent=saved.size;count.hidden=!saved.size;
 favoritesToggle.setAttribute('aria-label',saved.size?`Избранное: ${saved.size}`:'Избранное');
 all('[data-done]').forEach(b=>{const yes=done.has(b.dataset.done);b.setAttribute('aria-pressed',String(yes));const label=yes?'Снять отметку о прохождении':'Отметить раздел пройденным';b.setAttribute('aria-label',label);b.dataset.tooltip=label});
 all('[data-save]').forEach(b=>{const yes=saved.has(b.dataset.save);b.setAttribute('aria-pressed',String(yes));const label=yes?'Удалить из избранного':'В избранное';b.setAttribute('aria-label',label);b.dataset.tooltip=label});
 all('.sidebar nav a').forEach(a=>{let n=a.querySelector('.nav-complete');if(done.has(a.hash.slice(1))){if(!n){n=make('span','nav-complete','✓');n.setAttribute('aria-label','Пройдено');a.append(n)}}else n?.remove()});
 const fav=$('#saved-list');fav.replaceChildren();
 $('#favorites-subtitle').textContent=`Сохранено разделов: ${saved.size}`;
 if(!saved.size){const empty=make('div','favorites-empty');const glyph=make('span','favorites-empty-icon');glyph.append(favoritesToggle.querySelector('.ui-icon').cloneNode(true));empty.append(glyph,make('strong','','Пока ничего нет'),make('p','','Нажмите на сердце под любой главой, чтобы сохранить её здесь.'));fav.append(empty)}
 for(const c of chapters.filter(c=>saved.has(c.id))){const row=make('div','favorite-row'),a=make('a','',c.title),remove=make('button','icon-button favorite-remove');a.href='#'+c.id;a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();favoritesDialog.close();window.navigateSearch(c.id)});remove.type='button';remove.setAttribute('aria-label','Удалить из избранного: '+c.title);remove.title='Удалить из избранного';remove.append($('#favorites-close .ui-icon').cloneNode(true));remove.onclick=()=>{toggleSet('saved',c.id);const next=fav.querySelector('.favorite-remove');(next||$('#favorites-close')).focus()};row.append(a,remove);fav.append(row)}
}

function animateLesson(b){b.classList.remove('action-pop');void b.offsetWidth;b.classList.add('action-pop')}
all('[data-done]').forEach(b=>b.addEventListener('click',()=>{toggleSet('done',b.dataset.done);animateLesson(b);toast(done.has(b.dataset.done)?'Раздел пройден':'Отметка снята')}));
all('[data-save]').forEach(b=>b.addEventListener('click',()=>{toggleSet('saved',b.dataset.save);animateLesson(b);toast(saved.has(b.dataset.save)?'Добавлено в избранное':'Удалено из избранного')}));
favoritesToggle.onclick=()=>{if(favoritesDialog.open)return;favoritesDialog.showModal();favoritesToggle.setAttribute('aria-expanded','true');document.body.classList.add('favorites-open');$('#favorites-close').focus()};
$('#favorites-close').onclick=()=>favoritesDialog.close();
favoritesDialog.addEventListener('close',()=>{document.body.classList.remove('favorites-open');favoritesToggle.setAttribute('aria-expanded','false')});
favoritesDialog.addEventListener('click',e=>{if(e.target===favoritesDialog){const r=favoritesDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)favoritesDialog.close()}});
renderLearning();

// Prompt library: DOM text nodes avoid executing any content from assets/data/content.js.
const PROMPT_BATCH=2;let category='Все',promptLimit=PROMPT_BATCH;const categories=['Все',...new Set(cfg.prompts.map(p=>p.category))];
async function copyText(str){try{await navigator.clipboard.writeText(str);toast('Промпт скопирован')}catch{const ta=make('textarea');ta.value=str;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();try{if(!document.execCommand('copy'))throw Error();toast('Промпт скопирован')}catch{toast('Не удалось скопировать — выделите текст вручную')}finally{ta.remove()}}}
function collapsePrompts(){promptLimit=PROMPT_BATCH;renderPrompts();const heading=$('#prompts h2');heading.tabIndex=-1;heading.focus({preventScroll:true});$('#prompts').scrollIntoView({block:'start',behavior:'smooth'})}
function renderPrompts(){const list=$('#prompt-list'),filters=$('#prompt-filters');if(!filters.children.length)categories.forEach(c=>{const b=make('button','prompt-filter',c);b.dataset.category=c;b.onclick=()=>{if(category!==c){category=c;promptLimit=PROMPT_BATCH;renderPrompts()}};filters.append(b)});all('.prompt-filter').forEach(b=>b.setAttribute('aria-pressed',String(category===b.dataset.category)));if(!list.children.length)cfg.prompts.forEach((p,i)=>{const card=make('article','prompt-card');card.id='prompt-'+(i+1);card.dataset.category=p.category;const b=make('button','action prompt-copy','Копировать промпт');b.type='button';b.onclick=()=>copyText(p.text);const head=make('div','prompt-card-top');head.append(make('small','prompt-category',p.category),make('span','prompt-index',String(i+1).padStart(2,'0')));const preview=make('p','prompt-body',p.text);const expand=make('button','prompt-expand','Читать полностью');expand.type='button';expand.setAttribute('aria-expanded','false');preview.id='prompt-body-'+(i+1);expand.setAttribute('aria-controls',preview.id);expand.onclick=()=>{const open=card.classList.toggle('prompt-expanded');expand.setAttribute('aria-expanded',String(open));expand.textContent=open?'Свернуть текст':'Читать полностью'};card.append(head,make('h3','',p.title),preview,expand,b);list.append(card)});let matched=0;all('.prompt-card').forEach(c=>{const fits=category==='Все'||c.dataset.category===category;c.hidden=!fits||++matched>promptLimit});const shown=Math.min(matched,promptLimit);$('#prompt-count').textContent=`Показано ${shown} из ${matched}`;const more=$('#prompt-more'),less=$('#prompt-less');more.hidden=matched<=PROMPT_BATCH||shown>=matched;less.hidden=promptLimit<=PROMPT_BATCH||matched<=PROMPT_BATCH;more.classList.toggle('is-collapse',false);$('#prompt-more-label').textContent='Показать ещё';}
function revealPrompt(el){if(!el?.matches('.prompt-card'))return;category='Все';const index=all('.prompt-card').indexOf(el);promptLimit=Math.max(promptLimit,Math.ceil((index+1)/PROMPT_BATCH)*PROMPT_BATCH);renderPrompts();el.classList.add('prompt-expanded');const expand=el.querySelector('.prompt-expand');expand.setAttribute('aria-expanded','true');expand.textContent='Свернуть текст'}
$('#prompt-more').onclick=()=>{promptLimit+=PROMPT_BATCH;renderPrompts();};$('#prompt-less').onclick=collapsePrompts;renderPrompts();
cfg.faq.forEach((f,i)=>{const d=make('details');d.id='faq-'+(i+1);d.setAttribute('name','arena-faq');d.addEventListener('toggle',()=>{if(d.open)all('#faq-list details[open]').forEach(other=>{if(other!==d)other.open=false})});const summary=make('summary','faq-question');const chevron=$('.nav-chevron').cloneNode(true);chevron.classList.remove('nav-chevron');chevron.classList.add('faq-chevron');summary.append(make('span','faq-question-text',f.q),chevron);const body=make('div','faq-answer');body.append(make('p','',f.a));if(f.link&&valid.has(f.link)){const a=make('a','faq-link','Перейти к разделу →');a.href='#'+f.link;body.append(a)}d.append(summary,body);$('#faq-list').append(d)});// Search: rank title, body and individual paragraphs; typo matching uses bounded edit distance.
window.agRevealSearchTarget=id=>{const el=document.getElementById(id);if(!el)return;revealPrompt(el);if(el.matches('details'))el.open=true;};
// Gallery: compact image-sized viewer, keyboard and touch gestures.
const gallery=all('.media img'),dlg=$('#lightbox'),zoom=$('#zoom-image'),scroll=$('.image-scroll');
let idx=0,scale=1,baseWidth=0,baseHeight=0,opener=null,swipeStart=null,pinch=0,pinchScale=1;
function paintZoom(){zoom.style.width=Math.round(baseWidth*scale)+'px';zoom.style.height=Math.round(baseHeight*scale)+'px';zoom.classList.toggle('is-zoomed',scale>1)}
function fitGallery(){if(!dlg.open)return;const source=gallery[idx];const w=Number(source.getAttribute('width'))||source.naturalWidth||zoom.naturalWidth||640;const h=Number(source.getAttribute('height'))||source.naturalHeight||zoom.naturalHeight||480;const vw=document.documentElement.clientWidth,vh=window.visualViewport?.height||window.innerHeight;const margin=vw<=560?40:72;const availableW=Math.max(120,Math.min(1160,vw-margin));const availableH=Math.max(100,vh-(vw<=560?116:128));const fit=Math.min(availableW/w,availableH/h,vw<=560?1.25:1.7);baseWidth=Math.max(1,Math.floor(w*fit));baseHeight=Math.max(1,Math.floor(h*fit));dlg.style.setProperty('--gallery-w',Math.min(availableW,Math.max(240,baseWidth))+'px');scroll.style.width=baseWidth+'px';scroll.style.height=baseHeight+'px';paintZoom()}
function showGallery(n){if(!gallery.length)return;idx=Math.max(0,Math.min(gallery.length-1,n));scale=1;const img=gallery[idx];if(!dlg.open)opener=document.activeElement;zoom.alt=img.alt;$('#image-title').textContent=img.alt||'Иллюстрация';$('#image-title').title=img.alt||'Иллюстрация';zoom.src=img.currentSrc||img.src;if(!dlg.open){dlg.showModal();document.body.classList.add('gallery-open')}fitGallery();scroll.scrollTop=scroll.scrollLeft=0;}
function changeScale(v){if(!dlg.open)return;const next=Math.max(1,Math.min(4,v));if(next===scale)return;const x=(scroll.scrollLeft+scroll.clientWidth/2)/scale,y=(scroll.scrollTop+scroll.clientHeight/2)/scale;scale=next;paintZoom();scroll.scrollLeft=x*scale-scroll.clientWidth/2;scroll.scrollTop=y*scale-scroll.clientHeight/2}
zoom.addEventListener('load',fitGallery);addEventListener('resize',fitGallery);window.visualViewport?.addEventListener('resize',fitGallery);
gallery.forEach((im,i)=>{im.onclick=()=>showGallery(i);im.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();showGallery(i)}}});
$('#close-zoom').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()});
dlg.addEventListener('close',()=>{document.body.classList.remove('gallery-open');pinch=0;swipeStart=null;if(opener?.isConnected)opener.focus({preventScroll:true});opener=null});
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showGallery(idx+(e.key==='ArrowRight'?1:-1))}else if(['+','=','-','0'].includes(e.key)){e.preventDefault();changeScale(e.key==='0'?1:scale+(e.key==='-'?-.5:.5))}});
zoom.addEventListener('dblclick',()=>changeScale(scale>1?1:2));scroll.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();changeScale(scale+(e.deltaY<0?.25:-.25))},{passive:false});
const distance=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
scroll.addEventListener('touchstart',e=>{if(e.touches.length===2){pinch=distance(e.touches);pinchScale=scale;swipeStart=null}else if(e.touches.length===1){swipeStart={x:e.touches[0].clientX,y:e.touches[0].clientY}}},{passive:true});
scroll.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch){e.preventDefault();changeScale(pinchScale*distance(e.touches)/pinch)}},{passive:false});
scroll.addEventListener('touchend',e=>{if(pinch){if(!e.touches.length)pinch=0;return}if(scale===1&&swipeStart&&e.changedTouches.length){const dx=e.changedTouches[0].clientX-swipeStart.x,dy=e.changedTouches[0].clientY-swipeStart.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)showGallery(idx+(dx<0?1:-1))}swipeStart=null},{passive:true});scroll.addEventListener('touchcancel',()=>{pinch=0;swipeStart=null});
// Video: native controls, saved position and editable chapter shortcuts.
const video=$('#guide-video');let pendingSeek=null,lastSaved=0;const saveVideo=()=>{if(Number.isFinite(video.duration)&&!video.error){try{localStorage.setItem('arena-video-time',String(video.ended?0:video.currentTime))}catch{}}};video.addEventListener('loadedmetadata',()=>{if(pendingSeek!==null){video.currentTime=Math.min(pendingSeek,Math.max(0,video.duration-.1));pendingSeek=null}});video.addEventListener('timeupdate',()=>{if(Math.abs(video.currentTime-lastSaved)>3){saveVideo();lastSaved=video.currentTime}});video.addEventListener('ended',saveVideo);addEventListener('pagehide',saveVideo);
for(const t of cfg.video.chapters.filter(t=>Number.isFinite(t.time)&&t.time>=0).sort((a,b)=>a.time-b.time)){const b=make('button','action timecode'),min=Math.floor(t.time/60),sec=Math.floor(t.time%60);b.append(make('span','',`${min}:${String(sec).padStart(2,'0')}`),make('span','',t.title));b.onclick=()=>{if(video.readyState>=1){video.currentTime=Math.min(t.time,Math.max(0,video.duration-.1));video.play().catch(()=>{})}else{pendingSeek=t.time;$('#video-start').click()}};$('#timecodes').append(b)}$('#video-chapters').hidden=!$('#timecodes').children.length;
// Mobile dock remains visible during scrolling.
// Auto theme follows device only until the user manually selects a theme.
// PWA, cache status and install prompt. Offline video is deliberately excluded.
let installEvent;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('#install-app').hidden=false});$('#install-app').onclick=async()=>{if(installEvent){await installEvent.prompt();installEvent=null;$('#install-app').hidden=true}};addEventListener('appinstalled',()=>{$('#install-app').hidden=true});if(navigator.serviceWorker&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});}
// Hash links from a copied URL must reveal a hidden prompt/FAQ.
function revealHash(){const el=document.getElementById(location.hash.slice(1));if(el?.matches('details'))el.open=true;revealPrompt(el);}addEventListener('hashchange',revealHash);revealHash();
})();
