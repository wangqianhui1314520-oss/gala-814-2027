/* 单一导播表驱动首页、当前环节和主持人转场提示。分钟仅用于排期。 */
(() => {
 'use strict';
 const parts=[
   ['音乐开场',5,'start','灯光就位，播放序曲。片尾停留在片名，向大家问好。'],
   ['元旦溯源',5,'story','读“旦”字，翻到 1 月 1 日，再打开小剧场。末页直接进入第一个节目的报幕。'],
   ['节目表演',130,'part:0','报幕后手动开演。按 K 点播或暂停，最后一场点击封面切换公堂。播完等谢幕再切场。'],
   ['撤台换场',10,'part:3','撤下道具，准备软花。屏幕保持安静，主持人确认后再击鼓。'],
   ['击鼓传花',35,'askGame','2 分钟说明规则，33 分钟传花。停鼓听一声羊叫。28 张剪纸签不重复，21 段视频只在抽中后点播。'],
   ['表情猜词',10,'quiz','全场看表情猜四字词语。空格揭晓，再按一次换题。最后一题后送上新年祝福。'],
   ['新年祝福',5,'end','祝 814 的同学和老师新年快乐。停留在祝福画面，大家可以合影。']
 ];
 const roots=[0,1,2,4,6],pad=x=>String(x).padStart(2,'0');
 function index(s){return ({intro:0,origin:1,shows:s.p?.part===3?3:2,games:s.g?.mode==='quiz'?5:4,finale:6})[s.v]??-1}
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
   const act=i<2?i:i<4?2:i<6?3:4;
   const here=s.v==='games'?({rules:'玩法说明',drum:'击鼓传花',card:'现场挑战',quiz:'表情猜词',win:'挑战成功'})[s.g.mode]||'击鼓传花':null;
   return '第'+'一二三四五'[act]+'幕　'+(here||parts[i][0]);
 }
 window.Flow814={parts,roots,plan,index,schedule,label};
})();
