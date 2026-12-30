/* 一张签，一段原片。只由主持端控制播放和发声，观众屏跟随解码时钟。 */
(()=>{
'use strict';
const D=Director814,{pad,sources}=D,{book,filmIds}=Adventures;
const {esc}=Media814, count=filmIds.length;
const file=n=>'films/'+pad(n)+'.mp4';
const poster=n=>'films/stills/'+pad(n)+'.jpg?rev=814g1';
const duration=n=>Reel814[n]?.[2]||0;
const total=g=>duration(g.video.n);
const is=g=>g.mode==='card'&&!!g.video&&book[g.id]?.film===g.video.n;
const canPlay=g=>is(g)&&!!g.at&&!g.video.ended&&!g.video.error;
const label=g=>g.video.error?'重试播放':g.video.ended?'重播':g.at?'暂停':g.step==='ready'?'播放示范':'继续播放';
function shell(g){
 const v=g.video,n=v.n,[w,h]=Reel814[n],portrait=w<h;
 const state=v.error?'error':v.ended?'ended':g.at?'playing':'waiting';
 return `<div class="reelPicture ${portrait?'upright':'wideReel'} ${state}" style="--still:url('${poster(n)}');--ratio:${w/h}">
    <div class="reelWash"></div>${portrait?'<div class="filmPerfs"></div><div class="filmPerfs end"></div>':''}
    <div class="reelFrame" data-projection></div>
    ${!g.at&&!v.ended&&!v.error?`<button type="button" data-b="pause" aria-label="${label(g)}" class="tapReel hostOnly">${Paint.icon('play')}</button>`:''}
    ${v.error?`<p class="reelError">${esc(v.error)}</p>`:''}
    ${v.ended?'<div class="holdQuestion reelDone">播放结束</div>':''}
    <div class="reelReadout hostOnly"><span data-reel-now>0.0</span> / ${total(g).toFixed(1)} 秒</div>
    <div class="reelProgress"><i></i></div>
  </div>`
}
// A manual selection draws the actual ticket; this is not a second video player.
function library(g,btn){
 const remaining=D.remaining(g);
 return `<div class="libraryIntro"><b>已播 ${g.seen.length} / ${count} 段</b><p>仅主持人可见。点击未抽的任务会翻开对应的签，不会直接播放。</p></div>
  <div class="stockShelf">${filmIds.map(id=>{
   const t=book[id],n=t.film,i=g.cards.indexOf(id),left=remaining.includes(i),seen=g.seen.includes(n);
   const status=g.done.includes(i)?'完成':g.passed.includes(i)?'稍后':seen?'已播':'';
   return btn('choose:'+i,`<div class="stockThumb"><img loading="lazy" alt="" src="${poster(n)}"><span>${pad(i+1)} 号</span>${status?`<i>${status}</i>`:''}</div><strong>${t.title}</strong><small>${t.category} · ${Math.round(duration(n))} 秒</small>`,'stockItem'+(seen?' hasPlayed':''),'',left?'':'disabled')
   }).join('')}</div>`
}
let active=null,level=.75;
function volume(value){
 level=value;
 if(!active)return;
 const a=active;
 a.node.muted=a.api.remote||!value;
 a.node.volume=a.api.remote?0:value
}
function hold(){
 const a=active;if(!a)return;
 a.held=true;a.node.pause()
}
function discard(a){
 if(!a)return;
 const v=a.node;
 if(a.frameId)v.cancelVideoFrameCallback?.(a.frameId);
 v.onended=v.ontimeupdate=v.onloadedmetadata=v.onwaiting=v.onplaying=v.oncanplay=v.onerror=null;
 v.pause();a.clean?.();v.removeAttribute('src');v.load();v.remove()
}
function stop(){
 const old=active;active=null;discard(old);
}
function create(n){
 const node=document.createElement('video');
 node.playsInline=true;node.preload='auto';node.disablePictureInPicture=true;node.muted=true;
 node.setAttribute('aria-label','晚会短片 '+pad(n));node.poster=poster(n);
 const a={node,n,held:false,starting:false,sync:0,played:false,painted:-1,preparing:true};
 a.clean=Media814.loadPackaged(node,file(n),()=>{
   a.preparing=false;
   if(a===active&&a.g){node.playbackRate=a.g.speed;play(a)}
 });
 return a
}
function seek(a,t,delta=.045){
 const node=a.node;
 if(node.readyState<1||!Number.isFinite(t)||!Media814.seekable(node,t))return;
 if(Math.abs(node.currentTime-t)>delta){
   try{node.currentTime=Math.max(0,Math.min(t,Math.max(0,node.duration-.012)))}catch{}
 }
}
function status(a,time){
 const pos=time,frac=Math.min(1,pos/total(a.g));
 const d=Math.floor(pos*10);
 if(d===a.painted)return;a.painted=d;

 a.bar.style.transform='scaleX('+frac+')';
 a.now.textContent=pos.toFixed(1);
 if(a.timer){const secs=Math.ceil(Math.max(0,total(a.g)-pos)/a.g.speed);a.timer.textContent=pad(Math.floor(secs/60))+':'+pad(secs%60)}
}
function problem(a,decode){
 if(a!==active||a.held||a.g.video.error)return;
 const g=a.g;
 if(a.api.remote){a.node.style.opacity='0';return}
 if(decode)Prep814.markFailure(file(a.n));
 g.at=0;g.zoom=false;
 g.video.error=decode?'读取失败，请重试或先做其他签':'点击播放继续';
 a.api.commit()
}
function play(a){
 if(a!==active||a.preparing||a.starting||a.held||!canPlay(a.g)||!a.node.paused)return;
 if(a.node.ended||a.tail)return;
 a.starting=true;
 a.node.play().then(()=>{if(a===active&&(!canPlay(a.g)||a.held))a.node.pause()})
  .catch(e=>{if(e.name!=='AbortError')problem(a,e.name!=='NotAllowedError')})
  .finally(()=>{a.starting=false})
}
function finish(a){
 if(a!==active||a.api.remote||a.held||!canPlay(a.g))return;
 const {g,n,api}=a;
 api.markSeen(n);
 g.video.pos=duration(n);g.video.ended=true;g.at=0;g.elapsed=duration(n)*1000;g.zoom=false;
 if(g.step==='live')g.step='bell';
 api.commit()
}
function clock(a,stamp=Date.now()){
 if(a!==active||a.held||a.g.video.error)return;
 const {node,n,g,api}=a,v=g.video;
 if(!canPlay(g)||api.remote){status(a,v.ended?duration(n):node.readyState?node.currentTime:v.pos);return}
 if(node.readyState<1)return;
 const t=node.currentTime;
 if(node.ended)return finish(a);
 v.pos=t;v.clock=stamp;g.elapsed=t*1000;g.at=stamp;
 status(a,t);
 if(stamp-a.sync>290){
   a.sync=stamp;api.patch('reelClock',{n,t,stamp,serial:v.serial,run:!node.paused&&node.readyState>=3&&!node.seeking})
 }
}
function received(data){
 const a=active;
 if(!a||!a.api.remote||a.held||data?.n!==a.n||!canPlay(a.g))return;
 const g=a.g,v=g.video;
 if(v.serial!==data.serial||a.node.ended||a.tail)return;
 v.pos=data.t;v.clock=data.stamp;
 if(!data.run){
   a.node.pause();seek(a,data.t,.125);return
 }
 const offset=timelinePos(a,Date.now());
 if(!a.node.seeking){
   const drift=offset-a.node.currentTime;
   if(Math.abs(drift)>.48)seek(a,offset);
   const rate=g.speed*(Math.abs(drift)<.085?1:1+.035*Math.sign(drift));
   if(a.node.playbackRate!==rate)a.node.playbackRate=rate;
 }
 play(a)
}
function timelinePos(a,now){
 const {g,n,api}=a,v=g.video;
 if(!api.remote||!canPlay(g)||!v.clock)return v.pos;
 let pos=v.pos+Math.min(.66,Math.max(0,(now-v.clock)/1000))*g.speed;
 return Math.min(pos,duration(n))
}
function mount(root,g,api){
 const v=g.video,n=v.n,host=root.querySelector('[data-projection]');
 if(!host)return;
 if(active?.n!==n||active?.node.error&&!v.error)stop();
 if(!active)active=create(n);
 const a=active,node=a.node;
 if(a.serial!==v.serial){
   a.serial=v.serial;a.tail=false;a.sync=0;
   if(node.readyState>=1&&node.currentTime>0)seek(a,0,.001)
 }
 if(v.ended)a.tail=true;
 Object.assign(a,{g,api,held:api.frozen,bar:root.querySelector('.reelProgress i'),now:root.querySelector('[data-reel-now]'),
   timer:root.querySelector('[data-clock]'),painted:-1});
 host.appendChild(node);volume(api.mute||api.frozen?0:api.level);
 node.playbackRate=g.speed;
 node.onloadedmetadata=()=>{if(active===a)seek(a,timelinePos(a,Date.now()),.015)};
 const buffering=flag=>host.classList?.toggle('reelPending',flag&&!v.error);
 buffering(a.preparing||node.readyState<2);
 node.onwaiting=()=>buffering(true);
 node.oncanplay=node.onplaying=()=>buffering(false);
 node.onerror=()=>{if(!node.src?.startsWith('blob:')){buffering(false);problem(a,true)}};
 node.onended=()=>{if(a.node.ended){a.tail=true;finish(a)}};
 node.ontimeupdate=()=>clock(a);
 if(!a.tail||v.ended&&Math.abs(node.currentTime-duration(n))>.15)seek(a,timelinePos(a,Date.now()),.045);
 status(a,v.pos);
 if(canPlay(g)&&!api.frozen){
   if(!api.remote)api.quiet();
   play(a)
 }else node.pause()
}
function tick(){if(active)clock(active)}
function toggle(g,api,restart=false){
 const v=g.video;
 if(!restart&&g.at){
   if(active?.g===g&&active.node.readyState&&!active.node.seeking)v.pos=active.node.currentTime;
   g.elapsed=v.pos*1000;g.at=0;
 }else{
   if(restart||v.ended||v.error){
     g.video=D.newVideo(sources[g.id]?.[0]||v.n);g.elapsed=0;g.answer=false;g.step='demo'
   }
   if(g.step==='ready'||restart||v.ended)g.zoom=true;
   g.step='demo';
   g.video.clock=g.at=Date.now()
 }
 api.commit()
}
window.Films={count,is,label,shell,library,mount,tick,received,volume,hold,stop,toggle};
})();
