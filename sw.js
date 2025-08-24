
const CACHE = 'shesh-news-pro-v1';
const ASSETS = [
  './','./index.html','./news.html','./assets/css/styles.css',
  './assets/js/app.js','./assets/js/config.js','./assets/js/detail.js',
  './assets/img/placeholder.jpg','./assets/img/icon-192.png','./assets/img/icon-512.png',
  './data/news.json'
];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e=>{
  const url = new URL(e.request.url);
  if(url.pathname.endsWith('/data/news.json')){
    e.respondWith(
      caches.open(CACHE).then(async c=>{
        const cached = await c.match(e.request);
        const net = fetch(e.request).then(res=>{ if(res.ok) c.put(e.request,res.clone()); return res; }).catch(()=>cached);
        return cached || net;
      })
    );
  } else {
    e.respondWith(caches.match(e.request).then(res=> res || fetch(e.request)));
  }
});
