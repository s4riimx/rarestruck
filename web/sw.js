const V='rs-1',G=location.hostname==='localhost'?'http://localhost:8131/':'https://s4riimx.github.io/rarestruck/';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await clients.claim()})()));
const put=async(q,r)=>{if(r.ok&&r.status===200){const c=await caches.open(V);await c.put(q,r.clone())}return r};
// keep only the files that the newest page uses
const tidy=async t=>{const c=await caches.open(V),g=(t.match(/game\.[0-9a-f]{8}\.js/)||[])[0];if(!g)return;const j=await c.match(g);if(!j)return;const s=t+await j.text();for(const q of await c.keys()){const n=q.url.split('/').pop();if(/^[a-z]+\.[0-9a-f]{8}\./.test(n)&&!s.includes(n))await c.delete(q)}};
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin&&!u.href.startsWith(G))return;
  if(q.mode==='navigate')return e.respondWith((async()=>{
    const c=await caches.open(V),old=await c.match('./');
    try{
      const net=fetch('./',{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put('./',r.clone());return r});net.catch(()=>{});
      const r=await(old?Promise.race([net,new Promise((_,n)=>setTimeout(n,3500))]):net);if(!r.ok&&old)return old;
      e.waitUntil(r.clone().text().then(tidy).catch(()=>{}));return r;
    }catch(x){return old||Response.error()}
  })());
  if(/\/[a-z]+\.[0-9a-f]{8}\.[a-z]+$/.test(u.pathname))return e.respondWith(caches.match(q).then(r=>r||fetch(q).then(x=>put(q,x))));
  e.respondWith(fetch(q).then(x=>put(q,x)).catch(()=>caches.match(q).then(r=>r||Response.error())));
});
