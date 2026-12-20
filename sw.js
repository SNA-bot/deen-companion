const V='deen-v2',KEEP=[V,'deen-data','deen-audio'],CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','adhan.mp3'];
const FONT_CSS='https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Figtree:wght@400;600;700&display=swap';
// Save the Arabic/English fonts for offline use: the stylesheet plus every font file it points to
async function cacheFonts(c){const r=await fetch(FONT_CSS,{mode:'cors'});if(!r.ok)return;const t=await r.clone().text();await c.put(FONT_CSS,r);
 const urls=[...new Set([...t.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))];
 await Promise.all(urls.map(u=>fetch(u,{mode:'cors'}).then(x=>{if(x.ok)return c.put(u,x)}).catch(()=>{})))}
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{}))).then(()=>cacheFonts(c).catch(()=>{}))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>!KEEP.includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Serve a byte range from a cached file (needed so audio can play and seek). Blob slices are lazy, so big files are fine.
async function ranged(r,res){const b=await res.blob(),m=/bytes=(\d*)-(\d*)/.exec(r.headers.get('range'));const s=+m[1]||0,e=m[2]?+m[2]:b.size-1;
 return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':b.type||res.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+s+'-'+e+'/'+b.size,'Content-Length':e-s+1}})}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 // Recitations the user saved for offline
 if(u.hostname==='cdn.islamic.network'){e.respondWith((async()=>{const a=await caches.open('deen-audio'),hit=await a.match(u.href,{ignoreVary:true});
  if(hit)return r.headers.has('range')?ranged(r,hit):hit;return fetch(r)})());return}
 if(!(u.origin===location.origin||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'))return;
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(u.href,{ignoreVary:true});
  if(r.headers.has('range'))return hit?ranged(r,hit):fetch(r);
  const net=fetch(r).then(res=>{if(res.status===200)c.put(u.href,res.clone());return res}).catch(()=>hit||c.match('./'));
  return hit||net})())});
