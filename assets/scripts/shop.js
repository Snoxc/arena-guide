(() => {
'use strict';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const config = window.GUIDE_PUBLIC_CONFIG || {};
const asset = path => /^https?:/.test(path||'') ? path : new URL('../'+path, document.baseURI).href;
const store = window.GUIDE_STORE_SETTINGS || {};
const products = Array.isArray(window.GUIDE_PRODUCTS) ? window.GUIDE_PRODUCTS : [];
const root = $('#shop-products');
const dialog = $('#shop-detail');

const node = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
};

const iconArrow = () => {
  const el = node('span', 'ui-icon');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  return el;
};
const iconSpark = () => {
  const el = node('span', 'ui-icon');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="hgi hgi-stroke hgi-tick-02"></i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5" opacity="0.32"/><path d="m8.6 12 2.2 2.2 4.6-4.6"/></svg>';
  return el;
};
const iconBag = () => {
  const el = node('span', 'ui-icon');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l2 13H3L5 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>';
  return el;
};

const formatRub = value => new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0
}).format(value);
const plural = (n, one, few, many) => {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
};

const priceText = p => {
  if (!Number.isFinite(p.priceRub) || p.priceRub < 0) return 'Цена по запросу';
  const prefix = p.pricePrefix ? `${p.pricePrefix} ` : '';
  return `${prefix}${formatRub(p.priceRub)}`;
};

const oldPriceText = p => (Number.isFinite(p.oldPriceRub) && p.oldPriceRub > 0 ? formatRub(p.oldPriceRub) : '');
const priceNotice = store.priceNotice || '';
const categories = ['Все', ...new Set(products.map(p => p.category).filter(Boolean))];
let category = 'Все';
let previousFocus = null;

function applyTheme(dark) {
  document.body.classList.toggle('dark', dark);
  $('#theme').setAttribute('aria-pressed', String(dark));
  $('#theme').setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
  $('meta[name="theme-color"]').content = dark ? '#0f1013' : '#f4f5f8';
}
const media = matchMedia('(prefers-color-scheme: dark)');
function autoTheme() {
  try {
    const saved = localStorage.getItem('arena-theme');
    applyTheme(saved ? saved === 'dark' : true);
  } catch {
    applyTheme(true);
  }
}
autoTheme();
media.addEventListener?.('change', autoTheme);
window.addEventListener('storage', e => { if (e.key === 'arena-theme') autoTheme(); });
$('#theme').onclick = () => {
  const dark = !document.body.classList.contains('dark');
  applyTheme(dark);
  try { localStorage.setItem('arena-theme', dark ? 'dark' : 'light'); } catch {}
};

// Единые названия и типы рекламных меток (русский и английский ввод).
const BADGE_PRESETS = Object.freeze({
  popular: 'Популярное', new: 'Новинка', sale: 'Скидка', top: 'Топ', hit: 'Хит'
});
function resolveBadge(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const label = value.trim();
  const key = label.toLocaleLowerCase('ru');
  const type = Object.keys(BADGE_PRESETS).find(type =>
    key === type || key === BADGE_PRESETS[type].toLocaleLowerCase('ru'));
  return type ? {type, label: BADGE_PRESETS[type]} : {type: 'custom', label};
}
function formatDiscount(value) {
  // Новые значения: 20 или "20". Старые "-20%" тоже поддерживаются.
  if (typeof value !== 'number' && typeof value !== 'string') return '';
  const raw = String(value).trim();
  const match = /^(?:[-−]\s*)?(\d{1,3}(?:[.,]\d{1,2})?)\s*%?$/.exec(raw);
  if (!match) return '';
  const amount = Number(match[1].replace(',', '.'));
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100) return '';
  return `-${String(amount).replace('.', ',')}%`;
}

