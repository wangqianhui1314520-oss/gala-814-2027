/* 台词字幕和本机片段。只在主持设备播放；不把本地文件发送给大屏。 */
(() => {
'use strict';
const lines=[
 ['开场问候','主创寄语','愿大家永远喜气洋洋！','https://www.22dm.com/news/2020-5-26/1107.html','原创动力'],
 ['传花停鼓','灰太狼','我一定会回来的！','https://www.sina.cn/news/detail/5347199372494719.html','动画官微'],
 ['挑战成功','美羊羊','喜羊羊，你真厉害！','https://hn.rednet.cn/content/646742/95/12925642.html','红网报道']
];
const banner=document.getElementById('speechCue');
const ids=new Map(),clips=new Map(),dbName='814.host.speech.v1';
let active=null,subTimer,clipTimer,reader,storage,hook,serial=0;
const synth=window.speechSynthesis;
const voice=()=>synth?.getVoices()?.find(v=>v.localService&&/^zh[-_](CN|Hans)/i.test(v.lang));
const status=msg=>{const n=document.querySelector('#cueStatus');if(n)n.textContent=msg};
function db(){
 if(!storage)storage=new Promise((resolve,reject)=>{
   const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>req.result.createObjectStore('cuts');
   req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>reject(req.error);
 });
 return storage;
}
function assign(i,item){
 const prev=clips.get(i);if(prev)URL.revokeObjectURL(prev.url);
 if(item)clips.set(i,{...item,url:URL.createObjectURL(item.file)});else clips.delete(i);
}
async function load(){
 try{
   const t=(await db()).transaction('cuts').objectStore('cuts');
   lines.forEach((_,i)=>{const req=t.get(i);req.onsuccess=()=>{
     if(req.result&&!ids.has(i)){assign(i,req.result);refresh(i)}
   }})
 }catch{}
 synth?.getVoices();
}
async function save(i){
 const rev=(ids.get(i)||0)+1;ids.set(i,rev);
 const c=clips.get(i);
 try{
   const tx=(await db()).transaction('cuts','readwrite'),t=tx.objectStore('cuts');
   tx.oncomplete=()=>{if(ids.get(i)===rev)status(c?'已保存在这台设备的当前浏览器。':'已恢复默认台词提示。')};
   tx.onabort=()=>status('存储空间不足，片段仅在本页有效。');
   if(c)t.put({file:c.file,start:c.start,end:c.end,duration:c.duration},i);else t.delete(i);
 }catch{status('本地存储未启用，片段仅在本页有效。')}
}
function show(i){
 if(!lines[i])return;
 const [,name,line]=lines[i];
 clearTimeout(subTimer);banner.innerHTML=`<span>${name}</span><strong>${line}</strong>`;
 banner.hidden=false;subTimer=setTimeout(()=>banner.hidden=true,2900);
}
function stop(keepText=false){
 serial++;if(!keepText){clearTimeout(subTimer);banner.hidden=true}clearTimeout(clipTimer);
 if(active){active.pause();active=null}
 if(reader){synth.cancel();reader=null}
}
function fire(i,s,fallback,preview=false){
 stop();const token=serial;
 if(!preview&&s.captions)show(i);
 if(s.mute||s.black||s.frozen||!s.vol)return;
 const c=clips.get(i);
 if(c){
   const a=active=new Audio(c.url);a.volume=s.vol/100;
   const end=()=>{if(active===a){a.pause();active=null;clearTimeout(clipTimer)}};
   a.onplaying=()=>{if(active===a)clipTimer=setTimeout(end,Math.max(0,c.end-a.currentTime)*1000)};
   a.ontimeupdate=()=>{if(a.currentTime>=c.end)end()};
   a.currentTime=c.start;a.play().catch(()=>{if(token===serial){end();fallback();status('片段播放失败，已使用提示音。')}});
   if(preview)status('试听本地片段 · '+c.file.name);return;
 }
 const local=s.readLines&&voice();
 if(local){
   const u=reader=new SpeechSynthesisUtterance(lines[i][2]);u.voice=local;u.lang=local.lang;
   u.volume=s.vol/100;u.rate=1;u.onerror=()=>{if(token===serial)fallback()};
   u.onend=()=>{if(reader===u)reader=null};synth.speak(u);
   if(preview)status('本机辅助朗读 · '+local.name+'（非动画原声）');return;
 }
 fallback();
 if(preview)status(s.readLines?'未检测到本机普通话语音，已播放提示音。':'提示音 · '+lines[i][2]);
}
function refresh(i){
 const el=document.querySelector('#line'+i);if(!el)return;
 const item=clips.get(i);
 el.querySelector('.cutLabel').textContent=item?item.file.name:'未绑定原声';
 const fields=el.querySelector('.cutTimes');fields.hidden=!item;
 if(!item)return;
 const [start,end]=fields.querySelectorAll('input');
 start.max=end.max=item.duration;start.value=item.start;end.value=item.end;
}
function panel(s,open,play){
 const {btn,icon}=Paint;
 open('台词与音效',`<div class="speechHead"><label><input id="subs" type="checkbox" ${s.captions?'checked':''}> 双屏台词字幕</label><label><input id="speaking" type="checkbox" ${s.readLines?'checked':''}> 本机辅助朗读</label></div>
 <p class="speechInfo">文字见各条出处。朗读使用设备的普通话系统声，并非动画配音。绑定本地片段后优先播放片段。</p>
 ${lines.map(([cue,name,line,url,from],i)=>`<section id="line${i}" class="cut"><div class="cutLine"><div><small>${cue}　/　${name}</small><b>“${line}”</b></div><a href="${url}" rel="noopener" target="_blank">${from} ↗</a></div>
 <div class="cutBar"><span class="cutLabel"></span><input hidden type="file" accept="audio/*,video/mp4,video/webm"><button class="alt bind">选片段</button><button class="alt preview">${icon('play')}试听</button></div>
 <div class="cutTimes"><label>开始 <input type="number" step=".05" min="0"></label><label>结束 <input type="number" step=".05" min="0"></label> 秒 <button class="unbind">移除</button></div></section>`).join('')}
 <p id="cueStatus" role="status">支持音频或 MP4，单个文件 ≤ 60 MB，单次播放最长 8 秒。仅保存在本机。</p>
 <div class="dialogActions">${btn('hush','停止试听')}${btn('desk','返回主持台','action')}</div>`,'speechBoard');
 const $$=x=>document.querySelector(x);
 $$('#subs').onchange=e=>hook('captions',e.target.checked);
 $$('#speaking').onchange=e=>{stop();hook('readLines',e.target.checked);status(e.target.checked?(voice()?'当前朗读：'+voice().name:'未检测到本机普通话语音，将使用提示音。'):'已关闭辅助朗读。')};
 lines.forEach((_,i)=>{
   refresh(i);const el=$$('#line'+i),get=x=>el.querySelector(x),file=get('[type=file]');
   get('.bind').onclick=()=>file.click();get('.preview').onclick=()=>play(i);
   get('.unbind').onclick=()=>{stop();assign(i,null);refresh(i);save(i)};
   file.onchange=()=>{
     const f=file.files[0];file.value='';if(!f)return;
     if(f.size>60*1024*1024)return status('文件过大，请选择小于 60 MB 的片段。');
     stop();const url=URL.createObjectURL(f),probe=new Audio();probe.preload='metadata';
     probe.onloadedmetadata=()=>{
       URL.revokeObjectURL(url);const duration=Math.floor(probe.duration*1000)/1000;
       if(!Number.isFinite(duration)||duration<.1)return status('请选择可读取时长的音频或视频。');
       assign(i,{file:f,start:0,end:Math.min(duration,4),duration});refresh(i);save(i)
     };
     probe.onerror=()=>{URL.revokeObjectURL(url);status('浏览器无法解码，请换用 WAV、MP3 或 MP4。')};probe.src=url;
   };
   get('.cutTimes').onchange=e=>{
     const item=clips.get(i);
     const [start,end]=[...el.querySelectorAll('[type=number]')].map(el=>el.valueAsNumber);
     if(!Number.isFinite(start+end)||start<0||start>=item.duration||end>item.duration||end<=start||end-start>8){
       if(e.target===get('[type=number]')&&start>=0&&start<item.duration){
         Object.assign(item,{start,end:Math.min(item.duration,start+4)});save(i)
       }else status('请设为有效的起止时间，最长 8 秒。');
     }else{Object.assign(item,{start,end});save(i)}
     refresh(i)
   };
 });
}
window.Cues814={start(fn){hook=fn;load()},show,stop,fire,panel,status,volume(v){if(active)active.volume=v}};
})();
