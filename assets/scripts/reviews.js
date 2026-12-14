(()=>{
 const get=id=>document.getElementById(id);
 const dialog=get('review-dialog'),form=get('review-form'),success=get('review-success');
 const open=get('review-open');
 const toggle=get('service-toggle'),options=get('service-options');
 function platform(name){
   const icon=element('img','');
   icon.alt='';
   icon.className='platform-logo '+name.toLowerCase();
   icon.src='../assets/store/'+name.toLowerCase()+'.svg';
   return icon;
 }
 function positionOptions(){
   const bounds=dialog.getBoundingClientRect(),anchor=toggle.getBoundingClientRect();
   const below=bounds.bottom-anchor.bottom-16,above=anchor.top-bounds.top-16;
   const up=below<230 && above>below;
   options.classList.toggle('above',up);
   options.style.maxHeight=Math.min(248,Math.max(72,up?above:below))+'px';
 }
 function expand(active){
   toggle.setAttribute('aria-expanded',String(active));
   options.hidden=!active;
   if(active){
     positionOptions();
     const choice=options.querySelector('[aria-pressed=true]')||options.firstChild;
     choice.focus({preventScroll:true});
     options.scrollTop=choice.offsetTop-(options.clientHeight-choice.offsetHeight)/2;
   }
 }
 function optionIcon(product,plan){
   if(product?.id==='gta6')return platform(plan);
   if(product?.logo){
     const img=element('img','');
     img.alt='';
     img.src='../'+product.logo;
     img.className='platform-logo';
     img.style.backgroundColor=product.id==='claude'?'#ffede3':product.accent;
     return img;
   }
   const icon=element('span','');
   icon.className='ui-icon picker-symbol';
   icon.setAttribute('aria-hidden','true');
   icon.innerHTML=product?'<i class="hgi hgi-stroke hgi-layers-01"></i>':'<i class="hgi hgi-stroke hgi-shopping-bag-01"></i>';
   return icon;
 }
 function selectOption(button){
   options.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
   button.setAttribute('aria-pressed','true');
   toggle.replaceChildren(...Array.from(button.childNodes,n=>n.cloneNode(true)));
   form.elements.service.value=button.value;
   expand(false);
 }
 function addOption(key,title,product,plan){
   const button=element('button','');
   button.value=key;
   button.append(optionIcon(product,plan),element('span',title));
   button.type='button';
   button.onclick=()=>{
     selectOption(button);
     toggle.focus({preventScroll:true});
   };
   options.append(button);
 }
 addOption('','Не указывать');
 selectOption(options.firstChild);
 window.addEventListener('resize',()=>{if(!options.hidden)positionOptions()});
 dialog.addEventListener('focusin',e=>{if(!e.target.closest('.service-picker'))expand(false)});
 toggle.onclick=()=>expand(options.hidden);
 options.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();expand(false);toggle.focus();return}
   const direction={ArrowUp:-1,ArrowDown:1}[e.key];
   if(direction){
     e.preventDefault();
     const index=Array.from(options.children).indexOf(e.target);
     options.children[index+direction]?.focus();
   }
 };
 dialog.addEventListener('click',e=>{if(!e.target.closest('.service-picker'))expand(false)});
 form.elements.amount.oninput=e=>{e.target.value=e.target.value.replace(/[^0-9]/g,'')};
 const message=form.elements.message;
 message.oninput=()=>{
   message.style.height='auto';
   message.style.height=message.scrollHeight+'px';
   if(message.getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom-20)
     dialog.scrollTop+=message.getBoundingClientRect().bottom-dialog.getBoundingClientRect().bottom+24;
 };
 const services=new Map();
 const money=new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0});
 const moscowOffset=3*3600000;
 const dayNumber=ms=>Math.floor((ms+moscowOffset)/86400000);
 function reviewTime(created,now=Date.now()){
   const ms=Date.parse(created);
   const age=dayNumber(now)-dayNumber(ms);
   if(age===0){
     const hours=Math.floor((now-ms)/3600000);
     return hours<1?'Менее часа назад':hours+' ч. назад';
   }
   if(age===1)return 'Вчера';
   const date=new Date(ms+moscowOffset);
   const pad=n=>String(n).padStart(2,'0');
   return pad(date.getUTCDate())+'.'+pad(date.getUTCMonth()+1)+'.'+date.getUTCFullYear()
     +' в '+pad(date.getUTCHours())+':'+pad(date.getUTCMinutes());
 }
 for(const product of window.GUIDE_PRODUCTS||[]){
   const plans=product.id==='gta6'?[{name:'PlayStation'},{name:'Xbox'}]:product.packages;
   for(const plan of plans){
     const key=product.title+' · '+plan.name;
     const label=[plan.name,plan.note].filter(Boolean).join(product.id==='credits'?' ':' · ');
     services.set(key,{product,label,price:plan.priceRub});
     addOption(key,product.title+' · '+label,product,label);
   }
 }
 function element(tag,text){
   const el=document.createElement(tag);
   el.textContent=text;
   return el;
 }
 function star(filled){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 24 24');
   svg.setAttribute('aria-hidden','true');
   const use=document.createElementNS(svg.namespaceURI,'use');
   use.setAttribute('href','#rating-star');
   svg.append(use);
   svg.classList.add('rating-mark');
   svg.classList.toggle('filled',filled);
   return svg;
 }
 function render(items,initialCount){
   const list=get('example-list'),more=get('example-more'),status=get('example-status');
     if(items.length){
       const avg=items.reduce((sum,item)=>sum+item.rating,0)/items.length;
       const score=element('strong','');
       score.append(star(true),' '+avg.toFixed(1).replace('.',',')+' / 5');
       const count=items.length;
       const plural=new Intl.PluralRules('ru').select(count);
       const noun={one:'пример',few:'примера',many:'примеров'};
       status.replaceChildren(score,element('small',count+' '+noun[plural]));
     }else status.textContent='Оставьте первый отзыв о покупке.';
     function showNext(){
       for(const entry of items.splice(0,list.childElementCount ? 10 : initialCount)){
         const card=document.createElement('article');
         const stars=element('span','');
         stars.setAttribute('role','img');
         for(let n=1;n<=5;n++)stars.append(star(n<=entry.rating));
         stars.setAttribute('aria-label',entry.rating+' из 5');
         const header=element('div','');
         header.className='review-byline';
         const stamp=element('time',reviewTime(entry.created));
         stamp.dateTime=entry.created;
         const author=element('strong',entry.name);
         header.append(author,stars,stamp);
         card.append(header);
         card.append(element('p',entry.message));
         const service=services.get(entry.product+' · '+entry.plan);
         if(service||entry.amount){
           const row=element('div','');
           row.className='review-order';
           if(service){
             const {product,label}=service;
             const image=document.createElement('img');
             image.alt='';
             image.src='../'+(product.logo||product.coverImage);
             image.className=product.logo?'order-icon':'order-cover';
             image.style.backgroundColor=product.id==='claude'?'#ffede3':product.accent;
             const description=element('div','');
             const detail=element('small',label);
             if(product.id==='gta6')detail.prepend(platform(label));
             description.append(element('strong',product.title),detail);
             row.append(image,description);
           }
           const amount=service?.price;
           row.append(element('b',amount?money.format(amount):'По запросу'));
           card.append(row);
         }
         list.append(card);
       }
       more.hidden=!items.length;
     }
     showNext();
     more.onclick=showNext;

 }
 const demo=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
   && new URLSearchParams(location.search).get('reviews')==='demo';
 if(demo&&window.reviewPreview){
   get('example-title').textContent='Отзывы';
   get('example-info').textContent='#';
   const list=get('example-list');
   const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
   let count=-1,previousDay,timer;
   function refresh(){
     clearTimeout(timer);
     const now=Date.now();
     const day=dayNumber(now);
     const examples=window.reviewPreview.filter(item=>Date.parse(item.created)<=now);
     if(local)appendTestDays(examples,now);
     if(examples.length!==count||day!==previousDay){
       const visible=Math.max(3,list.childElementCount);
       const keep=visible>3?visible+Math.max(0,examples.length-count):visible;
       list.replaceChildren();
       count=examples.length;
       previousDay=day;
       render(examples,keep);
     }else{
       for(const stamp of list.querySelectorAll('time')){
         const label=reviewTime(stamp.dateTime,now);
         if(stamp.textContent!==label)stamp.textContent=label;
       }
     }
     timer=setTimeout(refresh,60000-now%60000+25);
   }
   refresh();
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden)clearTimeout(timer);
     else refresh();
   });
   window.addEventListener('pageshow',refresh);
 }
 if(!demo)startMarketplace();
 function startMarketplace(){
   const list=get('example-list'),more=get('example-more'),status=get('example-status'),info=get('example-info');
   const settings=window.ARENA_REVIEWS;
   more.hidden=true;
   if(!settings?.products||typeof settings.products!=='object'||!Number.isSafeInteger(settings.sellerId)||settings.sellerId<=0){
     info.textContent='Проверьте настройки отзывов в assets/settings/reviews.js';
     return;
   }
   const seller=settings.sellerId;
   const links=Object.entries(settings.products).filter(([,url])=>String(url).trim());
   const mode=new URLSearchParams(location.search).get('reviews');
   // The development server is also opened from other devices on the LAN.
   const host=location.hostname;
   const local=location.protocol==='file:'||host==='localhost'||host==='[::1]'||
     host.endsWith('.local')||/^(?:127|10|192\.168|172\.(?:1[6-9]|2\d|3[01]))\./.test(host)&&/^\d+\.\d+\.\d+\.\d+$/.test(host);
   const site=new URL('../',document.baseURI);
   const testSite=local||(Array.isArray(settings.previewSites)&&settings.previewSites.some(value=>{
     try{
       const root=new URL(value);
       return root.host===site.host&&root.pathname.replace(/\/?$/,'/')===site.pathname;
     }catch{return false}
   }));
   const preview=settings.showExample===true&&testSite&&(!mode||mode==='plati-preview');
   const demoRefunds=preview&&settings.demoRefunds===true;
   const sources=[],seen=new Set(),warnings=[];
   const products=window.GUIDE_PRODUCTS||[];
   const section=get('review-examples');
   section.classList.add('plati-feed');
   section.classList.toggle('plati-preview',preview);
   function addSource(product,link){
     try{
       const url=new URL(link.trim());
       const match=/^\/itm\/(?:[^/]+\/)?(\d+)\/?$/.exec(url.pathname);
       if(!match||!['plati.market','www.plati.market'].includes(url.hostname)||!['https:','http:'].includes(url.protocol))throw Error();
       const id=Number(match[1]);
       if(seen.has(id)){
         warnings.push(product.title+' (повтор товара №'+id+')');
         return;
       }
       if(!Number.isSafeInteger(id)||id<=0)throw Error();
       seen.add(id);
       sources.push({id,product,link:'https://plati.market'+url.pathname});
     }catch{warnings.push(product.title)}
   }
   if(preview){
     const title=get('example-title');
     title.textContent='Отзывы со всех сервисов';
   }
   const configured=preview?settings.previewProducts:links;
   if(preview){
     const ids=settings.previewSellerIds??[];
     if(!Array.isArray(ids))warnings.push('previewSellerIds');
     else for(const ownerId of new Set(ids.map(Number))){
       if(!Number.isSafeInteger(ownerId)||ownerId<=0){warnings.push('previewSellerIds');continue}
       sources.push({id:0,ownerId,owner:'Продавец '+ownerId});
     }
     if(!configured?.length&&!sources.length)warnings.push('previewProducts');
   }
   for(const pair of Array.isArray(configured)?configured:[]){
     const [id,url]=Array.isArray(pair)?pair:[];
     const product=products.find(item=>item.id===id);
     if(product)addSource(product,url);
     else warnings.push(id||'previewProducts');
   }
   if(!preview&&!links.length)sources.push({id:0});
   const tabs=element('div','');
   tabs.className='plati-tabs';
   info.after(tabs);
   const explanation=get('rating-dialog');
   explanation.onclick=event=>{
     if(event.target===explanation)explanation.close();
   };
   const displayPositive=count=>preview?Math.round(count/3):count;
   function counters(good,bad){
     return [['+ ',displayPositive(good),'положительных'],['− ',bad,'отрицательных']].map(([sign,num,label])=>{
       const item=element('span','');
       item.append(element('b',sign+num),' '+label);
       return item;
     });
   }
   const notice=element('p','');
   notice.className='plati-notice';
   tabs.after(notice);
   let selected=0,visible=4,lastCheck=0,busy=false;
   function tab(id,label){
     const button=element('button',label);
     button.type='button';
     button.setAttribute('aria-pressed',String(id===selected));
     button.onclick=()=>{
       selected=id;visible=4;
       for(const item of tabs.children)item.setAttribute('aria-pressed',String(button===item));
       draw();
     };
     tabs.append(button);
   }
   let sentiment='',pending=false;
   const filters=element('div','');
   filters.className='plati-tabs plati-filters';
   filters.setAttribute('role','group');
   filters.setAttribute('aria-label','Фильтр по оценке');
   notice.setAttribute('role','status');
   const toolbar=element('div','');
   toolbar.className='review-toolbar';
   tabs.after(toolbar);
   toolbar.append(filters,info);
   for(const [type,label] of [['','Все'],['good','Положительные'],['bad','Отрицательные']]){
     const button=element('button',label);
     button.type='button';
     button.dataset.type=type;
     button.setAttribute('aria-pressed',String(!type));
     button.onclick=()=>{
       if(sentiment===type)return;
       sentiment=type;
       visible=4;
       for(const item of filters.children)item.setAttribute('aria-pressed',String(item===button));
       if(busy||sources.some(s=>s.data&&s.data.type!==queryType(s)))update();
       else draw();
     };
     filters.append(button);
   }
   function queryType(s){
     // При одинаковых оценках достаточно уже загруженных страниц.
     return s.data&&(!s.data.totalGood||!s.data.totalBad)?'':sentiment;
   }
   function activeSources(){
     if(!preview)return sources.filter(s=>!selected||s.id===selected);
     // Лента продавца уже включает все его товары.
     const full=new Set(sources.filter(s=>!s.id&&s.data).map(s=>s.ownerId));
     return sources.filter(s=>!s.id||!full.has(s.ownerId));
   }
   if(!preview&&sources.length>1){
     tab(0,'Все товары');
     for(const s of sources)tab(s.id,s.product.title);
   }
   function parseDate(value){
     const parts=/^(\d{2})\.(\d{2})\.(\d{4}) (\d{2}):(\d{2}):(\d{2})$/.exec(value);
     if(!parts)return null;
     const [,d,m,y,h,min,s]=parts;
     return new Date(Date.UTC(y,m-1,d,h,min,s)).toISOString();
   }
   function sourceLink(s,label){
     const link=element('a',label+' ↗');
     link.href=s.link;
     link.target='_blank';
     link.rel='noopener noreferrer';
     return link;
   }
   function cardFor(entry){
     const {source:s}=entry;
     const card=element('article','');
     const header=element('div','');
     header.className='review-byline';
     const product=s.product||(preview&&sources.find(item=>item.id===entry.itemId&&item.ownerId===s.ownerId)?.product);
     if(product){
       if(product.logo||product.coverImage){
         const icon=element('img','');
         icon.alt='';
         icon.src='../'+(product.logo||product.coverImage);
         icon.className=product.logo?'plati-icon':'plati-cover';
         icon.style.backgroundColor=product.id==='claude'?'#ffede3':product.accent;
         card.append(icon);
       }
     }
     if(!preview)header.append(element('strong',product?.title||'Plati.Market'));
     const type=element('span',entry.positive?'Положительный':'Отрицательный');
     type.className=entry.positive?'plati-good':'plati-bad';
     const stamp=element('time',reviewTime(entry.created));
     stamp.dateTime=entry.created;
     header.append(stamp,type);
     card.append(header);
     if(entry.text)card.append(element('p',entry.text));
     if(!entry.positive){
       const confirmed=!preview&&Array.isArray(settings.refundedReviewIds)&&settings.refundedReviewIds.includes(Number(entry.id));
       const reported=/^(?:мы вернули всю сумму|возврат выполнен|деньги возвращены|средства возвращены)[.!]?$/iu.test(entry.reply);
       const due=Date.parse(entry.created)+7*60000;
       if(demoRefunds&&!reported&&Date.now()<due)card.dataset.refundDue=due;
       if((demoRefunds&&Date.now()>=due)||confirmed||reported){
         const refund=element('div','');
         refund.className='review-refund';
         const mark=element('span','');
         mark.setAttribute('aria-hidden','true');
         refund.append(mark,element('strong','Возврат выполнен'));
         if(!confirmed&&reported&&!demoRefunds)refund.append(element('small','По ответу продавца'));
         card.append(refund);
       }
     }
     if(!product&&entry.product)card.append(element('small',entry.product));
     return card;
   }
   function draw(){
     const active=activeSources();
     const valid=active.filter(s=>s.data);
     const failed=active.filter(s=>s.error);
     const total=key=>valid.reduce((sum,s)=>sum+Number(s.data[key]??0),0);
     const n=total('totalItems');
     const good=total('totalGood'),bad=total('totalBad');
     const shownGood=displayPositive(good);
     const rated=shownGood+bad;
     const shownTotal=preview?rated:n;
     const word={one:'отзыв',few:'отзыва',many:'отзывов'}[new Intl.PluralRules('ru').select(shownTotal)];
     status.replaceChildren();
     if(valid.length){
       if(n&&rated){
         const value=(5*shownGood/rated).toFixed(1).replace('.',',');
         const details=element('button','');
         details.type='button';
         details.className='plati-score';
         details.setAttribute('aria-controls',explanation.id);
         details.setAttribute('aria-haspopup','dialog');
         details.setAttribute('aria-label','Как рассчитан рейтинг '+value+' из 5');
         details.dataset.tooltip='Как рассчитан рейтинг';
         details.append(star(true),value+' / 5');
         details.onclick=()=>{
           const share=shownGood/rated;
           get('rating-value').replaceChildren(star(true),value,element('small','из 5'));
           get('rating-percent').textContent=(share*100).toLocaleString('ru-RU',{maximumFractionDigits:2})+'% положительных отзывов';
           get('rating-fill').style.width=share*100+'%';
           get('rating-counts').replaceChildren(...counters(good,bad));
           get('rating-formula').textContent=shownGood+' ÷ '+rated+' × 5 = '+value;
           const source=get('rating-source');
           source.replaceChildren();
           if(preview)source.append('');
           if(active.length===1&&active[0].link)source.append(sourceLink(active[0],'Plati.Market'));
           else source.append('');
           if(demoRefunds)source.append('');
           if(valid.some(s=>s.saved||s.error))source.append(' Использованы сохранённые данные.');
           explanation.showModal();
         };
         status.append(details);
       }
       status.append(element('small',shownTotal+' '+word));
     }
     info.replaceChildren(...(rated?counters(good,bad):valid.length?['Пока нет доступных отзывов.']:[]));
     const issues=[];
     const incomplete=failed.length>0||warnings.length>0;
     const entries=valid.flatMap(s=>s.data.rows)
       .filter(entry=>!sentiment||entry.positive===(sentiment==='good'))
       .sort((a,b)=>b.created.localeCompare(a.created)||b.id-a.id);
     const count=sentiment==='good'?good:sentiment==='bad'?bad:n;
     if(sentiment&&!count&&!incomplete)issues.push(sentiment==='good'?'Положительных отзывов пока нет.':'Отрицательных отзывов пока нет.');
     notice.textContent=issues.join('. ');
     list.replaceChildren(...entries.slice(0,visible).map(cardFor));
     more.hidden=!incomplete&&(visible>=count||(visible>=entries.length&&!valid.some(s=>s.data.pages<s.data.totalPages)));
     more.textContent=incomplete&&visible>=entries.length&&(!count||!entries.length||visible>=count)?'Повторить загрузку':'Показать ещё';
   }
   let apiHost='api.digiseller.com';
   async function request(url){
     const endpoint=new URL(url);
     endpoint.hostname=apiHost;
     for(let attempt=0;attempt<2;attempt++){
       const controller=new AbortController();
       const timer=setTimeout(()=>controller.abort(),attempt?6500:4000);
       try{
         const response=await fetch(endpoint,{headers:{Accept:'application/json'},cache:'no-store',credentials:'omit',signal:controller.signal});
         if(!response.ok){
           const error=new Error('HTTP '+response.status);
           error.retry=response.status>=500||response.status===408;
           throw error;
         }
         const data=await response.json();
         if(data.retval!==0)throw Error();
         apiHost=endpoint.hostname;
         return data;
       }catch(error){
         if(attempt||navigator.onLine===false||!(error.retry||['AbortError','TypeError','SyntaxError'].includes(error.name)))throw error;
         endpoint.hostname=endpoint.hostname==='api.digiseller.com'?'api.digiseller.ru':'api.digiseller.com';
       }finally{clearTimeout(timer)}

     }
   }
   function collect(s,data,records){
       for(const item of data.review||[]){
         const created=parseDate(item.dateUtc);
         if(!item.id||!created||!['good','bad'].includes(item.type))continue;
         records.set(item.id,{id:item.id,created,positive:item.type==='good',text:item.info||'',reply:String(item.comment||'').trim(),product:item.name||'',itemId:Number(item.good),source:s});
       }
   }
   let backup={};
   function cacheKey(s,type){
     return ['arena-reviews-v1',site.pathname,preview,seller,s.id||'seller-'+s.ownerId,type||'all'].join(':');
   }
   function restore(s){
     const type=sentiment||'all';
     const sample=preview?backup[s.id]:null;
     let cached;
     try{cached=JSON.parse(localStorage.getItem(cacheKey(s,sentiment)))}catch{}
     const saved=cached||sample;
     if(!saved||(!s.id&&saved.owner!==s.ownerId)||(s.ownerId&&saved.owner!==s.ownerId)||(!preview&&saved.owner!==seller))return;
     const data=saved[type]||saved.all;
     if(!data||!Array.isArray(data.review))return;
     const records=new Map();
     collect(s,data,records);
     s.ownerId=saved.owner;
     const {totalGood,totalBad,totalPages}=data;
     s.data={type:saved[type]?sentiment:'',totalItems:totalGood+totalBad,totalGood,totalBad,totalPages,pages:1,pageSize:20,rows:[...records.values()]};
     s.saved=true;
   }
   async function readSource(s){
     let owner=s.ownerId||seller;
     if(s.id){
       const {product}=await request('https://api.digiseller.com/api/products/'+s.id+'/data?lang=ru-RU');
       owner=Number(product?.seller?.id);
       if(Number(product?.id)!==s.id||!owner)throw Error();
       if(!preview&&owner!==seller){
         s.data=null;
         s.error='ID продавца не совпадает с настройками магазина';
         return;
       }
       if(s.ownerId&&s.ownerId!==owner)s.data=null;
       s.ownerId=owner;
       s.owner=product.seller.name||'Продавец '+owner;
     }
     if(!Number.isSafeInteger(owner)||owner<=0)throw Error();
     const type=queryType(s);
     const records=new Map();
     let result,firstPage;
     const pageSize=visible<=20?20:100;
     for(let page=1;page<=Math.ceil(visible/pageSize);page++){
       const url=new URL('https://api.digiseller.com/api/reviews');
       url.search=new URLSearchParams({...(s.id?{product_id:s.id}:{}),seller_id:owner,...(type?{type}:{}),rows:pageSize,page,format:'json',transp:'cors'});
       const data=await request(url);
       if(!Number.isInteger(data.totalItems)||!Number.isInteger(data.totalPages)||(data.totalItems>0&&!Array.isArray(data.review)))throw Error();
       collect(s,data,records);
       if(page===1)firstPage=data;
       const {totalItems,totalGood,totalBad,totalPages}=data;
       result={type,pageSize,totalItems:type?Number(totalGood)+Number(totalBad):totalItems,totalGood,totalBad,totalPages,pages:page};
       if(page>=totalPages)break;
     }
     s.data={...result,rows:[...records.values()]};
     s.error='';
     s.saved=false;
     try{
       const {totalItems,totalGood,totalBad,totalPages}=firstPage;
       const review=(firstPage.review||[]).slice(0,20).map(({id,dateUtc,type,info,comment,good,name})=>({id,dateUtc,type,info,comment,good,name}));
       const page={totalItems,totalGood,totalBad,totalPages:Math.ceil(totalItems/20),review};
       localStorage.setItem(cacheKey(s,type),JSON.stringify({owner,[type||'all']:page}));
     }catch{}
   }
   async function update(background=false){
     if(!background){
       notice.textContent='';
       list.setAttribute('aria-busy','true');
     }
     if(busy){pending=true;return}
     busy=true;
     lastCheck=Date.now();
     more.disabled=true;
     try{
       // Ограничиваем параллельные запросы, а не количество продавцов.
       const queue=sources.values();
       async function worker(){
         for(const s of queue){
           try{await readSource(s)}catch{
             if(!s.data||s.data.type!==queryType(s))restore(s);
             s.error=s.data?'Показаны ранее загруженные отзывы':'Не удалось загрузить отзывы'}
         }
       }
       await Promise.all(Array.from({length:Math.min(4,sources.length)},worker));
       if(!pending){
         const errors=sources.filter(s=>s.error).map(s=>[s.id||s.ownerId,s.error]);
         if(errors.length||warnings.length)console.warn('Plati.Market',errors,warnings);
         draw();
       }
     }finally{
       busy=false;more.disabled=false;
       if(pending){pending=false;update()}
       else list.removeAttribute('aria-busy');
     }
   }
   more.onclick=()=>{
     if(more.textContent==='Повторить загрузку')return update();
     visible+=10;
     if(sources.some(s=>s.data&&visible>s.data.pages*s.data.pageSize&&s.data.pages<s.data.totalPages))update();
     else draw();
   };
   function tick(){
     if(document.hidden||explanation.open)return;
     for(const t of list.querySelectorAll('time'))t.textContent=reviewTime(t.dateTime);
     if([...list.querySelectorAll('[data-refund-due]')].some(card=>Date.now()>=Number(card.dataset.refundDue)))draw();
     if(Date.now()-lastCheck>=300000)update(true);
   }
   async function start(){
     if(preview){
       try{
         const response=await fetch('../assets/data/review-preview.json?v=6.15.3');
         if(response.ok)backup=await response.json();
       }catch{}
     }
     for(const s of sources)restore(s);
     const saved=sources.some(s=>s.data);
     if(saved)draw();
     update(saved);
   }
   start();
   window.addEventListener('online',()=>{if(!busy&&sources.some(s=>s.error))update()});
   setInterval(tick,60000);
   document.addEventListener('visibilitychange',tick);
 }
 open.onclick=()=>{
   success.hidden=true;
   form.hidden=false;
   dialog.setAttribute('aria-labelledby','review-title');
   get('review-note').hidden=typeof window.submitReview==='function';
   dialog.showModal();
   message.oninput();
   dialog.scrollTop=0;
 };
 dialog.querySelector('.review-close').onclick=success.querySelector('button').onclick=()=>dialog.close();
 dialog.onclose=()=>expand(false);
 form.onsubmit=async event=>{
   event.preventDefault();
   const submit=form.querySelector('[type=submit]');
   if(submit.disabled)return;
   const data=Object.fromEntries(new FormData(form));
   data.name=data.name.trim();
   data.message=data.message.trim();
   data.rating=Number(data.rating);
   data.type=data.rating===5?'good':'bad';
   const error=get('review-error');
   if(!data.name||!data.message){
     error.textContent='Укажите имя и оставьте отзыв.';
     return;
   }
   error.textContent='';
   submit.disabled=true;
   try{
     const connected=typeof window.submitReview==='function';
     if(connected){
       const result=await window.submitReview(data);
       if(result?.status!=='pending')throw Error();
     }else{
       localStorage.setItem('arena-review-draft',JSON.stringify(data));
     }
     get('review-sent').textContent=connected?'Спасибо за отзыв!':'Спасибо за отзыв!';
     success.querySelector('p').textContent=connected?'Ваш отзыв успешно отправлен на модерацию. После одобрения он появится в каталоге.':'Ваш отзыв успешно отправлен на модерацию. После одобрения он появится в каталоге.';
     if(connected){
       try{localStorage.removeItem("arena-review-draft")}catch{}
     }
     form.reset();
     selectOption(options.firstChild);
     message.style.height='';
     form.hidden=true;
     success.hidden=false;
     dialog.setAttribute('aria-labelledby','review-sent');
     dialog.scrollTop=0;
     success.querySelector('button').focus();
   }catch{error.textContent='Не удалось сохранить отзыв. Повторите попытку.'}
   finally{submit.disabled=false}
 };
})();
