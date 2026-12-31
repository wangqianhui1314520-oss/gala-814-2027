/* 只由主持窗口发声。节目时间与素材时间独立；文件播完从不自动切换节目。 */
(()=>{
'use strict';
let current=null,next=null,shadow=null,levels=.75;
const asset=p=>p.part===3?null:Program814.get(p.items[p.idx]?.asset);
const cut=(t,d)=>Math.max(0,Math.min(t||0,d));
const time=n=>{const s=Math.max(0,Math.floor(n));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const label=a=>a?.mode==='video'?'视频':'音频';
function state(p){
 const id=asset(p)?.asset||'';
 if(!p.av||p.av.id!==id)p.av={...Program814.freshAV(),id};
 return p.av
}
function buttons(p){
 const a=asset(p),v=state(p);if(!a)return '';
 if(a.mode==='image'&&['plain','black'].includes(p.style))return '<div class="cueSwap"><span>布景已隐藏</span><button type="button" data-sh-do="still">显示布景</button></div>';
 if(a.mode==='image')return `<div class="cueSwap">
  <span><b>${v.court?'公堂布景':'演职员封面'}</b> · ${v.court?'保持至谢幕':'点击预览图也可换景'}</span>
  <button type="button" data-sh-do="cover">${v.court?'返回封面':'切换公堂'} ${Paint.icon('right')}</button></div>`;
 if(!a.src)return '';
 return `<div class="cueBar" aria-label="节目点播">
  <div class="cueSeek"><time data-av-now>00:00</time><input data-av-seek type="range" step="0.01" min="0" max="${a.duration}" value="${v.pos}" aria-label="节目媒体进度"><time data-av-all>${time(Math.round(a.duration))}</time></div>
  <div class="cueOps"><button type="button" data-sh-do="play" title="播放或暂停 (K)">${Paint.icon('play')}播放${label(a)}</button>
  <button type="button" data-sh-do="again" title="从头重播 (R)">${Paint.icon('turn')}重播</button>
  <button type="button" data-sh-do="stopTrack" title="停止并回到开头">停止</button>
  ${a.asset==='beat'?`<button type="button" data-sh-do="only" aria-pressed="${v.only}" title="切换原视频和仅音频">${v.only?'恢复视频':'只听原声'}</button>`:''}
  <span data-av-state role="status"></span></div>
 </div>`
}
function volume(n){
 levels=n;if(!current)return;
 const {node,a,api}=current;
 node.volume=api?.remote?0:Math.min(1,levels*a.gain);
 node.muted=!!api?.remote||!levels;
 if(current.ui)display(current)
}
function remove(c){
 if(!c)return;c.gone=true;
 const n=c.node;c.dispose?.();
 for(const key of ['playing','pause','waiting','timeupdate','ended','error','canplay','loadedmetadata','seeked','seeking'])n['on'+key]=null;
 n.pause();n.removeAttribute('src');n.load();n.remove()
}
function release(){shadow=null;remove(current);remove(next);next=current=null}
function build(a){
 const node=document.createElement(a.mode==='video'?'video':'audio');
 node.preload='auto';node.muted=true;node.playsInline=true;node.disablePictureInPicture=true;
 node.setAttribute('aria-label',a.name);node.setAttribute('tabindex','-1');
 const c={a,node,stamp:0,loading:true,serial:0,held:true};
 c.dispose=Media814.loadPackaged(node,a.src,()=>{
  c.loading=false;
  if(current===c&&c.api)apply(c)
 });
 return c
}
function warm(p,api){
 // Keep one future source only. The projection never needs an audio-only file.
 const a=p.part!==3&&p.items.slice(p.idx+1).map(r=>Program814.get(r.asset)).find(x=>x?.src&&(!api.remote||x.mode==='video'));
 if(next?.a===a)return;
 remove(next);next=null;
 if(a&&a!==current?.a&&(Prep814.local||Prep814.ready()))next=build(a)
}
function valid(c){return !!c&&c===current&&!c.gone}
function playing(c){return valid(c)&&!c.held&&c.p.mode==='live'&&c.v.phase==='playing'&&!c.api.frozen}
function display(c){
 if(!valid(c))return;
 const {v,a,node:n,root,ui}=c;
 const visible=a.mode==='video'&&!v.only&&['playing','paused','ended'].includes(v.phase)&&n.readyState>=2&&!n.error;
 root.querySelector('.actProjection')?.classList.toggle('on',visible);
 root.querySelector('.actStage')?.classList.toggle('actHeld',v.phase==='paused'||v.phase==='ended'||visible);
 if(!ui?.play)return;
 const running=v.phase==='playing'&&c.p.mode==='live';
 const pos=v.phase==='ended'?a.duration:v.pos;
 if(!c.dragging){
  ui.seek.value=String(cut(pos,a.duration));ui.seek.style.setProperty('--at',(100*pos/a.duration)+'%');
  const clock=time(v.phase==='ended'?Math.round(a.duration):pos);
  if(ui.now.textContent!==clock)ui.now.textContent=clock
 }
 const name=v.phase==='error'?'重试播放':running?'暂停':v.phase==='ended'?'再次播放':v.phase!=='idle'?'继续播放':'播放'+(v.only?'音频':label(a));
 if(ui.play.textContent.trim()!==name)ui.play.innerHTML=Paint.icon(running?'pause':'play')+name;
 const status=v.phase==='error'?'读取失败，请重试':v.phase==='ended'?'已播完 · 等待谢幕':
    running?n.readyState<3||n.seeking||n.paused?'正在缓冲':'正在播放':v.phase==='paused'||c.p.mode==='pause'?'已暂停':
    n.readyState>=2?(a.asset==='snow'?'12.84 秒 · 单次播放':'准备就绪'):'正在准备';
 const feedback=n.muted&&v.phase!=='error'&&v.phase!=='ended'?'已静音 · '+(running?'播放中':'待播放'):status;
 if(ui.status.textContent!==feedback)ui.status.textContent=feedback;
 const timing=root.querySelector('[data-sh-do=pause]');
 if(timing){const phrase=(c.p.mode==='pause'?'继续':'暂停')+(v.phase==='playing'?'演出':'计时');if(timing.textContent!==phrase)timing.textContent=phrase}
 ui.status.classList.toggle('err',v.phase==='error');
 ui.stop.disabled=v.phase==='idle'&&!v.pos;
 if(ui.only&&ui.only.getAttribute('aria-pressed')!==String(v.only)){
   ui.only.setAttribute('aria-pressed',String(v.only));ui.only.textContent=v.only?'恢复视频':'只听原声'
 }
}
function push(c,force=false){
 if(!valid(c)||c.api.remote)return;
 const {node:n,v,a,api}=c,stamp=Date.now();
 if(!c.seekingTo&&v.phase==='playing'&&n.readyState>=1&&!n.seeking&&!n.ended)v.pos=cut(n.currentTime,a.duration);
 v.stamp=stamp;v.moving=playing(c)&&!n.paused&&!n.seeking&&!n.ended&&n.readyState>=3;
 if(force||stamp-c.stamp>=240){
  c.stamp=stamp;api.patch('actClock',{...v})
 }
 display(c)
}
function seek(c,t,tol=.045){
 const n=c.node;
 if(n.readyState<1||!Number.isFinite(t))return;
 const pos=cut(t,Math.min(c.a.duration,Math.max(.01,n.duration-.03)));
 if(Math.abs(n.currentTime-pos)<=tol){c.seekingTo=false;return}
 try{n.currentTime=pos;c.seekingTo=n.seeking}catch{c.seekingTo=false}
}
function stopAtEnd(c){
 if(!valid(c))return;
 c.tail=true;const {v,node:n,api,a}=c;
 n.pause();
 if(api.remote)return;
 v.phase='ended';v.pos=a.duration;v.moving=false;
 push(c,true);api.persist()
}
function fail(c){
 if(!valid(c)||c.held||c.api.remote)return;
 const {v,api,a}=c;v.phase='error';v.moving=false;
 Prep814.markFailure(a.src);
 api.toast('未能播放《'+a.name+'》，请重试或在备场中检查文件。');
 push(c,true);api.persist()
}
function startNode(c){
 if(!playing(c)||c.loading||c.starting||!c.node.paused||c.tail)return;
 if(c.api.remote&&!c.v.moving)return;
 if(c.node.ended)return;
 const seq=c.serial;c.starting=true;
 c.node.play().then(()=>{
  if(!playing(c))c.node.pause()
 }).catch(e=>{
  if(valid(c)&&seq===c.serial&&e.name!=='AbortError'&&playing(c))fail(c)
 }).finally(()=>{c.starting=false;if(valid(c)&&seq!==c.serial&&playing(c))startNode(c)})
}
function target(c){
 const {v,a,api}=c;
 return cut(v.pos+(api.remote&&v.moving?Math.min(.55,Math.max(0,(Date.now()-v.stamp)/1000)):0),a.duration)
}
function apply(c){
 if(!valid(c))return;
 const {v,node:n,api}=c;
 const changed=v.run!==c.run;
 if(changed){c.tail=false;c.run=v.run;c.serial++}
 if(!playing(c)||api.remote&&!v.moving){
  if(!n.paused)n.pause();
  if(v.phase!=='ended'&&!c.held)seek(c,v.pos,.05);
  if(v.phase==='ended'&&n.readyState>0&&Math.abs(n.currentTime-c.a.duration)>.13)seek(c,c.a.duration);
 }else if(!c.tail){
  const t=target(c),delta=t-n.currentTime;
  if(changed||c.force||n.paused&&Math.abs(delta)>.06){seek(c,t,.015);n.playbackRate=1}
  else if(api.remote&&!n.seeking){
   if(Math.abs(delta)>.48)seek(c,t);
   const rate=Math.abs(delta)>.08?1+Math.sign(delta)*.035:1;
   if(n.playbackRate!==rate)n.playbackRate=rate
  }
  startNode(c)
 }
 c.force=false;display(c)
}

function bind(c,root){
 const get=s=>root.querySelector(s);
 const ui=c.ui={play:get('[data-sh-do=play]'),status:get('[data-av-state]'),now:get('[data-av-now]'),
   seek:get('[data-av-seek]'),stop:get('[data-sh-do=stopTrack]'),only:get('[data-sh-do=only]')};
 c.dragging=false;
 if(!ui.seek||c.api.remote)return;
 ui.seek.oninput=()=>{
   c.dragging=true;
   ui.now.textContent=time(+ui.seek.value);
   ui.seek.style.setProperty('--at',(100*Number(ui.seek.value)/c.a.duration)+'%')
 };
 ui.seek.onchange=()=>{
  if(!valid(c))return;
  c.dragging=false;const v=c.v;
  v.pos=cut(+ui.seek.value,c.a.duration-.05);v.run++;v.stamp=Date.now();
  if(v.phase!=='playing')v.phase='paused';
  apply(c);push(c,true);ui.seek.blur();c.api.persist()
 };
 ui.seek.onpointercancel=()=>{c.dragging=false;display(c)}
}
function mount(root,p,api){
 const a=asset(p),v=state(p),needs=a?.src&&(!api.remote||a.mode==='video');
 shadow=api.remote&&!needs&&a?.src?{root,v}:null;
 if(current&&(!needs||current.a!==a||current.node.error&&v.phase!=='error')){remove(current);current=null}
 if(needs){
  let fresh=false;
  if(!current){
   fresh=true;
   if(next?.a===a&&!next.node.error){current=next;next=null}else current=build(a)
  }
  const c=current,n=c.node;
  Object.assign(c,{api,p,v,root,held:api.frozen});
  volume(api.mute||api.frozen?0:api.level);
  const slot=root.querySelector('.actProjection')||root.querySelector('.sh-stage');
  if(slot)slot.append(n);
  bind(c,root);
  if(fresh){
   n.onloadedmetadata=()=>{if(valid(c)){c.force=true;apply(c)}};
   n.onplaying=()=>{if(!valid(c))return;if(!playing(c))n.pause();push(c,true);display(c)};
   n.onwaiting=()=>push(c,true);
   n.oncanplay=()=>{if(valid(c)){startNode(c);display(c)}};
   n.ontimeupdate=()=>push(c);
   n.onended=()=>{if(n.ended)stopAtEnd(c)};
   n.onseeking=()=>{c.seekingTo=true};
   n.onseeked=()=>{if(valid(c)){c.seekingTo=false;if(playing(c))startNode(c);push(c,true);display(c)}};
   n.onerror=()=>fail(c);
   if(n.error)fail(c)
  }
  apply(c)
 }
 warm(p,api)
}
function received(v){
 if(shadow&&shadow.v.id===v.id&&v.stamp>=shadow.v.stamp){
   Object.assign(shadow.v,v);
   shadow.root.querySelector('.actStage')?.classList.toggle('actHeld',v.phase==='paused'||v.phase==='ended');
   return
 }
 const c=current;
 if(!c||!c.api.remote||c.v.id!==v.id||c.held)return;
 if(v.run<c.v.run||v.run===c.v.run&&v.stamp<c.v.stamp)return;
 Object.assign(c.v,v);apply(c)
}
function hold(){
 if(!current)return;
 current.held=true;current.node.pause();push(current,true)
}
function leave(p){
 const v=p.av;
 if(v?.phase==='playing'){if(current)hold();v.phase='paused';v.moving=false}
}
function control(p,api,key){
 if(api.remote||api.frozen||!['play','again','only','stopTrack','cover'].includes(key))return false;
 const a=asset(p),v=state(p);
 if(!a)return false;
 const wasCue=p.mode==='cue';
 const started=()=>{if(wasCue&&p.mode==='live')api.autoFull?.()};
 if(a.mode==='image'&&['cover','play'].includes(key)){
  if(['plain','black'].includes(p.style)){p.style='still';api.commit();return true}
  if(p.mode==='cue'){p.mode='live';p.since=Date.now()}
  v.court=!v.court;api.commit();started();return true
 }
 if(!a.src||key==='cover')return false;
 let repaint=false;
 if(key==='only'){
  if(a.asset!=='beat')return false;
  v.only=!v.only;
 }else if(key==='stopTrack'){
  v.phase='idle';v.pos=0;v.run++;v.moving=false
 }else if(key==='play'&&v.phase==='playing'&&p.mode==='live'){
  if(current)push(current,true);
  v.phase='paused';v.moving=false
 }else{
  if(p.mode!=='live'){p.mode='live';p.since=Date.now();repaint=true}
  if(key==='again'||v.phase==='ended'||v.phase==='error'){
   if(v.phase==='error')repaint=true;
   v.pos=0;v.run++
  }
  v.phase='playing';v.stamp=Date.now()
 }
 if(repaint||!current)api.commit();
 else {apply(current);push(current,true);api.persist()}
 started();return true
}
function tick(){if(current&&!current.api.remote&&current.v.phase==='playing')push(current)}
window.Cue814={state,buttons,asset,control,volume,tick,mount,hold,leave,release,received};
})();