function buildCover(p) {
  const cover = node('span', `shop-card-cover theme-${p.cardTheme || 'emerald'}${p.coverImage ? ' has-photo' : ''}`);
  const art = node('span', 'shop-tile-art');
  if (p.coverFit) art.dataset.fit = p.coverFit;
  const image = node('img', p.coverImage ? 'shop-cover-photo' : 'shop-product-symbol');
  image.src = asset(p.coverImage || p.logo); if(p.fallbackImage) image.addEventListener('error',()=>{image.src=asset(p.fallbackImage)},{once:true});
  image.alt = '';
  image.decoding = 'async';
  art.append(image); cover.append(art);
  const price = Number.isFinite(p.cardPriceRub) && p.cardPriceRub >= 0 ? `от ${formatRub(p.cardPriceRub)}` : 'Цена по запросу';
  cover.append(node('span', 'shop-card-pricepill', price));
  const badge = resolveBadge(p.badge);
  const discount = formatDiscount(p.discount);
  // Обычная метка и процент независимы. «Скидка» + процент не дублируются.
  const showBadge = badge && !(badge.type === 'sale' && discount);
  if (showBadge || discount) {
    const flags = node('span', 'shop-card-flags');
    if (showBadge) {
      const flag = node('span', `shop-flag shop-flag-main is-${badge.type}`, badge.label);
      const glyph = {popular:'sparkles', new:'sparkles', top:'fire', hit:'fire'}[badge.type];
      if (glyph) {
        const icon = node('span', 'ui-icon');
        icon.setAttribute('aria-hidden','true');
        icon.append(node('i', 'hgi hgi-stroke hgi-' + glyph));
        flag.prepend(icon);
      }
      flags.append(flag);
    }
    if (discount) flags.append(node('span', 'shop-flag shop-flag-sale', discount));
    cover.append(flags);
  }
  return cover;
}
function createCard(p) {
  const card = node('article','shop-card');
  card.id = `product-${p.id}`;
  const opener = node('button','shop-card-open'); opener.type='button';
  opener.setAttribute('aria-haspopup','dialog');
  const label = node('span','shop-card-dotline');
  const dot = node('span','shop-card-dot'); dot.style.color=dot.style.background=p.accent || '#7db4ff';
  label.append(dot,node('span','',p.title));
  opener.append(buildCover(p),label); opener.onclick=()=>openProduct(p,opener);
  card.append(opener); return card;
}

function renderFilters() {
  const wrap = $('#shop-filters');
  wrap.replaceChildren();
  for (const name of categories) {
    const b = node('button', 'shop-filter', name);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(category === name));
    b.onclick = () => {
      category = name;
      renderFilters();
      renderProducts();
      [...wrap.children].find(el => el.textContent === name)?.focus({ preventScroll: true });
    };
    wrap.append(b);
  }
}

function getFilteredProducts() {
  const q = '';
  return products.filter(p => {
    const byCategory = category === 'Все' || p.category === category;
    const haystack = [p.title, p.category, p.brand, p.cardTitle, p.description, ...(p.includes || []), ...(p.packages || []).map(x=>x.name)].join(' ').toLocaleLowerCase('ru');
    return byCategory && haystack.includes(q);
  });
}

function renderProducts() {
  const list = getFilteredProducts();
  root.replaceChildren(...list.map(createCard));
  $('#shop-empty').hidden = !!list.length;
  
}

function makeBulletList(items) {
  const list = node('ul', 'shop-detail-list');
  (items || []).forEach(item => {
    const li = node('li');
    li.append(iconSpark(), node('span', '', item));
    list.append(li);
  });
  return list;
}

