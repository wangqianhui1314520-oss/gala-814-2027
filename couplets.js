/* 压轴猜词。题干和谜底分开渲染，投影未揭晓时没有答案文本。 */
(()=>{
'use strict';
const list=[
 ['✋ 🤐 🚶 🫙','守口如瓶','这件事只有你知道。','嘴闭得像瓶口一样严，形容严守秘密。'],
 ['⬅️ 🤔 ➡️ 🤔','左思右想','两边都要动动脑筋。','一遍又一遍，反复考虑。'],
 ['🍧 🍧 ✋ 🪦','绵绵不绝','前两字相同，想想连日的细雨。','连续不断，没有停歇。'],
 ['➖ 🀄 📖 🎺','横七竖八','有两个数字，形容摆放得很乱。','有的横，有的竖，杂乱无章。'],
 ['👋 🥬 😊 🏊','大材小用','让短跑冠军去取讲台上的粉笔。','让有大本领的人只做小事情。'],
 ['🪞 🧎 🎫 🐘','金桂飘香','秋天走过树下，鼻子先发现了它。','金黄的桂花开了，香气随风飘来。'],
 ['🐦 👄 🤤 💡','鸟语蝉鸣','夏日的树梢传来两种声音。','鸟儿歌唱，知了鸣叫。'],
 ['👄 🧱 🐍 🧍','唇枪舌战','辩论赛上，双方谁也不让谁。','双方用言语激烈交锋。'],
 ['🖌️ 🐍 ➕ 🦶','画蛇添足','本来就完成了，却多此一举。','做了多余的事，反而坏了效果。'],
 ['🐯 👃 🐍 ✂️','虎头蛇尾','开头气势很大，后来草草收场。','开始很有劲头，结尾却很马虎。'],
 ['🐔 ✈️ 🥚 👊','鸡飞蛋打','本想一举两得，结果两头落空。','比喻两头都没顾上，什么也没得到。'],
 ['👀 🍓 ⛔ 🥵','望梅止渴','想象酸酸的果子，嘴里就有了口水。','借着想象暂时安慰自己。'],
 ['➡️ 🐂 🎹','对牛弹琴','听众可能听不懂你的演奏。','说话没有看对象，对方听不懂。'],
 ['🖊️ 🛶 🔍 🗡️','刻舟求剑','船已经离开原地，记号却跟着船走了。','情况已经变了，办法却还停在原地。'],
 ['🙅‍♀️ 👂 🔒 🔔','掩耳盗铃','自己听不到，别人就听不到吗？','只骗过自己，却以为也瞒过了别人。'],
 ['🛡️ 🌳 ⏳ 🐰','守株待兔','第一次有好运气，第二次还在原地等。','只等意外的收获，不肯主动努力。'],
 ['👊 🌿 😲 🐍','打草惊蛇','还没开始行动，对方已经警觉了。','行动不慎，让对方提前有了防备。'],
 ['🍑 🍰 💊 💊','桃之夭夭','出自《诗经》，下一句是“灼灼其华”。','春日桃树生机勃勃，也借此献上美好祝愿。']
].map(([row,answer,hint,meaning])=>({icons:row.split(' '),answer,hint,meaning}));
function restore(q){
 const index=Number.isInteger(q?.index)&&q.index>=0&&q.index<list.length?q.index:0;
 const solved=Array.isArray(q?.solved)?[...new Set(q.solved.filter(i=>Number.isInteger(i)&&list[i]))]:[];
 const reveal=!!q?.reveal;
 if(reveal&&!solved.includes(index))solved.push(index);
 return {index,solved,reveal,hint:!!q?.hint,ended:!!q?.ended}
}
const pad=n=>String(n).padStart(2,'0');
// A few newer emoji are absent on older projectors. Keep the clue visual there.
const shapes={
 '🫙':'<path d="M30 17h40v9c0 5 11 6 11 20v34q0 11-11 11H30Q19 91 19 80V46c0-14 11-15 11-20Z" fill="#e3f5f9" stroke="#82a5b4" stroke-width="4"/><path d="M27 40h45M28 48v29q0 5 7 5" fill="none" stroke="white" stroke-width="6"/><rect x="25" y="9" width="50" height="15" rx="4" fill="#7d8c96"/><path d="M29 12h40M28 28h44" stroke="#bacdd8" stroke-width="4"/>',
 '🪦':'<path d="M19 81V40a31 31 0 0 1 62 0v41" fill="#929699" stroke="#5d616c" stroke-width="4"/><path d="M30 70V40a20 20 0 0 1 40 0v30Z" stroke="#c2c5c6" fill="none" stroke-width="3"/><path d="M39 45h22m-18 9h14" stroke="#676773" stroke-width="4"/><rect x="12" y="78" width="76" height="13" rx="3" fill="#707583"/>',
 '🪞':'<ellipse cx="50" cy="50" rx="38" ry="47" fill="#b98840"/><ellipse cx="50" cy="50" rx="34" ry="43" fill="#def2ff" stroke="#ffe197" stroke-width="4"/><path d="M25 53 63 15M25 71 77 19" stroke="white" stroke-width="6"/>'
};
function glyph(ch){
 if(shapes[ch])return `<svg viewBox="0 0 100 100" aria-label="${ch}" role="img">${shapes[ch]}</svg>`;
 return ch
}
function view(g,btn){
 const {index:i,hint,reveal,solved}=g.quiz,q=list[i],last=i===list.length-1;
 const info=reveal?`<b>${q.answer}</b><p>${q.meaning}</p>`:hint?`<small>提示</small><p>${q.hint}</p>`:
  '<div class="qBlank" aria-label="四字词语"><i></i><i></i><i></i><i></i></div><p>四个字，猜到就大声说出来！</p>';
 return `<div class="riddles${reveal?' revealed':hint?' hinted':''}">
   <header><span class="qIndex">第 <b>${pad(i+1)}</b> / ${list.length} 题</span><div class="qTop hostOnly">${btn('return','返回传花','navB','board')}${btn('qEnd','新年祝福','navB')}</div>
   <span class="audienceOnly">814 · 压轴游戏</span></header>
   <div class="qBody">
    <div class="qCap"><i></i>全场抢答<i></i></div>
    <h1>看表情猜词</h1>
    <div class="qPaper" role="group" aria-label="表情谜面">${q.icons.map((ch,k)=>`<span style="--k:${k}">${glyph(ch)}</span>`).join('')}</div>
    <div class="qInfo" aria-live="polite">${info}</div>
    <div class="qRail" aria-hidden="true">${list.map((_,k)=>`<i class="${i===k?'here':solved.includes(k)?'read':''}"></i>`).join('')}</div>
   </div>
   <div class="qOps hostOnly">${btn('qPrev','上一题','alt','',i?'':'disabled')}
   ${!reveal?btn('qHint',hint?'收起提示':'给个提示','alt'):btn('qHide','再猜一次','alt')}
   ${!reveal?btn('qShow','揭晓答案','action','check'):btn(last?'qEnd':'qNext',last?'送上新年祝福':'下一题','action','arrow')}
   ${!reveal&&!last?btn('qNext','跳过','plainB'):''}</div>
 </div>`
}
function action(g,api,cmd,ask){
 const q=g.quiz,last=q.index===list.length-1;
 if(cmd==='qAdvance')cmd=!q.reveal?'qShow':last?'qEnd':'qNext';
 switch(cmd){
 case 'qHint':if(!q.reveal)q.hint=!q.hint;break;
 case 'qShow':
   if(q.reveal)return;
   q.reveal=true;q.hint=false;
   if(!q.solved.includes(q.index))q.solved.push(q.index);
   api.sound('bell');break;
 case 'qHide':q.hint=q.reveal=false;break;
 case 'qPrev':case 'qNext':
   if(cmd==='qPrev'?q.index===0:last)return;
   q.index+=cmd==='qPrev'?-1:1;q.reveal=q.hint=false;break;
 case 'qEnd':
   if(!last||!q.reveal)return ask(g,api,'现在送上新年祝福？','本轮已揭晓 '+q.solved.length+' 道题。当前进度会保留，可以从晚会流程回到这里。','qFinish','进入祝福');
   // The last answer stays on screen until the host explicitly continues.
 case 'qFinish':q.ended=last&&q.reveal;api.finish();return;
 case 'qReset':g.quiz=restore();break;
 default:return
 }
 api.commit()
}
window.Couplets814={list,restore,view,action};
})();
