/* 只在主控生成随机结果；投影只读时间和序号。时间统一用毫秒、以本机墙钟为准。 */
(() => {
'use strict';
const {book,classic,filmIds}=Adventures;
const timeline=[
  ['传花规则',2,'准备一朵软花。鼓响传花，鼓停时由拿花的人选一张签。'],
  ['击鼓传花',33,'28 张签不重复。先读任务，人到齐再放原片。时间到可提前收尾。'],
  ['表情猜词',10,'共 18 题。看表情猜成语，主持人按需提示、揭晓和换题。']
];
const sources=Object.fromEntries(filmIds.map(id=>[id,[book[id].film]]));
const pad=n=>String(n).padStart(2,'0');
function shuffle(a){
  const b=a.slice();
  for(let i=b.length-1;i>0;i--){
    const k=Math.floor(Math.random()*(i+1));[b[k],b[i]]=[b[i],b[k]]
  }
  return b
}
function init(prior=null){
  return {version:5,mode:'board',cards:shuffle(classic),seen:[],video:null,
    done:[],passed:[],ledger:[],round:(prior?.round||0)+1,preset:'传花场',
    index:-1,id:'',at:0,elapsed:0,sessionAt:0,sessionMs:0,fromDrum:false,
    speed:1,backing:prior?.backing!==false,zoom:false,track:false,clip:false,answer:false,step:'ready',marks:[],file:'',duration:0,
    config:prior?.config||{},queue:[],mutedDemo:false,lesson:0,quiz:{index:0,hint:false,reveal:false,solved:[],ended:false}}
}
function valid(g){
  return g?.version===5&&Array.isArray(g.cards)&&g.cards.length===28&&new Set(g.cards).size===28&&
    g.cards.every(i=>classic.includes(i))&&['ledger','done','passed','seen'].every(k=>Array.isArray(g[k]))&&
    new Set([...g.done,...g.passed]).size===g.done.length+g.passed.length&&
    [...g.done,...g.passed].every(i=>Number.isInteger(i)&&i>=0&&i<28)&&
    g.ledger.every(r=>r&&book[r.id]&&(r.index===-1||g.cards[r.index]===r.id))
}
const remaining=g=>g.cards.map((_,i)=>i).filter(i=>!g.done.includes(i)&&!g.passed.includes(i));
const session=(g,t=Date.now())=>g.sessionMs+(g.sessionAt?Math.max(0,t-g.sessionAt):0);
function enter(g,t=Date.now()){if(!g.sessionAt)g.sessionAt=t}
function due(g){
  let m=session(g)/60000;
  for(let i=0;i<timeline.length;i++){if(m<timeline[i][1])return i;m-=timeline[i][1]}
  return timeline.length-1
}
function rate(g){return g.mode==='card'&&['demo','live'].includes(g.step)?g.speed:1}
function elapsed(g,t=Date.now()){return g.elapsed+(g.at?Math.max(0,t-g.at)*rate(g):0)}
function start(g,t=Date.now()){g.elapsed=0;g.at=t}
function pause(g,t=Date.now()){g.elapsed=elapsed(g,t);g.at=0}
function changeRate(g,x){if(![.5,.75,1,1.25,1.5].includes(x))return;const t=Date.now();g.elapsed=elapsed(g,t);if(g.at)g.at=t;g.speed=x}
function shift(g,diff){for(const k of ['at','sessionAt'])if(g[k])g[k]+=diff}
function stop(g,stamp=Date.now()){
  g.sessionMs=session(g,stamp);g.sessionAt=0;
  pause(g,stamp);
  if(g.mode==='drum')g.mode='board';
  if(['gift','draw'].includes(g.mode))card(g);
  if(g.step==='count'){g.step='ready';g.elapsed=0}
}
function board(g,drum=false){
  Object.assign(g,{mode:'board',step:'ready',elapsed:0,at:0,answer:false,zoom:false,lesson:0,fromDrum:drum,id:'',index:-1,video:null,track:false,clip:false})
}
function draw(g,n=-1){
  if(g.mode!=='board')return false;
  const pool=remaining(g);
  if(!pool.length||n!==-1&&!pool.includes(n))return false;
  const random=n===-1;
  if(random)n=pool[Math.floor(Math.random()*pool.length)];
  const index=pool.indexOf(n);
  g.queue=Array.from({length:19},(_,k)=>pool[(index-18+k+pool.length*20)%pool.length]);
  g.index=n;g.id=g.cards[n];g.mode=random&&pool.length>1?'draw':'gift';start(g);return true
}
function chase(g,t=Date.now()){
  const progress=Math.min(1,elapsed(g,t)/2350);
  return g.queue[Math.min(18,Math.floor(19*(1-(1-progress)**1.92)))]
}
function drum(g){if(!remaining(g).length)return false;board(g);g.mode='drum';g.fromDrum=false;g.length=8000+Math.floor(9001*Math.random());start(g);return true}
let playId=0;
function newVideo(n){return {n,serial:++playId,pos:0,ended:false,error:'',clock:0}}
function useStock(g){
  g.video=sources[g.id]?newVideo(sources[g.id][0]):null;
  g.clip=g.mutedDemo=g.track=false;
  g.file='';g.duration=0;g.marks=[]
}
function card(g,id=g.id,index=g.index){
  // An old custom demo must not silently replace a requested clip.
  const opts=book[id].ticket?{}:g.config[id]||{};
  Object.assign(g,{id,index,mode:'card',lesson:0,step:'ready',speed:1,zoom:false,answer:false,elapsed:0,at:0,queue:[],
    video:null,cue:opts.cue||'爱',marks:opts.marks?.slice()||[],duration:opts.duration||0,file:opts.file||'',clip:!!opts.clip,
    track:!!opts.track,mutedDemo:!!opts.mutedDemo});
  if(sources[id])useStock(g)
}
function direct(g,id,extra=false){
  if(!book[id])return;
  const n=g.cards.indexOf(id);
  if(book[id].ticket&&!remaining(g).includes(n))return;
  if(!book[id].ticket&&!extra)return;
  g.fromDrum=false;
  card(g,id,n)
}
function remember(g){
  const {cue,marks,duration,file,clip,track,mutedDemo}=g;
  if(!book[g.id]?.ticket)g.config[g.id]={cue,marks,duration,file,clip,track,mutedDemo}
}
function result(g,pass=false){
  if(g.mode!=='card')return false;
  if(g.index!==-1){
    if(!remaining(g).includes(g.index))return false;
    g[pass?'passed':'done'].push(g.index)
  }
  g.ledger.push({index:g.index,id:g.id,pass});g.mode=pass?'board':'win';g.at=g.elapsed=0;g.zoom=false;
  if(pass)board(g);return true
}
function deferBack(g,n){
  if(!g.passed.includes(n))return false;
  g.passed=g.passed.filter(i=>i!==n);
  g.ledger=g.ledger.filter(e=>!e.pass||e.index!==n);
  board(g);return true
}
function undo(g){
  let it=g.ledger.pop();if(!it)return;
  if(it.index!==-1){const k=it.pass?'passed':'done';g[k]=g[k].filter(n=>n!==it.index)}
  board(g);return it
}
function phase(g,key){g.step=key;g.answer=false;g.elapsed=0;g.at=0;if(key!=='ready'&&key!=='bell')start(g)}
function goal(g){
  if(g.video)return Reel814[g.video.n][2]*1000;
  return g.track&&g.duration>0?g.duration*1000:book[g.id].seconds*1000
}
function unit(g){
  const t=book[g.id],live=['live','bell'].includes(g.step);
  if(live&&['quiz','opposite'].includes(t.kind))return goal(g)/t.steps.length;
  if(live&&t.kind==='puzzle')return goal(g)/3;
  if(t.group===0||['tractor','final','shadow'].includes(t.kind))return 2000;
  return t.group===3||t.group===4?3200:2600
}
function calls(g){
  const s=g.cue;
  return s==='爱'?['出发','爱心','口袋','牛奶','热爱','可爱','矮树','海浪','爱好','舞台','跑开','友爱','爱笑','发呆','可爱','再见','喜爱','好帅','爱心','大海','爱','精彩','爱护','拜拜']:
    ['出发',s,'海浪','牛奶',s,s,'灯笼','小路',s,'礼物','舞台',s,'向前','左手',s,'再见',s,'音乐','花朵',s,'落日',s,s,'拜拜']
}
function listen(g,ms){
  if(g.track){
    let count=0;for(const n of g.marks){if(n*1000>ms)break;count++}
    const since=ms-(g.marks[count-1]||0)*1000;
    return {index:count,word:'',hit:count>0&&since<1050,angle:turnAngle(count,since),count}
  }
  const words=calls(g),step=goal(g)/words.length,i=Math.min(words.length-1,Math.floor(ms/step));
  const isTarget=words[i].includes(g.cue),delta=ms-step*i-500,hit=isTarget&&delta>=0;
  let count=words.slice(0,i).filter(w=>w.includes(g.cue)).length+(hit?1:0);
  return {index:i,word:words[i],hit,angle:turnAngle(count,hit?delta:1000),count}
}
function turnAngle(n,d){return n>0?Math.PI*((n-1)%2+(n%2?1:-1)*Math.min(1,Math.max(0,d/560))):0}
function scoreable(g){
  const t=book[g.id];
  return t&&!t.ticket&&!g.track&&!g.clip&&!g.video&&
    (t.group===0||['tractor','final','listen'].includes(t.kind))
}
function seekStep(g,index){
  const task=book[g.id];
  if(!task||!task.steps[index]||!['ready','demo'].includes(g.step)||g.clip||g.track)return;
  const keepPlaying=g.step==='demo'&&!!g.at;
  phase(g,'demo');
  g.elapsed=(index+(keepPlaying?0:.32))*unit(g);
  if(!keepPlaying)g.at=0
}
function scene(g,now=Date.now()){
  const task=book[g.id],live=g.step==='live'||g.step==='bell',one=unit(g),run=elapsed(g,now);
  let t=live?Math.min(run,goal(g)-1):run;
  if(g.step==='count'||g.step==='ready')t=0;
  const i=Math.floor(t/one)%task.steps.length,f=t%one/one,st=task.steps[i];
  let pose=st.pose,cap=st.text,call=null;
  if((live||g.step==='demo'&&g.track)&&task.kind==='listen'){
    call=listen(g,t%goal(g));pose=call.hit?'turn':'listen';
    cap=call.hit?'换向！':(call.word||'听到「'+g.cue+'」再换向');
  }
  if(live&&task.kind==='opposite'){
    if(f<.58)pose='listen';else cap+='　·　'+({right:'向右',left:'向左',down:'放手',up:'举手',lookDown:'低头',lookUp:'抬头'})[pose]+'才对'
  }
  if(task.kind==='puzzle'&&g.answer){cap='答案揭晓';pose='idea'}
  return {task,pose,cap,i,f,t,live,call,one}
}
function redeal(g){
  const keep={sessionMs:session(g),sessionAt:g.sessionAt?Date.now():0,quiz:g.quiz};
  Object.assign(g,init(g),keep)
}
window.Director814={sources,deferBack,newVideo,useStock,scoreable,seekStep,init,valid,timeline,remaining,pad,session,enter,due,elapsed,changeRate,start,pause,shift,stop,board,draw,chase,drum,card,direct,remember,result,undo,phase,goal,scene,unit,redeal};
})();
