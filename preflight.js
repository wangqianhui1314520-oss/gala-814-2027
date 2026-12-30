/* 现场预检：本地文件直接解码，网页按版本完整下载校验，媒体播放优先使用已验证的 Blob。 */
(()=>{
'use strict';
const inv=Inventory814,base=new URL('./',location.href),disk=base.protocol==='file:';
const groupName={show:'节目点播',game:'传花视频',other:'画面与音效',app:'网页文件'};
const types={mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',mp4:'video/mp4',ttf:'font/ttf',jpg:'image/jpeg',svg:'image/svg+xml',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8'};
const ext=k=>k.split('.').pop(),url=k=>new URL(k,base).href;
const all=Object.keys(inv.assets).filter(k=>!disk||inv.assets[k].group!=='app');
const group=k=>inv.assets[k]?.group||'app';
if(!disk)all.push('inventory.js');
const states=new Map(),memory=new Map(),pending=new Map();
const name='814-stage-'+base.pathname+'-'+inv.rev;
let running=false,runId=0,started=false,launchable=false,storage=false,task='',cachePromise,renderTimer,completedAt='';
const controllers=new Set();
const errors=()=>all.filter(k=>states.get(k)?.error);
const done=()=>all.filter(k=>states.get(k)?.ok);
const ok=()=>started&&!running&&done().length===all.length;
const volume=k=>inv.assets[k]?.bytes||0;
const bytes=all.reduce((n,k)=>n+volume(k),0);
const short=k=>{
 const act=Program814.acts.find(a=>a.src===k);
 if(act)return act.name;
 const vid=/^films\/(\d+)\.mp4/.exec(k);
 if(vid){const id=Adventures.filmIds.find(id=>Adventures.book[id].film===Number(vid[1]));return Adventures.book[id]?.title||k}
 return ({'acts/bleat.wav':'停鼓羊叫','acts/cover.jpg':'小品封面','acts/court.jpg':'公堂背景','序曲.m4a':'开场序曲'})[k]||k
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function cache(){
 if(disk||!window.caches)return null;
 if(!cachePromise)cachePromise=caches.open(name).catch(()=>null);
 return await cachePromise
}
async function hashed(blob){
 const bytes=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
async function validate(k,b,hash){
 const meta=inv.assets[k];
 if(!b?.size||meta&&b.size!==meta.bytes)throw Error('文件长度不符');
 if(meta&&hash&&crypto.subtle&&await hashed(b)!==meta.hash)throw Error('版本不一致');
 if(k==='inventory.js'&&!(await b.text()).includes('"rev":"'+inv.rev+'"'))throw Error('资源清单已更新，请刷新页面');
 return b
}
async function cached(k,hash=false){
 const inRam=memory.get(k);
 if(inRam)return validate(k,inRam,hash);
 const c=await cache();if(!c)return null;
 try{
  const response=await c.match(url(k));if(!response)return null;
  const b=await validate(k,await response.blob(),hash);
  if(!hash&&response.headers.get('X-814-Checked')!==inv.rev)return null;
  return b
 }catch{await c.delete(url(k)).catch(()=>{});return null}
}
async function fetchFull(k,run){
 const c=new AbortController(); controllers.add(c);
 let deadline;function touch(){clearTimeout(deadline);deadline=setTimeout(()=>c.abort(),90000)}
 touch();
 try{
  const res=await fetch(url(k),{signal:c.signal,cache:'no-store',mode:'same-origin',credentials:'same-origin'});
  if(!res.ok||res.status===206)throw Error('未完整下载 · '+res.status);
  let b;
  if(res.body?.getReader){
   const reader=res.body.getReader(),chunks=[];let received=0;
   while(true){
    const {value,done}=await reader.read();if(done)break;
    touch();chunks.push(value);received+=value.byteLength;
    if(run===runId){states.set(k,{received});paintLater()}
   }
   b=new Blob(chunks,{type:types[ext(k)]})
  }else{
   const raw=await res.blob();b=raw.slice(0,raw.size,types[ext(k)])
  }
  return await validate(k,b,true)
 }finally{clearTimeout(deadline);controllers.delete(c)}
}
async function save(k,b){
 const c=await cache();
 if(c){
  try{await c.put(url(k),new Response(b,{headers:{'Content-Type':types[ext(k)],'Content-Length':String(b.size),'Accept-Ranges':'bytes','X-814-Checked':inv.rev}}));
   memory.delete(k);return
  }catch{}
 }
 memory.set(k,b);storage=false
}
async function probe(k,b){
 const m=inv.assets[k];
 if(!m||m.group==='app')return;
 const src=b?URL.createObjectURL(b):url(k);
 try{
  if(ext(k)==='ttf'){
   if(!b){const fonts=await document.fonts.load('40px brush','灯火迎新');if(!fonts.length)throw Error('字体未就绪');return}
   await new FontFace('StageCheck',await b.arrayBuffer()).load();return
  }
  await new Promise((resolve,reject)=>{
   const isVideo=ext(k)==='mp4',isAV=!!m.duration;
   const a=isAV?document.createElement(isVideo?'video':'audio'):new Image();
   let finished=false,tail=false;
   const timer=setTimeout(()=>finish('读取超时'),16000);
   function finish(message){
    if(finished)return;finished=true;clearTimeout(timer);
    a.onerror=a.onloadedmetadata=a.onloadeddata=a.onseeked=a.onload=a.oncanplay=null;
    if(isAV){a.pause();a.removeAttribute('src');a.load()}
    if(message)reject(Error(message));else resolve()
   }
   a.onerror=()=>finish('未找到或格式不支持');
   if(!isAV){a.onload=()=>finish(a.naturalWidth?'':'图片损坏');a.src=src;return}
   a.preload='auto';a.playsInline=true;a.muted=true;
   a.onloadedmetadata=()=>{
    if(!Number.isFinite(a.duration)||Math.abs(a.duration-m.duration)>.32)finish('时长不符')
   };
   a.onloadeddata=()=>{
    if(isVideo&&!a.videoWidth)return finish('首帧无效');
    if(!disk||a.duration<2)return finish();
    if(!tail){tail=true;try{a.currentTime=Math.max(.05,a.duration-.24)}catch{finish('片尾读取失败')}}
   };
   a.onseeked=()=>{if(tail)finish()};
   a.src=src;a.load()
  })
 }finally{if(b)URL.revokeObjectURL(src)}
}
async function one(k,run){
 let b=await cached(k,true);
 if(!disk&&!b)b=await fetchFull(k,run);
 if(run!==runId)return;
 try{await probe(k,b)}catch(e){memory.delete(k);const c=await cache();if(c)await c.delete(url(k)).catch(()=>{});throw e}
 if(!disk&&b&&run===runId)await save(k,b)
}
async function enableOffline(){
 if(disk)return true;
 if(!storage||memory.size||!navigator.serviceWorker||!window.isSecureContext)return false;
 try{
  const file=url('prep-worker.js')+'?v='+inv.rev;
  if(navigator.serviceWorker.controller?.scriptURL===file)return true;
  await navigator.serviceWorker.register(file,{scope:base.href,updateViaCache:'none'});
  const old=Date.now();
  while(Date.now()-old<6000){
   if(navigator.serviceWorker.controller?.scriptURL===file)return true;
   await new Promise(r=>setTimeout(r,120))
  }
 }catch{}
 return false
}

function progress(){
 const n=done().length,received=all.reduce((sum,k)=>sum+(states.get(k)?.ok?volume(k):states.get(k)?.received||0),0);
 const pct=ok()?100:Math.min(99,Math.floor(100*(disk?n/all.length:received/bytes)));
 return {n,received,pct}
}
const mb=x=>(x/1000000).toFixed(1)+' MB';
const qs=s=>document.querySelector(s);
function paintLater(){if(!renderTimer)renderTimer=setTimeout(()=>{renderTimer=0;paint()},110)}
function paint(){
 const {n,received,pct}=progress(),fail=errors(),ready=ok();
 const shortText=ready?'已就绪':running?'备场 '+pct+'%':fail.length?'需重试':started?'继续备场':'一键备场';
 for(const el of document.querySelectorAll('[data-preflight]')){
  el.dataset.ready=ready?'done':fail.length?'error':running?'busy':'idle';
  el.querySelector('span').textContent=shortText;
  el.setAttribute('aria-label',shortText+' · 查看素材检查')
 }
 const panel=qs('#prep814');if(!panel)return;
 const get=q=>panel.querySelector(q);
 get('.pfPct').textContent=pct+'%';get('.pfBar i').style.width=pct+'%';
 get('.pfBar').setAttribute('aria-valuenow',pct);
 get('.pfSize').textContent=disk?n+' / '+all.length+' 项':mb(received)+' / '+mb(bytes);
 get('.pfMode').textContent=disk?'本机离线版':ready?(launchable?'网页离线包已保存':memory.size?'仅本次打开有效':'素材已缓存'):'网页版 · 完整备场';
 get('.pfHeading').textContent=ready?'素材已就绪':running?(disk?'正在检查本机素材':'正在下载并校验'):fail.length?fail.length+' 项需要重试':started?'已暂停备场':'开始前检查';
 get('.pfSummary').textContent=ready?(disk?'本地音视频已试读。接好投影和音箱，再试播一场。':launchable?'同一浏览器、同一网址已可断网重开。演出前请再试播。':memory.size?'请保持这个窗口打开。建议使用本地离线版。':'请保持本页打开。离线重开请使用本地离线版。'):
 running?(task?'正在检查 · '+task:'正在启用离线打开…'):fail.length?'只需重试未完成的项目，已通过的素材会保留。':'可以关闭面板，检查会在后台继续。';
 get('.pfSummary').title=task;
 get('.pfDetail').textContent=ready?'完成于 '+completedAt+' · 已检查 '+n+' 项':disk?'检查音视频及图片，文件保留在本机。':'保持网络连接和页面打开，将下载约 '+mb(bytes)+'。';
 for(const el of panel.querySelectorAll('[data-pf-group]')){
  const members=all.filter(k=>group(k)===el.dataset.pfGroup),cnt=members.filter(k=>states.get(k)?.ok).length;
  el.querySelector('b').textContent=cnt+' / '+members.length;
  el.classList.toggle('good',cnt===members.length)
 }
 const status=fail.map(k=>`<li><b>${esc(short(k))}</b> · ${esc(states.get(k).error)} <small>${esc(k)}</small></li>`).join('');
 if(get('.pfErrors').innerHTML!==status)get('.pfErrors').innerHTML=status;
 get('.pfErrors').hidden=!fail.length;
 get('[data-pf-run]').textContent=running?'暂停备场':ready?'重新检查':fail.length?'重试未完成项':'继续备场';
 get('[data-pf-exit]').textContent=running?'后台继续':'返回晚会'
}
async function prepare(){
 if(running){
  runId++;running=false;task='';
  controllers.forEach(c=>c.abort());paint();return
 }
 if(ok())states.clear();
 started=true;running=true;launchable=false;const run=++runId;
 const queue=all.filter(k=>!states.get(k)?.ok).sort((x,y)=>['show','game','other','app'].indexOf(group(x))-['show','game','other','app'].indexOf(group(y)));
 for(const k of queue)states.delete(k);
 paint();
 storage=disk||!!(await cache());
 async function lane(){
  while(queue.length&&run===runId){
   const k=queue.shift();task=short(k);
   const promise=one(k,run);pending.set(k,promise);
   try{await promise;if(run===runId){states.set(k,{ok:true})}}
   catch(e){if(run===runId)states.set(k,{error:e.name==='AbortError'?'网络超时':e.message||'读取失败'})}
   finally{if(pending.get(k)===promise)pending.delete(k);paintLater()}
  }
 }
 await Promise.all([lane(),lane()]);
 if(run!==runId)return;
 task='';paint();
 if(!errors().length)launchable=await enableOffline();
 if(run!==runId)return;
 running=false;completedAt=new Date().toLocaleTimeString('zh-CN',{hour12:false,hour:'2-digit',minute:'2-digit'});paint()
}
function panel(open){
 open('一键备场',`<section id="prep814">
  <div class="pfTile"><div><span class="pfMode"></span><h3 class="pfHeading"></h3></div><b class="pfPct"></b></div>
  <div class="pfBar" role="progressbar" aria-label="备场进度" aria-valuemin="0" aria-valuemax="100"><i></i></div>
  <div class="pfLine"><span class="pfSummary"></span><span class="pfSize"></span></div>
  <div class="pfGroups">${Object.entries(groupName).filter(([k])=>!disk||k!=='app').map(([k,title])=>`<div data-pf-group="${k}"><span>${title}</span><b></b></div>`).join('')}</div>
  <p class="pfDetail" role="status"></p><ul class="pfErrors" hidden></ul>
  <div class="dialogActions"><button data-pf-run class="alt"></button><button data-pf-exit data-do="close" class="action"></button></div>
 </section>`,'prep814');
 qs('[data-pf-run]').onclick=prepare;
 if(!started)prepare();else paint()
}
function load(a,k,ready){
 let destroyed=false,object='',fallback=null;
 const attach=b=>{
  if(destroyed)return;
  if(b){
   object=URL.createObjectURL(b);
   fallback=e=>{
    if(destroyed)return;
    e.stopImmediatePropagation();
    URL.revokeObjectURL(object);object='';
    a.src=url(k);ready?.()
   };
   a.addEventListener('error',fallback,{capture:true,once:true})
  }
  a.src=object||url(k);ready?.()
 };
 if(disk||!inv.assets[k])attach(null);
 else (async()=>{
   const wait=pending.get(k);if(wait)await wait.catch(()=>{});
   return await cached(k)
 })().then(attach,()=>attach(null));
 return ()=>{destroyed=true;if(fallback)a.removeEventListener('error',fallback,true);if(object)URL.revokeObjectURL(object)}
}
function markFailure(k){
 if(states.get(k)?.ok){states.set(k,{error:'播放读取失败'});paint()}
}
window.Prep814={panel,load,paint,prepare,markFailure,ready:ok,local:disk,state:()=>({running,failed:errors(),checked:done().length,total:all.length,ready:ok(),launchable,memory:memory.size})};
})();