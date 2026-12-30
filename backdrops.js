/* 演出布景：一张连续的 1600 × 900 横幅，光影、线描和前后景分层。 */
(()=>{
'use strict';
const themes={
 joke:    ['#3b061a','#ad2134','#531020','#ffce72','#ffe4a6'],
 mountain:['#071f33','#275769','#abc3ad','#ffeead','#e5dec5'],
 echo:    ['#0e0935','#593380','#25114b','#ffb679','#f2cef8'],
 guitar:  ['#250e1d','#723323','#33141d','#ffc56c','#ffe6aa'],
 doctor:  ['#230922','#832139','#450d24','#fcb99a','#ffe4ce'],
 snow:    ['#101c47','#325791','#8bb5da','#dbf7ff','#f4fcff'],
 story:   ['#391126','#993722','#da8251','#ffd48a','#ffe6af'],
 beat:    ['#211029','#7e3344','#351827','#ffc899','#ffe2b8'],
 china:   ['#072448','#164d84','#87c8d1','#c8effe','#ecfbff']
};
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rnd=n=>{const x=Math.sin(n*434.31+5.7)*5927.57;return x-Math.floor(x)};
function ridges(id){
 const winter=id==='snow',ink=id==='china',russet=id==='story';
 const palette=winter?['#7092c8','#456faa','#2a4b85','#182e5d']:ink?['#86c5dd','#5693c1','#2c6aa0','#0b3e70']:russet?['#d78750','#a04b35','#6a2630','#3a1022']:['#80a399','#597f79','#335765','#123449'];
 const bank=seq(4,j=>{
   let d='M -60 900 ';
   for(let i=0;i<100;i++){
    const x=i*18-65,h=Math.sin(x/72+j*2.8)*23+Math.sin(x/35+j)*12+Math.cos(x/138-j)*33;
    const y=550+100*j+h-135*Math.pow(Math.abs(830-x)/850,2)+rnd(i+j*10)*20;
    d+='L'+x+' '+Math.round(y)+' '
   }
   return `<path d="${d}V940H-60Z" opacity="${.42+j*.16}" fill="${palette[j]}"/>`
 });
 const trees=seq(53,i=>{
  const s=.23+.91*rnd(i+8);
  return `<use href="#aPine" transform="translate(${Math.round(i*32)} ${Math.round(868-103*Math.pow(Math.abs(26-i)/26,2)+40*rnd(i))}) scale(${s.toFixed(2)})"/>`
 });
 return `<circle cx="1260" cy="222" r="92" fill="url(#aMoon)"/>
 <g fill="none" stroke="currentColor" opacity=".4"><circle cx="1260" cy="222" r="111"/><path d="M1137 219H960m526 14h-251m54 12h101"/></g>
 ${bank}
 <g opacity=".55" fill="none" stroke="url(#aMist)" stroke-width="9" stroke-linecap="round">${seq(17,i=>`<path d="M${Math.round(rnd(i)*1440)-150} ${Math.round(579+rnd(i*3)*270)}h${Math.round(78+550*rnd(i+4))}"/>`)}</g>
 ${winter?`<g color="#112d53">${trees}</g><path d="M0 767Q308 890 790 849T1600 787V910H0" fill="#b9d8f1"/><path d="M0 840Q350 785 930 871T1600 810V910H0" fill="#eff8ff"/>`:
 `<g fill="none" stroke="currentColor" stroke-width="2.4" opacity=".82">${seq(6,i=>`<path transform="translate(${180+i*62} ${300-i*14+Math.round(rnd(i)*57)}) scale(${(1.26-rnd(i)*.82).toFixed(2)})" d="M-21 -6Q-5 -7 0 3Q6 -9 22 -10"/>`)}</g>`}
 ${!winter&&!russet?`<g fill="none" stroke="currentColor" opacity=".57" stroke-width="2.2"><use href="#cloud" x="64" y="405"/><use href="#cloud" transform="translate(1288 450) scale(1.6 1.25)"/></g>`:''}`
}
function tower(){
 return `<g transform="translate(1320 787)" fill="#350f21">
 <path d="M-75 43V-95H75V43Z M-57-95V-209H57V-95Z M-43-209V-316H43V-209Z M-28-316V-402H28V-316Z"/>
 ${seq(4,i=>`<g transform="translate(0 ${-74-97*i}) scale(${1.05-.16*i})">
  <path d="M-140 -41Q-103 -14 -33 -59L0 -78 33 -59Q103 -14 140 -41L110 -9Q0 15 -110 -9Z" stroke="#ffba5a" stroke-width="2"/>
  <g fill="#ffc86b">${seq(5,j=>`<rect x="${j*25-55}" y="8" width="11" height="29" rx="4"/>`)}</g>
 </g>`)}
 <path d="M-4-392L0-487 4-392Z"/><circle cy="-424" r="7"/>
 </g>`
}
function stars(id){
 const n=id==='snow'?112:68;
 return `<g fill="currentColor" opacity=".78">${seq(n,i=>{
  const x=rnd(i+3)*1590,y=rnd(i+137)*880;
  return `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="${(.9+rnd(9*i+1)*(id==='snow'?4.4:2.2)).toFixed(1)}" opacity="${(.17+.82*rnd(i+37)).toFixed(1)}"/>`
 })}</g>`
}
function waves(mode){
 const guitar=mode==='guitar';
 return `<g fill="none" stroke="url(#aMist)" opacity=".88" class="aRibbon">${seq(guitar?6:25,i=>
  `<path d="M-80 ${(guitar?510:700)+i*10} C 390 ${(guitar?900:360)+i*19}, 870 ${(guitar?595:1300)-i*14}, 1690 ${(guitar?761:428)+i*8}" stroke-width="${guitar?2:1.45}"/>`
 )}</g>`
}
function guitar(){
 return `<g transform="translate(1476 651) rotate(26)" stroke="#fdc878" fill="none">
 <path d="M0 -230C186 -236 100 -94 149 -37S289 32 258 188C227 329 -38 330 -141 262S-277 85 -165 4Q-84 -50 -130 -114T0 -230Z" fill="url(#aWood)" stroke-width="7"/>
 <circle r="94" stroke-width="10"/><circle r="78" fill="#2e1118" stroke-width="3"/><circle r="104" stroke-width="2"/>
 <path d="M-43 -740H43L53 -95H-53Z" fill="#36111a" stroke-width="4"/>
 ${seq(14,i=>`<path d="M-48 ${-685+i*43}h96" opacity=".75" stroke-width="3"/>`)}
 <path d="M-80 164H80V194H-80Z" fill="#411719" stroke-width="3"/>
 ${seq(6,i=>`<path d="M${i*13-32} -740V182" opacity=".85" stroke-width="1.6"/>`)}
 </g>`
}
function velvet(id){
 return `<g fill="url(#aCurtain)">${[0,1].map(k=>`<g transform="${k?'translate(1600 0) scale(-1 1)':''}">
  <path d="M0 0H490Q376 360 102 546Q192 706 209 900H0Z" stroke="#c97043" stroke-width="4"/>
  <path d="M0 0H362Q267 390 56 505L12 492Z" fill="#48021c" opacity=".49"/>
  <path d="M0 531Q55 548 129 495L131 526Q66 577 0 553Z" fill="#efb067"/>
  <path d="M0 0H800V38Q379 258 0 74Z" stroke="#e1a25b" stroke-width="3"/>
 </g>`).join('')}</g>
 ${id==='doctor'?`<path d="M85 736H254L281 715 306 762 343 628 377 805 405 690 438 731H1170L1205 710 1228 764 1260 620 1295 809 1320 707 1340 736H1520" stroke="url(#aMist)" fill="none" stroke-width="4"/>`:
 `<g fill="#f25529" stroke="#ffc269" stroke-width="2.5">${[[234,173,1],[362,66,.63],[1258,44,.69],[1380,182,1]].map(([x,y,z])=>`<use href="#aLuck" transform="translate(${x} ${y}) scale(${z})"/>`).join('')}</g>`}`
}

function defs(c){
 return `<defs>
 <linearGradient id="aSky" x2="0" y2="1">${c.slice(0,3).map((v,i)=>`<stop offset="${i/2}" stop-color="${v}"/>`).join('')}</linearGradient>
 <linearGradient id="aMoon" x2=".1" y2="1"><stop stop-color="#fffde4"/><stop offset="1" stop-color="${c[3]}" stop-opacity=".7"/></linearGradient>
 <linearGradient id="aWood"><stop stop-color="#5e1d1e"/><stop offset=".45" stop-color="#e88c37"/><stop offset="1" stop-color="#742219"/></linearGradient>
 <linearGradient id="aMist"><stop stop-color="${c[4]}" stop-opacity="0"/><stop offset=".49" stop-color="${c[3]}"/><stop offset="1" stop-color="${c[4]}" stop-opacity="0"/></linearGradient>
 <linearGradient id="aCurtain" x2=".25" y2=".07" spreadMethod="reflect"><stop stop-color="#5a031e"/><stop offset=".45" stop-color="#ac1933"/><stop offset="1" stop-color="#65122d"/></linearGradient>
 <radialGradient id="aGlow"><stop stop-color="${c[3]}" stop-opacity=".28"/><stop offset="1" stop-color="${c[3]}" stop-opacity="0"/></radialGradient>
 <radialGradient id="aShade"><stop stop-color="${c[0]}" stop-opacity="0"/><stop offset=".62" stop-color="${c[0]}" stop-opacity=".05"/><stop offset="1" stop-color="${c[0]}" stop-opacity=".53"/></radialGradient>
 <g id="aLuck" stroke-width="2">
 <path d="M0 0v-186M0 80v92m-6-50v38m12-38v38" stroke="#ffcb84"/>
 <rect x="-64" y="-18" width="128" height="103" rx="48"/>
 <ellipse cy="34" rx="37" ry="52"/><ellipse cy="34" rx="16" ry="52"/>
 <path d="M-25-22h50v8h-50ZM-25 82h50v9h-50ZM0 13Q-4 31-20 33Q-3 36 0 55Q3 36 20 33Q3 31 0 13" fill="#ffdd84"/>
 </g>
 <g id="aPine" fill="currentColor">
 <path d="M-4 9V-50H4V9ZM0-141L-31-83L-18-86L-44-48L-27-52L-54-9Q0-1 54-9L27-52L44-48L18-86L31-83Z"/>
 <path fill="#c5e9ff" opacity=".88" d="M0-141L-28-88L-5-101L0-96L15-106ZM-23-76L-41-50L-27-59L-3-64L-21-63Z"/></g>
 </defs>`
}
function vinyl(){
 return `<g transform="translate(1465 595) rotate(-25)">
 <circle r="338" fill="#190e24" stroke="#d48346" stroke-width="6"/>
 <g fill="none" stroke="#f4c29f" stroke-width="1.4">${seq(41,i=>`<circle r="${138+i*4.6}" opacity="${i%10===0?.56:.14}"/>`)}</g>
 <path d="M-111-78L-275-175A325 325 0 0 1-24-326L-10-138Z M10 138L24 326A325 325 0 0 1-237 227L-96 98Z" fill="#ffe3be" opacity=".09"/>
 <circle r="119" fill="#b73e32" stroke="#ffe0ab" stroke-width="3"/>
 <circle r="98" fill="none" stroke="#f7c169" stroke-dasharray="2 6" stroke-width="13"/>
 <circle r="18" fill="#ffd694"/>
 </g><g stroke="#f3bc78" stroke-width="16" fill="none"><path d="M1520 110L1321 405 1210 449"/><circle cx="1520" cy="110" r="32" fill="#551528"/></g>`
}
function porcelain(){
 const blossoms=[[58,244,1.4],[131,327,1.12],[84,374,1],[168,221,.93],[217,355,.7],[270,301,.77],[222,247,1.1],[109,457,.67],[273,363,.52]];
 return `<g fill="none" stroke="#d5f4ff" opacity=".75">
 <path stroke-width="12" d="M-16 564Q14 338 263 296M25 440Q103 394 53 159"/>
 <path stroke-width="5" d="M30 505Q83 441 114 466M92 372Q167 348 160 210M158 322Q214 328 265 386M175 308Q211 282 245 193"/>
 ${blossoms.map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#effaff" stroke="#255183" stroke-width=".7">${seq(5,i=>`<path d="M0 0C-6-3-22-21-11-29Q-1-38 7-31Q21-24 0 0" transform="rotate(${i*72+x})"/>`)}<circle r="4.4" fill="#215b9d"/></g>`).join('')}
 <g stroke-width="2.6">${seq(21,i=>`<path transform="translate(${i*84-40} 947)" d="M-85 0A85 85 0 0 1 85 0M-76 0A76 76 0 0 1 76 0M-68 0A68 68 0 0 1 68 0M-58 0A58 58 0 0 1 58 0"/>`)}</g></g>`
}
function scrollPaper(){
 return `<g fill="none" stroke="#ffcf80" opacity=".26">
  ${seq(34,i=>`<path d="M${48+i*46} 66v740" stroke-width=".78"/>`)}
  <path d="M50 68H1550M50 76H1550M50 810H1550M50 818H1550"/>
  </g><g transform="translate(109 171)" stroke="#ffca70" fill="none">
  <rect x="0" y="0" width="65" height="194" rx="9" stroke-width="2" opacity=".58"/>
  <rect x="6" y="6" width="53" height="182" rx="6" opacity=".4"/>
  <text fill="#ffd48a" stroke="none" opacity=".9" x="32" y="51" font-family="KaiTi,serif" font-size="35" text-anchor="middle">灯<tspan x="32" dy="40">火</tspan><tspan x="32" dy="40">迎</tspan><tspan x="32" dy="40">新</tspan></text></g>`
}
function scene(id){
 if(id==='joke'||id==='doctor')return velvet(id);
 if(id==='guitar')return waves(id)+guitar();
 if(id==='beat')return waves(id)+vinyl();
 if(id==='echo')return `<circle cx="279" cy="225" r="194" fill="url(#aGlow)"/>
 <circle cx="279" cy="225" r="111" fill="url(#aMoon)"/><circle cx="303" cy="207" r="103" fill="#311a56"/>
 <g fill="none" stroke="#ffaeb2" opacity=".52" transform="rotate(-23 265 219)">${seq(3,i=>`<ellipse cx="265" cy="219" rx="${221+i*25}" ry="${28+i*11}"/>`)}</g>`+waves(id);
 return (id==='story'?scrollPaper():'')+ridges(id)+(id==='story'?tower():id==='china'?porcelain():'')
}

function stage(p,d,api,esc){
 const a=Cue814.asset(p),v=Cue814.state(p),id=a.asset,motion=p.style==='motion'&&!api.low&&p.mode!=='pause';
 if(id==='court'){
  const swap=api.audience?'':`<button type="button" class="courtTouch" data-sh-do="cover" aria-label="${v.court?'切回封面':'点击切换到公堂背景'}"></button>`;
  return `<div class="sh-stage courtStage ${v.court?'inCourt':''}"><img src="acts/cover.jpg" alt="救舅大状师 · 十人部落演职员封面" draggable="false"><img src="acts/court.jpg" alt="公堂布景" draggable="false">${swap}</div>`
 }
 const c=themes[id];
 const font=Math.min(10.7,67/Math.max(1,Array.from(d.title).reduce((n,k)=>n+(/[\x00-\x7F]/.test(k)?.45:1),0)));
 const cast=Math.min(3.05,58/Math.max(1,d.actor.length));
 const age=p.elapsed+(p.mode==='live'&&p.since?Math.max(0,Date.now()-p.since):0);
 const retiring=motion&&!d.cue&&!a.src&&age<1200;
 const lettering=(d.cue||a.src||retiring)?`<div class="actCopy${retiring?' actOut':''}" style="--cueDelay:-${Math.max(0,Math.round(age))}ms">
 <div class="actOver"><i></i><span>节目 ${String(d.idx+1).padStart(2,'0')}</span><b></b>${a.kind}<i></i></div>
 <div class="actTitle" style="--actSize:${font}cqw">${esc(d.title)}</div>
 <div class="actAccent"><i></i><svg viewBox="-58 -18 116 36" aria-hidden="true"><path d="M-58 0H-30L-23-7L-16 0L-23 7L-30 0 M58 0H30L23-7L16 0L23 7L30 0 M-14 0L0-14L14 0L0 14Z" fill="none" stroke="currentColor" stroke-width="1.6"/><use href="#flares" transform="scale(.54)"/></svg><i></i></div>
 ${d.actor?`<div class="actCast" style="--actCast:${cast}cqw">${esc(d.actor)}</div>`:''}</div>`:'';
 return `<div class="sh-stage actStage act-${id}${motion?' actMotion':''}${['paused','ended'].includes(v.phase)?' actHeld':''}" style="--tone:${c[4]};--ink:${c[0]};--shine:${c[3]}">
 <svg class="actArt" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 ${defs(c)}<path d="M0 0H1600V900H0Z" fill="url(#aSky)"/>
 <ellipse class="aSkyLight" cx="700" cy="450" rx="890" ry="650" fill="url(#aGlow)"/>
 ${scene(id)}
 <rect width="1600" height="900" fill="url(#aShade)"/>
 <g class="aStarlight">${stars(id)}</g>
 </svg>
 <div class="actMargin" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
 ${lettering}<div class="actProjection"></div></div>`
}
window.Backdrops814={stage};
})();
