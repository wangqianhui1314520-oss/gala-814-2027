/* 814 放映台。视频以本机解码时钟为准，投影只追帧、不发声。 */
(()=>{
'use strict';
const D=Director814,{pad,sources,followAlong}=D,{book,filmIds}=Adventures;
const {esc}=Media814;
const gates={3:7,5:5.45}, stock=Object.keys(sources);
const cues={
 1:['先听口令，肩膀跟着左右闪。','第一段学招式，第二段看你能不能踩上拍。'],
 2:['慢慢来，马上开玩','传花的道具准备好了吗？'],
 3:['别看帽子，看手！','你觉得后面还藏着几个人？'],
 4:['三色亮幕','下一束光，留给舞台上的你。'],
 5:['周一早读，没睡醒……','下一拍就是周五放学！'],
 6:['跟住中间的手，举起、换边、收步。','再来一遍，让整间教室都动起来。'],
 7:['摊手，停顿，再收手。','给你十秒，介绍一下我们 814。'],
 8:['同一句话，换三种声线。','试试这句：老师，今天没作业吧？'],
 9:['跟着抬手，再变一张惊讶脸。','手要踩准点，脸要比手更有戏。'],
 10:['认真听课，一秒切到舞台。','上一秒还在听课，下一秒怎么就上台了？'],
 11:['坐着摆摆手，轻轻侧过身。','最后一拍定住！把花交给第一位同学。'],
 12:['听倒数，侧身、挥手，举手定格！','一起喊：八、一、四！'],
 13:['空手握车把，轻轻转动方向。','车已到站！下一轮只用耳朵听。'],
 14:['手臂左右摆，抬起手肘。','全班再接一次拍子。'],
 15:['跟着黑衣人，把闪身放回节拍。','肩膀左右，最后一拍收招！'],
 16:['看表情，听一听声音有什么变化。','先别报年龄！让大家猜猜你演的是哪一段。']
};
const file=n=>'films/'+pad(n)+'.mp4',poster=n=>'films/stills/'+pad(n)+'.jpg';
const duration=n=>Reel814[n]?.[2]||0;
const prime=n=>{if(Reel814[n])Media814.buffer(file(n))};
const seconds=n=>n.toFixed(1)+' 秒';
const is=g=>!!g?.video&&(g.mode==='bridge'||g.mode==='card'&&(['ready','demo'].includes(g.step)||['live','bell'].includes(g.step)&&followAlong.includes(g.id)));
const gateLabel=n=>n===3?'继续揭晓':'继续变身';
const canPlay=g=>is(g)&&!g.video.ended&&!g.video.gate&&!!g.at;
const follow=g=>followAlong.includes(g.id)&&!!g.video;
const total=g=>(sources[g.id]||[g.video.n]).reduce((a,n)=>a+duration(n),0);
const startPos=g=>g.video.n===15?duration(1):0;
const phaseName=g=>g.id==='boys'?(g.video.n===1?'1 / 2　闪身步':'2 / 2　功夫舞'):g.id==='capy'?'全场热身':g.id==='tractor'?'开车准备':follow(g)?'全场跟跳':'视频示范';
const badge='<svg class="reelBadge" aria-hidden="true" viewBox="0 0 32 27"><rect x="1.5" y="1.5" width="29" height="24" rx="5" stroke="#87321d" stroke-width="1.6" fill="#ffe19b"/><path fill="#8b2818" d="M4 6h24v15H4z"/><path stroke="#9a3c21" stroke-width="2" stroke-dasharray="3 3" d="M6 4h21M6 23h21"/><path fill="#fff1c6" d="M13 9v9l7-4.5z"/></svg>';
function note(g){
 const {n,gate,passed,ended}=g.video;
 if(g.step==='bell')return n===12?'保持最后的姿势。掌声，送给全场！':'漂亮！把掌声送给身边的同学。';
 if(gate)return n===3?'看看画面里的手。你猜一共有几个人？':'全场定格！演一下周一早读时的表情。';
 if(n===3&&passed)return ended?'三个人！试着一起向外展开。':'仔细看，答案马上揭晓！';
 if(n===5&&passed)return '周五放学！下一拍，一起打起精神！';
 if(n===14&&g.seen.includes(3)&&ended&&g.step!=='bell')return '刚才哪道题也有这段节奏？';
 return cues[n][ended?1:0]
}
function directions(g){
 const v=g.video,n=v.n,sec=g.step==='live'||g.step==='bell'?'全班一起做':v.ended?'轮到你了':v.gate?'定格提问':phaseName(g);
 return `<div class="filmNote ${v.gate?'waitingCue':''}" aria-live="polite"><b>${sec}</b>
    <strong>${note(g)}</strong>
    ${!v.ended&&!v.gate&&!v.passed?`<p class="hostOnly">${n===3?'约 7 秒自动暂停，等大家猜好再继续。':n===5?'换装前自动暂停，等表情到位再继续。':n===14&&g.seen.includes(3)?'问问大家，哪道题也有这段节奏？':cues[n][1]}</p>`:''}</div>`
}
function label(g){
 const v=g.video;
 return v.error?'重试播放':v.gate?gateLabel(v.n):v.ended?'重播':g.at?'暂停':g.step==='ready'?'播放示范':'继续播放'
}
function shell(g,bridge=false){
 const v=g.video,n=v.n,[w,h]=Reel814[n],portrait=w<h;
 const state=v.error?'error':v.gate?'gate':v.ended?'ended':g.at?'playing':'waiting';
 return `<div class="reelPicture ${portrait?'upright':'wideReel'} ${state}" style="--still:url('${poster(n)}');--ratio:${w/h}">
     <div class="reelWash"></div>${portrait?'<div class="filmPerfs"></div><div class="filmPerfs end"></div>':''}
     <div class="reelFrame" data-projection></div>
     ${!bridge&&(!g.at||portrait)?`<span class="reelNo">${badge}${pad(n)}${g.id==='boys'?(n===1?' · 学招':' · 跟拍'):''}</span>`:''}
     ${!g.at&&!v.ended&&!v.gate&&!v.error?`<div class="tapReel hostOnly">${Paint.icon('play')}</div>`:''}
     ${v.error?`<p class="reelError">${esc(v.error)}</p>`:''}
     ${v.gate&&g.zoom?`<div class="holdQuestion"><span>${n===3?'猜猜有几个人？':'周一早读……'}</span></div>`:''}
     ${n===9?'<div class="holdQuestion pawsCue" hidden>左右手，跟上拍！</div>':''}
     ${!bridge&&v.ended?`<div class="holdQuestion reelDone">${g.step==='bell'?'最后一拍 · 定格！':'示范结束 · 轮到你啦'}</div>`:''}
     <div class="reelReadout hostOnly"><span data-reel-now>0.0</span> / ${seconds(total(g))}</div>
     <div class="reelProgress"><i></i>${gates[n]?`<b title="自动暂停点" style="left:${100*gates[n]/duration(n)}%"></b>`:''}${g.id==='boys'?`<b style="left:${100*duration(1)/total(g)}%"></b>`:''}</div>
   </div>`
}
function library(g,btn){
 const item=(id,legend='')=>{
   const bridge=typeof id==='number',music=id==='love',ns=bridge?[id]:music?[13]:sources[id];
   const title=bridge?cues[id][0]:music?'听到爱就换向 · 原声':book[id].title;
   const complete=music?g.heard:ns.every(n=>g.seen.includes(n));
   const t=music?Listen814:ns.reduce((a,n)=>a+duration(n),0);
   const caption=legend||(ns.length>1?'连播两段':gates[ns[0]]?'停顿互动':'看完模仿');
   return btn(bridge?'preview:'+id:'reel:'+id,`<div class="stockThumb ${ns.length>1?'dualReel':''}">${ns.map(n=>`<img loading="lazy" alt="" src="${poster(n)}">`).join('')}<span>${ns.map(pad).join(' + ')}</span>${complete?'<i>已播</i>':''}</div><strong>${title}</strong><small>${caption} · ${seconds(t)}</small>`,'stockItem'+(complete?' hasPlayed':''))
 };
 return `<div class="libraryIntro"><b>已放映 ${g.seen.length} / 16 段</b><p>编号是原片顺序。点播不占盲盒。</p><label><input type="checkbox" class="unseenOnly"> 只看未播</label></div><p class="allPlayed" hidden>全部放映完毕，取消筛选即可重播。</p>
 <h3 class="stockTitle">全场环节</h3><div class="stockShelf">${item(4,'静音转场')}${item(2,'换场收尾')}${item('capy','热身')}${item('tractor','看动作')}${item('love','只听声音')}${item('girls','全班同步')}${item('final','全场定格')}</div>
 <h3 class="stockTitle">视频盲盒 <small>9 题 · 10 段</small></h3><div class="stockShelf">${filmIds.map(id=>item(id)).join('')}</div>`
}
function bridge(n,preview=false){
 return {mode:'bridge',id:'bridge',step:'demo',speed:1,at:Date.now(),elapsed:0,video:D.newVideo(n),preview}
}
function bridgeHTML(g){
 const {n,ended}=g.video;
 const {btn,icon}=Paint;
 const jump=g.preview?'backGame':n===4?'part:0':'warm';
 const text=g.preview?'返回游戏':n===4?'进入报幕':(ended?'开始跟跳热身':'跳过，去热身');
 return `<div class="reelBridge"><div class="bridgeWindow">${shell(g,true)}</div>
 <div class="bridgeTools hostOnly">
  <span>${badge}${pad(n)}　${cues[n][0]}${n===4?' · 静音':''}</span>
  ${btn('reelToggle',icon(g.at?'pause':'play')+label(g))}${!ended?btn('reelReplay',icon('turn')+'重播'):''}
  ${btn(jump,text,'action')}
 </div>${ended&&n===2?`<div class="bridgeQuestion">${cues[n][1]}</div>`:''}</div>`
}

let active=null,level=.75,waitingNext=null;
function volume(value){
 level=value;
 if(!active)return;
 const a=active;
 a.node.muted=a.api.remote||a.n===4||!value;
 a.node.volume=a.api.remote||a.n===4?0:value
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
function stop(keepNext=false){
 const old=active;active=null;discard(old);
 if(!keepNext&&waitingNext){discard(waitingNext);waitingNext=null}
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
 const pos=startPos(a.g)+time,frac=Math.min(1,pos/total(a.g));
 const d=Math.floor(pos*10);
 if(d===a.painted)return;a.painted=d;
 if(a.paws)a.paws.hidden=!(time>=3.93&&time<5.62&&canPlay(a.g));
 a.bar.style.transform='scaleX('+frac+')';
 a.now.textContent=pos.toFixed(1);
 if(a.timer)a.timer.textContent='00:'+pad(Math.ceil(Math.max(0,total(a.g)-pos)/a.g.speed))
}
function problem(a,decode){
 if(a!==active||a.held||a.g.video.error)return;
 const g=a.g;
 if(a.api.remote){a.node.style.opacity='0';return}
 g.at=0;
 g.video.error=decode?'短片读取失败，可重试或切换示范':'点击播放继续';
 a.api.commit()
}
function play(a){
 if(a!==active||a.preparing||a.starting||a.held||!canPlay(a.g)||!a.node.paused)return;
 a.starting=true;
 a.node.play().then(()=>{if(a===active&&(!canPlay(a.g)||a.held))a.node.pause()})
  .catch(e=>{if(e.name!=='AbortError')problem(a,e.name!=='NotAllowedError')})
  .finally(()=>{a.starting=false})
}
function finish(a){
 if(a!==active||a.api.remote||a.held||!canPlay(a.g))return;
 const {g,n,api}=a;
 api.markSeen(n);
 if(n===1){
   g.video=D.newVideo(15);g.at=Date.now();g.elapsed=0;
   api.commit();return
 }
 g.video.pos=duration(n);g.video.ended=true;g.at=0;g.elapsed=duration(n)*1000;g.zoom=false;
 if(g.step==='live')g.step='bell';
 if(n===4&&!g.preview)return api.afterTitle();
 api.commit()
}
function clock(a,stamp=Date.now()){
 if(a!==active||a.held||a.g.video.error)return;
 const {node,n,g,api}=a,v=g.video;
 if(!canPlay(g)||api.remote){status(a,v.ended?duration(n):v.gate?v.pos:node.readyState?node.currentTime:v.pos);return}
 if(node.readyState<1)return;
 const t=node.currentTime;
 if(!v.passed&&gates[n]&&t>=gates[n]-.008){
   node.pause();v.gate=true;v.pos=gates[n];seek(a,v.pos,.004);
   g.elapsed=v.pos*1000;g.at=0;api.commit();return
 }
 if(node.ended)return finish(a);
 v.pos=t;v.clock=stamp;g.elapsed=t*1000;g.at=stamp;
 status(a,t);
 if(stamp-a.sync>290){
   a.sync=stamp;api.patch('reelClock',{n,t,stamp,run:!node.paused&&node.readyState>=3&&!node.seeking})
 }
}
function received(data){
 const a=active;
 if(!a||!a.api.remote||a.held||data?.n!==a.n||!canPlay(a.g))return;
 const g=a.g,v=g.video;
 v.pos=data.t;v.clock=data.stamp;
 if(!data.run){
   a.node.pause();seek(a,data.t,.125);return
 }
 const offset=timelinePos(a,Date.now());
 if(!a.node.seeking)seek(a,offset,.16);
 play(a)
}
function timelinePos(a,now){
 const {g,n,api}=a,v=g.video;
 if(!api.remote||!canPlay(g)||!v.clock)return v.pos;
 let pos=v.pos+Math.min(.66,Math.max(0,(now-v.clock)/1000))*g.speed;
 return Math.min(pos,gates[n]&&!v.passed?gates[n]:duration(n))
}
function watchGate(a){
 if(a!==active||a.held||!canPlay(a.g)||a.g.video.passed||a.api.remote||!gates[a.n]||!a.node.requestVideoFrameCallback)return;
 if(a.frameId)a.node.cancelVideoFrameCallback(a.frameId);
 a.frameId=a.node.requestVideoFrameCallback(()=>{a.frameId=0;clock(a);watchGate(a)})
}
function mount(root,g,api){
 const v=g.video,n=v.n,host=root.querySelector('[data-projection]');
 if(!host)return;
 if(active?.n!==n||active?.node.error&&!v.error)stop(n===15);
 if(!active){
   if(n===15&&waitingNext){active=waitingNext;waitingNext=null}
   else active=create(n)
 }
 const a=active,node=a.node;
 Object.assign(a,{g,api,held:api.frozen,paws:root.querySelector('.pawsCue'),bar:root.querySelector('.reelProgress i'),now:root.querySelector('[data-reel-now]'),
   timer:g.step==='live'||g.step==='bell'?root.querySelector('[data-clock]'):null,painted:-1});
 host.appendChild(node);volume(api.mute||api.frozen?0:api.level);
 node.playbackRate=g.speed;
 if(n===1&&!waitingNext)waitingNext=create(15);
 node.onloadedmetadata=()=>{if(active===a)seek(a,timelinePos(a,Date.now()),.015)};
 const buffering=flag=>host.classList?.toggle('reelPending',flag&&!v.error);
 buffering(a.preparing||node.readyState<2);
 node.onwaiting=()=>buffering(true);
 node.oncanplay=node.onplaying=()=>buffering(false);
 node.onerror=()=>{if(!node.src?.startsWith('blob:')){buffering(false);problem(a,true)}};
 node.onended=()=>{if(a.node.ended)finish(a)};
 node.ontimeupdate=()=>clock(a);
 seek(a,timelinePos(a,Date.now()),v.gate?.002:.035);status(a,v.pos);
 if(canPlay(g)&&!api.frozen){
   if(!api.remote)api.quiet();
   play(a);watchGate(a)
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
     g.video=D.newVideo(sources[g.id]?.[0]||v.n);g.elapsed=0;g.step='demo'
   }else if(v.gate){v.gate=false;v.passed=true}
   if(g.step==='ready')g.step='demo';
   g.video.clock=g.at=Date.now()
 }
 api.commit()
}
function renderBridge(root,g,api){
 root.innerHTML=bridgeHTML(g);mount(root,g,api)
}
window.Films={prime,is,canPlay,follow,label,note,shell,directions,badge,library,bridge,renderBridge,mount,tick,received,volume,hold,stop,toggle,gateLabel};
})();