function makePriceNotice() {
  const notice = node('div', 'shop-price-notice');
  const icon = node('span', 'shop-notice-icon ui-icon');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3 3.8 7v5c0 4.7 3.5 7.5 8.2 9 4.7-1.5 8.2-4.3 8.2-9V7L12 3Z"/><path d="M12 8v4m0 3h.01"/></svg>';
  const text = node('div','shop-notice-text');
  text.append(node('strong','','О ценах'),node('p','',priceNotice));
  notice.append(icon,text); return notice;
}
function messenger(kind) {
  const isTelegram=kind==='telegram';
  const direct=!isTelegram&&window.agMaxProfile?.(); const el=node(isTelegram||direct?'a':'button','shop-secondary shop-messenger');
  el.setAttribute('aria-label',isTelegram?'Написать в Telegram':'Связаться в MAX');
  if(isTelegram){el.href=store.telegramUrl||'https://t.me/snoxcoff';el.target='_blank';el.rel='noopener noreferrer';}
  else if(direct){el.href=direct;el.target='_blank';el.rel='noopener noreferrer';}else{el.type='button';el.dataset.maxOpen='1';el.setAttribute('aria-haspopup','dialog');}
  const img=node('img');img.src=asset(isTelegram?"assets/images/messenger-telegram.webp":"assets/images/messenger-max.webp");img.alt='';img.width=36;img.height=36;el.append(img);return el;
}
function consoleInfo(product,name){
  const xbox=name==='Xbox';
  const block=node('section','console-info '+name.toLowerCase());
  block.id='console-info';
  block.append(node('h3','',xbox?'Издания для Xbox Series X|S':'Регионы ключа PS5'));
  if(xbox){
    const editions=node('ul','console-editions');
    for(const edition of product.xbox.editions)editions.append(node('li','',edition));
    block.append(editions,node('p','','Покупка на аккаунт любого региона. Можно запросить код и активировать игру самостоятельно. Перед оплатой уточните регион кода.'));
  }else{
    block.append(psnRegions(product.psnRegions),node('p','','Страна аккаунта PSN должна совпадать с регионом ключа. Проверьте её до оплаты.'));
  }
  const help=node('a','',xbox?'Активировать код в Microsoft':'Как активировать ключ на PS5');
  help.href=xbox?'https://www.microsoft.com/redeem':'https://www.playstation.com/ru-ru/support/store/redeem-ps-store-voucher-code/';
  help.target='_blank';
  help.rel='noopener noreferrer';
  help.append(node('span','','↗'));
  block.append(help);
  return block;
}
function psnRegions(regions){
  const flags=node('ul','psn-flags');
  for(const [code,country] of Object.entries(regions)){
    const item=node('li');
    const flag=node('span','psn-flag flag-'+code);
    flag.setAttribute('aria-hidden','true');
    item.append(flag,country);
    flags.append(item);
  }
  return flags;
}
function openProduct(product, trigger) {
  previousFocus = trigger;
  const body = $('#shop-detail-body');
  const wrap = node('div','shop-detail-layout');
  const heading=node('div','shop-detail-header');
  const mark=node('div',`shop-detail-mark theme-${product.cardTheme}${product.coverImage?' has-photo':''}`);
  const image=node('img'); image.src=asset(product.logo||product.coverImage); if(product.fallbackImage)image.addEventListener('error',()=>{image.src=asset(product.fallbackImage)},{once:true});image.alt='';mark.append(image);
  const headText=node('div','shop-detail-headtext');
  const title=node('h2','shop-detail-title',product.title); title.id='shop-detail-title';
  headText.append(title,node('span','shop-detail-kicker',product.brand));heading.append(mark,headText);
  heading.classList.add('shop-sticky-heading');
  const grip=node('div','shop-modal-grip');grip.setAttribute('aria-hidden','true');
  const top=node('div','shop-modal-top');top.append(grip,heading);
  wrap.append(node('p','shop-detail-desc',product.details||product.description));
  body.style.setProperty('--product-color',product.accent||'var(--accent)');
  let selectPlatform;
  if(product.platforms){
    const platforms=node('div','shop-platforms');
    platforms.setAttribute('role','group');
    platforms.setAttribute('aria-label','Платформа');
    const panel=node('div','console-panel');
    panel.id='platform-details';
    selectPlatform=name=>{
      for(const button of platforms.children)button.setAttribute('aria-pressed',String(button.dataset.platform===name));
      panel.replaceChildren(consoleInfo(product,name));
      renderSections(name==='Xbox'?product.xbox:product);
    };
    for(const name of product.platforms){
      const badge=node('button',name.toLowerCase());
      badge.type='button';
      badge.dataset.platform=name;
      badge.setAttribute('aria-controls',panel.id);
      const logo=node('img');
      logo.alt=''; logo.src=asset('assets/store/'+name.toLowerCase()+'.svg');
      badge.append(logo,name==='PlayStation'?'PlayStation 5':'Xbox Series X|S');
      badge.onclick=()=>selectPlatform(name);
      platforms.append(badge);
    }
    wrap.append(platforms,panel);
  }
  if(product.highlight){const highlight=node('div','shop-included');highlight.append(iconSpark(),node('strong','',product.highlight));wrap.append(highlight);}
  const tariffs=node('section','shop-tariffs');
  tariffs.append(node('h3','',product.category==='Кредиты'?'Пакеты кредитов':'Тарифы'));
  const rows=node('div','shop-tariff-list');
  for(const item of product.packages||[]){
    const row=node('div','shop-tariff-row');
    const name=node('div','shop-tariff-name'); name.append(node('strong','',item.name),node('small','',item.note||''));
    if(item.popular){
      row.classList.add('is-popular');
      const badge=node('span','tariff-popular');
      badge.append(node('span','tariff-full','Чаще выбирают'),node('span','tariff-short','Хит'));
      const flame=document.createElementNS('http://www.w3.org/2000/svg','svg');
      flame.setAttribute('viewBox','0 0 24 24');
      flame.innerHTML='<path fill="currentColor" fill-rule="evenodd" d="M12 22C1 22 2 10 8 6c-.3 2 .3 3.5 1.4 4.2C12 8 12.5 4 11 1c5 2 8 7 8.8 10.2C21.4 17 18 22 12 22Zm0-2c4.5 0 4.4-5.3 1-8-.2 2-1.6 3.2-2.6 4.1-.6-.6-.8-1.2-.8-1.8C7.2 17 9 20 12 20Z"/>';
      flame.setAttribute('aria-hidden','true');
      badge.prepend(flame);
      name.append(badge);
    }
    row.append(name,node('strong','shop-tariff-price',Number.isFinite(item.priceRub)?`от ${formatRub(item.priceRub)}`:'По запросу'));rows.append(row);
  }
  tariffs.append(rows);if(rows.children.length)wrap.append(tariffs);
  if(priceNotice)wrap.append(node('p','price-hint',store.priceNoticeShort||priceNotice));
  const sections=node('div','shop-detail-sections');
  function renderSections(info){
    sections.replaceChildren();
    for(const [label,items,icon] of [['Что входит',info.includes,'layers-01'],['Как получить',info.howToGet,'message-01'],['Важная информация',info.notes,'information-circle']]){
      if(!items?.length)continue;const sec=node('details','shop-detail-section');sec.name='ag-product-details';sec.addEventListener('toggle',()=>{if(sec.open)sections.querySelectorAll('details[open]').forEach(other=>{if(other!==sec)other.open=false})});
      const summary=node('summary');
      const glyph=node('span','ui-icon');
      glyph.setAttribute('aria-hidden','true');
      glyph.innerHTML='<i class="hgi hgi-stroke hgi-'+icon+'"></i>';
      summary.append(glyph,label);
      sec.append(summary,makeBulletList(items));
      sections.append(sec);
    }
  }
  if(selectPlatform)selectPlatform(product.platforms[0]);
  else renderSections(product);
  wrap.append(sections);
  const footer=node('div','shop-detail-footer');
  const copy=node('div','shop-detail-contact-copy');copy.append(node('strong','','Связаться с продавцом'),node('span','shop-contact-caption',store.modalSellerNote||store.supportHours||'Уточнить цену и наличие.'));
  const actions=node('div','shop-help-actions');actions.append(messenger('telegram'),messenger('max'));footer.append(copy,actions);
  body.replaceChildren(top,wrap,footer);
  window.agBindSheetGrip?.(grip,dialog);
  dialog.showModal(); wrap.scrollTop=0; $('#shop-close').focus({preventScroll:true});
}

