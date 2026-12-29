(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const {icon,btn,face}=Paint,modal=$('#panel'),deck=$('#panelContent'),music=$('#opening');
const store='gala.814.2027.v4',audience=location.hash.startsWith('#screen=');
function channelKey(){
 if(audience)return location.hash.slice(8);
 let k=crypto.randomUUID?.()||Math.random().toString(36).slice(2);
 try{
  k=sessionStorage.getItem(store+'.screen')||k;
  sessionStorage.setItem(store+'.screen',k)
 }catch{}
 return k
}
const key=channelKey();
const pad=n=>String(n).padStart(2,'0');
const label={bridge:'转场短片',home:'主舞台',intro:'音乐开场',origin:'元旦溯源',shows:'节目表演',games:'互动游戏',finale:'全员谢幕',album:'全员画卷'};
const make=()=>({v:'home',p:Shows.init(),g:Games.init(),story:0,pic:0,flip:false,photo:false,pose:false,mute:false,vol:75,drum:135,returnV:'home',low:matchMedia('(prefers-reduced-motion:reduce)').matches,start:'19:00',startAt:0,introPlay:false,pos:0,since:0,frozen:0,black:false});
let s=make(),saved,screenWin=null,friend=false,notifyT,ctx,master,last='',clean=false,drawRoot,sessionReady=false,savedOK=true,iframeKey='',lastScroll=0;
const old=()=>{try{return JSON.parse(localStorage.getItem(store))}catch{return null}};
if(!audience){
 saved=old();
  if(!saved)try{saved=JSON.parse(localStorage.getItem('gala.814.2027.v3'))}catch{}
 if(!saved)try{
   const legacy=JSON.parse(localStorage.getItem('gala.814.2027.v2'));
   if(legacy?.p?.items?.length){
     saved={...legacy,g:Games.init()};
     if(saved.v==='games')saved.v='home'
   }
 }catch{}
 if(!saved)try{
   const previous=JSON.parse(localStorage.getItem('gala.fireflies.2027.v1'));
    if(previous?.p?.items?.length)s.p=Shows.migrate(previous.p)
 }catch{}
 if(saved?.p?.items?.length&&saved.g&&Object.hasOwn(label,saved.v)){
   if(saved.introPlay)saved.introPlay=false;
   // Only restore fields supported by the current host. Preserve the saved show, timer and media.
   const fields=new Set([...Object.keys(s),'bridge','stamp']);
   saved=Object.fromEntries(Object.entries(saved).filter(([key])=>fields.has(key)));
   saved.p=Shows.migrate(saved.p);
   if(saved.v==='bridge'){
     if(![2,4].includes(saved.bridge?.video?.n))saved.v='home';
     else if(!saved.g.placement&&!saved.bridge.preview&&saved.bridge.video.n===4){
       saved.v='shows';Shows.gotoPart(saved.p,0);saved.bridge=null
     }else saved.bridge.at=0;
   }
  saved.g=Games.restore(saved.g,saved.stamp);
  if((saved.v==='shows'||saved.v==='bridge')&&saved.p.mode==='live'){saved.p.elapsed=Math.max(0,(saved.stamp||Date.now())-saved.p.since)+saved.p.elapsed;saved.p.since=0;saved.p.mode='pause'}
  Object.assign(saved,{black:false,frozen:0});s={...make(),...structuredClone(saved),v:'home',pic:0};
 }else saved=null
}
let waitingOpening=false;
if(!audience){
 music.onloadedmetadata=()=>{if(s.v==='intro'&&s.pos>.01&&Media814.seekable(music,s.pos))music.currentTime=s.pos};
 Media814.loadPackaged(music,music.dataset.track,()=>{
   if(waitingOpening&&s.v==='intro'&&!s.frozen){waitingOpening=false;play()}
 })
}
const sounds={bell:new Audio('羊铃.wav'),applause:new Audio('掌声.mp3'),pop:new Audio('开盒.mp3')};
function unlock(){
 if(audience)return;
 try{if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
function quiet(){Media814.hold();Drum814.stop();for(const a of Object.values(sounds))a.pause();if(master)master.gain.value=0}
function volume(){
  Films.volume(audience||s.frozen||s.black||s.mute||!['bridge','games'].includes(s.v)?0:s.vol/100);
  Media814.setVolume(audience||s.frozen||s.black||s.mute||s.v!=='games'?0:s.vol/100);
 music.muted=s.mute||audience||s.black;music.volume=s.vol/100;
 if(master)master.gain.value=(s.mute||s.frozen||s.black||s.v==='shows'||s.v==='finale')?0:s.vol/100;
 for(const a of Object.values(sounds))a.volume=s.vol/100;
 if(s.mute||s.frozen||s.black||s.v==='shows'||s.v==='finale')quiet()
}
function foley(name){
 const a=sounds[name];if(a){a.currentTime=0;a.play().catch(()=>{})}
}
function locked(){return ['intro','shows','bridge','finale'].includes(s.v)||s.v==='games'&&!!s.g.at&&(s.g.mode==='drum'||s.g.mode==='card')}
function sound(name){
  if(audience||['shows','finale','intro','bridge'].includes(s.v)||s.frozen||s.black)return;
 if(name==='drum'||name==='bell'){Stage3D.pulse();send('pulse')}
 if(name==='glitter'){burst(.5,.43);burst(.36,.33);burst(.64,.38);send('glitter');return}
 if(name==='win'){burst(.4,.32);burst(.67,.25);send('win');if(!s.mute)foley('applause');return}
 if(name==='stopDrum'){Drum814.stop();if(!s.mute)foley('bell');return}
 if(s.mute)return;
 if(name==='tick'){
  unlock();if(!ctx)return;master.gain.value=s.vol/100;
  const o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
  o.frequency.setValueAtTime(650,t);o.frequency.exponentialRampToValueAtTime(198,t+.05);
  gain.gain.setValueAtTime(.26,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.074);
  o.connect(gain);gain.connect(master);o.start();o.stop(t+.085);o.onended=()=>{o.disconnect();gain.disconnect()};return
 }
 if(name==='drum'){
  unlock();if(!ctx)return;master.gain.value=s.vol/100;
  Drum814.play(ctx,master,s.drum);return
 }
 foley(name)
}
function toast(t){
 if(audience)return;clearTimeout(notifyT);$('#notice').textContent=t;$('#notice').hidden=false;
 notifyT=setTimeout(()=>$('#notice').hidden=true,3000)
}
const lobbyAlbum=()=>s.v==='album'&&s.returnV==='home';
function persist(){
 if(audience)return;
 if(saved&&(s.v==='home'||lobbyAlbum())&&saved.v!=='home'){
   for(const k of ['vol','mute','low','drum','start'])saved[k]=s[k];
    saved.p=structuredClone(s.p);
   try{localStorage.setItem(store,JSON.stringify(saved))}catch{}
   return
 }
 try{localStorage.setItem(store,JSON.stringify({...s,...(lobbyAlbum()?{v:'home',pic:0}:{}),stamp:Date.now(),pos:s.v==='intro'?playhead():s.pos}))}catch{if(savedOK)toast('浏览器未启用本地保存，可在节目单中导出备份。');savedOK=false}
}
function running(){return s.introPlay&&!s.frozen&&!music.paused&&!music.seeking&&music.readyState>=3}
function pushClock(){
 if(!audience&&s.v==='intro'&&!s.frozen)send('clock',{pos:playhead(),t:Date.now(),run:running()})
}
function playhead(){if(!s.introPlay||s.frozen||audience&&s.followAudio===false)return s.pos;return audience?Math.min(26.23,s.pos+(Date.now()-s.since)/1000):music.currentTime}
function send(type,data){
 if(audience||!screenWin||screenWin.closed)return;
 try{screenWin.postMessage({key,type,data},'*')}catch{}
}
function sync(){
 if(audience)return;
 const cur=s.v==='intro'?{...s,pos:playhead(),since:Date.now(),followAudio:running()}:s;send('sync',cur)
}
function ping(type){try{if(audience&&window.opener)window.opener.postMessage({key,type},'*')}catch{}}
window.addEventListener('message',e=>{
 let {key:k,type,data}=e.data||{};if(k!==key||!e.source)return;
 if(audience&&e.source===window.opener){
  if(type==='sync'){
   let stay=sessionReady&&s.v===data.v&&data.frozen;
   sessionReady=true;s=data;
    if(stay){Films.hold();Media814.hold();document.body.classList.add('frozen');document.body.classList.toggle('black',s.black);$('#veil').hidden=false}
   else render()
  }
  if(type==='disconnected')sessionReady=false;
   if(type==='clock'&&s.v==='intro'&&!s.frozen){s.pos=data.pos;s.since=data.t;s.followAudio=data.run;Paint.chase(drawRoot,playhead())}
   if(type==='reelClock'&&!s.frozen&&['bridge','games'].includes(s.v))Films.received(data);
   if(type==='cueClock'&&!s.frozen&&s.v==='games'&&s.g.builtinSong&&s.g.at&&data.step===s.g.step){s.g.at=data.stamp;s.g.elapsed=data.ms}
  if(type==='glitter'){burst(.5,.43);burst(.36,.33);burst(.64,.38)}
  if(type==='ignite')burst(.84,.24);
  if(type==='pulse')Stage3D.pulse();
  if(type==='marks'&&s.g.track)s.g.marks=data;
  if(type==='win'){burst(.4,.32);burst(.67,.25)}
  if(type==='hello')welcome(true)
 }else if(!audience&&(e.source===screenWin||(!screenWin&&['ready','heartbeat'].includes(type)&&e.origin===location.origin))){
  if(!screenWin)screenWin=e.source;
  if(type==='ready'||(!friend&&type==='heartbeat')){
   friend=true;top();
    sync();
   if(modal.open&&deck.querySelector('#connect'))$('#connect').textContent='观众屏已连接';
   toast('观众屏已连接，拖到投影屏幕后双击全屏。')
  }
  if(type==='bye'){friend=false;if($('#connect'))$('#connect').textContent='打开观众屏'}
 }
});
function connect(){
 if(screenWin&&!screenWin.closed){screenWin.focus();sync();return}
 const u=location.href.split('#')[0]+'#screen='+key;
 screenWin=window.open(u,'galaScreen'+key,'popup,width=1200,height=720,resizable=yes');
 if(!screenWin)toast('请允许此页面弹出窗口，再打开观众屏。');else sync()
}
function full(){
 const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
 p?.catch(()=>toast('请在浏览器中按 F11 切换全屏'))
}
document.addEventListener('fullscreenchange',()=>{top();if(audience)$('#project').hidden=!!document.fullscreenElement});
if(audience){
 document.body.classList.add('watch');document.title='观众大屏 · 814晚会';$('#project').hidden=false;
 document.addEventListener('dblclick',e=>{if(!e.target.closest('button'))full()});
 window.addEventListener('pagehide',()=>ping('bye'));
 setInterval(()=>ping(sessionReady?'heartbeat':'ready'),1100)
}
function close(){if(modal.open){Media814.hidePanel();modal.close()}}
modal.addEventListener('cancel',()=>{Media814.hidePanel();});
function open(title,html,size=''){
 $('#panelTitle').textContent=title;deck.innerHTML=html;modal.className=size;deck.scrollTop=0;
 if(!modal.open)modal.showModal()
}
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
function top(){
 const el=$('#where');el.textContent=Flow814.label(s)||(s.v==='album'?label.album:'');
 const fill=(cmd,ico,text,title)=>{let x=$('#topbar [data-do="'+cmd+'"]');x.innerHTML=icon(ico)+(text?'<span>'+text+'</span>':'');x.title=title;x.setAttribute('aria-label',title)};
 fill('schedule','clock','晚会流程','晚会流程');fill('album','album','全员画卷','全员画卷');fill('sound',s.mute?'mute':'sound','',s.mute?'开启声音':'全场静音');
 fill('full',document.fullscreenElement?'small':'full','',document.fullscreenElement?'退出全屏':'切换全屏');
 fill('desk','host','主持台','主持台');$('.hostSwitch').classList.toggle('linked',!!friend);
}
function schedule(){
 Flow814.schedule(s,open,()=>{persist();if(s.v==='home'){const plan=Flow814.plan(s.start);$$('#stations time').forEach((e,i)=>e.textContent=' · '+plan[Flow814.roots[i]].time);sync()}})
}
function seekStep(index){
 const at=Flow814.index(s),part=Flow814.parts[index];if(!part)return;
 if(at===index)return close();
  if(index===4)return askGame();
 if((at>=0&&index!==at+1)||['shows','games'].includes(s.v)||s.introPlay){
   return confirm('切换到'+part[0]+'？','当前计时或播放将停止。'+part[3],part[2],'确认切换')
 }
 doIt(part[2])
}
function desk(){

 const mins=s.p.items.reduce((x,y)=>x+Number(y.mins),0);
  const over=mins>130?'超出计划 '+(mins-130)+' 分钟':'';
 open('主持台',`<div class="controlLine">
 <div><label>两块屏幕，独立显示</label><p>将观众屏拖至扩展桌面，双击全屏。声音只从本机播放。</p></div>
 <button class="action" data-do="screen" id="connect">${friend?'观众屏已连接':'打开观众屏'}</button></div>
 <div class="barBtns">${btn('schedule',icon('clock')+'晚会流程')}${btn('edit',icon('list')+'节目编排')}${btn('swapQuality',s.low?'切到立体模式':'切到轻量模式')}${btn('clean',icon('full')+'隐藏操作栏')}</div>
 <div class="controlLine"><div><label>${s.p.items.length} 个节目 · 表演 ${mins} 分钟</label><p>${over||('预计另留 '+(130-mins)+' 分钟串场')}。当前进度自动保存在此浏览器。</p></div>${btn('resumeShow','回到表演')}</div>
 <div class="meter">${btn('toggleSound',icon(s.mute?'mute':'sound')+(s.mute?'恢复声音':'静音'))}<label>音量 <input type="range" id="loud" min="0" max="100" value="${s.vol}"> <output id="level">${s.vol}%</output></label></div>
 <div class="drumControl"><label>鼓声 <input type="range" id="drumGain" min="0" max="155" step="5" value="${s.drum}"> <output id="drumLevel">${s.drum}%</output></label>${btn('tapDrum','试鼓')}</div>
 <p id="deskMsg" aria-live="polite">${locked()?'本环节锁定音效，回到首页可试鼓。':'默认加强鼓声，扬声器音量仍由总音量控制。'}</p>
 <div class="barBtns">${btn('hold',icon('pause')+'冻结画面')}${btn('black','临时黑屏')}${btn('resetAll','重新开场')}${btn('guide','操作说明')}</div><p class="subtle">空格 推进　·　M 静音　·　F 全屏　·　H 隐藏操作　·　Esc 恢复</p>`,'desk');
 $('#loud').oninput=e=>{s.vol=+e.target.value;s.mute=!s.vol;volume();top();$('#level').textContent=s.vol+'%';persist()};
 $('#loud').onchange=()=>desk();
 $('#drumGain').oninput=e=>{s.drum=+e.target.value;Drum814.set(s.drum);$('#drumLevel').textContent=s.drum+'%';persist()}
}
function guide(){
 open('现场操作说明',`<div class="notes"><h3>彩排与投影</h3><p>先编辑连续节目单，再打开观众屏。两块屏幕不要设成复制模式。拖动观众屏到投影，双击画面全屏。没有投影时，用 F 全屏、H 隐藏操作栏，按 Esc 还原。</p><h3>表演与游戏</h3><p>T 打开晚会流程。空格键推进当前环节。游戏中 N 优先抽取金色胶片题，也可直接输入两位数 01–28。D 击鼓，L 回号码盘，G 主持控制。K 播放或暂停，R 重播，Z 放大示范，S 跳过，J 为本机音乐标记转身。影片 03 和 05 自动暂停，按 K 揭晓。G 打开「20 段视频」可补播，不占号码。先看 11 树下热身和 20 七色记忆，空格揭晓颜色。抽惩罚时有 11 道视频题，包括 18 和 19 两支单人舞。全班齐舞依次为 06、14、17、12。02 与 04 是撤台换场的点播短片。本场 130 分钟连续演出，时间到只提醒，不自动切走节目。节目音视频由现场独立播放。表演结束后手动进入游戏。先准备一朵软花，停鼓后让接花的同学报号，先看示范，再就地模仿。谢幕不播放歌曲。</p><h3>应急</h3><p>P 冻结或恢复，B 临时黑屏，M 静音，Esc 关闭浮层、恢复界面。若画面卡顿，主持台可切换轻量模式。刷新后，可从首页继续上次现场。</p><h3>元旦故事资料</h3><a href="https://www.news.cn/politics/2022-12/31/c_1129246729.htm" target="_blank" rel="noopener">新华社 · 元旦的由来 ↗</a>　<a href="https://zh.wikisource.org/zh-hans/申報/1926/01/03" target="_blank" rel="noopener">《申报》· 元旦恳亲会 ↗</a>　<a href="https://www.tsinghua.org.cn/info/1954/14412.htm" target="_blank" rel="noopener">清华校友 · 班级晚会 ↗</a>　<a href="https://news.xjtu.edu.cn/info/1219/145076.htm" target="_blank" rel="noopener">西安交大 · 八十年代元旦联欢 ↗</a></div><div class="dialogActions">${btn('desk','返回主持台')}</div>`)
}
function edit(){
 open('编排节目','', 'editing');ProgramEditor.open(deck,s.p,p=>{s.p=p;close();commit();toast('节目单已保存')})
}
function confirm(text,body,action,yes){
 open(text,`<p class="askBody">${body}</p><div class="dialogActions">${btn('close','返回')}${btn(action,yes,'action')}</div>`)
}
function api(){
 const [h,m]=s.start.split(':').map(Number);
  return {audience,remote:audience,low:s.low,mute:s.mute,frozen:!!s.frozen,level:s.vol/100,open,close,quiet,toast,persist,patch:send,gameMinute:h*60+m+150,startAt:s.startAt,commit,exit:()=>go('home'),games:askGame,finish:()=>doIt('end'),edit,sound,model:(el,k)=>Stage3D.mount(el,k,s.low),
    markSeen:n=>{if(!audience&&!s.g.seen.includes(n))s.g.seen.push(n)},afterTitle:()=>go('shows'),preview:n=>startBridge(n,true)}
}
function render(){
 const v=s.v,changed=v!==last,prior=last;last=v;
 const sameMode=!changed&&iframeKey===(s.g.mode+':'+s.p.part);
 iframeKey=s.g.mode+':'+s.p.part;
 drawRoot=$('#'+v);lastScroll=sameMode?drawRoot.scrollTop:0;
  Shows.stop();Stage3D.clear();if(v!=='games')Games.release();if(!['games','bridge'].includes(v))Films.stop();if(s.low)cc.clearRect(0,0,width,height);
 if(changed){cc.clearRect(0,0,width,height);clean=false;document.body.classList.remove('clean');if(prior)$('#'+prior).replaceChildren();particles.length=0}
 document.body.dataset.view=v;document.body.classList.toggle('lite',s.low);
 document.body.classList.toggle('frozen',!!s.frozen);document.body.classList.toggle('black',s.black);
 $('#veil').hidden=!s.frozen;$('#veilNote').innerHTML=s.frozen?btn('thaw',s.black?'退出黑屏 · Esc':'继续晚会 · Esc','action'):'';
 $$('.layer').forEach(x=>x.hidden=x!==drawRoot);
 volume();top();
 if(v==='games')Games.render(drawRoot,s.g,{...api(),audience:audience||clean});
  else if(v==='shows')Shows.render(drawRoot,s.p,{...api(),audience:audience||clean});
  else if(v==='bridge')Films.renderBridge(drawRoot,s.bridge,api());
 else {
  drawRoot.innerHTML=Paint[v](s);
  if(v==='home'){
   Stage3D.mount($('#lanterns'),'lanterns',s.low);
   if(!audience&&saved&&saved.v!=='home')$('.choices').insertAdjacentHTML('beforeend',btn('restore','继续上次','resumeBtn'))
  }
  if(v==='origin'&&s.story===2)Stage3D.mount($('#theater814'),'theater',s.low);
  if(v==='origin'&&s.story===1)Stage3D.mount($('#date814'),'calendar',s.low);
  if(v==='intro'){Stage3D.mount($('#gate'),'gate',s.low);Paint.chase(drawRoot,playhead())}
  if(v==='finale'&&s.photo&&!s.pose){burst(.22,.29);burst(.76,.22)}
 }
 if(v==='shows'&&s.p.part===3){Films.prime(4);Films.prime(2)}
 if(v==='bridge'&&s.bridge.video.n===2&&!s.bridge.preview)Films.prime(11);
 if(v==='games'&&s.g.mode==='card'){
   const id=s.g.id;
   if(id==='tractor'&&!audience)Media814.buffer('films/listen.m4a');
   // Warm just the immediate successor during playback, never a whole library of MP4s.
   const next={capy:20,twist:14,girls:17,salute:12}[id];
   if(next&&s.g.video&&(s.g.at||s.g.video.ended)&&!navigator.connection?.saveData)Films.prime(next)
 }
 if(changed)drawRoot.classList.remove('rise');
 if(changed&&!s.low&&!s.frozen&&v!=='intro'){void drawRoot.offsetWidth;drawRoot.classList.add('rise')}
 drawRoot.scrollTop=lastScroll;
 if(!s.frozen)tick()
}
function commit(){if(audience)return;render();sync();persist()}
function go(v){
 close();
 if(v!=='album'&&!(lobbyAlbum()&&v==='home'))saved=null;
 sessionReady=true;
  if(s.v==='bridge'&&v!=='bridge'){s.bridge.at=0;Films.stop()}
  if(s.v==='intro'&&v!=='intro'){waitingOpening=false;music.pause();s.introPlay=false;s.pos=v==='album'?music.currentTime:0}
 if(s.v==='games'&&v!=='games')Games.stop(s.g);
 if((s.v==='shows'||s.v==='bridge'&&!s.bridge?.preview)&&v!=='shows'&&v!=='bridge'&&s.p.mode==='live'){s.p.elapsed+=Math.max(0,Date.now()-s.p.since);s.p.mode='pause';s.p.since=0}
 if(!s.startAt&&['intro','origin','shows','games'].includes(v))s.startAt=Date.now();
 quiet();s.v=v;if(v==='games')Games.enter(s.g);commit()
}
function enterAlbum(){
 if(s.v!=='album')s.returnV=s.v;
 s.pic=0;go('album')
}
function leaveAlbum(){
 const target=s.returnV||'home';
 if(target==='intro')music.currentTime=s.pos;
 go(target)
}
function start(){
 music.pause();music.currentTime=0;s.pos=0;s.introPlay=false;s.since=Date.now();go('intro');play()
}
function play(){
 if(!music.src){waitingOpening=true;return}
 waitingOpening=false;
 if(s.pos>=26.12){s.pos=0;music.currentTime=0}
 if(Media814.seekable(music,s.pos))music.currentTime=s.pos;
 music.play().then(()=>{
  if(s.v!=='intro'||s.frozen){music.pause();return}
  s.introPlay=true;s.since=Date.now();updateIntro()
 }).catch(e=>{if(e.name!=='AbortError')toast('请点击播放，重启开场原声。')})
}
function updateIntro(){
 const button=$('#intro [data-do="playpause"]');if(!button)return;
 button.innerHTML=icon(s.introPlay?'pause':'play')+(s.introPlay?'暂停':'播放');sync();persist()
}
function pause(){music.pause();s.pos=music.currentTime;s.introPlay=false;updateIntro()}
music.onended=()=>{if(s.v==='intro'){s.pos=26.23;s.introPlay=false;updateIntro()}};
function freeze(black=false){
 close();if(s.frozen)return thaw();
 s.frozen=Date.now();s.black=black;
 if(s.introPlay){music.pause();s.pos=music.currentTime}
  Films.hold();quiet();clean=false;document.body.classList.remove('clean');
 document.body.classList.add('frozen');document.body.classList.toggle('black',black);
 $('#veil').hidden=false;$('#veilNote').innerHTML=btn('thaw',black?'退出黑屏 · Esc':'继续晚会 · Esc','action');sync()
}
function thaw(){
 if(!s.frozen)return;
 let diff=Date.now()-s.frozen;
 if(s.p.since)s.p.since+=diff;
  Games.shift(s.g,diff);
  if(s.v==='bridge'&&s.bridge.at)s.bridge.at+=diff;
 s.frozen=0;s.black=false;
 if(s.introPlay){s.introPlay=false;play()}commit()
}
function part(k){
  Shows.gotoPart(s.p,k,k===3?s.p.items.length-1:0);go('shows')
}
function startBridge(n,preview=false){
 if(![2,4].includes(n)||!preview&&(s.v!=='shows'||s.p.part!==3))return;
 s.bridge=Films.bridge(n,preview);go('bridge')
}
function askGame(){
 const rest=s.v==='shows'&&s.p.part===3;
 const desc=rest?'确认舞台清空、软花就位。先跟跳热身，再看七色换装猜颜色，最后击鼓传花。':'表演结束、舞台清空后再开始。准备一朵软花，先坐着跟跳，猜完七色换装，再击鼓选号。全班一起玩，约 45 分钟。';
 open(rest?'确认舞台已清空？':'开启互动游戏？',`<p class="askBody">${desc}</p><div class="dialogActions">${btn('close','返回')}${btn('game','进入号码盘')}${btn('warm','跟跳热身','action')}</div>`)
}
function warm(){
 Games.stop(s.g);Director814.direct(s.g,'capy',true);Director814.useStock(s.g);
 go('games')
}
function welcome(remote=false){
 if(!remote)send('hello')
 const e=$('.welcomeSheep');if(!e)return;e.classList.add('hello');setTimeout(()=>e.classList.remove('hello'),1800)
}
function toggleSound(){s.mute=!s.mute;if(!s.mute&&!s.vol)s.vol=65;volume();top();sync();persist();toast(s.mute?'已静音':s.v==='shows'||s.v==='finale'?'本环节保持静音':'声音已开启')}
function hide(){close();clean=!clean;document.body.classList.toggle('clean',clean);if(s.v==='shows'||s.v==='games')render();if(clean)toast('按 Esc 或轻点空白处恢复操作栏')}
function advance(){
 if(s.v==='intro'){if(s.introPlay)pause();else if(s.pos>=26.12)doIt('story');else play()}
 else if(s.v==='home')start();
  else if(s.v==='origin'){if(s.story<Paint.storyCount-1){s.story++;commit();sound('bell')}else part(0)}
  else if(s.v==='bridge'){
    if(!s.bridge.video.ended)Films.toggle(s.bridge,api());
    else doIt(s.bridge.preview?'backGame':'resumeShow')
  }
 else if(s.v==='shows')Shows.advance(s.p,api());
 else if(s.v==='games')Games.advance(s.g,api());
 else if(s.v==='finale')doIt(s.photo?'pose':'photo');
 else if(s.v==='album')doIt(s.pic?'picNext':'flip')
}
function back(){
 if(s.v==='origin'&&s.story){s.story--;commit()}
 else if(s.v==='finale'&&s.photo){s.photo=false;s.pose=false;commit()}
 else if(s.v==='album'&&s.pic)doIt('picPrev');
 else if(s.v==='album')leaveAlbum();
 else go('home')
}
function doIt(cmd){
 const [a,n]=cmd.split(':');
 if(a==='full')return full();
 if(audience)return;
 if(s.frozen)return thaw();
 switch(a){
  case 'close':close();break;
  case 'desk':desk();break;
  case 'toStep':seekStep(+n);break;
  case 'tapDrum':
    if(locked())break;
   if(s.mute||!s.drum){$('#deskMsg').textContent='请先恢复声音，并把鼓声调到 0 以上。';break}
   sound('drum');$('#deskMsg').textContent='试鼓 · 鼓声 '+s.drum+'%　总音量 '+s.vol+'%';break;
  case 'turnDate':sound('bell');break;
  case 'chapter':if(s.story!==+n){s.story=+n;commit();sound('bell')}break;
  case 'ignite':burst(.84,.24);send('ignite');sound('bell');break;
  case 'wrap':confirm('结束 814晚会？','回到主舞台，保留本场抽签进度与节目单。重新彩排可在主持台重置。','wrapped','结束晚会');break;
  case 'wrapped':s.startAt=0;go('home');break;
  case 'schedule':schedule();break;
  case 'guide':guide();break;
  case 'screen':connect();break;
  case 'edit':edit();break;
  case 'hold':freeze();break;
  case 'black':freeze(true);break;
  case 'clean':hide();break;
  case 'sound':toggleSound();break;
  case 'toggleSound':toggleSound();desk();break;
  case 'swapQuality':s.low=!s.low;commit();desk();break;
  case 'home':
   if(s.v==='home'){close();break}
   if(s.v==='shows'||s.v==='games'||s.v==='bridge'||s.introPlay)confirm('返回主舞台？','本环节会暂停，节目单和抽签进度保留。','homeNow','返回主舞台');
   else go('home');break;
  case 'homeNow':go('home');break;
  case 'start':case 'replay':start();break;
  case 'advance':advance();break;
  case 'back':back();break;
  case 'playpause':s.introPlay?pause():play();break;
  case 'show':case 'resumeShow':go('shows');break;
  case 'part':part(+n);break;
  case 'story':s.story=0;go('origin');break;
   case 'askGame':askGame();break;
   case 'bridge':startBridge(+n);break;
   case 'backGame':go('games');break;
   case 'warm':warm();break;
   case 'reelToggle':case 'reelReplay':if(s.v==='bridge')Films.toggle(s.bridge,api(),a==='reelReplay');break;
  case 'game':Games.stop(s.g);Director814.board(s.g);go('games');sound('bell');break;
  case 'hello':welcome();break;
  case 'album':
   if(s.v==='album'&&!s.pic){leaveAlbum();break}
   if(s.v==='shows'&&s.p.mode==='live'||s.v==='games'&&s.g.at||s.v==='bridge'||s.introPlay)confirm('暂时切到画卷？','现场播放或计时会暂停，画卷也会显示在观众屏上。','openAlbum','打开画卷');
   else enterAlbum();break;
  case 'openAlbum':enterAlbum();break;
  case 'return':leaveAlbum();break;
  case 'flip':s.flip=!s.flip;$('#album .arc').classList.toggle('reverse',s.flip);setTimeout(()=>{if(s.v==='album'&&!s.pic)commit()},450);sound('bell');break;
  case 'art':s.pic=+n;commit();break;
  case 'picNext':case 'picPrev':s.pic=Paint.adjacentArt(s.pic,a==='picNext'?1:-1);commit();break;
  case 'end':s.photo=s.pose=false;go('finale');break;
  case 'photo':s.photo=true;s.pose=false;commit();break;
  case 'pose':s.photo=true;s.pose=!s.pose;commit();break;
  case 'resetAll':confirm('重新开始晚会？','保留节目编排、开场时间与声音设置，清除本盘抽签记录与计时，保留本机素材。','fresh','确认重置');break;
  case 'fresh':{let {p,g,start,vol,mute,low,drum}=s;music.pause();s={...make(),start,vol,mute,low,drum};s.p.items=p.items;s.g.config=g.config;s.g.backing=g.backing;go('home');toast('已重置晚会，节目单保留。');break}
  case 'restore':if(saved){s=saved;saved=null;if(s.v==='intro')music.currentTime=s.pos;if(s.v==='games')Games.enter(s.g);commit()}break
 }
}
document.addEventListener('input',e=>{
 if(e.target.id!=='seek'||audience||s.v!=='intro'||s.frozen)return;
 s.pos=+e.target.value;music.currentTime=s.pos;s.since=Date.now();
 Paint.chase(drawRoot,s.pos);send('clock',{pos:s.pos,t:s.since,run:running()});
});
document.addEventListener('change',e=>{if(e.target.id==='seek'){e.target.blur();sync();persist()}});
document.addEventListener('pointerdown',unlock,{passive:true});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-b]'))return;
 if(clean&&!audience&&!s.frozen){hide();return}
 const b=e.target.closest('[data-do]');if(b&&!b.disabled)doIt(b.dataset.do)
});
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||modal.open||e.target.closest('input,textarea,select,[contenteditable]'))return;
 const k=e.key.toLowerCase();if(k==='f')return full();
 if(audience)return;unlock();
 if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible')&&e.target.closest('#games'))return;
 if(s.frozen){if(['escape','p','b'].includes(k))thaw();return}
  if(s.v==='bridge'&&['k','r'].includes(k)){e.preventDefault();doIt(k==='k'?'reelToggle':'reelReplay');return}
  if(s.v==='games'&&(!clean||['k','j','z','r','n','d','l'].includes(k)||/^\d$/.test(k))&&Games.key(s.g,api(),k)){e.preventDefault();return}
 if(k==='escape'){if(clean)hide();else if(s.v==='album')doIt(s.pic?'album':'return');return}
 if(k==='t')return schedule();
 if(k===' '||k==='arrowright'){e.preventDefault();advance()}
 else if(k==='arrowleft'&&['origin','album','finale'].includes(s.v))back();
 else if(k==='m')toggleSound();else if(k==='h')hide();else if(k==='b')freeze(true);else if(k==='p')freeze();else if(k==='c')desk()
});
const cv=$('#embers'),cc=cv.getContext('2d'),particles=[];
let width,height,scale,frameT=0,trail=0,lastBeat=0,lastHeart=0;
function size(){scale=Math.min(1.5,devicePixelRatio);width=innerWidth;height=innerHeight;cv.width=width*scale;cv.height=height*scale;cc.setTransform(scale,0,0,scale,0,0)}
window.addEventListener('resize',size);size();
function burst(x,y){
 if(s.low)return;
 const amt=56+Math.floor(Math.random()*28);
 for(let i=0;i<amt;i++){let a=6.283*i/amt,sp=.65+Math.random()*2.6;
 particles.push({x:x*width,y:y*height,vx:sp*Math.cos(a),vy:sp*Math.sin(a),life:1,dec:.008+Math.random()*.018,color:i%5?'#ffcf72':'#fff6dc'})}
}
function dust(t,d){
 if(s.pose&&s.v==='finale')return;
 if(s.v==='shows'||s.v==='album'||s.v==='origin'||s.low)return;
 if(s.v==='games'&&!particles.length){if(dust.busy){cc.clearRect(0,0,width,height);dust.busy=false}return}
 dust.busy=true;
 cc.clearRect(0,0,width,height);
 if(['home','intro','finale'].includes(s.v)){
  for(let i=0;i<53;i++){
   let it=t*(.016+i%4*.008)+i*21.786;
   let a=(Math.sin(it*4.9)+1)*.31,sz=.42+i%4*.45;
   cc.globalAlpha=a;cc.fillStyle='#ffd582';cc.beginPath();cc.arc((i*.173%1+.016*Math.sin(it*2))*width,(1-it%1)*height,sz,0,6.3);cc.fill()
  }
  if(t-trail>1.38&&(s.v==='finale'||(s.v==='intro'&&s.introPlay&&playhead()>21.67))){trail=t;burst(.05+Math.random()*.9,.10+Math.random()*.35)}
 }
 for(let i=particles.length-1;i>=0;i--){let p=particles[i];
  p.life-=p.dec*d;if(p.life<=0){particles.splice(i,1);continue}
  cc.globalAlpha=p.life;cc.beginPath();cc.moveTo(p.x,p.y);cc.lineWidth=1.65;cc.strokeStyle=p.color;
  p.vy+=.029*d;p.x+=p.vx*d;p.y+=p.vy*d;cc.lineTo(p.x,p.y);cc.stroke()
 }
 cc.globalAlpha=1
}
function tick(){
 if(!drawRoot||s.frozen)return;
 if(s.v==='shows')Shows.tick(drawRoot,s.p,{...api(),audience:audience||clean});
  else if(s.v==='games')Games.tick(drawRoot,s.g,api())
  else if(s.v==='bridge')Films.tick()
}
function loop(t){
 requestAnimationFrame(loop);if(s.frozen||document.hidden||t-frameT<(s.low?64:s.v==='intro'?14:31))return;
 const d=Math.min(3,(t-frameT)/16.7);frameT=t;const sec=t/1000;
 if(s.v==='intro'){const time=playhead();Paint.chase(drawRoot,time);if(time<5.1)Stage3D.frame(time)}
 else Stage3D.frame(sec);
 if(s.v==='games')Games.frame();
 dust(sec,d)
}
setInterval(tick,100);
// Pause projection interpolation while the real audio buffers or seeks.
if(!audience){
 for(const name of ['waiting','playing','seeking','seeked'])music.addEventListener(name,pushClock);
 setInterval(()=>{if(s.introPlay&&screenWin)pushClock()},160)
}
setInterval(()=>{
 if(audience)return;
 if(friend&&screenWin?.closed){friend=false;top();if($('#connect'))$('#connect').textContent='打开观众屏'}

 if(!s.frozen&&((s.v==='shows'&&s.p.mode==='live')||s.introPlay||s.v==='bridge'||s.v==='games'&&s.g.sessionAt))persist()
},950);
window.addEventListener('pagehide',()=>{if(!audience){send('disconnected');if(!s.frozen&&!saved)persist()}});
// Direct access to a picture is a visit to the album, never a new session.
if(!audience){
 const link=new URL(location.href),number=Number(link.searchParams.get('art'));
 if(Number.isInteger(number)&&number>0&&number<=Paint.artCount){
   s.v='album';s.returnV='home';s.pic=number;
   // Consume the shortcut once so a later refresh returns to the normal entrance.
   link.searchParams.delete('art');
   try{history.replaceState(history.state,'',link.href)}catch{}
 }
}
render();requestAnimationFrame(loop);
if(audience)ping('ready')
})();
