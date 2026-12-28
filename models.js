// 814晚会 · 舞台模型（纯离线，WebGL 不可用时用透明画布投影）
(() => {
'use strict';
const PI=Math.PI, TAU=2*PI, moments=[.404,.788,1.167,1.546];
const clamp=v=>Math.max(0,Math.min(1,v));
const sin=Math.sin,cos=Math.cos;
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const placements=[[.124,.26,.16,-.5],[.328,.422,.166,.1],[.566,.233,.157,-1],[.821,.38,.207,.8]];
const gateLamps=[[-8.02,.53,.8],[-3.12,1.02,.61],[3.12,1.02,.61],[8.02,.53,.8]];
const props=['flower','lantern','trophy','calendar','theater'];
const kinds=['gate','lanterns','bell','drum',...props];
const pointer={x:0,y:0,dx:0,dy:0};
const times=[-10000,-10000];
let beat=0,active=null,gl=null,flat=null,lost=false;
function numberOf(host){
  const raw=host.dataset?.number||host.dataset?.lanternNumber||'01';
  return String(raw).replace(/\D/g,'').slice(0,3).padStart(2,'0')
}
function startTurn(e){
  const a=active;
  if(!a||e.button>0)return;
  a.grip={id:e.pointerId,x:e.clientX,start:a.target};
  if(a.kind==='calendar')pulse();
}
function release(e){
  const a=active;
  if(!a?.grip||e&&a.grip.id!==e.pointerId)return;
  if(a.kind==='theater'&&e?.type==='pointerup'&&Math.abs(a.grip.x-e.clientX)<6)pulse();
  a.grip=null;
  if(a.kind==='calendar'||a.kind==='trophy'||a.kind==='theater')a.target=TAU*Math.round(a.target/TAU);
  if(a.kind==='lantern')a.target=PI*.5*Math.round(a.target/(PI*.5));
}
function onMove(e){
  if(!active)return;
  if(active.grip?.id===e.pointerId&&active.grip){
    const drag=active.grip;
    active.target=drag.start+(e.clientX-drag.x)*TAU/Math.max(130,active.host.clientWidth);
  }
  if(motion?.matches)return;
  const b=active.host.getBoundingClientRect(), centered=active.kind==='lanterns'||active.kind==='gate';
  pointer.x=centered?e.clientX/innerWidth*2-1:Math.max(-1,Math.min(1,(e.clientX-b.left)*2/Math.max(1,b.width)-1));
  pointer.y=Math.max(-1,Math.min(1,e.clientY/innerHeight*2-1));
}
function onLeave(){pointer.x=pointer.y=0;release()}
function pulse(){times[(beat++)%2]=performance.now()}
function hit(i,now){
  const d=(now-times[i])/1000;
  return d<0||d>.41?0:d<.043?Math.sin(d*PI/.086):Math.pow(1-(d-.043)/.367,2)*Math.cos((d-.043)*24);
}
function zGate(t){
  const p=clamp((t-1.93)/3.07);
  return 14.7-.7*clamp(t/1.93)-16*p*p*(2-p);
}
function lanternPose(i,t,onGate){
  const m=motion?.matches?0:1, a=m*(.038*sin(1.66*t+i*1.46)+pointer.dx*.109);
  return [a,m*(pointer.dx*.32+.112*sin(t*1.02+i*1.62)),!onGate?1:clamp((t-moments[i]+.012)*14)];
}
function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function stops(g,cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
const goldRamp=['#9b4c14','#ffcc65','#fff1ac','#f7ba52','#a54c19'];
function circle(c,x,y,r,fill,stroke,width=1){
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function stamp(c,x,y,r,number){
  c.save();c.translate(x,y);c.scale(r/100,r/100);
  const ink=stops(c.createLinearGradient(-80,-90,100,70),['#fdb94c','#ffedb3','#ffc35b']);
  circle(c,0,0,90,number?'#961524':'#a3091744',ink,4);
  circle(c,0,0,80,null,ink,1.7);
  for(let i=0;i<4;i++){c.rotate(PI/2);circle(c,85,0,4,'#ffe098')}
  c.font=number?'bold 105px Georgia,serif':'bold 110px KaiTi,STKaiti,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(number||'福',0,4,140);
  c.restore();
}
function paintPaper(c,w,h,number){
  c.fillStyle=stops(c.createLinearGradient(0,0,0,h),['#5e0514','#c41023','#ff4d18','#ff8a22','#ff4a12','#bc0f14','#66081c']);c.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){
    const x=i*w/16,p=w/16;
    c.fillStyle=stops(c.createLinearGradient(x,0,x+p,0),['#7a071b62','#ac16100d','#ffd07e17','#ac16100d','#71061473']);
    c.fillRect(x,0,p,h);
    c.fillStyle='#ffe7a35e';c.fillRect(x,0,2.7,h);
    c.strokeStyle='#ffdc7cb5';c.lineWidth=2.5;
    for(const s of [1,-1]){
      const y=s===1?0:h;
      c.beginPath();c.moveTo(x,y+43*s);c.quadraticCurveTo(x+p*.5,y+88*s,x+p,y+43*s);c.stroke();
      c.beginPath();c.moveTo(x,y+50*s);c.quadraticCurveTo(x+p*.5,y+101*s,x+p,y+50*s);c.stroke();
      circle(c,x+p/2,y+48*s,5,'#ffce66');
      const cx=x+p/2,cy=y+79*s;
      c.beginPath();c.moveTo(cx,cy-8);c.lineTo(cx-6,cy);c.lineTo(cx,cy+8);c.lineTo(cx+6,cy);c.closePath();c.fillStyle='#ffd270';c.fill()
    }
  }
  for(let y=0;y<h;y+=3){c.fillStyle='#fff5d50d';c.fillRect(0,y,w,1)}
  for(let y of [23,30,h-23,h-30]){c.fillStyle='#fdd284';c.fillRect(0,y,w,3)}
  for(let j=0;j<=4;j++){c.save();c.translate(j*w/4,h/2);c.scale(.8,1.18);stamp(c,0,0,h*.273,number);c.restore()}
}
function drawPlaque(c,w,h){
  c.save();c.scale(w/1024,h/256);
  const trim=stops(c.createLinearGradient(0,12,30,240),['#f3ae49','#fff4b7','#faca65','#c68437']);
  c.fillStyle=stops(c.createLinearGradient(0,0,0,256),['#320a10','#80151a','#3b0810']);c.fillRect(0,0,1024,256);
  c.strokeStyle=trim;c.lineWidth=5;c.strokeRect(12,12,1000,232);
  c.lineWidth=2.5;c.strokeRect(22,22,980,212);
  for(const x of [38,986])for(const y of [38,218]){
    c.save();c.translate(x,y);c.scale(x===38?1:-1,y===38?1:-1);
    c.strokeRect(0,0,28,28);c.strokeRect(14,14,46,9);c.strokeRect(14,14,9,46);c.restore()
  }
  c.textAlign='center';c.textBaseline='middle';c.font='bold 175px KaiTi,STKaiti,serif';
  c.fillStyle='#3d0810';c.fillText('814晚会',512,140,805);c.fillStyle=trim;c.fillText('814晚会',512,133,805);c.restore()
}
function medalArt(c,w,h){
  c.save();c.scale(w/384,h/384);
  circle(c,192,192,192,stops(c.createRadialGradient(128,72,6,192,192,198),['#fc4130','#be151a','#6b0818']));
  circle(c,192,192,172,null,'#ffd57d',4);
  const gild=stops(c.createLinearGradient(0,142,0,271),['#fff5bc','#ffe89a','#ffc450']);
  c.beginPath();
  for(let i=0;i<10;i++){
    const r=i%2?18:39,a=PI*i/5;
    c.lineTo(192+r*sin(a),83-r*cos(a))
  }
  c.fillStyle='#ffdd78';c.fill();
  c.textAlign='center';c.textBaseline='middle';c.font='900 172px Georgia,serif';
  c.fillStyle='#690814';c.fillText('814',192,218,289);c.fillStyle=gild;c.fillText('814',192,211,289);
  for(const x of [152,192,232])circle(c,x,307,x===192?9:5,'#ffe898');
  c.restore()
}
// 校园布景：午夜钟楼、暖光教室和两簇烟火，和幕布相互独立。
function campusArt(c,w,h){
  c.save();c.scale(w/900,h/700);
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  rect(0,0,900,700,stops(c.createLinearGradient(0,0,0,690),['#151439','#243b69','#c25354','#fda653']));
  for(let i=0;i<56;i++)circle(c,(i*323)%900,30+(i*199)%480,1+i%4,'#ffeeb9');
  const line=(x,y,u,v,col,r)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=r;c.strokeStyle=col;c.stroke()};
  c.lineCap='round';
  for(let [x,y,r] of [[235,269,114],[673,331,92]]){
    for(let i=0;i<19;i++){
      const a=TAU*i/19,k=i%2?.65:1;
      line(x+.23*r*cos(a),y+.23*r*sin(a),x+k*r*cos(a),y+k*r*sin(a),i%2?'#ffc257':'#ffdb9c',5);
      circle(c,x+1.13*k*r*cos(a),y+1.13*k*r*sin(a),4,'#fff8d5')
    }
  }
  for(const x of [100,539]){
    rect(x,490,261,196,'#922b35');rect(x,484,261,24,'#f68343');
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const a=x+15+62*i,b=525+j*66;
      rect(a,b,46,46,'#ffdf85');rect(a+20,b,6,46,'#c47440')
    }
  }
  rect(353,355,194,314,'#f6a453');
  rect(338,358,224,15,'#ffe7a4');
  rect(442,218,16,96,'#ffdb75');circle(c,450,219,17,'#fff8bb');
  c.beginPath();c.moveTo(311,356);c.lineTo(450,240);c.lineTo(589,356);c.fillStyle='#be3737';c.fill();
  line(315,353,450,240,'#ffe896',10);line(450,240,585,353,'#ffe896',10);
  circle(c,450,442,62,'#fff9d2','#813728',10);
  line(450,442,450,398,'#751a20',8);line(450,442,483,442,'#751a20',8);
  rect(345,519,210,14,'#ffeda7');rect(406,553,88,120,'#701c2c');
  for(const x of [363,507])rect(x,523,30,142,'#fff3bc');
  for(const x of [82,181,724,827]){
    circle(c,x,633,90,'#0f454d');circle(c,x+35,647,76,'#1d6970')
  }
  rect(0,672,900,28,'#571b39');c.restore()
}
function curtainOpen(state,now){
  if(motion?.matches)return 1;
  const k=clamp((Math.min((now-state.started)*.001,elapsed(now))-.17)/1.64);
  return k*k*(3-2*k)
}
function curtainEdge(open,v){
  return -.015+open*(.65+.20*sin(PI*v*.85)+.049*v)
}
function dateArt(c,w,h,old=false){
  c.save();c.scale(w/640,h/600);
  c.fillStyle=stops(c.createLinearGradient(0,0,400,570),['#fff6db','#fffcef','#ffe7b1']);c.fillRect(0,0,640,600);
  c.fillStyle=stops(c.createLinearGradient(0,0,640,100),['#941721','#dd2d24','#961220']);c.fillRect(0,0,640,148);
  c.fillStyle='#fed478';c.fillRect(0,143,640,6);c.textAlign='center';c.textBaseline='middle';
  c.font='bold 66px "Microsoft YaHei",sans-serif';c.fillStyle='#fff3cb';c.fillText(old?'2026 年 12 月':'2027 年 1 月',320,88);
  c.font='bold 326px Georgia,serif';c.fillStyle='#a41a20';c.fillText(old?'31':'1',320,307);
  c.fillStyle='#ce9452';c.fillRect(77,454,486,3);c.font='bold 57px "Microsoft YaHei",sans-serif';c.fillStyle='#83171a';
  c.fillText(old?'星期四':'元旦 · 星期五',320,524);
  for(const x of [53,587]){c.save();c.translate(x,315);c.rotate(PI/4);c.fillStyle='#dc9841';c.fillRect(-12,-12,24,24);c.restore()}
  c.restore()
}
function elapsed(now){return (now-Math.max(...times))*.001}
function flip(now){
  const p=clamp(elapsed(now)/.78);return p*p*(3-2*p)
}
function paintedSkin(c,w,h){
  c.fillStyle=stops(c.createRadialGradient(w*.44,h*.34,0,w*.5,h*.5,w*.5),['#fff7ce','#f9dba4','#e19e62']);
  c.fillRect(0,0,w,h);
  circle(c,256,256,226,null,'#a13722',4);
  circle(c,256,256,216,null,'#d98441',2);
  c.save();c.translate(256,256);
  for(let i=0;i<8;i++){
    c.rotate(PI/4);c.fillStyle='#b12324';c.beginPath();
    c.moveTo(0,-37);c.bezierCurveTo(-67,-89,-55,-184,0,-193);c.bezierCurveTo(55,-184,67,-89,0,-37);c.fill();
    c.fillStyle='#f6c169';c.beginPath();c.ellipse(0,-115,9,50,0,0,TAU);c.fill();
  }
  circle(c,0,0,45,'#ffc266','#b42622',8);circle(c,0,0,26,'#b42622');c.restore()
}
function glRenderer(T){
  if(gl)return gl;
  const node=canvas(1,1),renderer=new T.WebGLRenderer({canvas:node,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:false});
  renderer.setPixelRatio(1);renderer.setClearColor(0,0);
  node.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
  node.addEventListener('webglcontextrestored',()=>{lost=false});
  gl=renderer;return gl;
}
function build3D(state,T){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.06,110),root=new T.Group(),lamps=[],sticks=[];
  const objects=new Set(),pool=new Map();
  const keep=v=>(objects.add(v),v);
  function cached(id,create){if(!pool.has(id))pool.set(id,keep(create()));return pool.get(id)}
  function texture(w,h,draw){
    const el=canvas(w,h);draw(el.getContext('2d'),w,h);
    const map=keep(new T.CanvasTexture(el));map.colorSpace=T.SRGBColorSpace;return map;
  }
  function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
  function mat(color){return typeof color==='object'?color:cached('m'+color,()=>new T.MeshPhongMaterial({color,shininess:38,specular:0x483222}))}
  function mesh(p,geometry,color,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,mat(color));m.position.set(x,y,z);p.add(m);return m
  }
  function box(p,w,h,d,x,y,z,color){
    const m=mesh(p,cached('unit',()=>new T.BoxGeometry()),color,x,y,z);
    m.scale.set(w,h,d);return m;
  }
  function cyl(p,a,b,h,x,y,z,col,n=32){
    return mesh(p,cached(['c',a,b,h,n].join(),()=>new T.CylinderGeometry(a,b,h,n)),col,x,y,z);
  }
  function ball(p,r,x,y,z,col){
    const m=mesh(p,cached('orb',()=>new T.SphereGeometry(1,32,20)),col,x,y,z);m.scale.setScalar(r);return m
  }
  function ring(p,r,d,x,y,z,col){
    return mesh(p,cached(['ring',r,d].join(),()=>new T.TorusGeometry(r,d,7,50)),col,x,y,z)
  }
  const gold=keep(new T.MeshPhongMaterial({color:0xffc14a,emissive:0x682808,specular:0xfff1ad,shininess:34})),red=0xbd1d18,wood=0x78151a;
  let paper,halo,shape,body,clapper,sheet,shock;
  const blossom=[],silks=[];
  function makeLamp(x,y,z,r,stem,idx){
    if(!paper){
      paper=texture(1024,384,(c,w,h)=>paintPaper(c,w,h,state.number));
      halo=texture(128,128,(c,w,h)=>{
        const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffbc70ee');g.addColorStop(.4,'#ff8a3677');g.addColorStop(.74,'#ff55121a');g.addColorStop(1,'#ff390000');c.fillStyle=g;c.fillRect(0,0,w,h)
      });
      shape=keep(new T.SphereGeometry(1,80,24,0,TAU,.42,PI-.84));
      const pos=shape.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),z=pos.getZ(i),k=1-.022*cos(16*Math.atan2(z,x));
        pos.setXYZ(i,x*k,pos.getY(i)*.89,z*k);
      }
      shape.computeVertexNormals()
    }
    const hinge=group(root,x,y+stem,z),wrap=group(hinge,0,-stem,0);wrap.scale.setScalar(r);
    cyl(wrap,.011,.011,stem/r+1,0,stem/(2*r)+.5,0,gold,7);
    const silk=keep(new T.MeshLambertMaterial({map:paper,emissiveMap:paper,emissive:0xffecd4}));
    mesh(wrap,shape,silk);
    for(let s of [-1,1]){
      cyl(wrap,.476,.476,.165,0,.895*s,0,gold);
      cyl(wrap,.482,.482,.075,0,.895*s,0,wood);
      cyl(wrap,.323,.323,.06,0,1*s,0,gold)
      ring(wrap,.461,.024,0,.798*s,0,gold).rotation.x=PI/2;
    }
    const fringe=group(wrap,0,-1,0);
    cyl(fringe,.017,.017,.28,0,-.151,0,gold,6);ball(fringe,.077,0,-.175,0,gold);
    cyl(fringe,.086,.153,.65,0,-.656,0,red,18);
    cyl(fringe,.097,.113,.122,0,-.373,0,gold,16);
    for(let s of [-1,0,1])cyl(fringe,.012,.012,.536,.047*s,-.696,.122,gold,4);
    if(state.kind==='lantern'){
      for(let side of [-1,1]){
        const tail=group(wrap,.47*side,-.73,.24);tail.rotation.z=.21*side;
        cyl(tail,.016,.016,.46,0,-.23,0,gold,8);
        ball(tail,.077,0,-.45,0,0x06856b);
        cyl(tail,.047,.1,.407,0,-.697,0,red,12);
        cyl(tail,.074,.066,.09,0,-.56,0,gold,12);
        silks.push([tail,side]);
      }
    }
    const glowMat=keep(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,opacity:.9}));
    const shine=new T.Sprite(glowMat);shine.scale.set(4,4,1);shine.position.z=-.02;wrap.add(shine);
    lamps.push({hinge,wrap,silk,fringe,glowMat,idx,stem})
  }
  function makeGate(){
    function column(x,y,h,w){
      cyl(root,w,w*1.08,h,x,y,0,red);
      for(let dy of [-4.9,-4.55,-4.28,-3.99,1.91,2.21,2.6,2.92]){
        cyl(root,w*1.21,w*1.21,.126,x,dy,0,gold,16)
      }
      box(root,1.02,.56,1.06,x,-5.1,0,wood);box(root,.92,.15,.97,x,-4.74,0,gold);
      box(root,1.52,.19,1.06,x,2.53,0,wood);box(root,1.12,.15,.83,x,2.31,0,gold);
      box(root,.057,5.42,.08,x-.04,-1.02,w*.99,gold)
    }
    // 朱漆横梁、起翘的筒瓦屋面、前后檐金线。
    function roof(width,height,depth){
      const points=[],uv=[],faces=[],steps=42;
      for(let i=0;i<=steps;i++){
        const f=i/steps*2-1,b=height+Math.pow(f,6)*.62;
        for(let j=0;j<=4;j++){
          let d=j/2-1,m=Math.abs(d);
          points.push(f*width*(1-.16*(1-m)),b+(.66*(1-m)**1.5),d*depth);uv.push(i/steps,j/4);
          const k=5*i+j;if(i<steps&&j<4)faces.push(k,k+1,k+5,k+5,k+1,k+6)
        }
      }
      const roofGeo=keep(new T.BufferGeometry());roofGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));roofGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));roofGeo.setIndex(faces);roofGeo.computeVertexNormals();
      const slate=keep(new T.MeshPhongMaterial({color:0x293845,specular:0xd58233,shininess:27,side:T.DoubleSide}));mesh(root,roofGeo,slate);
      function rail(j,r,col){
        const track=[];for(let i=0;i<=steps;i++)track.push(new T.Vector3(...points.slice((i*5+j)*3,(i*5+j)*3+3)));
        mesh(root,keep(new T.TubeGeometry(new T.CatmullRomCurve3(track),50,r,6,false)),col)
      }
      rail(4,.144,gold);rail(2,.082,gold);rail(0,.095,gold);
      for(const s of [-1,1]){
        ball(root,.17,width*s,height+.61,depth,gold);
        ball(root,.15,width*.84*s,height+1.31,0,gold)
      }
      // 按屋坡放置细瓦楞，合为一个 LineSegments。
      const ribs=[];
      for(let i=0;i<=steps;i++){
        let k=5*i+2;
        for(let z=0;z<2;z++){
          ribs.push(...points.slice((k+z)*3,(k+z+2)*3))
        }
      }
      const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(ribs,3));root.add(new T.LineSegments(g,keep(new T.LineBasicMaterial({color:0xb27444}))));
    }
    for(const s of [-1,1]){column(4.53*s,-.86,8.15,.342);column(6.78*s,-.86,8.15,.269)}
    box(root,17.35,.99,.8,0,3.18,0,wood);
    box(root,17.65,.13,1.06,0,2.69,0,gold);
    box(root,17.66,.12,1.3,0,3.63,0,gold);
    for(let x=-7.8;x<8;x+=.68){
      box(root,.43,.43,.08,x,3.15,.46,gold).rotation.z=PI/4;
      box(root,.35,.35,.08,x,3.15,.51,red).rotation.z=PI/4;
    }
    roof(9.12,3.72,1.16);
    box(root,5.7,1.52,.28,0,3.16,.92,gold);
    box(root,5.57,1.41,.29,0,3.16,.96,wood);
    const plaque=texture(1024,256,drawPlaque);
    mesh(root,keep(new T.PlaneGeometry(5.51,1.36)),keep(new T.MeshBasicMaterial({map:plaque})),0,3.16,1.12);
    gateLamps.forEach(([x,y,r],i)=>makeLamp(x,y,.37,r,2.69-y,i))
  }
  function makeDrum(){
    body=group(root);
    const skin=texture(512,512,paintedSkin);
    const shell=keep(new T.LatheGeometry([[.93,-.66],[1.02,-.5],[1.105,0],[1.02,.5],[.93,.66]].map(([x,y])=>new T.Vector2(x,y)),56));
    mesh(body,shell,red);
    for(let side of [-1,1]){
      cyl(body,1,1,.14,0,.65*side,0,wood,48);
      for(let h of [.53,.712])ring(body,1,.037,0,h*side,0,gold).rotation.x=PI/2;
      for(let j=0;j<24;j++)ball(body,.045,1.055*cos(j*PI/12),.384*side,1.055*sin(j*PI/12),gold);
      ring(body,.135,.03,side*1.145,0,.03,gold);
    }
    mesh(body,keep(new T.CircleGeometry(.982,48)),keep(new T.MeshBasicMaterial({map:skin})),0,.732,0).rotation.x=-PI/2;
    for(let s of [-1,1]){
      const joint=group(root,s*1.31,1.56,.62);
      cyl(joint,.083,.063,1.25,0,-.59,0,gold,16);
      cyl(joint,.099,.099,.52,0,-.06,0,wood,16);
      for(let y of [.183,-.017,-.27,-.92])cyl(joint,.105,.105,.04,0,y,0,gold,16);
      ball(joint,.192,0,-1.18,0,0xc51623);sticks.push(joint);
      ring(joint,.186,.018,0,-1.18,0,gold).rotation.x=PI/2
    }
    shock=ring(body,1,.031,0,.77,0,keep(new T.MeshBasicMaterial({color:0xffdc78,transparent:true,opacity:0,depthWrite:false})));
    shock.rotation.x=PI/2;
  }
  function picture(parent,map,w,h,x,y,z){
    return mesh(parent,cached(['plane',w,h].join(),()=>new T.PlaneGeometry(w,h)),keep(new T.MeshBasicMaterial({map})),x,y,z);
  }
  function makeCalendar(){
    body=group(root);
    box(body,2.14,2.07,.24,0,0,-.09,wood);
    box(body,2.09,2.02,.065,0,0,.055,gold);
    box(body,2.02,1.96,.16,0,0,.153,0xffdda4);
    for(let z of [.12,.16,.2])box(body,2.031,.009,.013,0,-.963,z,0xb06e39);
    const page=texture(640,600,dateArt);
    picture(body,page,2,1.89,0,-.008,.238);
    const rear=picture(body,page,1.96,1.84,0,-.01,-.217);
    rear.rotation.y=PI;
    sheet=group(body,0,.934,.245);
    picture(sheet,texture(640,600,(c,w,h)=>dateArt(c,w,h,true)),2,1.89,0,-.945,.003);
    for(const x of [-.72,-.25,.25,.72]){
      ring(body,.061,.024,x,.839,.247,wood);
      ring(body,.196,.039,x,.999,.064,gold).rotation.y=PI/2;
      ball(body,.05,x,.898,.242,gold)
    }
    for(const x of [-.9,.9])box(body,.1,.12,.24,x,-1.08,-.115,gold)
  }
  const curtains=[];
  function makeTheater(){
    body=group(root,0,-.048);
    const bulb=keep(new T.MeshBasicMaterial({color:0xfff4aa}));
    const archBase=.205,velvet=keep(new T.MeshPhongMaterial({color:0xc31128,emissive:0x330205,shininess:11,specular:0x69110c}));
    const caseShape=new T.Shape();
    caseShape.moveTo(-1.12,-.79);caseShape.lineTo(1.12,-.79);caseShape.lineTo(1.12,archBase);
    caseShape.absarc(0,archBase,1.12,0,PI,false);caseShape.closePath();
    mesh(body,keep(new T.ExtrudeGeometry(caseShape,{depth:.12,bevelThickness:.015,bevelSize:.017,bevelSegments:2})),wood,0,0,-.49);
    picture(body,texture(900,700,campusArt),1.94,1.51,0,-.03,-.35);
    // 台阶、脚灯、黄铜镶边。
    for(const [w,h,d,y,col] of [[2.65,.071,1.28,-1.1,gold],[2.51,.192,1.16,-.98,wood],[2.61,.065,1.22,-.868,gold],[2.57,.077,1.20,-.799,0xda7440]]){
      box(body,w,h,d,0,y,.095,col)
    }
    box(body,2.23,.079,.14,0,-.762,.578,wood);
    for(let i=-6;i<=6;i++)ball(body,.041,i*.17,-.707,.586,bulb);
    for(const side of [-1,1]){
      const x=1.047*side;
      box(body,.239,.976,.969,x,-.27,.005,wood);
      cyl(body,.113,.129,.98,x,-.27,.472,velvet);
      for(let j of [-1,1])cyl(body,.022,.022,.928,x+j*.097,-.27,.541,gold,12);
      for(let y of [-.69,-.601,.083,.172])cyl(body,.162,.162,.064,x,y,.477,gold);
      for(let i=0;i<5;i++)ball(body,.041,x,-.521+i*.13,.59,bulb);
      // 每侧一幅连续褶面，展开时腰部向侧幕聚拢，金边跟着布料一起收拢。
      const cloth=group(body);
      const material=keep(new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:15,specular:0x74351b,emissive:0x290204}));
      const cols=40,rows=20,g=keep(new T.PlaneGeometry(1,1,cols,rows)),colors=[];
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const shade=.75+.24*cos(i*PI/4);
        const col=new T.Color(i===0||j===rows||j===rows-1?0xffbd37:0xe91324).multiplyScalar(shade);
        colors.push(col.r,col.g,col.b)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      mesh(cloth,g,material).frustumCulled=false;
      let old=-1;
      curtains.push(open=>{
        if(old===open)return;
        old=open;
        for(let j=0;j<=rows;j++){
          const v=j/rows,edge=curtainEdge(open,v);
          for(let i=0;i<=cols;i++){
            const u=i/cols,fold=cos(10*PI*u);
            const x=side*(edge+(1.028-edge)*u),y=.732-v*(1.441+.021*fold-.071*open*(1-u));
            g.attributes.position.setXYZ(j*(cols+1)+i,x,y,.165+side*.01+.062*fold*(1-.46*open)+.036*sin(PI*v))
          }
        }
        g.attributes.position.needsUpdate=true;
        g.computeVertexNormals()
      })
    }
    // 拱门与跑马灯。
    for(let [radius,r,z,col] of [[1.041,.136,.433,wood],[1.156,.032,.514,gold],[.931,.025,.516,gold]]){
      mesh(body,keep(new T.TorusGeometry(radius,r,10,52,PI)),col,0,archBase,z)
    }
    for(let i=0;i<=24;i++){
      const a=PI*i/24;
      ball(body,.041,1.043*cos(a),archBase+1.043*sin(a),.576,bulb)
    }
    for(let i=-1;i<=1;i++){
      const x=.548*i,y=i?.72:.652,rx=i?.41:.454;
      ball(body,1,x,y-.035,.268,gold).scale.set(rx,.245,.109);
      ball(body,1,x,y,.287,velvet).scale.set(rx,.246,.132)
    }
    box(body,1.555,.421,.146,0,.901,.59,gold);
    picture(body,texture(1024,256,drawPlaque),1.496,.374,0,.901,.667)
  }
  function makeTrophy(){
    body=group(root,0,-.035);
    const profile=[[.13,-.38],[.29,-.28],[.41,-.17],[.6,.065],[.68,.49],[.71,.8],[.76,.87],[.76,.94],[.684,.94],[.622,.497],[.49,.118],[.32,-.07],[0,-.18]];
    mesh(body,keep(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64)),gold);
    for(let y of [.83,.94])ring(body,.743,.035,0,y,0,gold).rotation.x=PI/2;
    cyl(body,.147,.15,.47,0,-.5,0,gold);ball(body,.153,0,-.5,0,wood);
    cyl(body,.16,.54,.17,0,-.705,0,gold);
    cyl(body,.56,.62,.105,0,-.795,0,gold);
    box(body,1.31,.38,.89,0,-1.01,0,0x5f151a);
    box(body,1.44,.067,.97,0,-1.205,0,gold);
    box(body,1.4,.053,.93,0,-.834,0,gold);
    const label=texture(384,136,(c,w,h)=>{
      c.fillStyle=stops(c.createLinearGradient(0,0,w,h),goldRamp);c.fillRect(0,0,w,h);
      c.textAlign='center';c.textBaseline='middle';c.font='bold 117px KaiTi,serif';c.fillStyle='#5c1212';c.fillText('冠 军',w/2,h*.54);
    });
    picture(body,label,.866,.298,0,-1.019,.449);
    for(const s of [-1,1]){
      // 向内卷曲、带刻纹的羊角杯耳
      const pts=[[.565,.11],[.88,.19],[1.12,.42],[1.15,.75],[.997,.878],[.84,.817],[.844,.664],[.946,.625],[.989,.696]];
      const path=new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x*s,y,0)));
      const horn=keep(new T.TubeGeometry(path,96,.133,12,false)),p=horn.attributes.position;
      for(let j=0;j<=96;j++){
        const u=j/96,k=(1-.86*u)*(1+.067*cos(26*PI*u)),center=path.getPointAt(u);
        for(let i=0;i<=12;i++){
          const idx=j*13+i;
          p.setXYZ(idx,center.x+(p.getX(idx)-center.x)*k,center.y+(p.getY(idx)-center.y)*k,p.getZ(idx)*k);
        }
      }
      horn.computeVertexNormals();mesh(body,horn,gold);
      for(let j=1;j<11;j++){
        const u=j/13,point=path.getPointAt(u),hoop=ring(body,.14*(1-.86*u),.01,point.x,point.y,0,0x974c1d);
        hoop.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),path.getTangentAt(u))
      }
    }
    const medal=group(body,0,.391,.67);
    ball(medal,.311,0,0,0,red).scale.z=.079;
    ring(medal,.309,.029,0,0,.083,gold);
    // 字面比红色弧面向前 0.01，外沿藏入金框。
    mesh(medal,keep(new T.CircleGeometry(.296,48)),keep(new T.MeshBasicMaterial({map:texture(384,384,medalArt)})),0,0,.089)
  }
  function makeFlower(){
    body=group(root,0,.269);
    const cloth=keep(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xffb749,shininess:39}));
    // 五层花片共用每层一张网格。曲面两端内扣，边缘镶上细细的金丝。
    for(let layer=0;layer<5;layer++){
      const positions=[],uvColor=[],indices=[],n=14-layer*2,rad=1.16-layer*.192;
      for(let j=0;j<n;j++){
        const offset=j*TAU/n+layer*.53;
        for(let row=0;row<=10;row++)for(let col=0;col<=12;col++){
          const s=row===10?1:row/9*.971,w=col/6-1;
          const a=offset+(w*.692+.122*(s-.5))*TAU/n;
          const r=rad*(.27+.73*s)*(1-.168*w*w+.032*cos(3*PI*w))*(1+.029*sin(j*7.23));
          const z=.14*layer+.24*s*s+.093*w*w*s+.042*s*cos(w*PI*2)+.031*sin(j*3.01)*s;
          const idx=positions.length/3;positions.push(r*sin(a),r*cos(a),z);
          if(row===10)uvColor.push(1,.716,.176);
          else uvColor.push(.266+.66*s,.002+.044*s*s+.011*layer,.011+.021*s);
          if(row<10&&col<12)indices.push(idx,idx+13,idx+1,idx+1,idx+13,idx+14)
        }
      }
      const geo=keep(new T.BufferGeometry());
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(uvColor,3));
      geo.setIndex(indices);geo.computeVertexNormals();
      const petal=mesh(body,geo,cloth);blossom.push(petal);
      const rear=mesh(body,geo,cloth);rear.rotation.y=PI;
    }
    for(const s of [-1,1]){
      ball(body,.171,0,0,s*.828,gold);
      for(let j=0;j<10;j++){const a=j*PI/5;ball(body,.052,.174*cos(a),.174*sin(a),.816*s,gold)}
    }
    for(let side of [-1,1]){
      const tail=group(body,.147*side,-.74,0);
      tail.rotation.z=side*.22;
      cyl(tail,.026,.026,.58,0,-.29,0,gold,8);
      ball(tail,.084,0,-.53,0,gold);
      cyl(tail,.069,.154,.474,0,-.825,0,red,16);
      cyl(tail,.096,.097,.109,0,-.628,0,gold,16);
      for(let k=-1;k<=1;k++)cyl(tail,.013,.013,.36,k*.065,-.865,.123,gold,5);
      silks.push([tail,side]);
    }
  }
  function makeBell(){
    body=group(root,0,-.17);
    const bell=ball(body,1,0,0,0,gold);bell.scale.y=.96;
    for(let dy of [-.17,-.11])ring(body,.987,.028,0,dy,0,0xbd591d).rotation.x=PI/2;
    ring(body,.96,.022,0,.265,0,0xf5a134).rotation.x=PI/2;
    ring(body,.19,.069,0,1,0,gold);
    for(let s of [-1,1]){
      const bow=ring(body,.32,.117,.4*s,1.14,0,0x1972bb);bow.scale.set(1.34,.68,1);bow.rotation.z=s*.48;
    }
    ball(body,.18,0,1.12,.13,0x21558d);
    ball(body,.135,0,-.33,.942,0x512214).scale.z=.26;
    box(body,.068,.68,.08,0,-.655,.709,0x512214).rotation.x=.665;
    clapper=group(body,0,-.88,0);
    ball(clapper,.159,0,-.146,0,0xc4641c)
  }
  state.dispose=()=>{objects.forEach(o=>o.dispose());objects.clear();gl.renderLists?.dispose()};
  scene.add(root,new T.HemisphereLight(0xfff8e7,0xdf8b66,1.24));
  const key=new T.DirectionalLight(0xffedcd,2.17);key.position.set(-3,5,7);scene.add(key);
  const rim=new T.DirectionalLight(0xffb15a,1.47);rim.position.set(4,-.4,-2);scene.add(rim);
  if(state.kind==='gate')makeGate();
  if(state.kind==='lantern')makeLamp(0,.41,0,1,1.48,0);
  if(state.kind==='flower')makeFlower();
  if(state.kind==='calendar')makeCalendar();
  if(state.kind==='theater')makeTheater();
  if(state.kind==='trophy')makeTrophy();
  if(state.kind==='lanterns')placements.forEach((a,i)=>makeLamp(0,0,a[3],1,2,i));
  if(state.kind==='drum')makeDrum();
  if(state.kind==='bell')makeBell();
  const tangent=Math.tan(43*PI/360);
  state.draw=(t,now)=>{
    const aspect=state.width/state.height,gate=state.kind==='gate';
    const fit=Math.min(1,aspect/(16/9));
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
    const distance={lantern:4.51,trophy:4.04,calendar:3.99,flower:4.55,drum:5.31,bell:4.44,theater:4.61};
    camera.position.z=gate?zGate(t):state.kind==='lanterns'?9:distance[state.kind]/Math.min(1,aspect);
    const age=(now-state.started)*.001,delta=elapsed(now),swell=Math.exp(-delta*5)*sin(delta*19);
    if(state.kind==='lantern'&&numberOf(state.host)!==state.number){
      state.number=numberOf(state.host);paintPaper(paper.image.getContext('2d'),1024,384,state.number);paper.needsUpdate=true;
    }
    for(const [strip,sign] of silks)strip.rotation.z=sign*.219+.079*sin(2.6*t+sign)+pointer.dx*.16;
    if(state.kind==='theater'){
      body.rotation.set(.123+.062*pointer.dy,state.angle+.245*pointer.dx+.092*sin(t),0);
      const open=curtainOpen(state,now);
      for(const fold of curtains)fold(open)
    }
    if(state.kind==='trophy'){
      body.rotation.set(.13+.079*pointer.dy,state.angle+.34*pointer.dx+.17*sin(1.45*t),.038*sin(2.1*t));
      body.position.y=-.04+.06*sin(2*t)+swell*.144;
    }
    if(state.kind==='calendar'){
      body.rotation.set(.11+pointer.dy*.13,state.angle-.112+pointer.dx*.37+.08*sin(t),-.046);
      sheet.visible=delta<.78;
      if(sheet.visible){const v=flip(now);sheet.rotation.x=-PI*v;sheet.scale.y=1-.91*v*v}
    }
    if(state.kind==='flower'){
      body.rotation.set(-.075+.208*pointer.dy,state.angle+.34*pointer.dx+.161*sin(t),.112*sin(t*1.52));
      body.position.y=.28+.037*sin(2*t);
      blossom.forEach((p,i)=>{
        const f=motion?.matches?1:clamp(age*2.25-.032*(4-i));
        const k=.69+.31*(1-(1-f)**3)+.113*swell;
        p.scale.set(k,k,1);p.rotation.z=.06*(1-f)
      });
    }
    if(gate){
      root.scale.x=fit;root.scale.y=1;root.position.y=-clamp((t-1.93)/3)*.22;
      root.rotation.y=-.036*sin(PI*clamp(t/4.5));camera.position.x=.17*sin(t*1.26)*Math.max(0,1-t/4.1);
    }
    for(const l of lamps){
      const [s,yaw,power]=lanternPose(l.idx,t,gate);
      if(state.kind==='lanterns'){
        const [fx,fy,k,z]=placements[l.idx],vh=2*(9-z)*tangent, size=Math.min(vh,vh*aspect*.6);
        l.hinge.position.set((fx-.5)*vh*aspect,.5*vh,z);
        l.wrap.position.y=-fy*vh;l.wrap.scale.setScalar(k*size);
        const rope=l.wrap.children[0];rope.scale.y=(fy*vh/(k*size)+1)/3;rope.position.y=(fy*vh/(k*size)+1)/2;
      }
      l.hinge.rotation.z=s;l.wrap.rotation.y=yaw;l.fringe.rotation.z=1.4*s;
      if(state.kind==='lantern'){l.wrap.rotation.y+=state.angle;l.hinge.rotation.z+=swell*.144}
      l.silk.color.setScalar(.042+.265*power);l.silk.emissiveIntensity=.046+.78*power;
      l.glowMat.opacity=power*.94;
    }
    if(state.kind==='drum'){
      const left=hit(0,now),right=hit(1,now);
      body.rotation.set(.54+pointer.dy*.07,pointer.dx*.24,.053*(left-right));body.scale.y=1-.102*(left+right);
      shock.visible=delta<.335;
      if(shock.visible){shock.scale.setScalar(.37+clamp(delta/.335)*1.12);shock.material.opacity=(1-delta/.335)*.94}
      for(let i=0;i<2;i++){
        let v=i?right:left;const j=sticks[i];
        j.rotation.z=(i?-1:1)*(1.035-.237*v);j.position.y=1.692-v*.435;
      }
      root.rotation.x=.13;root.position.y=-.35
    }
    if(state.kind==='bell'){
      const delta=Math.min(now-times[0],now-times[1])/1000;
      const a=(motion?.matches?0:.1*sin(2*t))+.33*pointer.dx+.47*Math.exp(-4*delta)*sin(delta*23);
      root.rotation.z=a;root.rotation.y=pointer.dx*.41;clapper.rotation.z=2*a;
    }
    gl.render(scene,camera)
  }
}

