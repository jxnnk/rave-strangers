/* Rave Strangers service worker: makes the web app installable and opens the shell offline.
   Network first for our own files (so new versions arrive right away), cache as fallback.
   Requests to Supabase, map tiles and other hosts are never cached. */
var CACHE='rs-shell-v68';
var SHELL=['./','./index.html','./app.js','./style.css','./vendor/supabase.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon.svg','./fonts/Anton-Regular.ttf','./fonts/SpaceGrotesk-Regular.ttf','./fonts/SpaceGrotesk-Bold.ttf'];
/* GitHub Pages lässt den Browser Dateien 10 Minuten zwischenspeichern. Damit ein Update sofort ankommt,
   holen wir unsere Dateien am Browser-Cache vorbei (no-cache = kurz beim Server nachfragen, meist nur „304 unverändert“). */
function fresh(req){ return req.mode==='navigate'?new Request(req.url,{cache:'no-cache',credentials:'same-origin'}):new Request(req,{cache:'no-cache'}); }
self.addEventListener('install',function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL.map(function(p){ return new Request(p,{cache:'reload'}); })); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate',function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin) return;
  e.respondWith(fetch(fresh(e.request)).then(function(r){
    if(r&&r.ok){ var copy=r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request,copy); }); }
    return r;
  }).catch(function(){ return caches.match(e.request).then(function(m){ return m||caches.match('./index.html'); }); }));
});
// Tipp auf Chat-Benachrichtigung: offenes Fenster nach vorne holen und den Chat öffnen
self.addEventListener('notificationclick',function(e){ e.notification.close(); var h=(e.notification.data&&e.notification.data.url)||''; if(!/^#chat-\d+$/.test(h)) h='';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){ for(var i=0;i<cs.length;i++){ if('focus' in cs[i]){ cs[i].postMessage({rsOpen:h}); return cs[i].focus(); } } return self.clients.openWindow('./'+h); })); });
