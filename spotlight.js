/* 814 开场 · 十幅画面。所有位移和灯光都是音频播放位置的纯函数。 */
(()=>{
'use strict';
const cuts=[6.48,8,9.52,11.04,12.37,14.08,15.60,17.12,18.64,20.16,21.68];
const mixSamples=[57,56,51,46,42,45,43,39,36,33,27,16,13,100,98,84,71,51,29,15,11,50,47,50,48,46,45,45,82,91,84,74,61,52,44,43,40,26,14,4,0,0,0,70,95,88,75,59,35,17,5,58,58,53,48,43,39,35,55,90,84,74,72,62,53,47,46,32,18,8,0,0,0,28,100,100,97,85,67,55,46,45,31,17,6,0,0,0,11,100,100,94,86,74,63,56,50,44,39,36,33,27,15,8,100,97,84,73,57,35,18,7,56,51,45,40,36,32,29,95,99,91,83,71,60,52,45,45,41,36,32,28,17,7,52,93,87,75,62,38,19,6,35,37,46,47,46,45,43,50,93,88,80,72,61,51,44,65,59,53,47,43,40,29,26,99,97,85,71,49,28,12,12,56,56,48,44,39,35,33,90,89,80,74,68,58,49,47,45,38,34,29,25,22,19,76,87,82,78,71,59,51,50,48,43,38,33,28,24,20,73,99,95,87,79,70,64,59,55,53,50,47,46,30,14,50,97,91,78,66,45,25,11,10,68,61,54,50,47,43,46,100,99,88,79,67,57,50,47,45,40,36,34,27,16,13,94,92,81,69,51,29,13,41,92,90,80,74,66,59,54,47,30,17,6,0,0,0,0,10,3,0,0,0,0,0,85,95,88,79,67,55,47,42,47,32,17,7,0,0,0,52,97,89,81,71,50,32,19,11,5,0,0,0,0,0,22,100,95,83,74,53,34,20,11,5,0,0,0,0,0,0,100,93,87,81,70,61,55,51,47,43,39,36,30,18,9,100,97,86,76,61,38,21,10,57,52,45,39,35,31,28,88,97,90,80,70,59,50,44,47,41,36,32,29,18,9,47,92,87,75,61,38,19,6,32,37,43,46,45,44,43,51,93,92,84,74,60,50,43,61,54,46,40,36,33,23,20,93,92,80,68,48,27,11,23,55,54,46,43,40,35,33,81,85,79,74,68,56,46,46,44,37,32,28,26,23,21,74,86,80,76,70,61,53,51,50,43,38,34,30,28,25,57,99,94,84,77,67,61,57,54,50,48,46,43,29,17,42,90,84,75,65,46,26,12,10,66,60,54,50,46,43,56,100,100,91,81,69,59,51,48,46,42,37,34,28,17,11,92,89,79,67,50,28,14,10,52,50,49,48,47,45,45,77,92,82,72,61,51,44,43,40,27,16,6,0,0,0,68,97,88,76,62,37,19,7,56,56,51,45,41,37,34,48,94,89,77,74,63,51,42,45,29,17,8,0,0,0,22,93,95,92,82,64,52,43,45,32,18,6,0,0,0,5,100,100,98,90,79,67,59,55,50,45,41,38,33,19,9,94,91,81,71,57,35,19,8,53,52,45,40,36,33,30,92,92,88,79,70,58,50,45,48,41,36,32,30,20,11,45,97,92,79,65,41,21,8,33,41,41,42,42,41,41,47,94,92,83,75,62,52,44,67,59,52,47,43,39,28,22,92];
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const blend=(a,b,p)=>a+(b-a)*p;
// The first 58 rows of 06 are blank paper. Keep the file untouched and frame just the drawing.
const ratios=[0,1976/1080,2000/1055,2000/1080,1080/1825,1618/1080,1503/1080,2000/1018,1440/1018,1440/1020,1440/758,0,0,0,0,0,1886/837];
const F=x=>x.toFixed(3);
function energy(t) {
 const p=Math.max(0,(t-5.8)*40),i=Math.floor(p);
 return blend(mixSamples[i]||0,mixSamples[i+1]||0,p-i)/100;
}
const order=Object.freeze([9,3,10,2,8,1,16,6,4,5]);
const labels=['灯火街市','喜羊羊登场','红装舞台','古巷灯影','客厅舞狮','迎春长街','草原小侦探','新春合影','银发微光','金光贺岁'];
// Stage positions in the supplied 26.23-second recording, not wall-clock timers.
function timing(t,lite=false){
 const stage=t<1.93?'gate':t<4.21?'front':t<6.48?'reverse':t<21.68?'solo':'title';
 let slot=-1;
 if(stage==='solo'){slot=0;while(slot<9&&t>=cuts[slot+1])slot++}
 const p=slot<0?0:(t-cuts[slot])/(cuts[slot+1]-cuts[slot]);
 const rise=slot<0?0:lite?1:smooth(p/.205)*smooth((1-p)/.18);
 return {stage,slot,p,rise,hit:lite?0:energy(t),beat:(t-8)*158/60}
}
function layout(ill,face,ornament){
 const cards=order.map((n,i)=>`<figure class="spotCard" data-no="${n}" aria-hidden="true">
   <div class="spotMat"><div class="spotArt">${ill(n)}</div>
   <div class="spotShade"></div><div class="spotSweep"></div></div>
   ${ornament}<div class="spotSeal">${face(i%5)}</div></figure>`).join('');
 const wave='<span class="spotBars" aria-hidden="true">'+('<i></i>'.repeat(13))+'</span>';
 return `<div class="spotBackdrop" aria-hidden="true"></div>
   <div class="spotStage"><div class="spotTrack" aria-label="开场画卷"><div class="spotAura"></div>${cards}</div>
   <div class="spotFoot">${wave}<div class="spotNames"></div>${wave}</div></div>`
}
let cache;
function elements(root){
 if(cache?.stage.parentNode===root)return cache;
 const stage=root.querySelector('.spotStage'),list=sel=>[...stage.querySelectorAll(sel)];
 cache={stage,rail:stage.querySelector('.spotTrack'),cards:list('.spotCard').map(el=>({
   el,n:+el.dataset.no,pic:el.querySelector('.spotArt img'),shade:el.querySelector('.spotShade'),
   sweep:el.querySelector('.spotSweep'),seal:el.querySelector('.spotSeal')})),
   player:root.querySelector('.transport'),foot:stage.querySelector('.spotFoot'),aura:stage.querySelector('.spotAura'),
   back:root.querySelector('.spotBackdrop'),name:stage.querySelector('.spotNames'),bars:list('.spotBars i'),
   call:root.querySelector('.openCall'),gate:root.querySelector('#gate'),title:root.querySelector('.openTitle'),
   cameos:[...root.querySelectorAll('.openBadges .cameo')],active:null};
 return cache
}
function measure(root,c){
 const H=root.clientHeight,W=root.clientWidth,top=document.getElementById('topbar')?.offsetHeight||0;
 const bottom=c.player.offsetHeight?Math.max(0,H-c.player.offsetTop):0;
 const key=[W,H,top,bottom,document.body.className].join(':');
 if(c.key===key)return;
 c.key=key;
 c.stage.style.top=(top+Math.max(7,H*.017))+'px';
 c.stage.style.bottom=(bottom+Math.max(7,H*.014))+'px';
 const w=c.w=c.rail.clientWidth,h=c.h=c.rail.clientHeight;
 const stacked=w<h*.97;
 const unit=stacked?Math.min(w*.288,h*.219):Math.min(w*.175,h*.418);
 c.cards.forEach((a,i)=>{
   const j=i%5,topRow=j<3,idx=stacked?(topRow?j-1:j-3.5):j-2;
   a.ow=unit;a.oh=stacked?Math.min(h*.382,unit*1.67):Math.min(h*.768,unit*2.12);
   a.ox=idx*unit*(stacked?1.1:1.115);
   a.oy=stacked?(topRow?-.266:.253)*a.oh*2.37+h*.014*Math.abs(idx):a.oh*(.039*Math.abs(idx)-.055);
   a.yaw=idx*-6.5;a.roll=idx*(stacked?2.5:1.65);
   const ratio=ratios[a.n];
   a.w=Math.min(w*(stacked?.9:.759),h*.925*ratio);
   a.h=a.w/ratio
 })
}
// Preserve the complete illustration area of the two exception files without
// resampling the originals or stretching them during the change of aspect ratio.
function mat(a,w,h,r){
 const pic=a.pic;
 if(a.n===16){
   const k=Math.max(w/1886,h/837);
   pic.style.width=2327*k+'px';pic.style.height=1080*k+'px';
   pic.style.left=Math.min(-7*k,Math.max(w-1894*k,w*.44-blend(727,821,r)*k))+'px';
   pic.style.top=-9*k+'px'
 }else if(a.n===6){
   const k=Math.max(w/1503,h/1080);
   pic.style.width=1080*k+'px';pic.style.height=1561*k+'px';
   pic.style.left=(w*.5-29*k)+'px';pic.style.top=h*.5+'px'
 }
}
function paint(root,t,lite=false){
 const c=elements(root),m=timing(t,lite),{stage,slot,p,rise,hit,beat}=m;
 const gallery=['front','reverse','solo'].includes(stage);
 if(gallery)measure(root,c);
 if(c.prev===t&&c.prevKey===c.key&&c.lite===lite)return;
 c.prev=t;c.prevKey=c.key;c.lite=lite;
 const phase=gallery?'gallery':stage;
 if(root.dataset.step!==phase)root.dataset.step=phase;
 if(c.stage.dataset.pass!==stage)c.stage.dataset.pass=stage;
 if(stage==='gate'){
   c.title.style.opacity='0';
   const call=lite?+(t>=1.07):smooth((t-1.005)/.33);
   c.call.style.opacity=F(call);c.call.style.transform=`translate(-50%,-50%) scale(${.88+call*.12})`;
   c.gate.style.opacity=F(1-call*.95);return
 }
 c.gate.style.opacity='0';c.call.style.opacity='0';
 if(stage==='title'){
   const intro=lite?1:smooth((t-21.68)/.67);
   c.title.style.opacity=F(intro);
   c.title.style.transform=`translate(-50%,-50%) scale(${1.1-intro*.1})`;
   c.cameos.forEach((el,j)=>{
     const enter=lite?1:smooth((t-21.74-j*.245)/.48);
     el.style.opacity=F(enter);el.style.transform=`translateY(${(1-enter)*45-Math.sin(enter*Math.PI)*17}%) scale(${.72+enter*.28})`
   });return
 }
 c.title.style.opacity='0';
 const marker=stage+':'+slot;
 if(c.active!==marker){
   c.active=marker;c.stage.dataset.focus=slot<0?'0':String(slot+1);
   c.name.textContent=slot<0?'全员画卷':labels[slot]
 }
 c.aura.style.setProperty('--hit',F(hit));
 c.back.style.opacity=F(.62+rise*.36);
 c.foot.style.opacity=F(slot<0?.93:.55+rise*.45);
 c.bars.forEach((el,k)=>{
   const j=k%13,swell=lite?.55:Math.abs(Math.cos(beat*3.14-j*.73));
   el.style.transform=`scaleY(${F(.135+(.25+.59*hit)*(.21+.79*swell)*(.5+j/25))})`
 });
 for(let i=0;i<10;i++){
   const a=c.cards[i],el=a.el,j=i%5,front=i<5;
   let enter=lite?1:smooth((t-1.93-j*.155)/.58);
   const turn=lite?+(t>4.62):smooth((t-4.21-j*.156)/.66);
   // After the overview each selected panel changes its own face; the other
   // four stay on the arc throughout the forward and return motion.
   const showFront=slot<0?turn<.5:slot>=j&&slot<5+j;
   if(showFront!==front||!enter){if(!el.hidden){el.hidden=true;el.setAttribute('aria-hidden','true')}continue}
   el.hidden=false;
   const focus=i===slot,r=focus?rise:0;
   const flip=slot<0?(front?turn:turn-1)*180:0;
   const width=blend(a.ow,a.w,r),height=blend(a.oh,a.h,r);
   const swell=lite?0:Math.sin((beat+j*.27)*Math.PI*.5);
   const glint=focus&&!lite?Math.max(0,1-Math.abs(p-.22)/.15):0;
   const depth=1+rise*.108*(focus?0:1);
   const x=blend(a.ox,0,r)*depth,y=blend(a.oy+(1-enter)*c.h*.185+swell*1.7,0,r);
   const scale=blend(1-.112*rise,.977+hit*.031+glint*.019,r);
   const yaw=blend(a.yaw+(1-enter)*72+flip,0,r);
   const roll=(a.roll+.27*swell)*(1-r);
   el.style.width=width+'px';el.style.height=height+'px';
   el.style.zIndex=focus?'15':String(5-Math.abs(j-2));
   el.style.opacity=F(enter);
   el.style.transform=`translate3d(calc(-50% + ${F(x)}px),calc(-50% + ${F(y)}px),0) perspective(1400px) rotateY(${F(yaw)}deg) rotate(${F(roll)}deg) scale(${F(scale)})`;
   el.setAttribute('aria-hidden',String(slot!==-1&&!focus));
   mat(a,width,height,r);
   a.shade.style.opacity=F(focus?0:rise*.61);
   a.seal.style.opacity=F((1-rise)*enter);
   const sweep=slot<0?enter:focus?p:1;
   a.sweep.style.opacity=F(lite?0:Math.max(0,1-Math.abs(sweep-.26)*3.2)*.37);
   a.sweep.style.transform='translateX('+((sweep-.26)*430)+'%)'
 }
}
window.Spotlight814={layout,paint,timing,cuts,order,labels};
})();
