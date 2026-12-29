(()=>{
'use strict';
const path={
 album:'M3 4h13v13H3z M7 13l3-4 6 7M17 8h4v13H7v-3 M7.5 7h.1',
 home:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.4M3 12h.4m-.4 7h.4',
 sound:'M3 9v6h4l5 4V5L7 9ZM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9v6h4l5 4V5L7 9ZM16 9l6 6M22 9l-6 6',
 full:'M4 9V4h5M15 4h5v5M4 15v5h5M20 15v5h-5',
 small:'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
 host:'M3 6h5m4 0h9M3 18h5m4 0h9M3 12h11m4 0h3M8 4h4v4H8zM14 10h4v4h-4zM8 16h4v4H8z',
 right:'M4 12h16m-6-6 6 6-6 6', prev:'M20 12H4m6-6-6 6 6 6', enter:'M9 5l7 7-7 7', play:'M6 4v16l13-8z', pause:'M8 5v14m8-14v14',clock:'M12 7v5l3 2M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0',turn:'M21 9A9 9 0 1 0 21 15M21 4v5h-5', screen:'M2 4h20v13H2ZM12 17v4M8 21h8'
};
const icon=n=>`<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="${path[n]||path.enter}" ${n==='play'?'fill="currentColor"':''}/></svg>`;
const pad=n=>String(n).padStart(2,'0'),img=n=>'素材/'+pad(n)+'.jpg';
const titles=['','迎春长街','古巷灯影','喜羊羊和蓝衣少年','银发特写','金光贺岁','新春合影','云端草原','客厅舞狮','灯火街市','红装舞台','喜羊羊','美羊羊','懒羊羊','暖羊羊','沸羊羊','草原小侦探'];
const guests=[9,3,10,2,8,1,7,6,4,5];
const ill=n=>`<img class="picture pic${n}" src="${img(n)}" alt="${titles[n]}" draggable="false">`;
const face=i=>`<span class="cameo">${ill(11+i)}</span>`;
const sheep=`<svg class="goat" aria-hidden="true" viewBox="405 460 402 353"><use href="#sheepIcon"/></svg>`;
const badge=s=>`<div class="soar"><i></i>${s}<i></i></div>`;
const btn=(cmd,lab,css='alt')=>`<button class="${css}" data-do="${cmd}">${lab}</button>`;
const marquee=`<div class="cornerGem" aria-hidden="true">${Array.from({length:4},()=>'<svg viewBox="0 0 54 54"><use href="#meander"/></svg>').join('')}</div>`;
const hosts=['音乐开场','元旦溯源','节目表演','互动游戏','全员谢幕'];
const row=s=>`<nav id="stations" aria-label="晚会环节">${hosts.map((x,i)=>`<button type="button" data-do="${['start','story','show','askGame','end'][i]}">${face(i)}<span><small>第${'一二三四五'[i]}幕<time> · ${Flow814.plan(s.start)[Flow814.roots[i]].time}</time></small><strong>${x}</strong></span>${icon('enter')}</button>`).join('')}</nav>`;
const poster=()=>`<div class="poster">${ill(9)}<div class="wash"></div></div>`;
function home(s){
 return `${poster()}<svg class="sunburst" viewBox="-80 -80 160 160"><use href="#star"/></svg>
 <button id="lanterns" data-do="ignite" aria-label="点亮花灯"></button><div class="homeWords">
 ${badge('814晚会　·　二〇二七元旦')}
 <h1 class="brushTitle">灯火迎新</h1>
 <p>和喜羊羊一起，点亮新年的第一盏灯</p>
 <div class="choices hostOnly">${btn('start',icon('play')+'开启晚会','action')}${btn('edit',icon('list')+'编排节目')}</div>
 </div><button class="welcomeSheep" data-do="hello" aria-label="让喜羊羊跳一跳">${sheep}</button>
 <div class="dock">${row(s)}</div>`
}
function panels(side=0){
 return guests.slice(0,5).map((n,i)=>`<div class="leafFrame" style="--pos:${i-2};--depth:${Math.abs(i-2)}"><div class="leafInner"><div class="leafSide">${ill(n)}${marquee}</div><div class="leafSide backArt">${ill(guests[i+5])}${marquee}</div></div>${face(i)}</div>`).join('')
}
function intro(s){
 return `${poster()}<div class="hall" id="gate"></div>
 <div class="openCall">${sheep}<strong>814晚会</strong></div>
 ${Spotlight814.layout(guests,ill,face)}
 <div class="openTitle">${badge('二〇二七　·　814晚会')}<h1 class="brushTitle">灯火迎新</h1></div>
 <div class="transport hostOnly">
 <div class="playing">${btn('playpause',icon(s.introPlay?'pause':'play')+(s.introPlay?'暂停':'播放'))}<label class="track"><span></span><input type="range" aria-label="调整序曲进度" id="seek" min="0" max="26.23" step=".01" value="0"></label><time>00:00 / 00:26</time></div>
 ${btn('replay',icon('turn')+'重播') }${btn('story','元旦溯源'+icon('right'),'action')}</div>`
}
function chase(root,t){
 const step=t<4.96?'gate':t<6.065?'sheep':t<21.68?'gallery':'title';
 if(root.dataset.step!==step)root.dataset.step=step;
 if(step==='gallery')Spotlight814.paint(root,t,document.body.classList.contains('lite'));
 const seek=root.querySelector('#seek');if(document.activeElement!==seek||!seek.matches(':active'))seek.value=t;
 const next=root.querySelector('[data-do="story"]'),done=t>=26.12;
 if(next.dataset.done!==String(done)){next.dataset.done=String(done);next.innerHTML=(done?'进入元旦溯源':'跳过开场')+icon('right')}
 const bar=root.querySelector('.track span');bar.style.width=Math.min(100,t/26.23*100)+'%';
 const clock=root.querySelector('time'),text='00:'+pad(Math.floor(t))+' / 00:26';
 if(clock.textContent!==text)clock.textContent=text
}
const stories=[
 {lead:'晨光',title:'一年的第一个早晨',body:'“元”是开始，“旦”是清晨。看，一轮太阳从地平线上升起，刚好写成一个“旦”字。把两个字放在一起，就是新年的开始。',tag:'元 · 开始　　旦 · 清晨',n:7},
 {lead:'日历',title:'元旦和春节有何不同？',body:'古人所说的元旦，曾长期指农历正月初一。1912 年，中国开始使用公历，元旦这个名字逐渐移到了公历新年。如今，公历 1 月 1 日是元旦，农历正月初一是春节。',tag:'公历新年　·　农历新年',n:1},
 {lead:'舞台',title:'晚会怎么走进校园？',body:'翻开 1926 年的《申报》，元旦那天，上海民智公学的学生演了歌舞，还讲了笑话。到了 1965 年底，清华一个班把课桌围成一圈，同学们自编自演，班主任也跳起了秧歌。',tag:'从全校游艺，到班级联欢',n:10},
 {lead:'校园',title:'食堂里也能开晚会？',body:'1984 年的最后一晚，西安交大的同学们在活动厅看节目，在食堂走迷宫、猜谜语，又到操场看焰火。今晚，814 的舞台先交给表演的同学。等大家演完，咱们再一起玩！',tag:'从一场校园联欢，到今晚的舞台',n:8}
];
function origin(s){
 const i=s.story,a=stories[i];
 const art=[`<div class="dawn"><span>日</span><b></b></div>`,`<button data-do="turnDate" id="date814" aria-label="翻到元旦，拖动旋转日历"><span>一月一日 · 元旦</span></button><small class="dragHint hostOnly">轻点翻页　·　拖动旋转</small>`,`<button data-do="turnDate" id="theater814" aria-label="拉开幕布，拖动旋转剧场"><span>814晚会</span></button><small class="dragHint hostOnly">轻点开幕　·　拖动旋转</small>`,`<div class="oldPhoto">${ill(8)}<small>我们的联欢夜</small></div>`][i];
 return `<div class="storyBack">${ill(a.n)}</div><div class="storyGrid"><div class="storyArt">${art}${sheep}</div>
 <article><div class="storyLabel">元旦溯源　/　0${i+1}　${a.lead}</div><div class="storyTabs hostOnly">${stories.map((e,n)=>`<button data-do="chapter:${n}" aria-current="${i===n?'step':'false'}">${e.lead}</button>`).join('')}</div><h2>${a.title}</h2>
 <p>${a.body}</p><div class="storyFoot">${a.tag}</div>
 <div class="hostOnly storyOps">${btn(i?'back':'home',icon('prev')+(i?'上一页':'首页'))}${btn('advance',(i===stories.length-1?'进入首个节目':'下一页')+icon('right'),'action')}</div></article></div>`
}
const artCount=titles.length-1;
function adjacentArt(n,delta){
 return (n-1+delta+artCount)%artCount+1
}
// Frame the original JPEG on stage; the album also links to the unabridged file.
const detective=()=>`<span class="sleuthPane"><span class="sleuthClip">${ill(16)}</span></span>`;
function album(s){
 const n=Number.isInteger(s.pic)&&s.pic>0&&s.pic<=artCount?s.pic:0;
 if(n){
   const special=n===16;
   const original=special?`<a class="alt fullPhoto hostOnly" href="${img(n)}" target="_blank" rel="noopener" title="在新窗口打开完整图片">原图 ${icon('enter')}</a>`:'';
   return `<div class="artViewer${special?' caseViewer':''}"><div class="wideArt">${special?detective():ill(n)}</div>
    <div class="caption"><button class="alt hostOnly" data-do="picPrev" aria-label="上一张">←</button><span>${pad(n)} / ${artCount}　${titles[n]}</span><button class="alt hostOnly" data-do="picNext" aria-label="下一张">→</button>${original}${btn('album','返回画卷','alt hostOnly')}</div></div>`
 }
 const portraits=[11,12,13,14,15].map((n,i)=>btn('art:'+n,face(i),'tinyFace')).join('');
 return `<div class="bookWrap"><h2>全员画卷</h2><div class="arc ${s.flip?'reverse':''}">${panels()}${guests.slice(0,5).map((_,i)=>`<button class="panelHit" style="left:${i*20}%" data-do="art:${guests[i+(s.flip?5:0)]}" aria-label="查看${titles[guests[i+(s.flip?5:0)]]}"></button>`).join('')}</div>
 <div class="albumTools hostOnly">${btn('return',icon('prev')+'返回现场')}${btn('flip',icon('turn')+(s.flip?'翻到正面':'翻到背面'),'action')}<div class="albumFaces">${portraits}</div>
 <button data-do="art:16" class="featureArt" aria-label="查看草原小侦探"><span class="featureThumb" aria-hidden="true">${detective()}</span>${titles[16]}${icon('right')}</button></div></div>`
}
function finale(s){
 const photo=s.photo;
 return `${poster()}<div class="tail ${photo?'photo':''}"><div class="ender">
 ${badge(photo?'二〇二七　·　814晚会':'814晚会　·　自由清唱')}
 <h1 class="brushTitle">${photo?'元旦快乐':'欢聚此刻'}</h1>${photo?'':'<p>把最后一首歌，留给此刻的我们。</p>'}</div>
 <div class="leftCollage">${guests.slice(0,5).map(ill).join('')}</div><div class="rightCollage">${guests.slice(5).map(ill).join('')}</div>
 <div class="miniSheep">${[0,1,2,3,4].map(face).join('')}</div>
 <div class="hostOnly endTools">${photo?btn('back','返回清唱')+btn('pose',icon(s.pose?'turn':'pause')+(s.pose?'继续烟花':'定格合影'),'action')+btn('clean','隐藏操作栏')+btn('wrap','结束晚会'):btn('pose','直接合影')+btn('photo','全员谢幕'+icon('right'),'action')}</div></div>`
}
window.Paint={artCount,adjacentArt,detective,storyCount:stories.length,icon,btn,ill,img,face,chase,home,intro,origin,album,finale};
})();
