/* 仅在主持人主动备场、全部文件通过核验后才安装。此站点目录中的静态资源优先读已核对的副本。 */
'use strict';
const here=new URL('./',self.location.href);
const revision=new URL(self.location.href).searchParams.get('v');
const bucket='814-stage-'+here.pathname+'-'+revision;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request, u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==here.origin||!u.pathname.startsWith(here.pathname)||req.cache==='no-store')return;
 if(u.pathname===here.pathname)u.pathname+='index.html';
 const code=/\.(html|js|css)$/i.test(u.pathname);
 u.search='';u.hash='';
 e.respondWith((async()=>{
  let c=null,hit;try{c=await caches.open(bucket);hit=await c.match(u.href)}catch{}
  if(code){
   /* 代码文件在线时永远取最新（协商缓存），离线才回退已核验副本，避免旧版被缓存锁死。 */
   try{
    const fresh=await fetch(req,{cache:'no-cache'});
    if(fresh&&fresh.ok){if(c&&fresh.type==='basic')c.put(u.href,fresh.clone()).catch(()=>{});return fresh}
    if(hit)return hit;
    return fresh;
   }catch(err){if(hit)return hit;throw err}
  }
  if(!hit)return fetch(req);
  const range=req.headers.get('range');
  if(!range)return hit;
  const m=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!m)return hit;
  const file=await hit.blob(),size=file.size;
  const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
  if(start>end||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(file.slice(start,end+1,file.type),{status:206,headers:{
   'Content-Type':file.type,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes',
   'Content-Range':'bytes '+start+'-'+end+'/'+size
  }});
 })())
});