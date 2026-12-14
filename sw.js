// Multiple GitHub Pages projects can share one origin.
const cachePrefix='arena-guide@'+self.registration.scope+'#';
const CACHE=cachePrefix+'6.15.15';
const CORE=["./assets/styles/dialogs.css?v=6.15.15","./assets/images/messenger-max.webp","./assets/images/messenger-telegram.webp","./assets/settings/reviews.js?v=6.15.15","./assets/scripts/review-preview.js?v=6.15.15","./assets/scripts/reviews.js?v=6.15.15","./assets/store/playstation.svg","./assets/store/xbox.svg","./assets/images/hat.svg","./assets/styles/surfaces.css?v=6.15.15","./assets/styles/catalog.css?v=6.15.15","./assets/styles/media-parity.css?v=6.15.15","./assets/scripts/media-parity.js?v=6.15.15","./assets/styles/media-refinement.css?v=6.15.15","./assets/scripts/media-refinement.js?v=6.15.15","./assets/scripts/hugeicons-data.js?v=6.15.15","./assets/styles/media.css?v=6.15.15","./assets/scripts/media-home.js?v=6.15.15","./assets/scripts/media-background.js?v=6.15.15","./assets/scripts/media-shaders.js?v=6.15.15","./assets/fonts/media-manrope-cyrillic.woff2","./assets/fonts/media-manrope-latin.woff2","./assets/styles/occium.css?v=6.15.15","./assets/scripts/occium.js?v=6.15.15","./assets/fonts/manrope-cyrillic-wght-normal.woff2","./assets/fonts/manrope-latin-wght-normal.woff2","./assets/fonts/montserrat-cyrillic-wght-normal.woff2","./assets/fonts/montserrat-latin-wght-normal.woff2","./", "./index.html", "./assets/data/content.js?v=6.15.15", "./assets/styles/base.css?v=6.15.15", "./assets/styles/interactive.css?v=6.15.15", "./assets/styles/snow.css?v=6.15.15", "./assets/styles/header-clean.css?v=6.15.15", "./assets/scripts/snow.js?v=6.15.15", "./assets/scripts/compat.js?v=6.15.15", "./assets/scripts/app.js?v=6.15.15", "./assets/scripts/interactive.js?v=6.15.15", "./assets/scripts/views.js?v=6.15.15", "./manifest.webmanifest", "./assets/images/brand.svg", "./assets/images/author-alexandr.jpg", "./assets/images/icon-192.png", "./assets/images/icon-512.png", "./assets/images/guide/image-02.webp", "./assets/images/guide/image-03.webp", "./assets/images/guide/image-04.webp", "./assets/images/guide/image-05.webp", "./assets/images/guide/image-06.webp", "./assets/images/guide/image-07.webp", "./assets/images/guide/image-08.webp", "./assets/images/guide/image-09.webp", "./assets/images/guide/image-10.webp", "./assets/images/guide/image-11.webp", "./assets/images/guide/image-12.webp", "./assets/images/guide/image-13.webp", "./assets/images/guide/image-14.webp", "./assets/images/guide/image-15.webp", "./assets/images/guide/image-16.webp", "./assets/images/guide/image-17.webp", "./assets/images/guide/image-18.webp", "./assets/data/review-preview.json?v=6.15.15", "./products.html", "./products/", "./products/index.html", "./assets/styles/polish.css?v=6.15.15", "./assets/scripts/polish.js?v=6.15.15", "./assets/store/chatgpt-credits-wide.webp", "./assets/store/chatgpt-credits-landscape.webp", "./assets/store/gta6-placeholder.svg", "./assets/store/gta6-cover.webp", "./assets/styles/shop.css?v=6.15.15", "./assets/settings/products.js?v=6.15.15", "./assets/scripts/shop.js?v=6.15.15", "./assets/scripts/site-config.js", "./assets/images/messenger-telegram.webp?v=6.15.15", "./assets/images/messenger-max.webp?v=6.15.15", "./assets/store/claude.svg", "./assets/store/chatgpt.svg", "./assets/store/chatgpt-credits.webp", "./assets/styles/support.css?v=6.15.15", "./assets/scripts/support.js?v=6.15.15", "./assets/scripts/global-search.js?v=6.15.15", "./assets/data/guide-search-index.js?v=6.15.15"];
const files=new Set(CORE.map(path=>new URL(path,self.registration.scope).pathname));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE.map(path=>new Request(path,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith(cachePrefix)&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||!url.href.startsWith(self.registration.scope)||request.headers.has('range'))return;
  const navigation=request.mode==='navigate';
  if(!navigation&&!files.has(url.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    let response;
    try{
      response=await fetch(request,{cache:'no-cache'});
    }catch(error){
      const saved=await cache.match(request,{ignoreSearch:true});
      if(saved)return saved;
      if(navigation){
        const path=url.pathname.slice(new URL(self.registration.scope).pathname.length);
        const page=path.startsWith('products/')||path==='products'||path==='products.html'?'./products/index.html':'./index.html';
        return await cache.match(page)||Response.error();
      }
      throw error;
    }
    if(response.ok&&files.has(url.pathname)){
      // Replace the canonical entry so offline mode also gets the latest response.
      const key=CORE.find(path=>new URL(path,self.registration.scope).pathname===url.pathname);
      try{await cache.put(key,response.clone())}catch{}
    }
    return response;
  })());
});
