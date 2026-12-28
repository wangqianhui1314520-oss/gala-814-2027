/* 814 小剧场。舞偶的世界坐标、骨骼、肢端和礼盒顶点统一投影。
   球面用径向光照，圆柱用高光剖面。离线 CPU 绘制，轻量模式也能教动作。 */
(() => {
'use strict';
const {sin,cos,PI,round,min,max,abs}=Math,TAU=PI*2;
let c;
const colors=[['#45b4fc','#174aaf'],['#ff849c','#b52052'],['#ffcc3a','#db6d12'],['#56daba','#088282'],['#b092ff','#683bb7'],['#ff8850','#c32d18'],['#7cd357','#317a38']];
function shade(g,colors){colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
function lin(x,y,r,s,...a){return shade(c.createLinearGradient(x,y,r,s),a)}
function rad(x,y,r,...a){return shade(c.createRadialGradient(x-r*.26,y-r*.32,0,x,y,r),a)}
function path(color,w){
  if(!w){c.fillStyle=color;c.fill()}
  else{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
}
function oval(x,y,a,b,fill,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);path(fill)}
function orb(x,y,r,...colors){oval(x,y,r,r,rad(x,y,r,...colors))}
function roundBox(x,y,w,h,r,fill){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);path(fill)}
function line(fill,w,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);path(fill,w)}
function curve(fill,w,...p){c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(...p.slice(2));path(fill,w)}
function poly(fill,...p){c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.closePath();path(fill)}
function at(x,y,k=1,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)}
function out(){c.restore()}
function star(x,y,r,fill='#fff3af',a=0){
  at(x,y,1,a);c.beginPath();
  for(let i=0;i<10;i++){let t=i*PI/5,b=r*(i%2?.45:1);c.lineTo(b*sin(t),-b*cos(t))}c.closePath();path(fill);out()
}
function heart(x,y,s){
  at(x,y,s);c.beginPath();c.moveTo(0,.87);c.bezierCurveTo(-2,-.39,-.55,-1.5,0,-.61);c.bezierCurveTo(.55,-1.5,2,-.39,0,.87);
  path(lin(0,-1,0,1,'#ffacc6','#f92c61','#a10039'));oval(-.46,-.5,.21,.11,'#fff8e3',-.55);out()
}
function bow(x,y,k,col){
  at(x,y,k,.29);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);oval(6,0,7,5,col[1],-.2);
    oval(6,-1,6,4,rad(7,-2,6,'#fff9e2',...col),-.2);out()
  }
  orb(0,0,4,'#fff5a2','#ffb128','#b04109');out()
}
function head(x,y,k,angle,mood,i,t=1,tilt=0){
  at(x,y,k,tilt);
  const a=cos(angle),off=sin(angle),side=abs(a),color=colors[i%colors.length];
  for(let s of [-1,1]){
    const ex=27*s*(.5+.5*side),ey=-1;
    oval(ex,ey,12,6,lin(ex,-7,ex,5,'#ffd7b1','#a65135'),-.21*s);
    oval(ex+s*2,ey-.7,7,3,'#ff937d',-.19*s)
  }
  oval(0,1,30,26,rad(-1,-1,29,'#fffcdd','#ffe9cb','#c78870'));
  for(const s of [-1,1]){
    at(20*s*(.57+.43*side),-18,1,.46*s);
    c.scale(s,1);
    c.beginPath();c.moveTo(-7,-1);c.bezierCurveTo(-6,-7,0,-16,10,-14);
    c.bezierCurveTo(6,-7,10,-1,6,5);c.closePath();
    path(lin(-5,-8,9,1,'#ffe4a1','#b77743','#68321e','#411322'));
    curve('#ffcf7477',1.45,0,-7,3,-4,7,-5);out()
  }
  const wool=(u,v,r)=>orb(u,v,r,'#fffdf0','#fff3dd','#f0c8ac');
  if(a<.05){
    for(let j=0;j<10;j++)wool(21*sin(TAU*j/10),17*cos(TAU*j/10),10);
    wool(0,0,24);wool(-1,-11,13);
    if(a<-.22){out();return}
  }
  oval(0,1,30,25,rad(-4,-4,32,'#ffffff','#fff2dc','#e6b999'));
  for(const s of [-1,1]){
    wool(22*s,-10,9);wool(24*s,0,8);wool(21*s,11,8);wool(15*s,17,7)
  }
  if(a<0){out();return}
  const fx=off*16;
  c.save();c.translate(fx,2);c.scale(.69+.31*max(a,0),1);
  oval(0,2,22,19.8,rad(1,2,23,'#fff3cb','#ffdaa8','#ef9974'));
  for(const s of [-1,1]){
    if(s*off>.89)continue;
    let ex=s*10.1,ey=mood==='sad'?2:1;
    oval(s*15,7,5.2,2.9,'#ff8a7e9e');
    const ink='#47202b';
    if(['laugh','happy','sad','sleep','hot'].includes(mood)||mood==='wink'&&s===-1){
      const sad=mood==='sad'||mood==='sleep';curve(ink,2.25,ex-3.8,ey+1,ex,ey+(sad?4.9:-5.55),ex+3.8,ey+1);
      if(mood==='sad')oval(s*13,7+(t*11%6),1.5,3.7,'#75dffc',-.19*s)
    }else if(mood==='cool'){
      roundBox(ex-8,-4,16,10,3,lin(0,-4,0,5,'#3a475d','#171726'));line(ink,2,-4,-1,4,-1);
      line('#fffffeb0',1,ex-4,2,ex,-2)
    }else{
      const h=mood==='wow'?7.2:mood==='flat'?2.25:5.5;
      oval(ex,ey,4.55,h,lin(ex,-4,ex,6,'#56222d','#291628','#954634'));
      oval(ex-1.27,ey-.31*h,1.52,1.55,'#fff9e9');
      if(h>4)oval(ex+1.8,ey+2.2,.72,.72,'#fff4e1');
      if(mood==='wow'||mood==='flat'||mood==='think')line(ink,1.6,ex-3,-h-3,ex+3,-h-3+(mood==='think'?2*s:0))
    }
  }
  if(['laugh','hot','wow','talk','sad','happy'].includes(mood)){
    const h=mood==='talk'?3.45+sin(t*17)*2.15:mood==='happy'?3.2:5;
    oval(0,10,mood==='wow'?4:6,h,'#742239');
    oval(.4,10+h*.49,mood==='wow'?2.4:3.85,h*.47,'#ff8478')
  }else curve('#6b2f2a',1.7,-3.4,9,0,mood==='flat'?9:13,3.4,9);
  oval(0,5,1.9,1.2,'#7d412f');
  out();
  wool(-14,-15,10);wool(12,-15,10);wool(-1,-19,11);wool(fx*.5-4,-13,9);
  curve('#e8b897',1.3,fx*.5-8,-11,fx*.5-3,-5,fx*.5,-14);
  if(i%5===1)bow(17,-17,.86,color);
  if(i%5===2)star(-16,-16,6.2,'#ffac1b',.2);
  if(i%5===3){oval(-23,-8,4.6,4.6,color[0]);oval(-23,-9,2,2,'#eeffdf')}
  if(i%5===4){at(11,-25,.85,.26);poly('#e34645',[-8,4],[-10,-9],[-4,-5],[0,-12],[5,-5],[10,-9],[8,4]);line('#ffd24f',3,-8,4,8,4);out()}
  out()
}
function bell(x,y,r=5){orb(x,y,r,'#fffdb7','#ffbd1b','#b9420b');oval(x+.5,y+1.3,r*.23,r*.21,'#7a3512');line('#7c3e18',.91,x+.5,y+1.3,x+.6,y+r*.92)}
function text(s,x,y,font,color,stroke='',size=1){
  c.font=font;c.textAlign='center';c.textBaseline='middle';
  if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.strokeText(s,x,y)}
  c.fillStyle=color;c.fillText(s,x,y)
}
function ctx(canvas,w,h){
  const dpr=min(2,window.devicePixelRatio||1);
  const a=max(1,round(w*dpr)),b=max(1,round(h*dpr));
  if(canvas.width!==a||canvas.height!==b){canvas.width=a;canvas.height=b}
  c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.lineJoin=c.lineCap='round'
}
function block(y,h,w,d,yaw,top,face,side){
  const P=(x,v,z)=>[x*cos(yaw)+z*sin(yaw),v+(z*cos(yaw)-x*sin(yaw))*.21];
  let a=P(-w,y,-d),b=P(w,y,-d),u=P(w,y,d),v=P(-w,y,d);
  if(top)poly(top,a,b,u,v);
  let a2=P(-w,y+h,-d),b2=P(w,y+h,-d),u2=P(w,y+h,d),v2=P(-w,y+h,d);
  if(yaw<0)poly(side,b,u,u2,b2);else poly(side,v,a,a2,v2);
  poly(face,v,u,u2,v2);
  line('#fff6a58c',.85,...v,...u)
}
const gold=['#ffea9e','#ffaf25','#c9530c'];
function gift(n,theme,yaw,open=0,t=1,marked=''){
  const dark='#841029',wine='#670a20';
  const lift=min(1,open*3),bounce=lift+sin(lift*PI)*.28;
  const front=lin(0,-53,0,13,'#fa493b','#d8262b','#b60e25','#760e22');
  oval(0,15,67,7,'#26041861');
  block(-43,52,58,26,yaw,'#4b0c1a',front,lin(0,-31,0,18,dark,wine));
  at(sin(yaw)*26,5,1,-sin(yaw)*.21);c.scale(cos(yaw),1);
  line('#fc913d',1.15,-54,-40,-54,5,54,5,54,-40);
  for(let s of [-1,1]){
    line('#ffcb67',1.4,s*53,-4,s*46,-4,s*46,2,s*52,2);
    star(s*41,-15,4.4,'#ffa944');star(s*34,-5,2.1,'#ffbf46')
  }
  out();
  block(6.7,4,58.5,26,yaw,null,lin(0,9,0,17,'#ffe792','#f3ae32','#a23612'),'#ab4513');
  const popped=bounce*53;
  at(0,0);
  if(!marked){
    if(open>0){c.globalAlpha=lift;oval(0,-43,94,76,rad(0,-39,89,'#fffbd1','#ffd757aa','#ffdf5e00'));c.globalAlpha=1}
    const mood=lift>.1?'laugh':['wink','happy','open','laugh','open','wink','happy'][theme%7];
    head(0,-70-popped,1.12+.48*bounce,yaw*.9,mood,theme,t,(theme%3-1)*.09+.15*sin(open*7));
  }else{
    at(0,-74,1.07,-.13);orb(0,0,28,'#ffeda2','#ffc63e','#af5a0a');orb(0,0,24,'#ffe89d','#ffb233','#f38c20');star(0,-2,19,'#a84c13');if(marked==='done')line('#fffdd1',4,-9,-2,-2,5,11,-10);out()
  }
  out();
  at(bounce*54,-bounce*60+.7,.99,-.45*bounce);
  if(lift>.5)c.globalAlpha=max(0,2.0-2*lift);
  block(-53,14,63,29,yaw,'#ffc259',lin(0,-51,0,-31,'#fff0a4','#fca334','#ffbd4c','#ffcd60','#b64110'),'#c55016');
  block(-51,8,63.1,29.4,yaw,'#ffb425',lin(0,-45,0,-35,'#ff7450','#ea2e26','#c51622'),'#93232c');
  for(const s of [-1,1]){at(s*46*cos(yaw)+29*sin(yaw),-43-.21*s*46*sin(yaw),1,-.2*sin(yaw));roundBox(-5,-4,10,15,1,lin(-5,0,5,0,...gold));out()}
  out();
  at(26*sin(yaw),-12,1,-sin(yaw)*.21);c.scale(cos(yaw),1);
  if(marked)text(marked==='done'?'完成':'已过',0,3,'900 23px "Microsoft YaHei",sans-serif','#ffdd85');
  else{
    text(n,0,1.2,'1000 41px "Arial Black",Arial,sans-serif','#a44810','#902013',2.4);
    text(n,0,-1,'1000 41px "Arial Black",Arial,sans-serif',lin(0,-18,0,12,'#ffffea','#fff7c4','#ffce6a'))
  }
  out();
  bell(-42+25*sin(yaw),-29+8*sin(yaw),4.8)
}
const boxCache=new Map();
function tile(canvas,n,theme,mark){
  const key=[n,theme,mark].join(':');
  if(!boxCache.has(key)){
    const sprite=document.createElement('canvas');sprite.width=500;sprite.height=396;
    c=sprite.getContext('2d');c.setTransform(3.1,0,0,3.1,250,326);c.lineJoin=c.lineCap='round';
    gift(n,theme,(theme%2?-.14:.14),0,1,mark);boxCache.set(key,sprite);
    if(boxCache.size>60)boxCache.delete(boxCache.keys().next().value)
  }
  canvas.width=500;canvas.height=396;canvas.getContext('2d').drawImage(boxCache.get(key),0,0)
}
function openBox(el,n,i,f){
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;ctx(el,w,h);
  const q=min(1,f*3),k=min(w/225,h/243)*(.42+.58*q+.14*sin(q*PI));
  at(w*.5,h*.82,k,.10*sin(7*PI*q)*(1-q));
  const pop=max(0,f-.32);
  for(let j=0;j<18&&pop>0;j++){
    let a=j*TAU/18,r=(64+(j%4)*19)*min(1,pop*3);
    star(sin(a)*r,-86+cos(a)*r,3+j%4,'#ffdd73',a+pop*8)
  }
  gift(n,i,.58*sin(2*PI*f)*(1-f),pop,f);out()
}

