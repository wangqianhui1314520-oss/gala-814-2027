/* 节目身份与顺序分离。导入的 JSON 只允许使用内置素材标识，不执行外部路径。 */
(()=>{
'use strict';
const source=[
 ['joke','笑话','崇益铭','现场讲述',4],
 ['mountain','愚公移山','陈怡如、王谢艾','现场表演',9],
 ['echo','反乌托邦 × 拼接遗憾','唐若溪','演唱',3,'03.m4a',.91],
 ['guitar','爱丫爱丫','朱玉轩','吉他演奏',5,'04.m4a',.77],
 ['doctor','总裁请就诊','王诗航、黄泓翔、陈思豪','小品',12],
 ['snow','初雪','支宸翾、陆子涵','舞蹈',1,'06.mp3',.58],
 ['story','历史小故事','张成宇','现场讲述',6],
 ['beat','梆梆','王诗航','演唱',4,'08.mp4',.98],
 ['china','青花瓷','石华楠、路云博','演唱',5,'09.mp4',.80],
 ['court','救“舅”大状师','十人部落','小品',16]
];
const acts=source.map(([asset,name,actor,kind,mins,file,gain=1],i)=>{
 const src=file?'acts/'+file:'';
 const mode=!file?(asset==='court'?'image':'live'):file.endsWith('.mp4')?'video':'audio';
 return Object.freeze({asset,name,actor,kind,mins,src,mode,gain,order:i+1,
   duration:src?Inventory814.assets[src].duration:0,
   label:({image:'双图换景',video:'视频',audio:'音频',live:'现场'})[mode]});
});
const fresh=()=>acts.map(({asset,name,actor,mins})=>({asset,name,actor,mins}));
const get=asset=>acts.find(a=>a.asset===asset);
const norm=n=>String(n||'').replace(/[\s《》“”"'·]/g,'').replace(/[xX]/g,'×').replace(/^(演唱|歌唱|歌曲|吉他演奏|小品|舞蹈|表演|笑话表演)[：:]?/,'');
function identity(row){
 if(row && Object.hasOwn(row,'asset'))return get(row.asset)?.asset||'';
 const label=norm(row?.name);
 return acts.find(x=>label&&norm(x.name)===label)?.asset||''
}
function placeholder(items){
 return items?.length===16&&items.every((r,i)=>r.name==='节目 '+String(i+1).padStart(2,'0')&&!r.actor&&+r.mins===6)
}
const freshAV=()=>({id:'',phase:'idle',pos:0,only:false,court:false,run:0,stamp:0,moving:false});
function restoreAV(p){
 const a=get(p.items[p.idx]?.asset),v=p.av,blank=freshAV();
 if(!a||!v||a.asset!==v.id||p.part===3)return blank;
 return {...blank,id:a.asset,court:a.mode==='image'&&!!v.court,only:a.asset==='beat'&&!!v.only,
   phase:v.phase==='ended'?'ended':a.src&&['playing','paused','error'].includes(v.phase)?'paused':'idle',
   pos:Math.min(a.duration,Math.max(0,+v.pos||0))}
}
window.Program814={get,acts:Object.freeze(acts),fresh,identity,placeholder,freshAV,restoreAV};
})();