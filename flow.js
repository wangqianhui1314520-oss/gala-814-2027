/* 单一导播表驱动首页、当前环节和主持人转场提示。分钟仅用于排期。 */
(() => {
 'use strict';
 const parts=[
   ['音乐开场',5,'start','灯光就位，播放序曲。片尾停留在片名，向大家问好。'],
   ['元旦溯源',5,'story','读“旦”字，翻到 1 月 1 日，再打开小剧场。末页点「三色亮幕」，静音短片过渡到第一个节目。'],
   ['节目表演',130,'part:0','一张节目单连续演出，换装、调麦时间灵活安排。确认开演才计时，网页静音。'],
   ['撤台换场',10,'part:3','撤掉道具，准备软花。确认舞台已清空，再播放「慢慢来」。'],
   ['互动游戏',45,'askGame','树下跟跳 3 分、击鼓抽盒 27 分、开车与听词 8 分、同步舞 4 分、掌声颁奖 3 分。'],
   ['自由清唱与合影',5,'end','请大家一起清唱或直接合影。网站保持静音，合影时可定格烟花。']
 ];
 const roots=[0,1,2,4,5],pad=x=>String(x).padStart(2,'0');
 function index(s){return ({intro:0,origin:1,shows:s.p?.part===3?3:2,bridge:s.bridge?.video?.n===4?1:3,games:4,finale:5})[s.v]??-1}
 function clock(t){return pad(Math.floor(t/60)%24)+':'+pad(t%60)}
 function plan(start){
   const [h,m]=start.split(':').map(Number);let t=h*60+m;
   return parts.map(([name,len,cmd,note],i)=>({name,len,cmd,note,i,time:clock(t),end:clock(t+=len),tomorrow:t>=1440}))
 }
 function schedule(s,open,persist){
   const {btn,icon}=Paint,at=index(s);
   function rows(){
     const items=plan(s.start),next=items[Math.max(0,at)];
     return `<div class="director"><span>${at===-1?'准备开场':'现场提示'}</span><p>${next.note}</p></div>
     <div class="steps814">${items.map(({name,len,i,time,end,note})=>{
       const here=i===at;
       const count=i===2?s.p.items.length:null;
       const status=here?'当前':i===at+1?'下一步':len+' 分';
       return `<button data-do="toStep:${i}" class="step814" aria-current="${here?'step':'false'}" title="${note}">
        <i>${pad(i+1)}</i><time>${time} <span>– ${end}</span></time><b>${name}${count===null?'':` <em>${count} 个节目</em>`}</b><small>${status}</small>${icon('enter')}</button>`
     }).join('')}</div>`
   }
   const end=()=>{const x=plan(s.start).at(-1);return '预计 '+(x.tomorrow?'次日 ':'')+x.end+' 谢幕'};
   open('晚会流程',`<div class="plan814"><label>开场 <input id="start" type="time" value="${s.start}"></label><span>3 小时 20 分</span><strong id="planEnd">${end()}</strong></div>
     <div id="times">${rows()}</div><div class="dialogActions">${btn('edit','节目编排')}${btn(at<0?'start':'close',at<0?'开启晚会':'回到现场','action')}</div>`,'flow814');
   document.getElementById('start').oninput=e=>{
     if(!/^\d\d:\d\d$/.test(e.target.value))return;
     s.start=e.target.value;document.getElementById('times').innerHTML=rows();
     document.getElementById('planEnd').textContent=end();persist()
   }
 }
 function label(s){
   const i=index(s);if(i<0)return '';
   const act=i<2?i:i<4?2:i-1;
   const here=s.v==='games'?({rules:'玩法说明',drum:'击鼓传花',card:'现场挑战',award:'欢乐颁奖',win:'挑战成功'})[s.g.mode]||'欢乐大冒险':null;
   return '第'+'一二三四五'[act]+'幕　'+(here||parts[i][0]);
 }
 window.Flow814={parts,roots,plan,index,schedule,label};
})();
