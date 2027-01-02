// Große Dateien (Texturen, Himmel, Bibliothek, Symbole) liegen dauerhaft auf dem Gerät und werden nur einmal geladen.
// Spielcode: Netz zuerst, damit beide immer dieselbe Fassung haben, gespeicherte Fassung als Rückfall ohne Empfang.
// Code geändert: C hochzählen. Texturen geändert: FEST hochzählen.
const C='ferieninsel-v27',FEST='ferieninsel-fest-1';
const FOTOS=['putz','bretter','holz','altholz','dachziegel','schiefer','stroh','ziegelwand','beton','rinde','palmrinde','gras','gras2','sand','pflaster','asphalt','erde','stoff','fein','marmor','fels'];
const GROSS=['tex/himmel.hdr','vendor/three.min.js','icons/icon-180.png','icons/icon-192.png','tex/titel-hoch.jpg','tex/titel-quer.jpg',...FOTOS.flatMap(n=>['tex/'+n+'.jpg','tex/'+n+'-n.jpg'])];
const CODE=['./','style.css','manifest.webmanifest',...['config','wischen','regeln','pbr','grafik','figur','gebaeude','varianten','technik','eigen','anbau','moebel','wolken','optik','ozean','leben','welt','neuland','wetter','fakten','bewegung','innen','umwelt','moebel2','baukasten','bauteile','moebel3','werke','felder','stadt','szenen','stoffbild','netz','spiele','duell','spiel'].map(n=>'js/'+n+'.js')];
// „no-cache“ fragt immer beim Server nach, sonst hält das Gerät alte Dateien bis zu 10 Minuten fest
const FRISCH={cache:'no-cache'};
const legen=async(name,liste,wie)=>{const c=await caches.open(name);for(const u of liste)if(!await c.match(u))try{const r=await fetch(u,wie);if(r.ok)await c.put(u,r)}catch(e){}};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.all([legen(C,CODE,FRISCH),legen(FEST,GROSS)]))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ferieninsel-')&&n!==C&&n!==FEST).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const fest=/\/(tex|vendor|icons)\//.test(u.pathname),name=fest?FEST:C;
 const netz=()=>fetch(e.request,fest?undefined:FRISCH).then(r=>{if(r.status===200){const k=r.clone();e.waitUntil(caches.open(name).then(c=>c.put(e.request,k)))}return r});
 e.respondWith(fest?caches.match(e.request).then(r=>r||netz()):netz().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