$('#shop-close').onclick = () => dialog.close();
dialog.addEventListener('click', e => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }
});
dialog.addEventListener('close', () => previousFocus?.focus({ preventScroll: true }));
dialog.addEventListener('click', e => {
  const btn = e.target.closest('[data-max-open]');
  if (!btn) return;
  e.preventDefault();
  openMaxDialog();
});

$('#shop-reset').onclick=()=>{category='Все';renderFilters();renderProducts();};
document.querySelectorAll('.buyer-actions button').forEach(trigger => {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.onclick = () => {
    panel.showModal();
    panel.querySelector('.buyer-content').scrollTop = 0;
  };
  panel.querySelector('header button').onclick = () => panel.close();
  panel.onclick = event => { if (event.target === panel) panel.close(); };
  panel.querySelector('.buyer-contact').onclick = () => {
    panel.close();
    $('#support-toggle').click();
  };
});

const sellerCard = $('.seller-profile');
if (sellerCard) {
  $('#seller-avito').href = store.avitoProfileUrl;
  $('#seller-telegram').href = store.telegramUrl;
  const max = $('#seller-max');
  if (store.maxProfileUrl) max.href = store.maxProfileUrl;
  else {
    max.removeAttribute('target');
    max.href = '#shop-max-dialog';
    max.onclick = event => {event.preventDefault(); openMaxDialog();};
  }
}
const maxButton = $('#shop-max-contact');
const maxDialog = $('#shop-max-dialog');
const maxNumber = $('#shop-max-number');
const copyStatus = $('#shop-copy-status');
const maxOpenBtn = $('.shop-contact-actions a');
const helpTelegram = $('.shop-help-actions a');
if (helpTelegram && store.telegramUrl) helpTelegram.href = store.telegramUrl;
let maxTrigger = null;
if (maxNumber) maxNumber.value = store.maxPhone || maxNumber.value;
if (maxOpenBtn && store.maxWebUrl) maxOpenBtn.href = store.maxWebUrl;