function painter(state){
  const c=flat.getContext('2d');
  if(!c)throw Error('canvas');
  const band=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
  function gold(r){return stops(c.createLinearGradient(-r,0,r,0),goldRamp)}
  function stroke(x,y,u,v,color,r){c.strokeStyle=color;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
  function poly(points,fill,edge,width){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function lamp(x,y,r,stem,i,t,gate){
    const [s,base,power]=lanternPose(i,t,gate),yaw=base+state.angle;
    c.save();c.translate(x,y-stem);c.rotate(s);c.translate(0,stem);c.scale(r,r);
    stroke(0,-stem/r-.01,0,1.32,'#ffcb76',.025);
    if(power>.01){
      const glow=stops(c.createRadialGradient(0,0,.1,0,0,1.99),['#ffab559a','#ff95004b','#ff650000']);
      c.globalAlpha=power;band(-2,-2,4,4,glow);c.globalAlpha=1;
    }
    const body=stops(c.createRadialGradient(-.14,-.16,.05,0,0,1.03),power>.5?
       ['#ff9832','#ff711b','#f64013','#da2013','#8d0b17']:['#932720','#6d1619','#530b16']);
    c.save();c.scale(1,.912);circle(c,0,0,1,body,'#ffb148',.013);c.clip();
    for(let j=-6;j<=6;j++){
      const phi=yaw+j*PI/8;if(Math.abs(phi)>1.58)continue;
      c.beginPath();
      for(let k=-10;k<=10;k++){
        const a=k*PI/20,xx=sin(phi)*cos(a),yy=sin(a)-.038*cos(phi)*cos(a);
        c.lineTo(xx,yy)
      }
      c.lineWidth=.012;c.strokeStyle='#ffdb848c';c.stroke()
    }
    c.restore();
    c.globalAlpha=.46+.54*power;
    const mark=yaw-Math.round(yaw/(PI/2))*(PI/2);
    stamp(c,sin(mark)*.8,-.035,state.number?.452:.39,state.number);c.globalAlpha=1;
    const brass=gold(.49);
    for(const sign of [-1,1]){
      band(-.479,sign*.88-.095,.957,.19,brass);
      band(-.486,sign*.88-.038,.972,.076,'#871512');
      band(-.33,sign*.99-.028,.66,.056,brass);
      c.beginPath();c.ellipse(0,sign*.72,.61,.04,0,0,TAU);c.strokeStyle='#ffdc87';c.lineWidth=.022;c.stroke();
    }
    c.translate(0,1.03);c.rotate(s*1.66);circle(c,0,.143,.08,'#ffc65b');
    poly([[-.075,.32],[.075,.32],[.151,.97],[-.151,.97]],'#e93419','#a11611',.01);
    band(-.103,.285,.206,.131,gold(.103));
    for(const a of [-1,0,1])stroke(.039*a,.402,.082*a,.96,'#ffbe56',.015);
    c.restore()
  }
  function gate(w,h,t){
    const z=zGate(t);
    if(z<=.82)return;
    const factor=h/(.789*z),fit=Math.min(1,w/h*.5625);
    c.save();c.translate(w/2,h/2);c.scale(factor*fit,factor);
    for(const x of [-6.78,-4.53,4.53,6.78]){
      c.save();c.translate(x,0);
      band(-.342,-3,.684,8.2,stops(c.createLinearGradient(-.342,0,.342,0),['#5d101a','#c6261a','#fb4d24','#ab1918','#600919']));
      for(const y of [-2.6,-2.21,-1.91,3.99,4.28,4.55,4.9])band(-.412,y-.066,.824,.132,gold(.412));
      band(-.47,4.78,.94,.61,'#671313');band(-.52,4.72,1.04,.11,gold(.52));c.restore()
    }
    band(-8.56,-3.8,17.12,1.1,'#891812');band(-8.72,-2.76,17.44,.14,gold(8.7));
    for(let i=-7.8;i<8;i+=.68)poly([[i,-3.49],[i+.28,-3.18],[i,-2.87],[i-.28,-3.18]],'#c13519','#ffc673',.046);
    const roof=[];
    for(let j=-40;j<=40;j++){let f=j/40;roof.push([f*9.1,-3.68-.65*f**6])}
    for(let j=40;j>=-40;j--){let f=j/40;roof.push([f*7.7,-4.42-.56*f**6])}
    poly(roof,'#342738','#f4b658',.115);
    for(let i=-38;i<=38;i++){let f=i/40;stroke(f*9.1,-3.72-.65*f**6,f*7.7,-4.38-.56*f**6,'#99603c',.023)}
    band(-2.85,-3.92,5.7,1.52,gold(2.85));c.drawImage(plaque,-2.755,-3.84,5.51,1.36);
    gateLamps.forEach(([x,y,r],i)=>lamp(x,-y,r,2.69-y,i,t,true));
    c.restore()
  }
  function art(w,h,draw){
    const el=canvas(w,h);draw(el.getContext('2d'),w,h);return el
  }
  const skin=state.kind==='drum'&&art(512,512,paintedSkin);
  const plaque=(state.kind==='gate'||state.kind==='theater')&&art(1024,256,drawPlaque);
  const campus=state.kind==='theater'&&art(900,700,campusArt);
  const medal=state.kind==='trophy'&&art(384,384,medalArt);
  const pages=state.kind==='calendar'&&[art(640,600,dateArt),art(640,600,(ctx,w,h)=>dateArt(ctx,w,h,true))];
  function drum(now){
    c.save();c.translate(0,.1);c.rotate(.035*(hit(1,now)-hit(0,now)));
    c.beginPath();c.ellipse(0,.51,1,.46,0,0,TAU);c.fillStyle='#79100d';c.fill();
    const barrel=stops(c.createLinearGradient(-1,0,1,0),['#8e0c13','#ec3318','#b71810','#5a0913']);
    band(-1,-.46,2,.97,barrel);
    for(const y of [.48,.42,-.45]){
      c.beginPath();c.ellipse(0,y,1,.46,0,0,PI);c.strokeStyle=gold(1);c.lineWidth=.045;c.stroke()
    }
    for(let k=1;k<15;k++){
      const a=k*PI/15;circle(c,cos(a),-.19+.46*sin(a),.033,'#fce49c')
    }
    c.drawImage(skin,-1,-.95,2,1);
    c.beginPath();c.ellipse(0,-.45,1,.5,0,0,TAU);c.lineWidth=.055;c.strokeStyle=gold(1);c.stroke();
    if(elapsed(now)<.335){
      const p=elapsed(now)/.335;c.globalAlpha=1-p;
      c.beginPath();c.ellipse(0,-.45,.37+1.04*p,.185+.52*p,0,0,TAU);c.lineWidth=.041;c.strokeStyle='#ffd469';c.stroke();c.globalAlpha=1;
    }
    for(let j=0;j<2;j++){
      const s=j===0?-1:1,d=hit(j,now);
      stroke(s*1.25,-1.09+.17*d,s*.41,-.97+.622*d,'#892010',.16);
      stroke(s*1.25,-1.125+.17*d,s*.41,-1+.622*d,'#ffcf70',.064);
      circle(c,s*.41,-.97+.622*d,.172,'#c81b1c','#f2af4f',.027);
    }
    c.restore()
  }
  function calendar(now,t){
    const a=state.angle+pointer.dx*.41+.064*sin(t)-.13;
    c.rotate(-.045);c.scale(.17+.83*Math.abs(cos(a)),1);c.transform(1,.087*sin(a),0,1,0,0);
    band(-1.17,-1.11,2.34,2.28,'#781816');band(-1.13,-1.085,2.26,2.18,gold(1.13));
    band(-1.095,-1.03,2.19,2.09,'#d38841');c.drawImage(pages[0],-1.075,-1.034,2.15,2.04);
    const f=flip(now);
    if(f<1){
      c.save();c.translate(0,-1.03);const k=cos(PI*f);
      if(k>0)c.drawImage(pages[1],-1.075,0,2.15,2.04*k);
      else band(-1.075,0,2.15,k*(1-f)*.52,'#ffe5ae');
      c.restore()
    }
    for(let x of [-.77,-.26,.26,.77]){
      circle(c,x,-.954,.071,'#611414');stroke(x,-1.21,x,-.942,'#a66318',.119);stroke(x-.02,-1.21,x-.02,-.948,'#ffe08d',.059)
    }
  }
  function flower(now,t){
    const turn=state.angle+.32*pointer.dx+.133*sin(1.3*t),open=motion?.matches?1:clamp((now-state.started)/555);
    c.translate(0,-.211);c.rotate(.099*sin(t*1.44));c.scale(.81+.19*Math.abs(cos(turn)),1);
    for(let s of [-1,1]){
      c.save();c.rotate(s*.2+.083*sin(t*2+s));stroke(0,.6,0,1.06,'#ffbd43',.04);
      circle(c,0,1.025,.072,'#ef9a20','#ffe19b',.021);
      poly([[-.06,1.11],[.06,1.11],[.125,1.53],[-.125,1.53]],'#c71b13','#f4aa37',.013);
      band(-.084,1.11,.168,.091,gold(.084));stroke(0,1.19,0,1.53,'#ffce58',.023);c.restore()
    }
    c.rotate(turn*.27);
    for(let layer=0;layer<5;layer++){
      const n=14-layer*2,r=(1.19-layer*.196)*(.72+.28*open),width=r*PI/n*1.266;
      c.rotate(.51);const g=stops(c.createLinearGradient(0,-r,0,-r*.23),['#ff6942','#de1721','#970820','#5b0814']);
      for(let j=0;j<n;j++){
        c.rotate(TAU/n);c.beginPath();c.moveTo(0,0);
        c.bezierCurveTo(-width,-r*.5,-width*1.4,-r*1.1,.031,-r*.965);
        c.bezierCurveTo(width*1.34,-r*1.06,width*.93,-r*.5,0,0);
        c.fillStyle=g;c.fill();c.strokeStyle='#ffbf60';c.lineWidth=.013;c.stroke()
      }
    }
    circle(c,0,0,.162,gold(.16),'#ffdc75',.032);
    for(let j=0;j<10;j++){c.rotate(TAU/10);circle(c,0,.177,.041,'#ffeb9a')}
  }
  function theater(now,t){
    const angle=state.angle+.245*pointer.dx+.092*sin(t),open=curtainOpen(state,now),sh=sin(angle);
    c.translate(0,.046);c.scale(.54+.46*Math.abs(cos(angle)),1);
    const trim=gold(1.2),velvet=stops(c.createLinearGradient(0,-.87,0,-.38),['#720b19','#d1112d','#ff3832','#931020']);
    c.save();c.translate(-sh*.25,-.04);
    c.beginPath();c.arc(0,-.2,1.121,PI,TAU);c.lineTo(1.121,.78);c.lineTo(-1.121,.78);c.fillStyle='#641023';c.fill();c.restore();
    c.beginPath();c.arc(0,-.2,1.156,PI,TAU);c.lineTo(1.156,.78);c.lineTo(-1.156,.78);c.fillStyle='#68101a';c.fill();
    c.drawImage(campus,-.973,-.727,1.946,1.51);
    for(let s of [-1,1]){
      c.save();c.scale(s,1);
      // 低配版用逐褶渐变保留绒布的明暗层次。
      const edge=(v,u)=>curtainEdge(open,v)*(1-u)+u*1.036;
      for(let i=0;i<5;i++){
        const u=.2*i;
        c.beginPath();
        for(let j=0;j<=16;j++){
          const v=j/16;
          c.lineTo(edge(v,u),-.735+v*(1.472-.07*open*(1-u)))
        }
        for(let j=16;j>=0;j--){
          const v=j/16;
          c.lineTo(edge(v,u+.201),-.735+v*(1.472-.07*open*(.8-u)))
        }
        c.closePath();
        c.fillStyle=stops(c.createLinearGradient(edge(.5,u),0,edge(.5,u+.2),0),['#710414','#d11524','#fb4138','#920614']);
        c.fill();c.strokeStyle='#900c19';c.lineWidth=.004;c.stroke();
        stroke(edge(1,u),.728-.07*open*(1-u),edge(1,u+.2),.728-.07*open*(.8-u),'#efb043',.03)
      }
      c.beginPath();
      for(let j=0;j<=16;j++)c.lineTo(edge(j/16,0),-.735+j/16*(1.472-.07*open));
      c.strokeStyle='#f8b34c';c.lineWidth=.021;c.stroke();c.restore()
    }
    for(let i=-1;i<=1;i++){
      c.beginPath();c.ellipse(.54*i,i?-.736:-.65,.433,.248,0,0,TAU);c.fillStyle=velvet;c.fill();
      c.strokeStyle='#f4a33f';c.lineWidth=.025;c.stroke()
    }
    for(const [line,col] of [[.307,trim],[.224,'#83101e']]){
      c.lineWidth=line;c.strokeStyle=col;c.beginPath();c.arc(0,-.2,1.038,PI,TAU);c.stroke()
    }
    for(let i=0;i<=24;i++)circle(c,1.038*cos(PI*i/24),-.2-1.038*sin(PI*i/24),.041,'#fff4ae');
    for(const s of [-1,1]){
      c.save();c.translate(1.038*s,0);
      band(-.133,-.2,.266,1,gold(.139));band(-.084,-.2,.168,1,'#b71527');
      for(let j=0;j<5;j++)circle(c,0,-.062+.139*j,.041,'#fff6b9');
      for(let y of [-.202,-.114,.593,.675])band(-.156,y,.312,.068,gold(.16));c.restore()
    }
    poly([[-1.217,.736],[1.217,.736],[1.296,.876],[-1.296,.876]],'#b34a26','#f5ba50',.036);
    band(-1.23,.921,2.46,.178,'#760e1e');
    band(-1.317,.867,2.634,.064,trim);band(-1.342,1.085,2.684,.08,trim);
    for(let i=-6;i<=6;i++)circle(c,i*.17,.796,.041,'#fff8b1','#b56920',.01);
    band(-.782,-1.1,1.564,.429,trim);c.drawImage(plaque,-.754,-1.076,1.508,.377)
  }
  function trophy(now,t){
    const angle=state.angle+pointer.dx*.4+.144*sin(t*1.45);
    c.translate(0,.042*sin(t*2));c.scale(.55+.45*Math.abs(cos(angle)),1);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      const horn=()=>{c.beginPath();c.moveTo(.47,-.112);c.bezierCurveTo(1.18,-.25,1.37,-.935,.985,-.936);c.bezierCurveTo(.704,-.949,.794,-.564,.992,-.707);c.stroke()};
      c.lineCap='round';c.strokeStyle='#9c5517';c.lineWidth=.181;horn();
      c.strokeStyle=gold(1.17);c.lineWidth=.144;horn();c.translate(-.009,-.02);c.strokeStyle='#ffeba0';c.lineWidth=.039;horn();c.restore()
    }
    band(-.121,.18,.242,.59,gold(.13));
    poly([[-.724,-.93],[-.581,-.109],[-.314,.227],[0,.344],[.314,.227],[.581,-.109],[.724,-.93]],gold(.72),'#f5b449',.039);
    c.beginPath();c.ellipse(0,-.937,.731,.14,0,0,TAU);c.fillStyle='#ae5815';c.fill();c.lineWidth=.059;c.strokeStyle='#ffcd59';c.stroke();
    circle(c,0,-.309,.335,'#ab1320','#ffdf7e',.04);
    c.drawImage(medal,-.317,-.626,.634,.634);
    circle(c,0,.479,.153,gold(.148));poly([[-.127,.59],[.127,.59],[.569,.815],[-.569,.815]],gold(.57));
    band(-.72,.795,1.44,.47,gold(.723));band(-.663,.835,1.326,.381,'#77141a');
    c.save();c.scale(.01,.01);c.font='bold 31px KaiTi,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe5a1';c.fillText('冠 军',0,103);c.restore()
  }
  function bell(now,t){
    const delta=(now-Math.max(...times))/1000;
    c.rotate(.35*pointer.dx+.11*sin(1.8*t)+.39*Math.exp(-3*delta)*sin(delta*20));
    for(let s of [-1,1])poly([[0,-.82],[s*.86,-1.24],[s*.79,-.51]],'#1669ac','#0a336b',.048);
    circle(c,0,-1,.2,'#4699ff','#1a3f83',.048);circle(c,0,1.05,.18,'#d78127');
    circle(c,0,0,1,stops(c.createRadialGradient(-.38,-.52,.04,-.18,-.24,1.25),['#fffadd','#ffe575','#ffb92b','#ec8411','#a84b15']),'#b95f17',.033);
    c.beginPath();c.ellipse(0,.055,1,.16,0,0,PI);c.strokeStyle='#bc520c';c.lineWidth=.05;c.stroke();
    circle(c,0,.44,.128,'#512213');stroke(0,.45,0,1,'#512213',.072)
  }
  state.draw=(t,now)=>{
    const w=flat.width,h=flat.height;c.clearRect(0,0,w,h);c.save();
    if(state.kind==='gate')gate(w,h,t);
    else if(state.kind==='lanterns')placements.forEach(([x,y,r],i)=>lamp(x*w,y*h,r*Math.min(h,w*.6),y*h,i,t,false));
    else if(state.kind==='lantern'){
      state.number=numberOf(state.host);lamp(w*.5,h*.388,Math.min(h*.286,w*.391),h*.388,0,t,false)
    }
    else{
      c.translate(w*.5,h*.5);const r=Math.min(w,h)*.338;c.scale(r,r);
      if(state.kind==='drum')drum(now);
      else if(state.kind==='flower')flower(now,t);
      else if(state.kind==='trophy')trophy(now,t);
      else if(state.kind==='calendar')calendar(now,t);
      else if(state.kind==='theater')theater(now,t);
      else bell(now,t)
    }
    c.restore()
  }
}
function resize(a){
  const host=a.host,r=host.getBoundingClientRect();
  const w=Math.max(1,host.clientWidth||r.width),h=Math.max(1,host.clientHeight||r.height);
  const density=Math.min(devicePixelRatio||1,a.low?1.15:1.85,Math.sqrt((a.low?940000:2200000)/(w*h)));
  a.width=Math.round(w*density)||1;a.height=Math.round(h*density)||1;
  if(a.canvas===flat){flat.width=a.width;flat.height=a.height}
  else gl.setSize(a.width,a.height,false);
  a.last=-100;
}
function bind(state,low){
  const T=window.THREE;
  if(T&&!lost&&!low){
    try{state.canvas=glRenderer(T).domElement;build3D(state,T)}
    catch{state.dispose?.();state.dispose=null;state.canvas=null}
  }
  if(!state.canvas){
    flat=flat||canvas(1,1);state.canvas=flat;state.low=true;painter(state)
  }
  state.canvas.setAttribute('aria-hidden','true');
  state.canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none;background:transparent';
  resize(state);state.draw(0,performance.now());
  state.host.replaceChildren(state.canvas)
}
function clear(){
  if(!active)return;
  active.ro?.disconnect();
  window.removeEventListener('resize',active.resize);
  window.removeEventListener('pointermove',onMove);
  window.removeEventListener('blur',onLeave);
  active.host.removeEventListener?.('pointerdown',startTurn);
  window.removeEventListener('pointerup',release);
  window.removeEventListener('pointercancel',release);
  active.canvas?.remove();
  active.dispose?.();
  active=null;pointer.x=pointer.y=pointer.dx=pointer.dy=0;times.fill(-10000);beat=0;
}
function mount(host,kind,low=false){
  if(!host?.replaceChildren||!kinds.includes(kind))return false;
  clear();
  const state={host,kind,low:!!low,canvas:null,last:-100,angle:0,target:0,started:performance.now(),number:kind==='lantern'?numberOf(host):null};
  try{
    bind(state,state.low);
    active=state;
    state.resize=()=>{if(active===state)resize(state)};
    if(window.ResizeObserver){state.ro=new ResizeObserver(state.resize);state.ro.observe(host)}
    else window.addEventListener('resize',state.resize);
    window.addEventListener('pointermove',onMove,{passive:true});window.addEventListener('blur',onLeave);
    if(props.includes(kind)){
      host.addEventListener?.('pointerdown',startTurn,{passive:true});
      window.addEventListener('pointerup',release,{passive:true});window.addEventListener('pointercancel',release,{passive:true});
    }
    return true
  }catch{state.dispose?.();return false}
}
function frame(t){
  const a=active;
  if(!a)return;
  const now=performance.now();
  if(lost&&a.canvas!==flat){mount(a.host,a.kind,true);return}
  if(!Number.isFinite(t))t=now*.001;
  if(a.kind!=='gate' && Math.abs(t-a.last)<(a.low?.033:.016) && now-Math.max(...times)>260)return;
  a.last=t;pointer.dx+=(pointer.x-pointer.dx)*.09;pointer.dy+=(pointer.y-pointer.dy)*.09;
  a.angle+=(a.target-a.angle)*(a.grip?.36:.16);
  try{a.draw(motion?.matches&&a.kind!=='gate'?0:t,now)}
  catch{if(a.canvas!==flat)mount(a.host,a.kind,true)}
}
window.Stage3D={mount,frame,pulse,clear};
})();