// 姿态库：x 左负右正，y 脚下为 0，z 向观众。统一通过四拍相位求双腕、重心、脚和表情。
function act(o,j,count,clock){
  const {task,i,t,f,call}=o,T=t*.001,u=f*4,r=u*PI,B=sin(2*r),A=sin(r),C=cos(r),tap=(1-cos(2*r))*.5;
  let m=o.pose;
  const odd=j%2,dir=odd?-1:1;
  let lean=0,turn=0,mood='open',prop='',dip=tap*.95,tilt=0,hop=0,walk=0,sway=0,headY=0,feet=1,mark='';
  let l=[-28,-18,4],v=[28,-18,4];
  function both(x,y,z=14){l=[-x,y,z];v=[x,y,z]}
  function pivot(x,y,d,z=14){l=[-x,y-d,z];v=[x,y+d,z]}
  // Solo and whole-class variants always follow the displayed move.
  if(task.id==='shadow' && i<3){
    const side=(i===2?(f<.5?-1:1):i===0?-1:1);
    l=[-24,side<0?-64+tap*7:-31,23];v=[24,side>0?-64+tap*7:-31,23];
    tilt=side*.19; mood='wink';m='paws';
  }
  const delay=j/max(1,count-1);
  switch(m){
    case 'horn':case 'rabbit':both(m==='horn'?25:16,-91-tap*8);tilt=.12*A;mood='happy';if(m==='rabbit')hop=tap*6;break;
    case 'twist':both(25,-28);sway=-max(0,tap*10);lean=-tap*.3;turn=-tap*.5;walk=A*.42;break;
    case 'sway':pivot(34,-50,tap*24);sway=7*tap;lean=.27*A;tilt=.19*A;mood='wink';break;
    case 'lotus':both(16+10*A,-40-9*C,24);tilt=-A*.15;prop='flower';break;
    case 'arc':both(46*cos(PI*f*.8),-39-sin(PI*f)*54);tilt=.12*C;break;
    case 'step':pivot(27,-23,A*15);walk=A;break;
    case 'bow':both(41,-29-7*A);dip=11*sin(f*PI);headY=9*sin(f*PI);mood='happy';break;
    case 'point':both(34,-59-16*tap);prop='notes';break;
    case 'cross':both(-13,-41-4*tap,30);tilt=-.11;break;
    case 'heart':case 'maskHeart':both(5+3*tap,-36,31);prop='heart';mood='happy';break;
    case 'wave':case 'maskWave':v=[37+7*B,-70-3*tap,19];mood='wink';lean=.11;break;
    case 'cat':both(10+3*tap,-36-5*A,25);walk=A;turn=.26*C;mood='happy';break;
    case 'cool':l=[-20,-27,18];v=[29,-64,20];mood='cool';tilt=-.12;lean=-.07;break;
    case 'sleep':tilt=.36;dip=4;both(9,-31);l=[12,-39,24];v=[21,-40,25];mood='sleep';mark='Z';break;
    case 'wow':case 'maskWow':both(20,-57,31);mood='wow';hop=tap*3;mark='!';break;
    case 'wing':both(49,-36-8*A);feet=1.33;tilt=.07*C;break;
    case 'relay':case 'ripple':case 'reverse':case 'ends':{
      const h=m==='ends'?(j===0||j===count-1?tap:0):max(0,1-abs(f-.12-(m==='reverse'?1-delay:delay)*.76)*3.35);
      both(37,-16-66*h);hop=h*6;tilt=-h*.15;mood=h>.3?'happy':'open';break
    }
    case 'shoulder':both(18,-34-9*tap,24);tilt=.14*A;dip=tap*3;break;
    case 'punch':l=[-18,-37+A*6,17+21*A];v=[18,-37-A*6,17-21*A];turn=.32*A;feet=1.52;break;
    case 'slide':case 'swap':sway=sin(2*PI*f)*14*dir;walk=A;both(39,-30);if(m==='swap')turn=TAU*f;break;
    case 'turn':turn=call?call.angle:TAU*(.5-.5*cos(f*PI));walk=A;break;
    case 'nod':headY=4*tap;mood='flat';break;
    case 'robot':pivot(37,-43,[1,0,-1,0][Math.floor(u)%4]*19);walk=Math.sign(A)*.45;mood='flat';break;
    case 'umbrella':l=[-18,-41,34];prop='umbrella';lean=.12;walk=.46*A;break;
    case 'roll':l=[-13+11*A,-32+11*C,24];v=[13-11*A,-32-11*C,24];walk=A;break;
    case 'lean':lean=-.28*A;sway=4*C;both(44,-26);mood='wow';break;
    case 'penguin':both(31+5*tap,-16);lean=.15*A;walk=.46*A;break;
    case 'clap':case 'rub':both((m==='rub'?5:4+22*(1-tap)),-32+2*B,27);if(tap>.82)prop='clap';mood='happy';break;
    case 'swim':both(8+39*tap,-29-14*B,25);turn=.2*A;break;
    case 'reach':v=[21,-89-12*tap,15];l=[-33,-61+18*A,12];lean=-.09;prop='star';break;
    case 'disco':l=[-19,-26,17];v=[35,-76-14*tap];sway=6*A;lean=.15;break;
    case 'squat':case 'spring':both(31,-34-12*A);dip=(m==='squat'?11:16)*tap;feet=1.44;break;
    case 'spark':both(40,-70-9*tap);hop=tap*6;mood='happy';prop='spark';break;
    case 'flash':case 'pose':case 'glam':v=[33,-62,22];l=[-40,-37+22*dir,9];lean=.14*dir;mood=odd?'happy':'wink';prop='spark';break;
    case 'push':both(22,-33+19*tap,22);dip=5*tap;break;
    case 'behind':both(21,-7,4);break;
    case 'cry':case 'panic':both(m==='cry'?12:33,-59+7*A,31);mood=m==='cry'?'sad':'wow';tilt=.11*A;break;
    case 'laugh':mood='laugh';both(7,-28,26);dip=4*tap;tilt=.16*A;break;
    case 'think':v=[6,-47,24];tilt=.22;mark='?';mood='think';break;
    case 'hero':both(19,-26);feet=1.5;lean=-.12;mood='wink';break;
    case 'idea':v=[34,-76,22];mood='happy';prop='star';mark='!';hop=tap*4;break;
    case 'talk':v=[34,-39+12*B,17];mood='talk';turn=.19*A;break;
    case 'read':both(19,-28,24);headY=4;prop='book';break;
    case 'peek':case 'peekOne':case 'hide':case 'solo':{
      let peek=m==='peek'?tap:m==='peekOne'?max(0,1-abs(f-delay)*4):m==='solo'&&j===2?1:0;
      both(10+20*peek,-62+11*peek,35);mood=peek>.45?'wink':'open';break
    }
    case 'dash':case 'rush':pivot(31,-32,18*B);walk=B;lean=.17;hop=4*tap;break;
    case 'bowl':case 'eat':case 'noodle':case 'blow':
      l=[-15,-30,22];v=[8,-38-(m==='noodle'?tap*37:m==='eat'?12*tap:0),34];
      prop=m==='blow'?'blow':m==='bowl'?'bowl':'noodle';mood=m==='eat'?'talk':m==='blow'?'wow':'happy';break;
    case 'pull':pivot(24,-32,A*17);lean=-.16;break;
    case 'nervous':both(8,-32,18);mood='wow';dip=tap*4;break;
    case 'stare':case 'serious':mood='flat';if(task.id==='poker')turn=.64*dir;break;
    case 'funny':mood='laugh';both(23,-61+5*A,27);tilt=A*.25;break;
    case 'mirror':pivot(27,-48,dir*A*23);turn=dir*.51;break;
    case 'dual':pivot(36,-46,27*dir);mark=odd?'B':'A';break;
    case 'toss':case 'catch':both(25,-37-38*tap);prop='ball';headY=-3;break;
    case 'heavy':both(21,-21-9*tap);dip=8*tap;prop='heavy';mood='hot';break;
    case 'slow':case 'mute':v=[7+8*(m==='slow'?sin(f*PI):B),-54,32];mood='flat';break;
    case 'hot':both(34,-53+7*B);tilt=.1*A;mood='hot';break;
    case 'water':v=[9,-54,27];prop='water';tilt=.12;break;
    case 'halfHeart':l=[-12,-28,20];v=[43,-42,24];if(odd){l=[-43,-42,24];v=[12,-28,20]}prop='heart';break;
    case 'halfWave':if(odd)v=[36+7*B,-68,19];else l=[-36+7*B,-68,19];break;
    case 'chop':l=[-14,-23,25];v=[8,-23-14*tap,25];prop='chop';break;
    case 'row':pivot(32,-32,20*A);dip=4*tap;prop='oar';break;
    case 'camera':both(12,-58,28);prop='camera';break;
    case 'sneeze':both(8,-53,32);dip=6*tap;mood='hot';break;
    case 'victory':both(31,-67,26);prop='victory';break;
    case 'mic':v=[12,-42,25];l=[-36,-34+A*8,20];mood='talk';prop='mic';break;
    case 'baby':both(9,-38,21);mood=task.id==='cry'?'sad':'happy';tilt=A*.2;dip=7;break;
    case 'smile':both(22,-41,24);mood='happy';break;
    case 'phone':v=[22+B*2,-62,27];prop='phone';mood='talk';break;
    case 'wipe':v=[35*A,-52+9*B,33];break;
    case 'rooster':both(36,-29+12*A);headY=-5;mood='talk';mark='!';break;
    case 'guitar':case 'violin':case 'drummer':
      pivot(22,-28+4*B,m==='drummer'?16*A:-8);prop=m;tilt=A*.13;break;
    case 'numbers':case 'eight':case 'one':case 'four':{
      const num=m==='numbers'?j%3:['eight','one','four'].indexOf(m);mark='814'[num];
      if(num===0)both(5,-92);if(num===1)v=[17,-93,8];if(num===2){v=[28,-80,10];l=[-30,-32,20]}break
    }
    case 'wheel':case 'drive':case 'bump':case 'honk':{
      let a=m==='drive'?A*.92:m==='wheel'?A*.11:0;
      l=[-18*cos(a),-31-18*sin(a),30];v=[18*cos(a),-31+18*sin(a),30];prop='wheel';
      if(m==='honk'){v=[31,-70+25*tap,20];mark='!';mood='happy'}
      if(m==='bump')dip=9*tap;lean=a*.14;break
    }
    case 'listen':v=[29,-62,20];tilt=.2;break;
    case 'left':case 'right':{let a=m==='left'?-1:1;lean=.16*a;if(a>0)v=[48,-46,18];else l=[-48,-46,18];break}
    case 'up':both(34,-78,12);break;
    case 'down':both(21,-11,5);break;
    case 'lookDown':headY=8;tilt=.12;break;
    case 'lookUp':headY=-6;mark='!';break;
    case 'lap':both(11,-11-9*tap,21);dip=3*tap;break;
    case 'freeze':lean=.14;both(33,-42);dip=0;mood='flat';break
  }
  if(call&&m!=='turn')turn=call.angle;
  return {l,v,turn,lean,mood,tilt,prop,dip,hop,walk,sway,headY,feet,mark,m}
}
function prop(p,left,right,t,col){
  const {prop:x,mark}=p,L=left,R=right;
  const gold='#ffc747',dark='#471530',ink='#253355';
  switch(x){
    case 'heart':heart(0,-35,10+1.5*sin(9*t));break;
    case 'notes':case 'spark':case 'clap':case 'flower':
      [-1,1].forEach((s,i)=>{const a=i?R:L;
        star(a[0]+9*s,a[1]-7,4+sin(t*8+i),gold,t*2);
        star(a[0]+16*s,a[1]-2,2.6,'#fff8dc',t*2)
      });break;
    case 'star':star(R[0],R[1]-9,9,gold,t);break;
    case 'mic':line(dark,4,...R.slice(0,2),7,-53);orb(7,-53,5,'#e0edfa','#526184',dark);line('#fcb348',1.6,3,-51,11,-51);break;
    case 'book':poly('#fff7c4',[-19,-40],[0,-36],[19,-40],[19,-23],[0,-19],[-19,-23]);line('#eb8f36',2,0,-36,0,-19);for(let y=-34;y<-24;y+=4)line('#a87345',1,4,y+1,14,y-1);break;
    case 'camera':roundBox(-11,-66,22,15,3,ink);orb(0,-58,6,'#9de4ed','#467bb8',dark);if(sin(t*6)>.5)star(7,-68,6,'#fffccd');break;
    case 'wheel':
      at(0,-31,1,Math.atan2(L[1]+31,L[0])+PI);
      c.beginPath();c.ellipse(0,0,18,16,0,0,TAU);path(ink,4);line(ink,3,-17,0,17,0);line(ink,3,0,0,0,-16);
      orb(0,0,5,'#fff2aa','#fe9120','#af3614');out();break;
    case 'noodle':case 'bowl':case 'blow':
      if(x==='noodle'){
        for(let i=0;i<4;i++)curve('#ffbe32',1.45,R[0]-7+i*2,R[1],-10+i*4,-37,-7+i*4,-29);
        for(let i=0;i<2;i++)line('#81421e',1.4,R[0]-10,R[1]-1+i*3,R[0]+9,R[1]-4+i*3)
      }
      c.beginPath();c.arc(0,-29,15,0,PI);path(lin(-16,0,16,0,'#fffaf1','#e9faff','#769ada'));oval(0,-29,15,3,'#ffbb56');
      if(x==='blow')for(let j=0;j<3;j++)curve('#fffef4',1.15,4,-47-j*2,12,-43,24+j*3,-47+sin(10*t)*3);break;
    case 'ball':orb(0,-75-27*abs(sin(t*3.14)),10,'#fffdd4','#ff9c27','#ba1c22');break;
    case 'water':at(10,-51,1,-.75);roundBox(-4,-4,9,16,3,'#74dacf');roundBox(-3,-6,6,3,1,ink);out();break;
    case 'phone':roundBox(R[0]-4,R[1]-9,8,16,2,ink);roundBox(R[0]-2.8,R[1]-7,5,10,1,'#85eaff');break;
    case 'victory':
      for(const h of [L,R])for(const s of [-1,1])line('#ffdeaf',3.8,h[0],h[1],h[0]+s*5,h[1]-10);break;
    case 'heavy':line(ink,3,-31,L[1],31,R[1]);for(let s of [-1,1])roundBox(s*29-4,L[1]-10,8,20,2,ink);break;
    case 'oar':line('#a05315',3,L[0]*1.3,L[1]-5,R[0]*1.3,R[1]+4);break;
    case 'chop':roundBox(-22,-20,44,4,2,gold);roundBox(R[0]-14,R[1]-4,11,6,1,'#bacbdd');break;
    case 'guitar':case 'violin':
      at(0,-30,x==='guitar'?1:.69,-.35);
      oval(-7,0,13,11,'#cb5c24');oval(4,0,8,8,'#e5912b');line('#7e3519',4,4,0,28,0);orb(-3,0,4,dark,ink);line('#fff4bc',.9,-12,0,29,0);
      if(x==='violin')line('#ffd189',2,4,-25+sin(t*8)*7,11,23+sin(t*8)*7);out();break;
    case 'drummer':
      roundBox(-16,-27,32,16,4,'#a62f34');oval(0,-26,16,5,'#ffcb66');
      for(let h of [L,R])line('#9c5718',2.4,h[0],h[1],h[0]*.33,h[1]+3);break;
    case 'umbrella':
      line(ink,2,-19,-42,-19,-99);
      c.beginPath();c.arc(-18,-96,33,PI,TAU);path(lin(-46,-95,14,-95,...col));break
  }
  if(mark)text(mark,34,-84+sin(6*t)*2,'1000 22px Arial','#fff7b1',dark,2)
}
// 短过渡只平滑关节与重心；口令、谜底和关键词在准确时间点切换。
function smoothAct(o,j,count){
  const b=act(o,j,count),seq=o.task.steps;
  if(o.f>=.13||!o.i&&o.t<o.one||o.call||['quiz','opposite','puzzle'].includes(o.task.kind))return b;
  const k=(o.i+seq.length-1)%seq.length;
  const a=act({...o,i:k,pose:seq[k].pose,f:.999,t:o.t-o.one*o.f},j,count);
  const q=o.f/.13,h=q*q*(3-2*q);
  const mix=(x,y)=>x+h*(y-x);
  for(const key of ['lean','tilt','dip','hop','walk','sway','headY','feet'])b[key]=mix(a[key],b[key]);
  for(const hand of ['l','v'])b[hand]=b[hand].map((v,i)=>mix(a[hand][i],v));
  if(Math.abs(a.turn-b.turn)<PI)b.turn=mix(a.turn,b.turn);
  return b
}
function doll(o,j,count,x,y,k,faint=false){
  const p=smoothAct(o,j,count),t=o.t*.001,col=colors[j%colors.length],A=cos(p.turn),B=sin(p.turn);
  at(x,y,k);
  oval(p.sway,1,24,4,'#50112136');
  at(p.sway,p.dip-p.hop,1,p.lean);
  const project=([X,Y,Z=0])=>[A*X+B*Z,Y+(Z*A-X*B)*.042,Z*A-X*B];
  function limb(pt,up,tone,dark,r){
    line(dark,r*2+1,...up.slice(0,2),...pt.slice(0,2));
    line(tone,r*1.62,up[0]-.55,up[1]-.67,pt[0]-.55,pt[1]-.67);
    line('#fff8de48',r*.53,up[0]-1,up[1]-.9,pt[0]-1,pt[1]-1.3)
  }
  for(let s of [-1,1]){
    const step=max(0,s*p.walk);
    const foot=project([13*s*p.feet,-3-p.dip-step*9,3+8*step]);
    limb(foot,project([8*s,-18,1]),'#503758','#311c32',4.9);
    oval(foot[0],foot[1],8,5.5,rad(foot[0],foot[1],8,'#fffdeb',...col))
  }
  const L=project(p.l),R=project(p.v);
  const arms=[[-1,L],[1,R]].map(([s,h])=>{
    const joint=project([s*15,-32,1]),e=[(joint[0]+h[0])*.5+5*s*A,(joint[1]+h[1])*.5+3];
    return {s,h,joint,e,depth:h[2]}
  });
  const helping=o.task.kind==='shadow'&&j===0&&o.i>0;
  const sleeveColor=helping?colors[1]:col;
  const sleeve=({e,joint,h})=>{limb(e,joint,...sleeveColor,5.2);limb(h,e,...sleeveColor,4.65)};
  const glove=({h})=>{orb(h[0],h[1],6.15+max(0,h[2])*.018,'#fffdf0','#ffdeb2','#d98455')};
  const hidden=arms.filter(a=>a.depth<0),front=arms.filter(a=>a.depth>=0);
  for(let a of hidden){sleeve(a);glove(a)}
  oval(0,-26,19,20,rad(0,-26,21,'#fffbde',...col));
  if(A>0){oval(3*B,-30,15,6,'#fff0c6');bell(B*13,-29,4.85)}
  if(A<0)orb(-B*11,-15,7,'#fff','#ffead4','#d39a7b');
  if(helping){
    for(const s of [-1,1]){
      limb([20*s,-12],[14*s,-33],...col,4.7);orb(20*s,-11,5,'#fff8dd','#efb381')
    }
    arms.forEach(a=>{a.joint=[18*a.s,-39];a.e[0]+=a.s*9})
  }
  if(!faint)front.forEach(sleeve);
  head(0,-65+p.headY,1,p.turn,p.mood,j,t,p.tilt);
  if(!faint){
    for(let a of front){if(a.h[1]<-38)limb(a.h,a.e,...sleeveColor,4.65)}
    if(A>-.2)prop(p,L,R,t,col);
    front.forEach(glove);
    if(p.prop==='heart')heart(0,-36,10.1+sin(t*9))
  }
  out();out()
}
function tractor(x,y,k,o){
  const t=o.t*.001,z=o.pose==='bump'?sin(4*PI*t)*2.3:0;
  at(x,y,k);oval(0,0,97,5,'#42101947');
  for(let i=0;i<2;i++){
    at(-86+i*155,-42,.75);
    for(let j=0;j<3;j++){let h=(j*.33+t*.84)%1;c.globalAlpha=.54-h*.48;oval(-h*15,-34-35*h,4+7*h,5+5*h,'#fff4d4')}out()
  }
  at(0,z);
  roundBox(-56,-102,7,66,3,'#3e4b58');roundBox(-60,-104,15,8,3,'#fbad34');
  roundBox(-49,-62,32,36,5,'#612139');roundBox(-61,-57,96,34,8,lin(0,-57,0,-20,'#ffb334','#e53b20','#921628'));
  doll(o,0,1,-18,-33,.98);
  roundBox(4,-53,66,34,7,lin(0,-53,0,-19,'#ffb44a','#ff5a29','#b2182c'));
  for(let i=0;i<4;i++)line('#9f321e',2.1,29+6*i,-46,29+6*i,-35);
  orb(63,-45,7,'#fff','#ffef87','#eb871b');roundBox(57,-28,21,7,3,'#7f2933');
  out();
  for(let [x,r] of [[-41,26],[45,17]]){
    at(x,-r,1,t*2.9);orb(0,0,r,'#6d5650','#211c31','#3c2130');
    for(let a=0;a<12;a++){c.rotate(TAU/12);roundBox(-4,-r-1,8,5,1.6,'#372239')}
    orb(0,0,.67*r,'#fff5b0','#f8a331','#b9451b');orb(0,0,.34*r,'#f56630','#ad252a');out()
  }
  out()
}
function stage(el,o){
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
  ctx(el,w,h);
  const {task}=o;
  const count=task.n||3;
  if(task.kind==='tractor'){
    const k=min(w/252,h/171);
    tractor(w*.5+sin(o.t*.00087)*w*.078,h*.9,k,o);
    return
  }
  if(task.kind==='shadow'){
    const k=min(w/201,h/182);
    doll(o,1,2,.5*w-20*k,.91*h-47*k,k*.94,true);
    doll(o,0,2,.5*w,.91*h,k);return
  }
  const split=count>=5||count===4&&w/h<1.6;
  const rows=split?[Math.ceil(count/2),Math.floor(count/2)]:[count];
  let j=0;
  const k=min(w/(rows[0]*101+10),h/(split?207:137));
  if(split){
    const W=k*rows[0]*49,y=h*.5;
    oval(w*.5,y+9*k,W,14*k,'#bd422c');
    oval(w*.5,y+5*k,W,14*k,'#e97531');
    oval(w*.5,y,W,14*k,lin(0,y-k*14,0,y+k*14,'#ffd081','#fff5b2','#ffac59'));
    for(let i=1;i<=12;i++){
      const a=i*PI/13;oval(w*.5+cos(a)*W,y+k*(3+14*sin(a)),1.5*k,1.5*k,'#ffe69c')
    }
  }
  if(['eight','one','four'].includes(o.pose)&&task.kind==='final'){
    const num={eight:'8',one:'1',four:'4'}[o.pose];
    text(num,w/2,Math.max(h*.11,h*.5-k*64),'1000 '+Math.round(min(h*.19,w*.13))+'px Arial','#fff8ba','#bb4720',Math.max(2,k*1.8))
  }
  for(const [ri,size] of rows.entries()){
    const back=split&&!ri;
    const y=split?(h*.5+k*(back?-1:91)):h*.5+k*(task.kind==='final'?59:48);
    const scale=k*(back?.87:1);
    for(let i=0;i<size;i++){
      doll(o,j++,count,w*.5+(i-(size-1)*.5)*k*100,y,scale)
    }
  }
}
window.Puppet814={tile,openBox,stage,act};
})();