function openMaxDialog() {
  maxTrigger = document.activeElement;
  if (!maxDialog) return;
  copyStatus.textContent = '';
  maxDialog.showModal();
  $('#shop-max-close').focus({ preventScroll: true });
}
maxButton?.addEventListener('click', openMaxDialog);
$('#shop-max-close')?.addEventListener('click', () => maxDialog.close());
maxDialog?.addEventListener('close', () => (maxTrigger?.isConnected ? maxTrigger : maxButton)?.focus({ preventScroll: true }));
maxDialog?.addEventListener('click', e => {
  if (e.target === maxDialog) {
    const r = maxDialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) maxDialog.close();
  }
});
$('#shop-max-copy')?.addEventListener('click', async () => {
  let copied = false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(maxNumber.value);
      copied = true;
    }
  } catch {}
  if (!copied) {
    maxNumber.focus({ preventScroll: true });
    maxNumber.select();
    maxNumber.setSelectionRange(0, maxNumber.value.length);
    try { copied = document.execCommand('copy'); } catch {}
  }
  copyStatus.textContent = copied ? 'Номер скопирован' : 'Номер выделен. Скопируйте его вручную.';
});

if (priceNotice) $('#shop-list').after(makePriceNotice());
renderFilters();
renderProducts();
window.agOpenProduct=id=>{const p=products.find(item=>item.id===id);if(!p)return;const trigger=document.querySelector('#product-'+CSS.escape(id)+' button');if(dialog.open)dialog.close();openProduct(p,trigger||$('#search-toggle'));};
const initialProduct=new URLSearchParams(location.search).get('product');if(initialProduct){requestAnimationFrame(()=>{window.agOpenProduct(initialProduct);const u=new URL(location.href);u.searchParams.delete('product');history.replaceState(null,'',u.href);});}
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('../sw.js',{updateViaCache:'none'}).catch(() => {});
}
})();
