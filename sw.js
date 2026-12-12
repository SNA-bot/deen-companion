const V='deen-v1',CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','adhan.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='deen-data').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
async function ranged(r,res){const b=await res.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(r.headers.get('range'));const s=+m[1]||0,e=m[2]?+m[2]:b.byteLength-1;
 return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+s+'-'+e+'/'+b.byteLength,'Content-Length':e-s+1}})}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 if(!(u.origin===location.origin||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'))return;
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(u.href);
  if(r.headers.has('range'))return hit?ranged(r,hit):fetch(r);
  const net=fetch(r).then(res=>{if(res.status===200)c.put(u.href,res.clone());return res}).catch(()=>hit||c.match('./'));
  return hit||net})())});
