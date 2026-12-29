/* 814 欢乐大冒险 · 主持人驱动的抽盒、示范、挑战和谢幕。 */
(() => {
'use strict';
const D=Director814,Q=Couplets814,{book,groups,extras}=Adventures,{pad}=D;
const {esc}=Media814;
const clock=ms=>{const n=Math.ceil(Math.abs(ms)/1000);return pad(Math.floor(n/60))+':'+pad(n%60)};
const tag=g=>g.index===-1?'特别加演':'第 '+pad(g.index+1)+' 号签';
const players=t=>t.n?'单人':'全班';
const path={
 mic:'M15 4a3 3 0 0 0-6 0v7a3 3 0 1 0 6 0zM5 10a7 7 0 0 0 14 0m-7 7v4m-4 0h8',
 music:'M9 18V5l12-3v14M9 9l12-3M9 18a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0m12-2a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0',
 dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3z M7.5 7.5H8m8 0h.5M12 12h.5M7.5 16.5H8m8 0h.5',
 drum:'M3 9q0-3 9-3t9 3v8q0 3-9 3t-9-3z M3 9q0 3 9 3t9-3M4 11l4 8 4-7 4 7 4-8M8 7 2 2m12 5 7-5',
 board:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 gear:'M4 7h10m4 0h2M4 17h3m4 0h9M14 4h4v6h-4zM7 14h4v6H7z',
 check:'m4 12 5 5L20 6',info:'M12 8v.1m0 4v5M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0',
 people:'M12 21v-2q0-5-5-5t-5 5v2m17-1v-1q0-4-4-5M3.5 7a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0M14 4a3.5 3.5 0 1 1 0 7',
 award:'M7 3h10v5q0 7-5 7T7 8z M7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 15v5m-5 1h10',
 file:'M3 10V5h7l3 3h8v12H3z M8 14h8m-4-3v6',
 stop:'M5 5h14v14H5z'
};
function ico(k){return path[k]?`<svg aria-hidden="true" viewBox="0 0 24 24" class="ico"><path d="${path[k]}"/></svg>`:Paint.icon(k)}
function btn(key,lab,cl='alt',icoKey='',extra=''){
  return `<button type="button" class="${cl}" data-b="${key}" ${extra}>${icoKey?ico(icoKey):''}${lab}</button>`
}
const tool=(k,lab,icoKey)=>btn(k,'','tool',icoKey,`title="${lab}" aria-label="${lab}"`);
const cap=(s,txt)=>{if(s&&s.textContent!==txt)s.textContent=txt};
const ribbon=`<svg class="arcLight" viewBox="0 0 160 45" aria-hidden="true"><path d="M-1 1Q78 64 161 6" fill="none" stroke="#ffb753" stroke-width="1.4"/>${Array.from({length:9},(_,i)=>{
  let t=i/8;return `<circle cx="${160*t}" cy="${1+126*t-121*t*t}" r="2.5" fill="#fff2ad"/>`
}).join('')}</svg>`;
function scenery(){
  const sides=[0,1].map(i=>`<div class="prosc p${i}"><i></i>${ribbon}<b></b><b></b><svg class="gCloud" viewBox="0 0 178 65"><use href="#cloud"/></svg></div>`).join('');
  const dots=Array.from({length:29},(_,i)=>`<i style="--x:${(i*31+7)%101}%;--y:${(i*i*17+2*i)%97}%;--lag:${-i*.37}s"></i>`).join('');
  return `<div class="tent" aria-hidden="true"><div class="rays"></div>${sides}<div class="gDots">${dots}</div></div>`
}
function logo(){return `<h1 class="bLogo"><span>814</span><strong>击鼓传花</strong></h1>`}
// A seal belongs to a number, not the secret task. A 7 × 4 deal uses each print four times.
// Deterministic across redraws, host and projector. No separate draw or stored image data.
const seals=['慢享安康','非同凡响','福暖相随','美梦成真','躺赢是福','喜气羊羊','马上翻身'];
const sealIndex=(g,i=g.index)=>(i+2*Math.floor(i/7)+(g.round||1)-1)%seals.length;
function seal(g,i=g.index){
  const n=sealIndex(g,i);
  return `<img class="paperCut" draggable="false" alt="${seals[n]}" src="seals/${pad(n+1)}.jpg">`
}
const prize=g=>g.index>=0&&g.cards[g.index]===g.id;
const openingMS=api=>api.low?950:1740;
function boardView(g){
 const left=D.remaining(g).length,draw=g.mode==='draw',held=g.passed.length;
 const lead=draw?'幸运号码揭晓中…':!left?held?'还有 '+held+' 张暂缓签，可在主持控制里放回。':'28 张签已全部完成！':g.fromDrum?'鼓声停！请拿到花的同学选一个号码':'鼓响传花，鼓停后选一张剪纸签';
 return `<div class="boardGame">
  <div class="boardTop"><div class="bstats">${ico('award')}<span>已完成</span><b>${g.done.length}</b><i>/ 28</i></div>${logo()}
  <div class="bwatch hostOnly" title="传花与猜词共 45 分钟，不会自动跳转">${ico('clock')}<span>游戏剩余</span><time data-remain>45:00</time></div>
  <div class="bwatch audienceOnly">余 ${left} 张</div></div>
  <div class="bLead" aria-live="polite">${lead}${!draw&&left?btn('rules','','hostOnly howB','info','aria-label="介绍玩法" title="介绍玩法"'):''}</div>
  <div class="boxGrid" role="group" aria-label="抽惩罚，28 张剪纸签">${g.cards.map((_,i)=>{
    const mark=g.done.includes(i)?'done':g.passed.includes(i)?'pass':'',label=pad(i+1)+' 号'+(mark==='done'?'，已完成':mark?'，稍后':'剪纸签');
    return `<button class="blind ${mark}" data-b="box:${i}" aria-label="${label}，${seals[sealIndex(g,i)]}" ${mark||draw?'disabled':''}>
      <span class="sealPaper" aria-hidden="true"><span class="serial"><b>${pad(i+1)}</b><i></i></span>
      ${seal(g,i)}${mark?`<em>${mark==='done'?'已完成':'稍后'}</em>`:''}</span></button>`
  }).join('')}</div>
  <div class="boardCommands hostOnly">${draw?btn('lock','直接揭晓','action','check'):`
   ${left?btn('drum',g.fromDrum?'重新击鼓':'开始传花',g.fromDrum?'alt':'action','drum'):btn('mix','再开一盘','alt','turn')}
   ${left?btn('random','随机抽签',g.fromDrum?'action':'alt','dice'):held?btn('catalog:deck','放回暂缓签','alt'):''}
   ${btn('quiz','表情猜词',left?'alt':'action','arrow')}
   ${btn('director','主持控制','alt','gear')}`}</div>
 </div>`
}
function giftView(g){
  return `<div class="openBox" role="status"><div class="unseal">
    <div class="bigSeal">${seal(g)}</div><strong>${tag(g)}</strong></div>
    ${btn('lock','跳过动画','alt hostOnly')}</div>`
}
function rulesView(g){
  return `<div class="fullShow howTo"><div class="flowerArt" aria-label="立体传花绣球"></div>
    <div class="ceremony"><p class="brow">814 欢乐大冒险</p><h1 class="gTitle">怎么玩？</h1>
    <div class="howSteps">
    <p><b>1</b><span><strong>鼓响传花，鼓停抽签</strong>花在谁手里，谁就从 28 张签里挑一个号码。</span></p>
    <p><b>2</b><span><strong>看清任务，邀请伙伴</strong>需要同伴就按签上人数邀请。有视频的签，等大家到齐再播放。</span></p>
    <p><b>3</b><span><strong>盖上印章，为彼此鼓掌</strong>完成后继续传花，也可以先把这张签留到稍后。</span></p>
    </div>
    <div class="bigOps hostOnly">${D.remaining(g).length?btn('drum','开始传花','action','drum'):''}${btn('return','自由选号','alt','board')}</div></div></div>`
}
function drumView(){
  return `<div class="fullShow drumShow"><div class="drumArt" aria-label="立体大鼓"></div><div class="ceremony">${Paint.face(4)}
    <p class="brow">814 欢乐大冒险</p><h1 class="gTitle">击鼓传花</h1><p>鼓响传花，鼓停选一张剪纸签。<br>花到谁手里，谁来抽签！</p>
    <div class="bigOps hostOnly">${btn('beatStop','立即停鼓','action','stop')}${btn('return','取消本轮','alt')}</div>
    <small class="hostOnly">8 到 17 秒随机停鼓 · 空格可提前停止</small></div></div>`
}
function ceremony(g){
 const left=D.remaining(g).length;
 return `<div class="fullShow curtainCall"><div class="trophyArt" aria-label="立体奖杯"></div><div class="ceremony">
  ${prize(g)?`<div class="winSeal">${seal(g)}</div>`:`<div class="hostFace">${Paint.face(1)}</div>`}
  <p class="brow">${tag(g)} · ${esc(book[g.id].title)}</p>
  <h1 class="gTitle">挑战成功</h1>
  <p>${left?'掌声送给刚才上场的同学！':'最后一张签揭晓，掌声送给大家！'}<br>本盘已完成 ${g.done.length} 张${g.passed.length?' · 暂缓 '+g.passed.length+' 张':''}</p>
  <div class="bigOps hostOnly">
   ${left?btn('drum','继续传花','action','drum'):''}
   ${btn('return','返回号码盘','alt','board')}
   ${btn('quiz','表情猜词',left?'alt':'action','arrow')}
   ${btn('director','主持控制','alt','gear')}</div>
 </div></div>`
}
function danceSound(g){
  if(!D.scoreable(g))return '';
  return btn('music','','tool',g.backing?'music':'mute',`title="${g.backing?'关闭游戏节拍':'开启游戏节拍'}" aria-label="${g.backing?'关闭游戏节拍':'开启游戏节拍'}" aria-pressed="${g.backing}"`)
}
// Text hints belong to the eight puzzles only. A hint is never the answer.
const puzzleArt=(g,t)=>t?.kind==='puzzle'&&!g.clip&&!g.track&&!g.answer;
const clues={
  snack:'想想手里的饼干，不必做减法。',
  race:'你刚刚接替了谁的位置？',
  month:'留意题目里的“至少”。',
  water:'想想污渍最后去了哪儿。',
  mirrorQ:'你往后退一步，它会怎样？',
  future:'睡一觉起来，它就换了名字。',
  seat:'一个人可以同时有两种身份。',
  light:'想想夜里的教室，按一下开关会怎样？'
};
function steps(g,t){
  if(t.kind==='puzzle'){
    const hint=g.step==='demo'&&puzzleArt(g,t)&&clues[g.id];
    const text=g.answer?'<b>谜底揭晓</b>'+esc(t.answer):hint?'线索 · '+esc(hint):'先猜一猜，听主持人揭晓';
    return `<div class="answerBox" aria-live="polite">${text}</div>`
  }
  if(t.kind==='listen')return `<div class="keywordBox"><span>听到</span><b>${esc(g.cue)}</b><span>就换向</span></div>`;
  if(g.clip)return `<div class="answerBox">看视频，跟着画面一起做。</div>`;
  if(t.kind==='quiz'||t.kind==='opposite')return `<div class="answerBox">跟着屏幕上的提示进行挑战。</div>`;
  const enabled=['ready','demo'].includes(g.step)&&!document.body.classList.contains('watch')&&!document.body.classList.contains('clean');
  return `<div class="stepMap">${t.steps.map((s,i)=>{
    const content=`<i>${i+1}</i>${s.text}`;
    return enabled?btn('step:'+i,content,'partBtn','',`data-move="${i}" title="查看第 ${i+1} 步"`):`<span data-move="${i}">${content}</span>`
  }).join('')}</div>`;
}
const rateMenu=(g,off=false)=>`<label class="movieRate"><select aria-label="示范速度" ${off?'disabled':''}>${[.5,.75,1,1.25,1.5].map(n=>`<option value="${n}" ${g.speed===n?'selected':''}>${n}×${n===.5?' 慢动作':n===1?' 正常':n===1.5?' 加速':''}</option>`).join('')}</select></label>`;
function topBar(g,t){
 return `<div class="taskTop"><div class="taskId"><strong>${tag(g)}</strong><span>${t.ticket?'击鼓传花':esc(t.category||'即兴加演')}</span></div>
  <div class="taskNav hostOnly">${btn('return','返回号码盘','navB','board')}${btn('pass',t.ticket?'稍后再做':'跳过本题','navB')}${btn('director','主持控制','navB','gear')}</div>
  <div class="audienceOnly blueTitle">814 · 击鼓传花</div></div>`
}
function ticketView(g,t){
 const cinema=Films.is(g),v=g.video,first=t.second&&!g.lesson;
 const zoom=cinema||!!t.photo;
 const quote=first?'':t.quote;
 const rate=cinema?`<div class="movieBar hostOnly">
   ${g.zoom||v.ended?btn('pause',Films.label(g),'moviePlay',g.at?'pause':v.ended?'turn':'play'):''}
   ${!v.ended?tool('replay','从头重播','turn'):''}${rateMenu(g)}
   ${btn('zoom',g.zoom?'返回任务':'全屏观看','movieFile',g.zoom?'small':'full')}</div>`:'';
 const stage=cinema?Films.shell(g):t.photo?`<img class="posePoster" src="${t.photo}" alt="椰汁广告动作示范">`:
   `<div class="theaterSky"></div><div class="floor"></div><canvas class="actor" role="img" aria-label="小羊舞台"></canvas>
    <div class="promptBadge">${t.second?'第 '+(g.lesson?'二':'一')+' 关':t.category}</div>`;
 return `<div class="taskStage ticketStage ${g.zoom?'zoomed':''} ${cinema?'onAir':t.photo?'poseTask':'liveTask'}">${topBar(g,t)}
   <div class="taskBody"><div class="movie">
     <div class="demoScreen">${stage}
       ${zoom?`<div class="zoomBtn hostOnly">${tool('zoom',g.zoom?'缩回舞台':'放大示范',g.zoom?'small':'full')}</div>`:''}
     </div>${rate}
   </div>
   <div class="prompt">
     <div class="promptHello">${seal(g)}<span>${cinema&&v.ended?'轮到你啦！':t.second?'学科挑战 · '+(g.lesson?'2':'1')+' / 2':t.category}</span></div>
     <h1 class="taskTitle">${esc(t.title)}</h1>
     <div class="parties"><span>${ico('people')}${t.party}</span>${cinema?`<span>${ico('clock')}原片 ${Math.round(Reel814[t.film][2])} 秒</span>`:''}</div>
     <div class="invite">${esc(t.invite)}</div>
     <p class="gRule">${esc(g.lesson?t.second:t.rule)}</p>
     ${quote?`<blockquote>“${esc(quote)}”</blockquote>`:''}
     <div class="taskActions hostOnly">
       ${cinema&&!v.ended?btn('pause',Films.label(g),'action',g.at?'pause':'play'):''}
       ${first?btn('lesson','进入第二关','action','arrow'):btn('done','完成挑战',cinema&&!v.ended?'alt':'action','check')}
       ${g.lesson?btn('previous','回到第一关','plainB'):''}
       ${t.photo?btn('zoom','放大海报','alt','full'):''}
     </div>
   </div></div>
 </div>`
}
function cardView(g){
  const t=book[g.id],play=!!g.at,demo=g.step==='demo',ready=g.step==='ready',live=g.step==='live',bell=g.step==='bell',count=g.step==='count',riddle=t.kind==='puzzle';
  if(t.ticket)return ticketView(g,t);
  const cover=ready&&puzzleArt(g,t);
  const teaching=(demo||ready)&&!(riddle&&g.answer);
  const name=g.clip?'本地视频':t.kind==='listen'?g.track?'音乐模式':'屏幕口令':riddle?'猜谜时间':t.kind==='tractor'?'跟跳示范':'动作示范';
  const top=topBar(g,t);
  return `<div class="taskStage ${g.zoom?'zoomed':''} ${live||count||bell?'running':''} ${g.clip?'film':''}">${top}
   <div class="taskBody"><div class="movie">
    <div class="demoScreen ${t.kind}${cover?' caseCover':''}">
      ${cover?`<div class="casePhoto">${Paint.detective()}<span class="caseBadge" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10a3 3 0 0 1 3-3"/></svg>草原小侦探</span></div>`:''}
<div class="theaterSky"></div><div class="floor"></div>
      <div class="demoLabel"><span class="demoNote">${live?(play?'挑战进行中':'挑战暂停'):bell?'挑战结束':name}</span><span class="speedTag">${g.speed}×</span></div>
      <canvas class="actor" role="img" aria-label="${esc(t.title)}动态示范"></canvas>
      <div class="demoTips" aria-live="polite"><small class="moveNum"></small><strong class="moveText"></strong></div>
      <div class="beatDots">${[0,1,2,3].map(i=>'<i></i>').join('')}</div>
      ${live||bell?'<div class="filmClock" data-clock></div>':''}
      <div class="zoomBtn hostOnly">${tool('zoom',g.zoom?'缩回舞台':cover?'放大画面':'放大示范',g.zoom?'small':'full')}</div>
      ${count?'<div class="countDown"><b>3</b><span>准备挑战</span></div>':''}
      ${bell?'<div class="timeUp">时间到</div>':''}
      <div class="movieLine"><i></i></div>
    </div>
    <div class="movieBar hostOnly">
      ${btn('pause',play?'暂停':teaching?demo?'继续示范':riddle?'看提示':'播放示范':'继续','moviePlay',play?'pause':'play',bell?'disabled':'')}
      ${tool('replay','从头重播','turn')}${danceSound(g)}${rateMenu(g,count)}
      ${g.zoom?btn('advance',teaching?'开始挑战':count?'立即开始':riddle&&!g.answer?'揭晓谜底':'完成挑战','action'):btn('media',t.kind==='listen'?'声音设置':'换示范','movieFile','file')}
    </div>
   </div>
   <div class="prompt">
     <div class="promptHello">${Paint.face(0)}<span>${teaching?'特别点播':count?'准备好了吗？':bell?'掌声鼓励！':'轮到你啦！'}</span></div>
     <h1 class="taskTitle">${t.kind==='listen'?'听到'+esc(g.cue)+'就换向':esc(t.title)}</h1>
     <div class="parties"><span>${ico('people')}${players(t)}</span><span class="level" aria-label="难度 ${t.stars} 星">${'★'.repeat(t.stars)}<i>${'★'.repeat(5-t.stars)}</i></span><span class="length">${ico('clock')}<time data-clock>${clock(D.goal(g)/g.speed)}</time></span></div>
     <p class="gRule">${esc(t.rule)}</p>${steps(g,t)}
     <div class="taskActions hostOnly">
      ${riddle&&!g.answer&&teaching?btn('answer','揭晓谜底','alt'):''}
      ${teaching?btn('start','开始挑战','action','play'):count?btn('now','立即开始','action','play'):btn(riddle&&!g.answer?'answer':'done',riddle&&!g.answer?'揭晓谜底':t.kind==='lucky'?'领取掌声':'完成挑战','action','check')}
      ${teaching&&!riddle?btn('done','直接完成','plainB'):!teaching&&!count?btn('retry','再来一次','plainB'):''}
      ${live&&g.track?btn('mark','换向 · J','alt'):''}
     </div>
   </div></div>
  </div>`
}

function director(g,api,tab='flow'){
  if(g.mode==='card'&&g.at){D.pause(g);api.commit()}
  const left=D.remaining(g).length;
  const minutes=api.gameMinute??1290,next=D.due(g);
  const time=min=>pad(Math.floor(min/60)%24)+':'+pad(min%60);
  const it=g.ledger.at(-1),recent=it?(it.index===-1?'加演':pad(it.index+1)+' 号')+' · '+book[it.id].title:'暂无记录';
  let m=minutes;
  const view=tab==='flow'?`<div class="gameRoad">${D.timeline.map(([name,len,desc],i)=>{
    const start=time(m);m+=len;
    const jump=['rules','drum','quiz'][i];
    const lab=['看规则','开始传花','开始猜词'][i];
    return `<div class="roadRow ${i===next?'roadNow':''}"><div><time>${start}</time><small>${len} 分钟</small></div>
      <div><b>${name}${i===next?' · 建议环节':''}</b><p>${desc}</p></div>
      <div>${btn(jump,lab,'alt','',i===1&&!left?'disabled':'')}</div></div>`
  }).join('')}<div class="roundHelp"><b>主持提示</b><span>鼓声 8–17 秒随机停</span><span>数字键输入 01–28，或空格随机抽签</span><span>最后留 10 分钟猜词</span></div></div>`:tab==='reels'?Films.library(g,btn)+`
    <div class="libraryIntro"><b>7 张现场签</b><p>现场签不需要播放视频。学科签分两关完成。</p></div>
    <div class="gameLibrary">${g.cards.map((id,i)=>book[id].film?'':btn('choose:'+i,`<small>${pad(i+1)} 号</small><b>${book[id].title}</b>`,'libItem','',D.remaining(g).includes(i)?'':'disabled')).join('')}</div>`:tab==='deck'?`
  <div class="roundData"><b>第 ${g.round} 盘 · ${g.preset}</b><p>完成 ${g.done.length} 张，暂缓 ${g.passed.length} 张，还能选 ${left} 张。加演不占号码。</p></div>
  <div class="deckRow"><div><b>撤销上一条记录</b><p>${recent}</p></div>${btn('undo','撤销','alt','turn',it?'':'disabled')}</div>
  ${g.passed.map(i=>`<div class="deckRow"><div><b>${pad(i+1)} 号 · ${book[g.cards[i]].title}</b><p>暂缓</p></div>${btn('bring:'+i,'放回号码盘','alt')}</div>`).join('')}
  <div class="deckRow"><div><b>重新洗牌</b><p>保留 21 个视频和 7 张现场签，重新安排号码。</p></div>${btn('mix','重洗','alt','turn')}</div>
  <div class="played">${g.ledger.slice().reverse().map(e=>`<span>${e.index===-1?'加演':pad(e.index+1)} · ${book[e.id].title}${e.pass?'（暂缓）':''}</span>`).join('')}</div>`:
  `<div class="filters"><input type="search" placeholder="搜索题名或玩法" aria-label="搜索挑战" maxlength="50">
  <label><select aria-label="筛选类别"><option value="">全部类别</option>${groups.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
  <label><select aria-label="筛选玩法"><option value="">全部玩法</option><option value="1">单人</option><option value="0">全班</option></select></label></div>
  <p class="libMsg"></p><div class="gameLibrary"></div>`;
  api.open('主持控制 · 欢乐大冒险',`<div class="stageDesk">
   <div class="bTabs">${[['flow','45 分钟流程'],['reels','28 张签'],['all',extras.length+' 个加演'],['deck','本盘管理']].map(([k,n])=>btn('catalog:'+k,n,tab===k?'active':'')).join('')}</div>
   ${view}</div>`,'directorB');
  const box=document.querySelector('.stageDesk');
  box.onclick=e=>{const b=e.target.closest('[data-b]');if(b&&!b.disabled)action(g,api,b.dataset.b)};
  const filters=box.querySelector('.filters');
  if(filters){
    function list(){
      const [q,k,n]=filters.querySelectorAll('input,select'),query=q.value.trim().toLowerCase();
      const hits=extras.filter(t=>(!k.value||t.group===Number(k.value))&&(!n.value||t.n===Number(n.value))&&(t.title+t.rule).toLowerCase().includes(query));
      box.querySelector('.libMsg').textContent=hits.length+' 题 · 盘外加演仅供临时救场，不占签号。';
      box.querySelector('.gameLibrary').innerHTML=hits.map(t=>{
        return btn('direct:'+t.id,`<small>${players(t)}</small><b>${t.title}</b><span>加演</span>`,'libItem')
      }).join('')||'<p>没有匹配的挑战，换个筛选条件试试。</p>'
    }
    filters.oninput=list;list()
  }
}
function ask(g,api,title,desc,key,lab){
  api.open(title,`<p class="askBody">${desc}</p><div class="dialogActions"><button data-do="close" class="alt">返回</button>${btn(key,lab,'action')}</div>`);
  document.querySelector('#panelContent [data-b]').onclick=()=>{api.close();action(g,api,key)}
}
function action(g,api,cmd){
 if(api.remote||api.frozen)return;
 const [a,x]=cmd.split(':'),isCard=g.mode==='card',t=book[g.id],now=Date.now();
 if(a==='director'||a==='catalog')return director(g,api,x);
 api.close();
 if(a==='quiz'){
   api.quiet();D.board(g);g.mode='quiz';
   if(g.quiz.ended)g.quiz=Q.restore();
   api.commit();return
 }
 if(g.mode==='quiz'&&a.startsWith('q'))return Q.action(g,api,a,ask);
 if(a==='rules'){api.quiet();D.board(g);g.mode='rules';api.commit();return}
 if(a==='blindBack'){D.board(g,g.fromDrum);api.commit();return}
 if(a==='nextRound'){api.quiet();D.redeal(g);api.commit();api.sound('bell');return}
 if(a==='mix')return ask(g,api,'重新洗牌？','保留同样的 28 张签，重置本盘抽签记录。节目单、游戏时长和猜词进度保持不变。','nextRound','确认洗牌');
 if(a==='undo'){const it=D.undo(g);api.commit();if(it)api.toast('已撤销「'+book[it.id].title+'」');return}
 if(a==='bring'){if(D.deferBack(g,+x)){api.commit();api.toast(pad(+x+1)+' 号已放回号码盘')}return}
 if(a==='advance')return advance(g,api);
 if(a==='direct'&&book[x]&&!book[x].ticket){api.quiet();D.direct(g,x,true);api.commit();api.sound('bell');return}
 if(a==='return'){
   if(isCard&&['count','live'].includes(g.step)){
     if(g.at){D.pause(g);api.commit()}
     return ask(g,api,'先回到号码盘？','本次计时会停止，稍后可以重新选择。','blindBack','返回号码盘')
   }
   api.quiet();D.board(g,isCard&&g.fromDrum);api.commit();return
 }
 if(a==='drum'){
   if(!D.drum(g))return;
   api.quiet();lastHit=0;api.commit();return
 }
 if(g.mode==='drum'&&a==='beatStop'){
   D.board(g,true);api.commit();api.sound('stopDrum');return
 }
 if(a==='choose'){
   if(!D.remaining(g).includes(+x))return;
   D.board(g)
 }
 if(['random','box','choose'].includes(a)){
   if(!D.draw(g,a==='random'?-1:Number(x)))return;
   api.quiet();lastChase=-1;api.commit();api.sound(g.mode==='gift'?'pop':'bell');return
 }
 if(a==='lock'){
   if(g.mode==='draw'){g.mode='gift';D.start(g);api.commit();api.sound('pop')}
   else if(g.mode==='gift'){D.card(g);api.commit()}
   return
 }
 if(!isCard)return;
 if((a==='pause'||a==='replay')&&g.step==='ready'&&puzzleArt(g,t))g.zoom=false;
 if(Films.is(g)&&['pause','replay'].includes(a))return Films.toggle(g,api,a==='replay');
 if(t.ticket&&!['lesson','previous','pass','passNow','zoom','rate','done'].includes(a))return;
 switch(a){
   case 'lesson':case 'previous':
     if(!t.second)return;
     g.lesson=a==='lesson'?1:0;api.sound('bell');break;
   case 'pass':
     if(g.at){D.pause(g);api.commit()}
     return ask(g,api,t.ticket?'这张签稍后再做？':'先跳过这一题？',t.ticket?'号码暂时移出抽签。需要时可从「主持控制 → 本盘管理」放回。':'这次加演不会计入号码盘。','passNow',t.ticket?'稍后再做':'跳过');
   case 'passNow':api.quiet();D.result(g,true);break;
   case 'zoom':if(t.ticket&&!t.photo&&!t.film)return;g.zoom=!g.zoom;break;
    case 'media':if(g.at){D.pause(g);api.commit()}return Media814.configure(g,api);
    case 'rate':D.changeRate(g,+x);break;
    case 'mark':
      if(!g.track||!g.at||!['live','demo'].includes(g.step))return;
      Media814.addMark(g);api.patch('marks',g.marks);api.persist();api.toast('已标记 '+g.marks.length+' 次换向');return;
    case 'answer':
      if(g.at)D.pause(g);g.answer=true;g.zoom=false;
      if(['count','live'].includes(g.step)){g.step='ready';g.elapsed=0}
      api.sound('bell');break;
    case 'music':g.backing=!g.backing;break;
    case 'step':D.seekStep(g,Number(x));break;
    case 'start':case 'retry':
      g.zoom=false;D.phase(g,'count');lastCount=0;api.quiet();break;
    case 'now':
      D.phase(g,'live');if(g.track||g.clip)api.quiet();else api.sound('bell');break;
    case 'pause':
      if(g.step==='bell')return;
      if(g.track||g.clip)api.quiet();
      if(g.at)D.pause(g);
      else if(g.step==='ready')D.phase(g,'demo');
      else g.at=now;
      break;
    case 'replay':api.quiet();D.phase(g,['live','bell','count'].includes(g.step)?'live':'demo');break;
    case 'done':
      if(t.second&&!g.lesson){g.lesson=1;api.sound('bell');break}
      if(t.kind==='puzzle'&&!g.answer){g.answer=true;api.sound('bell');break}
      api.quiet();D.result(g);api.commit();api.sound('win');return;
    default:return
  }
  api.commit()
}
let lastCount=0,lastChase=-1,lastHit=0,screen=null;
function render(root,g,api){
  const view=({rules:rulesView,board:boardView,draw:boardView,drum:drumView,card:cardView,gift:giftView,win:ceremony,quiz:x=>Q.view(x,btn)})[g.mode];
  const origin=g.mode==='gift'?root.querySelector('[data-b="box:'+g.index+'"]')?.getBoundingClientRect?.():null;
  root.dataset.sub=g.mode;
  root.classList.toggle('viewOnly',!!api.audience);
  if(!Films.is(g))Films.stop();
  root.innerHTML=scenery()+view(g);
  screen={root,g,api,actor:root.querySelector('.actor'),cursor:null,anim:-1};
  if(g.mode!=='card')Media814.stop();
  if(g.mode==='rules')api.model(root.querySelector('.flowerArt'),'flower');
  if(g.mode==='drum')api.model(root.querySelector('.drumArt'),'drum');
  if(g.mode==='win')api.model(root.querySelector('.trophyArt'),'trophy');
  if(g.mode==='gift'){
    const node=root.querySelector('.unseal'),to=node?.getBoundingClientRect?.();
    if(to?.height){
      const dx=origin?(origin.left+origin.width/2-to.left-to.width/2):0;
      const dy=origin?(origin.top+origin.height/2-to.top-to.height/2):to.height*.16;
      screen.fly={node,dx,dy,start:origin?Math.min(.4,origin.height/to.height):.42}
    }
  }
  if(Films.is(g)){Media814.stop();Films.mount(root,g,api)}
  else if(g.mode==='card')Media814.attach(root,g,api);
  root.onclick=e=>{
    if(api.remote||api.audience||api.frozen)return;
    const b=e.target.closest('[data-b]');
    if(!b&&g.mode==='card'&&e.target.closest('.demoScreen')&&['ready','demo'].includes(g.step)){
      if(book[g.id].photo)return action(g,api,'zoom');
      if(!book[g.id].ticket||Films.is(g))return action(g,api,'pause')
    }
    if(b&&!b.disabled)action(g,api,b.dataset.b)
  };
  root.onchange=e=>{if(!api.audience&&e.target.matches('.movieRate select')){const v=e.target.value;e.target.blur();action(g,api,'rate:'+v)}};
  paint(root,g,api,Date.now());frame(Date.now(),true)
}
function paint(root,g,api,now){
  if(g.mode==='board'||g.mode==='draw'){
    const remain=45*60000-D.session(g,now),timer=root.querySelector('[data-remain]');
    if(timer){cap(timer,(remain<0?'+':'')+clock(remain));if(remain<0)cap(timer.previousElementSibling,'已超时')}
    if(g.mode==='draw'){
      const i=D.chase(g,now);
      if(i!==screen.cursor){
        root.querySelector('.chasing')?.classList.remove('chasing');
        root.querySelector('[data-b="box:'+i+'"]')?.classList.add('chasing');screen.cursor=i
      }
    }
    return
  }
  if(g.mode!=='card')return;
  if(Films.is(g)){Films.tick();return}
  if(book[g.id].ticket)return;
  const o=D.scene(g,now),t=o.task;
  const elapsed=D.elapsed(g,now);
  const pos=o.live?Math.min(1,elapsed/D.goal(g)):g.clip||g.track?elapsed%(g.duration*1000)/(g.duration*1000):(o.i+o.f)/t.steps.length;
  root.querySelector('.movieLine i').style.transform='scaleX('+(g.step==='count'?0:pos)+')';
  const dots=root.querySelectorAll('.beatDots i');
  dots.forEach((a,i)=>a.classList.toggle('lit',i===Math.floor(o.f*4)));
  root.querySelectorAll('[data-clock]').forEach(e=>cap(e,clock(Math.max(0,D.goal(g)-(o.live?elapsed:0))/g.speed)));
  if(g.step==='count')cap(root.querySelector('.countDown b'),String(Math.max(1,3-Math.floor(elapsed/1000))));
   const move=o.call?o.call.hit?'换向提示':'仔细听':g.step==='ready'&&t.kind!=='puzzle'?'准备':'第 '+(o.i+1)+' 步';
  cap(root.querySelector('.moveNum'),move);
  cap(root.querySelector('.moveText'),o.cap);
  root.querySelector('.demoTips').classList.toggle('flashCue',!!o.call?.hit);
  if(o.i!==screen.cursor){
    root.querySelectorAll('[data-move]').forEach(el=>el.classList.toggle('on',+el.dataset.move===o.i));screen.cursor=o.i
  }
  Media814.pump(g)
}
function frame(now=Date.now(),force=false){
  if(!screen)return;
  const {root,g,actor,api}=screen;
  if(g.mode==='gift'&&screen.fly){
    const {node,dx,dy,start}=screen.fly;
    const t=api.low?1:Math.min(1,Math.max(0,D.elapsed(g,now))/590);
    const rem=(1-t)**3;
    const scale=1-(1-start)*rem+.066*Math.sin(Math.PI*t)**2;
    node.style.transform=`translate3d(${dx*rem}px,${dy*rem}px,0) rotateY(${rem*30}deg) rotateZ(${rem*-8}deg) scale(${scale})`;
    if(t>=1)screen.fly=null
  }
  if(g.mode!=='card'||!actor||actor.offsetWidth===0)return;
  const size=actor.clientWidth+':'+actor.clientHeight;
  const o=D.scene(g,now);
  if(book[g.id].ticket&&g.lesson)o.pose='heart';
  const still=g.step==='ready'||g.step==='count';
  const anim=still&&!api.low?Math.floor(now/65):Math.floor(o.t/28);
  if(!force&&screen.anim===anim&&screen.size===size)return;
  screen.anim=anim;screen.size=size;
  if(still&&!api.low)o.f=.16+.036*Math.sin(now/460);
  Puppet814.stage(actor,o)
}
function tick(root,g,api){
  const now=Date.now(),elapsed=D.elapsed(g,now);
  paint(root,g,api,now);
  if(api.remote||!g.at||Films.is(g))return;
  if(g.mode==='draw'){
    if(elapsed>=2350)action(g,api,'lock');
    else if(lastChase!==D.chase(g,now)){lastChase=D.chase(g,now);api.sound('tick')}
  }else if(g.mode==='gift'){
    if(elapsed>446&&!screen.spark){api.sound('glitter');screen.spark=true}
    if(elapsed>=openingMS(api))action(g,api,'lock')
  }
  else if(g.mode==='drum'){
    if(elapsed>=g.length)action(g,api,'beatStop');
    else if(now-lastHit>=425){lastHit=now;api.sound('drum')}
  }else if(g.mode==='card'){
    if(g.step==='count'){
      if(elapsed>=3000)return action(g,api,'now');
      const n=3-Math.floor(elapsed/1000);if(lastCount!==n){api.sound('tick');lastCount=n}
    }else if(g.step==='live'&&elapsed>=D.goal(g)){
      D.pause(g);g.elapsed=D.goal(g);g.step='bell';g.zoom=false;
      api.commit();api.sound('bell')
    }
  }
}
function advance(g,api){
 const left=!!D.remaining(g).length;
 let cmd={rules:left?'drum':'return',board:!left?'quiz':g.fromDrum?'random':'drum',drum:'beatStop',gift:'lock',draw:'lock',win:left?'drum':'quiz',quiz:'qAdvance'}[g.mode];
 if(g.mode==='card'){
   const t=book[g.id];
   if(Films.is(g))cmd=g.video.ended?'done':'pause';
   else if(t.ticket)cmd=t.second&&!g.lesson?'lesson':g.zoom?'zoom':'done';
   else cmd=g.answer?'done':['live','bell'].includes(g.step)?t.kind==='puzzle'?'answer':'done':g.step==='count'?'now':'start'
 }
 if(cmd)action(g,api,cmd)
}
let typed='',typedAt=0;
function key(g,api,k){
  if(g.mode==='quiz'){
    const a=({i:'qHint',arrowleft:'qPrev',arrowright:'qAdvance',n:'qNext',g:'director',l:'return'})[k];
    if(!a)return false;action(g,api,a);return true
  }
  if(g.mode==='board'&&/^\d$/.test(k)){
    if(Date.now()-typedAt>1800)typed='';
    typed+=k;typedAt=Date.now();
    if(typed.length===2){
      const i=Number(typed)-1;typed='';
      if(D.remaining(g).includes(i))action(g,api,'box:'+i);
      else api.toast('请选还没盖章的号码 01 至 28');
    }
    return true
  }
  typed='';
  const a=k==='l'?'return':k==='n'&&g.mode==='board'?'random':k==='d'&&g.mode==='board'?'drum':
    k==='g'?'director':g.mode==='card'?({j:'mark',k:'pause',r:'replay',s:'pass',z:'zoom',escape:g.zoom?'zoom':''})[k]:'';
  if(!a||['draw','gift','drum'].includes(g.mode)&&k==='g')return false;
  action(g,api,a);return true
}
function stop(g,stamp){D.stop(g,stamp);Films.stop();release()}
function release(){screen=null;Media814.stop()}
function restore(g,stamp){
 if(!D.valid(g)){
   // Existing show orders and user media stay where they were. Only carry over
   // a result if the same numbered task is still in this edition.
   const fresh=D.init();
   if(g&&[3,4,5].includes(g.version)&&g.config&&typeof g.config==='object'){
     fresh.config=g.config;fresh.backing=g.backing!==false;
     if(g.version===4&&Array.isArray(g.cards)&&g.cards.length===28){
       const kept=new Set();
       for(let i=0;i<28;i++){
         const id=g.cards[i],j=fresh.cards.indexOf(id);
         if(j===-1||kept.has(id))continue;
         [fresh.cards[j],fresh.cards[i]]=[fresh.cards[i],fresh.cards[j]];
         kept.add(id)
       }
       for(const e of Array.isArray(g.ledger)?g.ledger:[]){
         if(!e||!book[e.id]||!Number.isInteger(e.index))continue;
         if(e.index>=0&&fresh.cards[e.index]===e.id&&D.remaining(fresh).includes(e.index)){
           fresh[e.pass?'passed':'done'].push(e.index);
           fresh.ledger.push({index:e.index,id:e.id,pass:!!e.pass})
         }
       }
       fresh.seen=Array.from(new Set(Array.isArray(g.seen)?g.seen.filter(n=>Number.isInteger(n)&&Reel814[n]):[]))
     }
   }
   return fresh
 }
 g.quiz=Q.restore(g.quiz);
 g.lesson=book[g.id]?.second&&g.lesson===1?1:0;
 g.config=g.config||{};
 if(!['rules','board','draw','drum','gift','card','win','quiz'].includes(g.mode)||
     ['gift','draw','card','win'].includes(g.mode)&&(!book[g.id]||g.index!==g.cards.indexOf(g.id)))D.board(g);
 if(g.mode==='card'&&book[g.id]?.ticket){
   if(!D.remaining(g).includes(g.index))D.board(g);
   else if(g.video?.n!==(book[g.id].film||undefined)||g.clip||g.track)D.card(g)
 }
 g.backing=g.backing!==false;
 D.stop(g,stamp||Date.now());return g
}
window.Games={init:D.init,enter:D.enter,shift:D.shift,render,advance,stop,tick,key,frame,release,restore};
})();
