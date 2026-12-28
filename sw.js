const CACHE='gym-tracker-v1';
const PAGE='./index.html';

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.add(new Request(PAGE,{cache:'reload'}))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});

// Πρώτα δίκτυο (για να έρχονται οι ενημερώσεις), αλλιώς το αποθηκευμένο αντίγραφο.
// Με αδύναμο σήμα δεν περιμένει πάνω από 3 δευτερόλεπτα.
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{
    if(!r.ok)throw new Error(r.status);
    const c=await caches.open(CACHE);await c.put(PAGE,r.clone());
    return r;
  });
  e.waitUntil(net.catch(()=>{}));
  const slow=new Promise((_,no)=>setTimeout(no,3000));
  e.respondWith(Promise.race([net,slow]).catch(async()=>(await caches.match(PAGE))||net));
});
