/* ケアプランツール：オフライン用（版 20261213105908）
   ツール本体のファイルだけを端末に保存する。入力した利用者のデータには一切触れない。
   ネットにつながるときは最新版を取りに行き、つながらないときは保存した版で動く。 */
const CACHE='careplan-tool-20261213105908';
const FILES=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  /* 電波が弱いときに待たされないよう、4秒で端末の版に切り替える */
  e.respondWith((async()=>{
    try{const res=await Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,4000))]);
      if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}
    catch(err){return (await caches.match(r,{ignoreSearch:true}))||(await caches.match('./index.html'))||Response.error()}
  })());
});
