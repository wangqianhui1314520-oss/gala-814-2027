/* 本机示范与关键词标记。素材按任务 id 存放；不进入节目单、存档 JSON 或网络。 */
(() => {
'use strict';
const D=Director814,V='814.showcase.local.v1',cache=new Map();
let dbp,active,request=0,preview,audioLevel=1,markSession;
// Site static responses may deliver the complete movie with a zero-length seekable range.
// Keep at most four recent same-site media Blobs. Local files still use native file: playback.
const prepared=new Map(),allow=/^(?:films\/(?:0[1-9]|1[0-9]|2[01])\.mp4|序曲\.m4a|跳跳节拍\.mp3)$/;
const publicURL=path=>/^films\/(04|10|13|21)\.mp4$/.test(path)&&/^https?:$/.test(window.location?.protocol)?path+'?rev=814g1':path;
function buffer(path){
  if(!allow.test(path)||!/^https?:$/.test(window.location?.protocol)||!window.fetch||!window.URL?.createObjectURL)return null;
  let entry=prepared.get(path);
  if(entry){prepared.delete(path);prepared.set(path,entry);return entry}
  const control=new AbortController(),timeout=setTimeout(()=>control.abort(),25000);
  entry=fetch(publicURL(path),{signal:control.signal,mode:'same-origin',credentials:'same-origin'}).then(async res=>{
    if(!res.ok||res.status===206)throw Error('incomplete');
    const raw=await res.blob();
    if(!raw.size||/text\/html/i.test(raw.type))throw Error('not media');
    const type=path.endsWith('.mp4')?'video/mp4':path.endsWith('.m4a')?'audio/mp4':'audio/mpeg';
    return raw.type===type?raw:raw.slice(0,raw.size,type)
  }).catch(()=>{if(prepared.get(path)===entry)prepared.delete(path);return null}).finally(()=>clearTimeout(timeout));
  prepared.set(path,entry);
  if(prepared.size>4)prepared.delete(prepared.keys().next().value);
  return entry
}
function seekable(a,t){
  if(!a.seekable||t<=.001)return true;
  for(let i=0;i<a.seekable.length;i++)if(a.seekable.start(i)<=t&&a.seekable.end(i)>=t-.015)return true;
  return false
}
function loadPackaged(a,path,ready){
  // GitHub Pages supports byte ranges. Let the decoder start these fast-start MP4s
  // on the first frames instead of waiting for a full Blob on a slow classroom link.
  // The offline file and simple HTTP rehearsal-server paths remain unchanged.
  if(window.location?.protocol==='https:'&&allow.test(path)&&path.endsWith('.mp4')){
    a.src=publicURL(path);ready?.();return ()=>{}
  }
  let disposed=false,url;
  const use=blob=>{
    if(disposed)return;
    if(blob){
      try{url=URL.createObjectURL(blob)}catch{}
    }
    const retry=event=>{
      if(!url||disposed)return;
      event.stopImmediatePropagation();
      URL.revokeObjectURL(url);url='';a.src=publicURL(path);ready?.()
    };
    if(url)a.addEventListener('error',retry,{once:true,capture:true});
    a.src=url||publicURL(path);
    ready?.()
  };
  const pending=buffer(path);
  if(pending)pending.then(use);else use(null);
  return ()=>{disposed=true;if(url)URL.revokeObjectURL(url)}
}
function ensureBeat(){
  if(backing)return;
  backing=new Audio();backing.loop=true;
  loadPackaged(backing,'跳跳节拍.mp3')
}
// 只有主控播放原创 120 BPM 节拍，与动作使用同一进度和倍率。
let backing,scoreOwner=false,scoreSoft=false,starting=false,blocked=false;
function updateScore(g){
  if(!scoreOwner||!g.backing||!D.scoreable(g)||!g.at||!['demo','live'].includes(g.step)||!audioLevel){
    if(backing&&!backing.paused)backing.pause();
    return
  }
  ensureBeat();if(!backing.src)return;
  const a=backing,pos=D.elapsed(g)*.001%24;
  a.volume=audioLevel*(scoreSoft?.34:.8);a.playbackRate=g.speed;
  const drift=Math.abs(a.currentTime-pos);
  if(a.readyState>=1&&!a.seeking&&seekable(a,pos)&&Math.min(drift,Math.abs(24-drift))>.165)a.currentTime=pos;
  if(!starting&&!blocked&&a.paused){
    starting=true;a.play().catch(e=>{if(e.name!=='AbortError')blocked=true}).finally(()=>{starting=false})
  }
}
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function db(){
  return dbp??=new Promise((resolve,reject)=>{
    const r=indexedDB.open(V,1);
    r.onupgradeneeded=()=>r.result.createObjectStore('library');
    r.onsuccess=()=>resolve(r.result);r.onerror=r.onblocked=()=>reject(r.error)
  })
}
async function store(id,item){
  cache.set(id,item);
  try{
    const tx=(await db()).transaction('library','readwrite');
    const q=tx.objectStore('library');
    if(item)q.put(item,id);else q.delete(id);
    await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onerror=tx.onabort=no});
    return true
  }catch{return false}
}
async function get(id,fresh=false){
  if(!fresh&&cache.has(id))return cache.get(id);
  try{
    const r=(await db()).transaction('library').objectStore('library').get(id);
    return await new Promise(ok=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})
  }catch{return null}
}
function stopPreview(){
  if(!preview)return;
  preview.pause();if(preview.src)URL.revokeObjectURL(preview.src);preview.removeAttribute('src');preview=null
}
function hidePanel(){stopPreview();markSession=null}
function stop(leave=true){
  if(leave){scoreOwner=false;backing?.pause()}
  request++;
  if(active){
    active.node.pause();active.node.removeAttribute('src');active.node.load();active.node.remove();
    if(active.clean)active.clean();
    if(active.url.startsWith('blob:'))URL.revokeObjectURL(active.url);active=null
  }
}
function setVolume(v){
  audioLevel=v;if(!v)backing?.pause()
  if(backing)backing.volume=v*(scoreSoft?.34:.8);
  if(preview){preview.volume=v;preview.muted=!v}
  if(active){active.node.volume=v;active.node.muted=!v||active.silent}
}
function hold(){backing?.pause();active?.node.pause();preview?.pause()}
function mediaTime(g,t=Date.now()){
  if(['ready','count'].includes(g.step)||!g.duration)return 0;
  const pos=D.elapsed(g,t)/1000;
  return g.track&&g.step!=='demo'?Math.min(pos,g.duration):pos%g.duration
}
function pump(g){
  updateScore(g);
  if(!active)return;
  const a=active.node;
  const playing=g.at&&['demo','live'].includes(g.step);
  const at=mediaTime(g);
  a.playbackRate=g.speed;a.loop=!g.track||g.step==='demo';
  if(a.readyState>=1&&seekable(a,at)&&Math.abs(a.currentTime-at)>.12&&!a.seeking){
    try{a.currentTime=at}catch{}
  }
  if(!playing){a.pause();return}
  if(a.paused&&!active.pending&&!active.failed){
    const item=active;
    item.pending=true;
    a.play().catch(e=>{
      if(item!==active||e.name==='AbortError')return;
      item.failed=true;item.fail('点按重播以启用本机媒体')
    }).finally(()=>{item.pending=false})
  }
}
function attach(root,g,api){
  scoreOwner=!api.remote;scoreSoft=false;blocked=false;
  if(scoreOwner&&g.backing&&D.scoreable(g))ensureBeat();
  if(!g.clip&&!g.track||g.track&&api.remote){stop(false);updateScore(g);return}
  backing?.pause();
  const key=g.id+':'+g.file+':'+g.duration;
  const area=root.querySelector('.demoScreen');
  const failed=msg=>{
    if(!area?.isConnected)return;
    area.classList.remove('hasClip');area.querySelector('.demoNote').textContent=msg;
    if(!api.remote)api.toast(msg)
  };
  const mount=()=>{
    if(g.clip){
      area.classList.add('hasClip');
      area.appendChild(active.node)
    }
    active.silent=api.remote||g.mutedDemo&&!g.track;
    setVolume(api.remote||api.mute||api.frozen?0:api.level);active.failed=false;active.fail=failed;
    pump(g)
  };
  if(active?.key===key){mount();return}
  stop(false);const revision=++request;
  get(g.id,api.remote).then(file=>{
    if(request!==revision||!area?.isConnected)return;
    if(!file){
      if(api.remote){failed('本机未找到视频，显示动作示范');return}
      const music=g.track;
      g.clip=g.track=false;D.phase(g,'ready');api.commit();
      api.toast(music?'本机音频不可用，已切换屏幕口令':'本机视频不可用，已切换动作示范');return
    }
    const a=document.createElement(g.track?'audio':'video'),url=URL.createObjectURL(file);
    a.playsInline=true;a.preload='auto';a.disablePictureInPicture=true;a.setAttribute('aria-label','本地示范');
    const item=active={key,node:a,url};a.onerror=()=>{
      if(active!==item)return;
      item.failed=true;item.fail('媒体读取失败，请切换内置示范')
    };
    a.src=url;
    mount()
  })
}
function uniqueMarks(marks,duration){
  const times=marks.map(n=>Number(Number(n).toFixed(2))).filter(n=>Number.isFinite(n)&&n>=0&&n<duration).sort((a,b)=>a-b);
  const list=[];for(const t of times)if(!list.length||t-list.at(-1)>.27)list.push(t);
  return list
}
function fromLRC(txt,keyword,duration){
  const marks=[];
  for(const row of txt.split(/\r?\n/)){
    if(!row.replace(/\[[^\]]+\]/g,'').includes(keyword))continue;
    for(const m of row.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d+)?)\]/g))marks.push(60*Number(m[1])+Number(m[2].replace(':','.')))
  }
  return uniqueMarks(marks,duration)
}
function addMark(g){
  if(!g.track||!g.at||!['live','demo'].includes(g.step))return;
  g.marks=uniqueMarks([...g.marks,mediaTime(g)],g.duration);D.remember(g)
}
function configure(g,api){
  const isMusic=Adventures.book[g.id].kind==='listen',id=g.id;
  const token=markSession={};let chosen=null,marks=g.marks.slice(),changed=false,read=0;
  const good=()=>token===markSession&&id===g.id;
  api.open(isMusic?'听到关键词就换向':'本题的动作示范',`<div class="mediaEdit">
  ${isMusic?`<label class="cueWord">目标字词 <input id="keyword" value="${esc(g.cue)}" maxlength="6" placeholder="爱"></label>
    <p>选本机音乐后，试听时每听到一次目标字就点「记一个换向」。也可以导入带时间的 LRC，再校准到字。没有标记时，现场按 J 打点。</p>`:
    `<p>可为「${esc(Adventures.book[id].title)}」单独绑定横屏或竖屏视频。挑战时跟随示范循环，内置动作随时可以切回。</p>`}
    <div class="loadRow"><label class="alt">选择本地${isMusic?'音乐':'视频'}<input type="file" id="mediaFile" accept="${isMusic?'audio/*,.m4a,.mp3,.wav':'video/mp4,video/webm,.mp4,.webm'}"></label><span id="mediaName">${g.file?esc(g.file):'仅存在此浏览器 · 不上传'}</span></div>
    <div id="demoPlayer"></div>
    <div id="marksPanel" hidden>${isMusic?`<div class="markBtns"><button id="markHit" class="action">记一个换向</button><button id="rewindMark" class="alt">撤销</button><label class="alt">导入 LRC<input type="file" id="readLRC" accept=".lrc,.txt"></label><button class="alt" id="resetMark">清空</button></div><div class="markList"></div><p>点秒数跳到标记前一秒试听，点 × 删除。LRC 按整句起点定位，不是自动识词。</p>`:
    `<label><input id="clipMute" type="checkbox" ${g.mutedDemo?'checked':''}> 只放画面，关闭视频声音</label>`}</div>
    <p id="mediaStatus" aria-live="polite">${isMusic?'不选音乐时可用自动词卡练习。':'推荐 MP4（H.264），单个文件不超过 200 MB。'}</p>
    <div class="dialogActions"><button id="dropAsset" class="alt" ${g.file?'':'hidden'}>移除文件</button><button id="useBuiltin" class="alt">${isMusic?'用屏幕口令':'小羊示范'}</button><button id="bindAsset" class="action" disabled>${isMusic?'使用音乐':'使用视频'}</button></div></div>`,'assetEditor');
  const $=q=>document.querySelector('#panel '+q);
  const msg=s=>{if(good())$('#mediaStatus').textContent=s};
  let stack=[];
  function table(){
    if(!good()||!isMusic)return;
    $('.markList').innerHTML=marks.length?marks.map((n,i)=>`<span><button data-sec="${n}">${n.toFixed(2)} 秒</button><button data-delete="${i}" aria-label="删除第${i+1}个标记">×</button></span>`).join(''):'还没有换向标记';
    msg('已标 '+marks.length+' 次换向 · 保存后从头开始。')
  }
  function show(file,changed){
    stopPreview();if(!good())return;
    $('#bindAsset').disabled=true;$('#marksPanel').hidden=true;
    $('#mediaName').textContent=file.name;
    if(file.size>200*1024*1024){msg('文件超过 200 MB，请先剪成更短的片段。');return}
    const p=preview=document.createElement(isMusic?'audio':'video');
    p.controls=true;p.playsInline=true;p.preload='metadata';p.volume=audioLevel;p.muted=!audioLevel;
    $('#demoPlayer').replaceChildren(p);
    msg('正在检查本机文件…');
    p.onloadedmetadata=()=>{
      if(!good()||p!==preview)return;
      if(!isFinite(p.duration)||p.duration<.5||p.duration>600||!isMusic&&!p.videoWidth){msg('请选择 0.5 秒至 10 分钟的可播放片段。');return}
      chosen=file;$('#marksPanel').hidden=false;$('#bindAsset').disabled=false;
      if(changed){marks=[];stack=[]}
      msg('已就绪 · '+p.duration.toFixed(1)+' 秒');table()
    };
    p.onerror=()=>{if(preview===p&&good()){msg('浏览器无法解码，请更换常用格式。');$('#bindAsset').disabled=true}};
    p.src=URL.createObjectURL(file);
  }
  $('#mediaFile').onchange=e=>{const f=e.target.files[0];if(f){changed=true;read++;show(f,true)}};
  if(g.file)get(id).then(f=>{if(!changed&&good()){if(f)show(f,false);else msg('未找到这台设备上的素材。请重新选择。')}});
  if(isMusic){
    const set=m=>{stack.push(marks.slice());marks=uniqueMarks(m,preview.duration);table()};
    $('#markHit').onclick=()=>set(marks.concat(preview.currentTime));
    $('#rewindMark').onclick=()=>{if(stack.length)marks=stack.pop();table()};
    $('#resetMark').onclick=()=>set([]);
    $('.markList').onclick=e=>{
      let d=e.target.dataset;if(d.sec!=null)preview.currentTime=Math.max(0,+d.sec-1);
      if(d.delete!=null)set(marks.filter((_,i)=>i!==+d.delete))
    };
    $('#readLRC').onchange=async e=>{
      const f=e.target.files[0];if(!f)return;
      if(f.size>1024*1024)return msg('LRC 文件过大，请选 1 MB 以内的文本。');
      try{
        const version=++read,body=await f.text();if(!good()||version!==read)return;
        const list=fromLRC(body,$('#keyword').value.trim()||'爱',preview.duration);
        if(!list.length)msg('这段歌词里没有匹配的时间行，请检查关键词与编码。');else set(list)
      }catch{msg('读取失败，请使用 UTF-8 编码的 LRC。')}
    }
  }
  async function apply(use,remove=false){
    if(use&&!chosen)return;
    let file=chosen?.name||g.file,duration=preview?.duration||g.duration,stored=true;
    if(remove){file='';duration=0;marks=[]}
    if(isMusic){
      g.cue=$('#keyword').value.trim()||'爱'
    }else g.mutedDemo=$('#clipMute').checked;
    if(remove||use&&changed){stop();stored=await store(id,remove?null:chosen)}
    if(!good())return;
    if(!use&&!remove&&changed){file=g.file;duration=g.duration;marks=g.marks}
    Object.assign(g,{marks,file,duration,track:isMusic&&use,clip:!isMusic&&use,video:null});
    D.remember(g);D.phase(g,'ready');api.close();api.commit();
    api.toast(stored?(remove?'已移除本机素材':use?'已绑定本机素材':'已切回内置示范'):'本地存储不可用，文件仅在当前页有效')
  }
  $('#bindAsset').onclick=()=>apply(true);$('#useBuiltin').onclick=()=>apply(false);
  $('#dropAsset').onclick=e=>{if(e.target.dataset.confirm)apply(false,true);else{e.target.dataset.confirm='1';e.target.textContent='确认移除'}}
}
window.Media814={buffer,seekable,loadPackaged,stop,hold,attach,pump,configure,hidePanel,addMark,setVolume,fromLRC,uniqueMarks,esc};
})();
