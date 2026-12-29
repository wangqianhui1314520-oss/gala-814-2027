/* 814 放映台。视频以本机解码时钟为准，投影只追帧、不发声。 */
(()=>{
'use strict';
const D=Director814,{pad,sources,followAlong}=D,{book,filmIds}=Adventures;
const {esc}=Media814;
const gates={3:7,5:5.45}, count=Object.keys(Reel814).length;
const cues={
 1:['看老师的脚步：左闪、回正、右闪。','轮到你，听左右口令。坐着也能动肩膀。'],
 2:['慢慢来','稍作休息，下一幕全班一起玩。'],
 3:['别只看头顶的盆，注意两边的手。','你猜镜头里一共有几个人？'],
 4:['花与秋叶','静音换场，准备下一幕。'],
 5:['先低头叹气，等画面停住。','抬头的那一拍，一起换表情。'],
 6:['看中间的领舞，举手、换边。','俯身收臂，再一起展开。'],
 7:['看墨镜歌手的手势和停顿。','用自己的节奏介绍 814，限时十秒。'],
 8:['听三种唱腔怎样轮流接上。','用戏腔、低音、流行唱法各自介绍一次 814。'],
 9:['前后两人轮流抬爪。看准左右手。','跟着节拍做猫爪，再加上表情。'],
 10:['先等人路过，节拍一变就开跳！','请主持人喊「有人路过」，原地出招。'],
 11:['跟树下的小伙伴坐着摆手、侧身。','最后一拍定住！接着看七天换装。'],
 12:['听一、二、三，一起侧倾，挥手！','举起双手定住，一起喊「八、一、四」！'],
 13:['戴好想象中的头盔，握住摩托车把。','跟着压弯、挥手，回正刹车。'],
 14:['双臂平摆，手肘抬起来。','跟着校服舞换边，收手回到胸前。'],
 15:['看黑衣舞者抱拳、侧身、收肘。','跟着节奏做一遍，最后摆个功夫造型。'],
 16:['看五个年龄段的表情，听声音怎么变。','任选一段来演，不说年龄，请大家猜。'],
 17:['看前排怎样向前点、抬手敬礼。','全班跟着左右踏步，双臂像翅膀一样打开。'],
 18:['双手放到额头两侧，比出小鹿角。','合掌换边，画个大圆。不会脚步就只学手势。'],
 19:['托腮开场，斜指上方，再收回双手。','最后转肩，展开双臂，面向大家定格！'],
 20:['看衣服的主色，一天换一套。','看完再猜，等全班说完再揭晓。']
};
const file=n=>'films/'+pad(n)+'.mp4',poster=n=>'films/stills/'+pad(n)+'.jpg'+(n===10?'?rev=814d1':'');
const duration=n=>Reel814[n]?.[2]||0;
const prime=n=>{if(Reel814[n])Media814.buffer(file(n))};
const seconds=n=>n.toFixed(1)+' 秒';
const is=g=>!!g?.video&&(g.mode==='bridge'||g.mode==='card'&&(['ready','demo'].includes(g.step)||['live','bell'].includes(g.step)&&followAlong.includes(g.id)));
const gateLabel=n=>n===3?'继续揭晓':'继续变身';
const canPlay=g=>is(g)&&!g.video.ended&&!g.video.gate&&!!g.at;
const follow=g=>followAlong.includes(g.id)&&!!g.video;
const total=g=>duration(g.video.n);
const solo=g=>book[g.id]?.n===1;
const phaseName=g=>g.id==='week'?'记忆热身':g.id==='capy'?'全场热身':g.id==='tractor'?'骑行示范':follow(g)?(solo(g)?'单人跟跳':'全场跟跳'):'视频示范';
const badge='<svg class="reelBadge" aria-hidden="true" viewBox="0 0 32 27"><rect x="1.5" y="1.5" width="29" height="24" rx="5" stroke="#87321d" stroke-width="1.6" fill="#ffe19b"/><path fill="#8b2818" d="M4 6h24v15H4z"/><path stroke="#9a3c21" stroke-width="2" stroke-dasharray="3 3" d="M6 4h21M6 23h21"/><path fill="#fff1c6" d="M13 9v9l7-4.5z"/></svg>';
function note(g){
 const {n,gate,passed,ended}=g.video;
 if(n===20&&ended)return g.answer?'记住了吗？接下来一起击鼓传花。':'周二、周四、周五，各穿了什么颜色？';
 if(g.step==='bell'&&solo(g))return '最后一拍定住！掌声送给这位同学。';
 if(g.step==='bell')return n===12?'保持最后的姿势。掌声，送给全场！':'漂亮！把掌声送给身边的同学。';
 if(gate)return n===3?'看看画面里的手。你猜一共有几个人？':'定格！先垂下肩膀，准备抬头变身。';
 if(n===3&&passed)return ended?'三个人！试着一起向外展开。':'仔细看，答案马上揭晓！';
 if(n===5&&passed)return '抬头，举手！一秒换上精神的表情！';
 return cues[n][ended?1:0]
}
function directions(g){
 const v=g.video,n=v.n,sec=g.step==='live'||g.step==='bell'?(solo(g)?'跟拍挑战':'全班一起做'):v.ended?(n===20?(g.answer?'答案揭晓':'全班抢答'):'轮到你了'):v.gate?'定格提问':phaseName(g);
 return `<div class="filmNote ${v.gate?'waitingCue':''}" aria-live="polite"><b>${sec}</b>
    <strong>${note(g)}</strong>
    ${!v.ended&&!v.gate&&!v.passed?`<p class="hostOnly">${n===3?'约 7 秒自动暂停，等大家猜好再继续。':n===5?'换装前自动暂停，等表情到位再继续。':cues[n][1]}</p>`:''}</div>`
}
function label(g){
 const v=g.video;
 return v.error?'重试播放':v.gate?gateLabel(v.n):v.ended?'重播':g.at?'暂停':g.step==='ready'?'播放示范':'继续播放'
}
// Recall after playback, not while the source's own subtitles are visible.
// Only the host changes state; the same question and answer travel to the projector.
function weekBoard(show){
 const picks=[['周二','橙色','#ff8b20'],['周四','绿色','#2cab76'],['周五','黑色','#29202b']];
 return `<div class="weekBoard ${show?'solved':''}" aria-live="polite">
   <p>${show?'答案揭晓':'还记得这三天的颜色吗？'}</p>
   <div>${picks.map(([d,name,color])=>`<div class="dayTicket"><b>${d}</b>
     ${show?`<em style="--swatch:${color}"></em><strong>${name}</strong>`:'<i>?</i>'}</div>`).join('')}</div>
   <small>${show?'一周七色 · 记忆挑战':'全班一起说出来'}</small></div>`
}
function shell(g,bridge=false){
 const v=g.video,n=v.n,[w,h]=Reel814[n],portrait=w<h;
 const state=v.error?'error':v.gate?'gate':v.ended?'ended':g.at?'playing':'waiting';
 return `<div class="reelPicture ${portrait?'upright':'wideReel'} ${state}" style="--still:url('${poster(n)}');--ratio:${w/h}">
     <div class="reelWash"></div>${portrait?'<div class="filmPerfs"></div><div class="filmPerfs end"></div>':''}
     <div class="reelFrame" data-projection></div>
     ${!bridge&&(!g.at||portrait)?`<span class="reelNo">${badge}${pad(n)}</span>`:''}
     ${!g.at&&!v.ended&&!v.gate&&!v.error?`<div class="tapReel hostOnly">${Paint.icon('play')}</div>`:''}
     ${v.error?`<p class="reelError">${esc(v.error)}</p>`:''}
     ${v.gate&&g.zoom?`<div class="holdQuestion"><span>${n===3?'猜猜有几个人？':'准备变身！'}</span></div>`:''}
     ${n===9?'<div class="holdQuestion pawsCue" hidden>左右手，跟上拍！</div>':''}
     ${n===20&&v.ended?weekBoard(g.answer):n===11&&v.ended&&g.step==='demo'?'<div class="holdQuestion reelDone">热身结束 · 准备猜颜色</div>':!bridge&&v.ended?`<div class="holdQuestion reelDone">${g.step==='bell'?'最后一拍 · 定格！':'示范结束 · 轮到你啦'}</div>`:''}
     <div class="reelReadout hostOnly"><span data-reel-now>0.0</span> / ${seconds(total(g))}</div>
     <div class="reelProgress"><i></i>${gates[n]?`<b title="自动暂停点" style="left:${100*gates[n]/duration(n)}%"></b>`:''}</div>
   </div>`
}
function library(g,btn){
 const item=(id,legend='')=>{
   const bridge=typeof id==='number',music=id==='love',ns=bridge?[id]:music?[13]:sources[id];
   const title=bridge?cues[id][0]:music?'听词换向 · 仅音频':book[id].title;
   const complete=music?g.heard:ns.every(n=>g.seen.includes(n));
   const t=music?Listen814:ns.reduce((a,n)=>a+duration(n),0);
   const caption=legend||(gates[ns[0]]?'停顿互动':'看完模仿');
   return btn(bridge?'preview:'+id:'reel:'+id,`<div class="stockThumb ${ns.length>1?'dualReel':''}">${ns.map(n=>`<img loading="lazy" alt="" src="${poster(n)}">`).join('')}<span>${music?'音频':ns.map(pad).join(' + ')}</span>${complete?'<i>已播</i>':''}</div><strong>${title}</strong><small>${caption} · ${seconds(t)}</small>`,'stockItem'+(complete?' hasPlayed':''))
 };
 return `<div class="libraryIntro"><b>已放映 ${g.seen.length} / ${count} 段</b><p>角标是原片编号，不是签号。点播不占用签号。</p><label><input type="checkbox" class="unseenOnly"> 只看未播</label></div><p class="allPlayed" hidden>全部放映完毕，取消筛选即可重播。</p>
 <h3 class="stockTitle">撤台换场 <small>自由点播</small></h3><div class="stockShelf">${item(4,'静音风景')}${item(2,'演唱短片')}</div>
 <h3 class="stockTitle">传花前 · 热身</h3><div class="stockShelf">${item('capy','坐着跟跳')}${item('week','看完猜色')}</div>
 <h3 class="stockTitle">抽惩罚 <small>${filmIds.length} 题 · 一题一片</small></h3><div class="stockShelf">${filmIds.map(id=>item(id,followAlong.includes(id)?'单人跟跳':'')).join('')}</div>
 <h3 class="stockTitle">全班互动 <small>骑行、听词，再四段齐舞</small></h3><div class="stockShelf">${item('tractor','骑行示范')}${item('love','听词翻掌')}${item('twist','齐舞 1 · 跟领舞')}${item('girls','齐舞 2 · 一起摆臂')}${item('salute','齐舞 3 · 敬礼')}${item('final','齐舞 4 · 定格')}</div>`
}
function bridge(n,preview=false){
 return {mode:'bridge',id:'bridge',step:'demo',speed:1,at:Date.now(),elapsed:0,video:D.newVideo(n),preview}
}
function bridgeHTML(g){
 const {n,ended}=g.video;
 const {btn,icon}=Paint;
 const jump=g.preview?'backGame':'resumeShow';
 const text=g.preview?'返回游戏':'返回换场';
 return `<div class="reelBridge"><div class="bridgeWindow">${shell(g,true)}</div>
 <div class="bridgeTools hostOnly">
  <span>${badge}${pad(n)}　${cues[n][0]}${n===4?' · 静音':''}</span>
  ${btn('reelToggle',icon(g.at?'pause':'play')+label(g))}${!ended?btn('reelReplay',icon('turn')+'重播'):''}
  ${btn(jump,text,'action')}
 </div>${ended&&n===2?`<div class="bridgeQuestion">${cues[n][1]}</div>`:''}</div>`
}

let active=null,level=.75;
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
 if(a.paws)a.paws.hidden=!(time>=3.93&&time<5.62&&canPlay(a.g));
 a.bar.style.transform='scaleX('+frac+')';
 a.now.textContent=pos.toFixed(1);
 if(a.timer){const secs=Math.ceil(Math.max(0,total(a.g)-pos)/a.g.speed);a.timer.textContent=pad(Math.floor(secs/60))+':'+pad(secs%60)}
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
 g.video.pos=duration(n);g.video.ended=true;g.at=0;g.elapsed=duration(n)*1000;g.zoom=false;
 if(g.step==='live')g.step='bell';
 if(g.mode==='bridge'&&!g.preview)return api.afterTitle();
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
 if(active?.n!==n||active?.node.error&&!v.error)stop();
 if(!active)active=create(n);
 const a=active,node=a.node;
 Object.assign(a,{g,api,held:api.frozen,paws:root.querySelector('.pawsCue'),bar:root.querySelector('.reelProgress i'),now:root.querySelector('[data-reel-now]'),
   timer:g.step==='live'||g.step==='bell'?root.querySelector('[data-clock]'):null,painted:-1});
 host.appendChild(node);volume(api.mute||api.frozen?0:api.level);
 node.playbackRate=g.speed;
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
     g.video=D.newVideo(sources[g.id]?.[0]||v.n);g.elapsed=0;g.answer=false;g.step=follow(g)&&['live','bell'].includes(g.step)?'live':'demo'
   }else if(v.gate){v.gate=false;v.passed=true}
   if(g.step==='ready')g.step='demo';
   g.video.clock=g.at=Date.now()
 }
 api.commit()
}
function renderBridge(root,g,api){
 root.innerHTML=bridgeHTML(g);mount(root,g,api)
}
window.Films={count,prime,is,canPlay,follow,label,note,shell,directions,badge,library,bridge,renderBridge,mount,tick,received,volume,hold,stop,toggle,gateLabel};
})();
