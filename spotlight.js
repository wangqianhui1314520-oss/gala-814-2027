/* 814 开场 · 十幅画面。所有位移和灯光都是音频播放位置的纯函数。 */
(()=>{
'use strict';
const cuts=[6.48,8,9.52,11.04,12.37,14.08,15.60,17.12,18.64,20.16,21.68];
const mixSamples=[57,56,51,46,42,45,43,39,36,33,27,16,13,100,98,84,71,51,29,15,11,50,47,50,48,46,45,45,82,91,84,74,61,52,44,43,40,26,14,4,0,0,0,70,95,88,75,59,35,17,5,58,58,53,48,43,39,35,55,90,84,74,72,62,53,47,46,32,18,8,0,0,0,28,100,100,97,85,67,55,46,45,31,17,6,0,0,0,11,100,100,94,86,74,63,56,50,44,39,36,33,27,15,8,100,97,84,73,57,35,18,7,56,51,45,40,36,32,29,95,99,91,83,71,60,52,45,45,41,36,32,28,17,7,52,93,87,75,62,38,19,6,35,37,46,47,46,45,43,50,93,88,80,72,61,51,44,65,59,53,47,43,40,29,26,99,97,85,71,49,28,12,12,56,56,48,44,39,35,33,90,89,80,74,68,58,49,47,45,38,34,29,25,22,19,76,87,82,78,71,59,51,50,48,43,38,33,28,24,20,73,99,95,87,79,70,64,59,55,53,50,47,46,30,14,50,97,91,78,66,45,25,11,10,68,61,54,50,47,43,46,100,99,88,79,67,57,50,47,45,40,36,34,27,16,13,94,92,81,69,51,29,13,41,92,90,80,74,66,59,54,47,30,17,6,0,0,0,0,10,3,0,0,0,0,0,85,95,88,79,67,55,47,42,47,32,17,7,0,0,0,52,97,89,81,71,50,32,19,11,5,0,0,0,0,0,22,100,95,83,74,53,34,20,11,5,0,0,0,0,0,0,100,93,87,81,70,61,55,51,47,43,39,36,30,18,9,100,97,86,76,61,38,21,10,57,52,45,39,35,31,28,88,97,90,80,70,59,50,44,47,41,36,32,29,18,9,47,92,87,75,61,38,19,6,32,37,43,46,45,44,43,51,93,92,84,74,60,50,43,61,54,46,40,36,33,23,20,93,92,80,68,48,27,11,23,55,54,46,43,40,35,33,81,85,79,74,68,56,46,46,44,37,32,28,26,23,21,74,86,80,76,70,61,53,51,50,43,38,34,30,28,25,57,99,94,84,77,67,61,57,54,50,48,46,43,29,17,42,90,84,75,65,46,26,12,10,66,60,54,50,46,43,56,100,100,91,81,69,59,51,48,46,42,37,34,28,17,11,92,89,79,67,50,28,14,10,52,50,49,48,47,45,45,77,92,82,72,61,51,44,43,40,27,16,6,0,0,0,68,97,88,76,62,37,19,7,56,56,51,45,41,37,34,48,94,89,77,74,63,51,42,45,29,17,8,0,0,0,22,93,95,92,82,64,52,43,45,32,18,6,0,0,0,5,100,100,98,90,79,67,59,55,50,45,41,38,33,19,9,94,91,81,71,57,35,19,8,53,52,45,40,36,33,30,92,92,88,79,70,58,50,45,48,41,36,32,30,20,11,45,97,92,79,65,41,21,8,33,41,41,42,42,41,41,47,94,92,83,75,62,52,44,67,59,52,47,43,39,28,22,92];
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const blend=(a,b,p)=>a+(b-a)*p;
// The first 58 rows of 06 are blank paper. Keep the file untouched and frame just the drawing.
const ratios=[0,1976/1080,2000/1055,2000/1080,1080/1825,1618/1080,1503/1080,2000/1018,1440/1018,1440/1020,1440/758];
const names=['','迎春长街','古巷灯影','喜羊羊登场','银发微光','金光贺岁','新春合影','云端草原','客厅舞狮','灯火街市','红装舞台'];
const mascot=[0,1,2,0,0,2,3,4,4,1,3];
const F=x=>x.toFixed(3);
function energy(t) {
 const p=Math.max(0,(t-5.8)*40),i=Math.floor(p);
 return blend(mixSamples[i]||0,mixSamples[i+1]||0,p-i)/100;
}
function timing(t,lite=false){
 let slot=0;
 while(slot<9&&t>=cuts[slot+1])slot++;
 const next=cuts[slot+1],handoff=(slot===9||lite)?0:smooth((t-next+.44)/.44);
 const pos=slot+handoff;
 const selected=Math.min(9,Math.round(pos));
 const rise=lite?1:smooth((t-6.065)/.415);
 const out=lite?0:smooth((t-21.29)/.39);
 const e=lite?0:energy(t);
 const beat=(t-8)*158/60;
 return {slot,pos,selected,rise,out,e,beat};
}
function layout(order,ill,face){
 const cards=order.map((n,i)=>'<figure class="spotCard" data-no="'+n+'" aria-hidden="true">'+
  '<div class="spotMat"><div class="spotArt">'+ill(n)+'</div><div class="spotShade"></div><div class="spotSweep"></div></div>'+
  '<i class="spotEdge"></i><i class="spotEdge opposite"></i></figure>').join('');
 const list=order.map(n=>'<span class="spotLegend">'+face(mascot[n])+'<strong>'+names[n]+'</strong></span>').join('');
 const wave='<span class="spotBars" aria-hidden="true">'+('<i></i>'.repeat(13))+'</span>';
 return '<div class="spotBackdrop" aria-hidden="true"></div>'+
  '<div class="spotStage"><div class="spotTrack" aria-label="开场画卷"><div class="spotAura"></div>'+cards+'</div>'+
  '<div class="spotFoot">'+wave+'<div class="spotNames">'+list+'</div>'+wave+'</div></div>';
}
let cache;
function elements(root){
 if(cache&&cache.stage.parentNode===root)return cache;
 const stage=root.querySelector('.spotStage');
 const list=sel=>Array.from(stage.querySelectorAll(sel));
 cache={stage,rail:stage.querySelector('.spotTrack'),cards:list('.spotCard').map(el=>({el,shade:el.querySelector('.spotShade'),sweep:el.querySelector('.spotSweep'),n:+el.dataset.no})),
  player:root.querySelector('.transport'),foot:stage.querySelector('.spotFoot'),aura:stage.querySelector('.spotAura'),back:root.querySelector('.spotBackdrop'),
  names:list('.spotLegend'),bars:list('.spotBars i'),styleKey:'',active:-1};
 return cache;
}
function measure(root,c){
 const key=[innerWidth,innerHeight,window.visualViewport?.height,document.body.className,c.player.offsetTop,c.player.offsetHeight].join('/');
 if(c.styleKey===key)return;
 c.styleKey=key;
 const H=root.clientHeight,W=root.clientWidth;
 const top=document.getElementById('topbar')?.offsetHeight||0;
 const bottom=c.player.offsetHeight?Math.max(0,H-c.player.offsetTop):0;
 c.stage.style.top=(top+Math.max(7,H*.018))+'px';
 c.stage.style.bottom=(bottom+Math.max(7,H*.018))+'px';
 const rw=c.rail.clientWidth,rh=c.rail.clientHeight;
 c.w=rw;c.h=rh;c.tall=rh>rw*1.15;
 const compact=W/H<1;
 const maxW=rw*(compact?.876:.72);
 const maxH=rh*.937;
 for(const a of c.cards){
   const ratio=ratios[a.n],w=Math.min(maxW,maxH*ratio);
   a.w=w;a.h=w/ratio;
   a.el.style.width=w+'px';a.el.style.height=a.h+'px';
   if(a.n===6){
     const photo=a.el.querySelector('.picture');
     photo.style.width=a.h+'px';photo.style.height=(a.h*1561/1080)+'px';
     photo.style.left=(w*.5-a.h*29/1080)+'px';
   }
 }
}
function paint(root,t,lite){
 const c=elements(root);
 measure(root,c);
 if(!c.w||!c.h)return;
 if(t===c.t&&lite===c.lite&&c.lastKey===c.styleKey)return;
 c.t=t;c.lite=lite;c.lastKey=c.styleKey;
 const {slot,pos,selected,rise,out,e,beat}=timing(t,lite);
 const focus=1-Math.abs(pos-selected);
 const wh=Math.min(c.h,c.w),panorama=c.w/c.h;
 if(c.active!==selected){
   c.active=selected;
   c.stage.dataset.focus=String(selected+1);
   c.names.forEach((el,i)=>el.hidden=i!==selected);
   c.cards.forEach(({el},i)=>el.setAttribute('aria-hidden',String(i!==selected)));
 }
 c.aura.style.setProperty('--hit',F(e));
 c.back.style.opacity=F(smooth(rise*2)*(1-out));
 c.foot.style.opacity=F((lite?1:.22+.78*focus)*rise*(1-out));
 const current=c.cards[slot],upcoming=c.cards[Math.min(9,slot+1)];
 const centerW=blend(current.w,upcoming.w,pos-slot),centerH=blend(current.h,upcoming.h,pos-slot);
 const fan=c.tall?smooth((.81-centerH/c.h)/.34):0;
 const anchor=blend(Math.min(c.w*.433,Math.max(c.w*.297,centerW*.53+c.w*.075)),c.w*.312,fan);
 let halfHeight=0;
 for(let i=0;i<c.cards.length;i++){
   const a=c.cards[i],el=a.el;
   const d=(i-pos+15)%10-5,dist=Math.abs(d),side=Math.sign(d);
   if(dist>2.95){if(!el.hidden)el.hidden=true;continue}
   el.hidden=false;
   const p=smooth(1-dist),wing=smooth(dist-1),tail=smooth(dist-2);
   const swell=lite?0:Math.sin((beat+i*.40)*Math.PI*.5);
   const lift=lite?0:smooth(1-Math.abs(t-cuts[i]-.045)/.25);
   const sideWidth=c.w*(panorama>.95?.265:.385);
   const seat=Math.min(.68,sideWidth/a.w,c.h*.565/a.h)*(1-.24*wing);
   const scale=blend(seat*(1+e*.025),.968+e*.036+lift*.025,p)*(.62+.38*rise)*(1-out*.55);
   const x=side*(anchor+(.528*c.w-anchor)*wing+c.w*.19*tail)*(1-p)*(.68+.32*rise)*(1-out*.76);
   const shelf=fan*Math.min(centerH*.48+c.w*.068,c.h*.242);
   const y=(1-p)*(wh*(.023+.052*wing+.019*swell)-shelf)+wh*((1-rise)*.25+out*.086-p*(e*.006+.002*swell));
   const tilt=lite?0:-side*(1-p)*(31+wing*10)+(1-rise)*-28+out*side*14;
   const roll=lite?0:side*(1-p)*(3.9+fan*4+3.1*wing)+swell*.22;
   if(c.tall&&dist<2)halfHeight=Math.max(halfHeight,a.h*.5*blend(seat,1.03,p)+a.w*.05*(1-p));
   el.style.transform='translate(-50%,-50%) translate3d('+F(x)+'px,'+F(y)+'px,0) perspective('+F(Math.max(680,c.w*1.2))+'px) rotateY('+F(tilt)+'deg) rotateZ('+F(roll)+'deg) scale('+F(scale)+')';
   el.style.zIndex=String(60-Math.round(dist*18));
   el.style.opacity=F((1-tail)*(.7+.3*p-.22*wing)*rise*(1-out));
   a.shade.style.opacity=F((1-p)*(.32+.2*wing));
   a.sweep.style.transform='translateX('+F(-115+230*clamp((t-cuts[i]+.28)/.80))+'%)';
   a.sweep.style.opacity=lite?'0':F(.52*p);
 }
 const pull=c.tall?Math.max(0,Math.min(c.h*.27,c.h*.5-halfHeight-36)):0;
 c.foot.style.transform='translateY(-'+F(pull)+'px)';
 for(let j=0;j<c.bars.length;j++){
   const i=j%13,local=lite?.19:energy(t-.014*(12-i));
   c.bars[j].style.transform='scaleY('+F(.09+(.13+.87*i/12)*(.14+.76*local))+')';
 }
}
window.Spotlight814={layout,paint,timing,cuts};
})();
