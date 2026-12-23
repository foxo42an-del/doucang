// 狐狸豆仓独立版：没网也能开；图从手机里取
const V='fox-v2',SHELL=['./','manifest.json','icon.png'];
let dbp;const open=()=>dbp||=new Promise((a,b)=>{const r=indexedDB.open('foxstand',1);r.onupgradeneeded=()=>{r.result.createObjectStore('doc');r.result.createObjectStore('blob')};r.onsuccess=()=>a(r.result);r.onerror=()=>{dbp=null;b(r.error)}});
const get=async id=>{const d=await open();return new Promise((a,b)=>{const r=d.transaction('blob').objectStore('blob').get(id);r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)})};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 const m=u.origin===location.origin&&u.pathname.match(/\/_blob\/([^/]+)$/);
 if(m){e.respondWith(get(decodeURIComponent(m[1])).catch(()=>{dbp=null;return get(decodeURIComponent(m[1]))}).then(v=>v?new Response(v.buf,{headers:{'Content-Type':v.type,'Cache-Control':'max-age=31536000'}}):new Response('',{status:404})));return}
 const keep=r=>{if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(q.mode==='navigate'?'./':q,c)))}return r};
 if(q.mode==='navigate'&&!/\/(index\.html)?$/.test(u.pathname))return;
 if(q.mode==='navigate'){e.respondWith(Promise.race([fetch(q).then(keep),new Promise((a,b)=>setTimeout(b,4000))]).catch(()=>caches.match('./').then(r=>r||fetch(q))));return}
 if(u.origin===location.origin||/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname)&&u.hostname.startsWith('fonts.'))e.respondWith(caches.match(q).then(r=>r||fetch(q).then(keep)))});
