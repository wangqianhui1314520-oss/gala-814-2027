(function () {
  'use strict';

  const parts = { 0: '节目表演', 3: '撤台换场' };
  const styles = { motion: '动态', still: '静态', plain: '纯色', black: '黑幕' };
  const pictures = [
    [[10, 14], [1, 21], [1, 81], [10, 87]],
    [[8, 28], [9, 16], [9, 82], [8, 80]],
    [[6, 14], [9, 29], [9, 76], [6, 84]],
    [[5, 26], [2, 17], [2, 72], [5, 76]]
  ];
  const pad = n => String(n).padStart(2, '0');
  const esc = str => String(str == null ? '' : str).replace(/[&<>"']/g,
    ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const clock = sec => {
    const t = Math.floor(Math.max(0, sec));
    return (t >= 3600 ? pad(Math.floor(t / 3600)) + ':' : '') +
      pad(Math.floor(t / 60) % 60) + ':' + pad(t % 60);
  };
  // There is only one ordered program; part 3 is the post-show reset.
  const waiting = p => p.part === 3;
  const index = p => !p.items.length ? -1 : Math.max(0, Math.min(p.items.length - 1, Number(p.idx) || 0));
  const nextItem = (p, i) => i + 1 < p.items.length ? i + 1 : -1;
  const spent = (p, now) => Math.max(0, +p.elapsed || 0) +
    (p.mode === 'live' && p.since ? Math.max(0, now - p.since) : 0);
  const number = (p, i) => pad(i + 1);
  const nameOf = (item, i) => String(item?.name || '').trim() || (i < 0 ? '暂无节目' : '节目 ' + pad(i + 1));

  function init() {
    return {
      part: 0, idx: 0, mode: 'cue', since: 0, elapsed: 0, style: 'motion',
      av: Program814.freshAV(), items: Program814.fresh()
    };
  }

  function migrate(old) {
    if (!Array.isArray(old?.items) || !old.items.length || Program814.placeholder(old.items)) return init();
    const p = { ...init(), ...old, items: old.items.map((r,i) => ({
      asset: Program814.identity(r), name: nameOf(r, i).slice(0,40), actor: String(r?.actor || '').slice(0,80),
      mins: Math.min(180, Math.max(.5, Math.round((+r?.mins || 6)*2)/2))
    })) };
    if (old.part === 1) {
      // A saved intermission resumes at the next cue, never during an act.
      const after = old.items.findIndex(x => x.half === 2 || x.half === '下半场');
      p.part = after < 0 ? 3 : 0;
      p.idx = after < 0 ? p.items.length - 1 : after;
      p.mode = after < 0 ? 'pause' : 'cue';
      p.elapsed = p.since = 0;
    } else p.part = old.part === 3 ? 3 : 0;
    p.idx = index(p);
    p.av = Program814.restoreAV(p);
    return p;
  }

  function gotoPart(p, part, idx = 0) {
    const rest = part === 3;
    Object.assign(p, { av: Program814.freshAV(), part: rest ? 3 : 0, idx: Math.max(0, idx), mode: rest ? 'live' : 'cue',
      since: rest ? Date.now() : 0, elapsed: 0 });
  }

  function advance(p, api, confirmed = false) {
    if (api.audience || active?.pending) return;
    if (waiting(p)) return api.games();
    const i = index(p);
    const a = Cue814.asset(p), av = Cue814.state(p);
    if (a?.mode==='image' && !av.court && !confirmed && p.style!=='black' && p.style!=='plain') {
      Cue814.control(p,api,'cover'); return;
    }
    if (!confirmed && p.mode!=='cue' && (a?.mode==='image' || av.phase==='playing' || av.phase==='paused' && av.pos>.04)) {
      if (!active?.nodes.check) {api.reveal?.(); if(active?.nodes.check)advance(p, api); return}
      const nodes=active.nodes;
      active.pending={end:true};
      nodes.check.hidden=false;
      nodes.check.querySelector('strong').textContent=a.mode==='image'?'演出已结束，撤下布景？':'节目尚未播完，确定切场？';
      nodes.target.textContent='接下来 · '+data(p).nextTitle;
      nodes.check.querySelector('[data-sh-do=switch]').textContent='确认切场';
      nodes.check.querySelector('[data-sh-do=switch]').focus();
      return;
    }
    if (i >= 0 && p.mode === 'cue') {
      p.mode = 'live'; p.since = Date.now();
      api.commit();
      api.autoFull?.();
      return;
    }
    const next = nextItem(p, i);
    if (next < 0) gotoPart(p, 3, i);
    else gotoPart(p, 0, next);
    api.commit();
  }

  function togglePause(p, api) {
    if (api.audience || p.mode === 'cue') return;
    const now = Date.now();
    p.elapsed = spent(p, now);
    p.mode = p.mode === 'pause' ? 'live' : 'pause';
    p.since = p.mode === 'live' ? now : 0;
    api.commit();
  }

  function data(p) {
    const rest = waiting(p), idx = rest ? -1 : index(p), item = p.items[idx];
    const empty = !rest && !item;
    const i = rest || empty ? -1 : nextItem(p, idx);
    const next = p.items[i], count = p.items.length;
    const title = rest ? parts[p.part] : nameOf(item, idx);
    const actor = String(item?.actor || '').trim();
    const nextTitle = next ? nameOf(next, i) : rest ? '击鼓传花 · 表情猜词' : '撤台换场';
    const cue = p.mode === 'cue';
    const action = empty ? '进入换场' : rest ? '舞台已清空' :
      Cue814.asset(p)?.mode==='image' && !Cue814.state(p).court && !['black','plain'].includes(p.style) ? '切换公堂，开始表演' : cue ? (Cue814.asset(p)?.src?'只开始计时':'确认开演') :
      next ? '结束，报幕下一项' : '结束，进入撤台换场';
    return { rest, empty, idx, item, count, next, title, actor, nextTitle, action, cue,
      duration: rest ? 600 : Math.max(1, Math.round((+item?.mins || 6) * 60)) };
  }

  const motif = '<svg class="sh-motif" viewBox="0 0 300 36" fill="none" stroke="currentColor" aria-hidden="true">' +
    '<path d="M0 18h94l8-8h22l8 8-8 8h-22l-8-8m206 0h-94l-8-8h-22l-8 8 8 8h22l8-8M76 18h49m50 0h49M150 2l16 16-16 16-16-16z"/>' +
    '<path fill="currentColor" d="M150 9q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9z"/></svg>';

  const lamp = '<svg class="sh-lamp" viewBox="0 0 94 208" aria-hidden="true">' +
    '<g fill="none" stroke="#f7c56b" stroke-width="1.4">' +
    '<path d="M47 0v50m-18 7 18-14 18 14M47 130v37m-5-6v35m5-34v43m5-44v35"/>' +
    '<path fill="#bb3018" d="M30 56h34Q89 61 89 94t-25 38H30Q5 127 5 94t25-38Z"/>' +
    '<ellipse cx="47" cy="94" rx="29" ry="38"/><ellipse cx="47" cy="94" rx="12" ry="38"/>' +
    '<path fill="#fed180" d="M27 52h40v7H27zm0 77h40v7H27zm20 20 6 6-6 6-6-6z"/>' +
    '<path d="M47 78Q49 92 62 94 49 96 47 110 45 96 32 94 45 92 47 78" fill="#ffe991"/>' +
    '</g></svg>';

  function stage(p, d, api) {
    const style = Object.hasOwn(styles, p.style) ? p.style : 'motion';
    if (style === 'black' || style === 'plain') {
      return '<div class="sh-stage sh-' + style + '" aria-label="' + styles[style] + '"></div>';
    }
    if (Cue814.asset(p)) return Backdrops814.stage(p,d,api,esc);
    const motion = style === 'motion' && !api.low && p.mode !== 'pause';
    const age = spent(p, Date.now());
    const open = !d.rest && !d.empty && !d.cue;
    const showCurtain = !open || (motion && age < 2600);
    const wings = showCurtain ? pictures[d.rest ? 3 : Math.max(0, d.idx)%3].map(([n, pos], i) =>
      '<div class="sh-wing sh-w' + i + '" style="--sh-img:url(素材/' + pad(n) + '.jpg);--sh-x:' + pos + '%">' +
      '<i' + (n === 6 ? ' class="sh-rotated"' : '') + '></i></div>'
    ).join('') : '';
    const heading = d.rest || d.empty ? '灯火迎新' : '第 ' + number(p, d.idx) + ' 个节目';
    const title = d.empty ? '精彩即将继续' : p.part === 3 ? '游戏即将开始' : d.title;
    const font = Math.min(10.4, 44 / Math.max(1, Math.min(8, title.length)), 124 / Math.max(1, title.length));
    const plaque = !showCurtain ? '' :
      '<div class="sh-plaque">' + (d.cue && d.idx>=0 ? '<span class="cueSheep">' + Paint.face(d.idx%5) + '</span>' : '') + motif +
        '<div class="sh-kicker">' + (d.rest || d.empty ? '814 晚会' : parts[p.part]) + '　·　' + heading + '</div>' +
        '<div class="sh-title" style="--sh-size:' + font + 'cqw">' + esc(title) + '</div>' +
        (d.rest ? '<div class="sh-public-time" data-sh="public"></div>' :
          d.actor ? '<div class="sh-actor" style="--sh-cast:' + Math.min(2.7,125 / d.actor.length) + 'cqw">' + esc(d.actor) + '</div>' : '') +
        '<i class="sh-underline"></i></div>';

    return '<div class="sh-stage' + (motion ? ' sh-motion' : '') + (open ? ' sh-open' : '') +
      '" style="--sh-delay:-' + Math.floor(age) + 'ms">' +
        '<div class="sh-backing"><i></i><i></i></div>' +
        '<div class="sh-beams"></div><div class="sh-sparks"></div>' +
        '<div class="sh-lights">' + lamp + lamp + '</div>' + wings + plaque + '</div>';
  }

  function runningOrder(p, d) {
    const previous = (d.rest ? p.items.length : d.idx) - 1;
    const current = d.rest ? d.count : Math.max(0, d.idx + 1);
    const options = p.items.map((r,i) =>
      '<option value="' + i + '"' + (i === d.idx ? ' selected' : '') + '>' + pad(i+1) +
      '　' + esc(nameOf(r, i)) + '</option>').join('');
    return {
      steps: '<div class="sh-line"><span>' + (d.rest ? '节目结束' : '连续演出') +
        '</span><div class="sh-track"><i style="width:' + (100*current/(d.count||1)) +
        '%"></i></div><strong>' + pad(current) + ' / ' + pad(d.count) + '</strong></div>',
      jump: '<div class="sh-jump"><button type="button" data-sh-do="prev" data-sh-idx="' + previous + '"' +
        (previous < 0 ? ' disabled' : '') + '>← 上一节目</button>' +
        (options ? '<label>跳到<select aria-label="选择节目报幕" data-sh="pick">' +
          (d.rest ? '<option value="-1" selected>选择节目</option>' : '') + options +
          '</select></label>' : '<span>可编辑节目单添加节目</span>') + '</div>'
    };
  }

  function controls(p, d, api) {
    const order = runningOrder(p, d);
    const state = d.empty ? '等待编排' : d.cue ? (d.rest ? '待开始' : '候场报幕') :
      p.mode === 'pause' ? '计时暂停' : d.rest ? '倒计时' : '演出中';
    const status = p.style === 'plain' || p.style === 'black' ? (Cue814.asset(p)?.src?'布景已隐藏，音频仍可点播':'已隐藏报幕与倒计时') :
      api.low && p.style === 'motion' ? '轻量模式 · 静态布景' : Cue814.asset(p)?.src ? 'K 播放 / 暂停　R 重播' :
        Cue814.asset(p)?.mode==='image' ? 'K 切换布景' : '现场表演';
    const nextNote = d.next ? [d.next.actor, d.next.mins + ' 分钟'].filter(Boolean).join(' · ') :
      p.part === 3 ? '进入前需再次确认' : '10 分钟';
    const allStyles = Object.entries(styles).map(([k, label]) =>
      '<button type="button" data-sh-do="' + k + '" aria-pressed="' + (p.style === k) + '">' + label + '</button>'
    ).join('');
    return '<div class="sh-layout"><div class="sh-deck">' +
      '<section class="sh-monitor">' + order.steps +
        '<div class="sh-top"><strong><i></i> 大屏预览</strong><span>' + status + '</span></div>' +
        '<div class="sh-preview">' + stage(p, d, api) + '</div>' + Cue814.buttons(p) +
        '<div class="sh-modes" role="group" aria-label="大屏背景">' + allStyles + '</div>' + order.jump +
      '</section>' +
      '<section class="sh-panel">' +
        '<div class="sh-top"><strong>' + parts[p.part] +
          (d.rest || d.empty ? '' : '　第 ' + number(p, d.idx) + ' 项 / 共 ' + pad(d.count) + ' 项') +
          '</strong><button type="button" class="sh-edit" data-sh-do="edit">编辑节目单</button></div>' +
        '<div class="sh-now"><span class="sh-status">' + state + '</span>' +
          '<h2>' + esc(d.title) + '</h2>' +
          '<p>' + (d.empty ? '编辑节目单添加节目，或跳过本场。' : d.rest ? '撤道具，备好软花。等大家就座再开始。' :
            esc(d.actor || '未填写表演者')) + '</p></div>' +
        '<div class="sh-timer"' + (d.empty ? ' hidden' : '') + '>' +
          '<div class="sh-row"><span data-sh="label">剩余</span><span>计划 ' + clock(d.duration) + '</span></div>' +
          '<div class="sh-row"><b data-sh="remain"></b>' +
            (d.cue ? '' : '<button type="button" data-sh-do="pause" title="计时暂停时，正在播放的素材也会暂停">' +
              (Cue814.state(p).phase==='playing'?(p.mode==='pause'?'继续演出':'暂停演出'):(p.mode === 'pause' ? '继续计时' : '暂停计时')) + '</button>') + '</div>' +
          '<div class="sh-track"><i data-sh="progress"></i></div>' +
        '</div>' +
        '<div class="sh-next"><span>接下来</span><div><strong>' + esc(d.nextTitle) + '</strong>' +
          '<p>' + esc(nextNote) + '</p></div></div>' +
        '<button type="button" class="sh-go" data-sh-do="go" data-sh="go">' + d.action + '<span> →</span></button>' +
        '<div class="sh-row sh-foot"><span>' + (d.cue && Cue814.asset(p)?.src ? '点播放也会开始计时' : '仅手动切场') + '</span><span data-sh="total"></span></div>' +
        '<div class="sh-check" data-sh="check" hidden role="alertdialog" aria-label="确认切换节目">' +
          '<strong>结束当前计时并重新报幕？</strong><p data-sh="target"></p>' +
          '<div><button type="button" data-sh-do="cancel">保留当前</button>' +
          '<button type="button" data-sh-do="switch">确认报幕</button></div></div>' +
      '</section></div></div>';
  }

  let active = null;
  function render(root, p, api) {
    stop();
    const doc = root.ownerDocument;
    const offset = root.querySelector?.('.sh-layout')?.scrollTop || 0;
    const d = data(p);
    root.innerHTML = api.audience ? stage(p, d, api) : controls(p, d, api);
    if (api.clean) root.insertAdjacentHTML('beforeend', '<div class="sh-hud" data-sh="hud"></div>');
    Cue814.mount(root,p,api);
    if (!api.audience && offset) root.querySelector('.sh-layout').scrollTop = offset;
    const nodes = Object.create(null);
    for (const el of root.querySelectorAll('[data-sh]')) nodes[el.dataset.sh] = el;
    function jump(i, confirmed = false) {
      const item = p.items[i];
      if (api.audience || !item || i === d.idx) return;
      if (!confirmed && !d.empty && p.mode !== 'cue') {
        active.pending = { i };
        nodes.check.querySelector('[data-sh-do=switch]').textContent='确认报幕';
        nodes.check.hidden = false;
        nodes.check.querySelector('strong').textContent = '结束当前计时并重新报幕？';
        nodes.target.textContent = '第 ' + pad(i+1) + ' 项 · ' + nameOf(item, i);
        nodes.check.querySelector('[data-sh-do=switch]').focus();
        return;
      }
      gotoPart(p, 0, i);
      api.commit();
    }
    function cancel() {
      active.pending = null;
      nodes.check.hidden = true;
      nodes.go?.focus({ preventScroll: true });
    }
    function decide() {
      const pend = active.pending;
      if (!pend) return;
      active.pending = null;
      if (pend.end) advance(p, api, true);
      else jump(pend.i, true);
    }
    function change(e) {
      if (e.target !== nodes.pick || api.audience || active.pending) return;
      const i = Number(nodes.pick.value);
      nodes.pick.value = String(d.idx);
      jump(i);
    }
    function keydown(e) {
      if (e.key === ' ' && e.target.closest('button')) e.stopPropagation();
    }
    function keys(e) {
      if (!active?.pending) return;
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); cancel(); return; }
      if ((e.key === ' ' || e.key === 'Enter') && !e.target?.closest?.('button[data-sh-do]')) {
        e.stopPropagation(); e.preventDefault(); decide(); return;
      }
    }
    function click(e) {
      const button = e.target.closest('[data-sh-do]');
      const key = button?.dataset.shDo;
      if (!key || api.audience) return;
      if (active.pending) {
        if (key === 'cancel') cancel();
        else if (key === 'switch') decide();
        return;
      }
      if (Cue814.control(p,api,key)) return;
      if (key === 'prev') jump(+button.dataset.shIdx);
      else if (key === 'edit') api.edit();
      else if (key === 'go') advance(p, api);
      else if (key === 'pause') togglePause(p, api);
      else if (Object.hasOwn(styles, key) && p.style !== key) {
        p.style = key;
        api.commit();
      }
    }
    if (!api.audience) {
      root.addEventListener('click', click);
      root.addEventListener('change', change);
      root.addEventListener('keydown', keydown);
      doc.addEventListener('keydown', keys, true);
    }
    active = { root, doc, nodes, click, change, keydown, keys, duration: d.duration, hudAt: Date.now() };
    tick(root, p, api);
  }

  function tick(root, p, api) {
    if (!active || active.root !== root) return;
    Cue814.tick();
    const { duration, nodes } = active;
    if (api.audience && !nodes.public && !nodes.hud) return;
    const now = Date.now();
    const seconds = Math.floor(spent(p, now) / 1000);
    const left = duration - seconds;
    const total = api.startAt ? Math.floor((now - api.startAt) / 1000) : 0;
    if (active.second === seconds && active.total === total) return;
    active.second = seconds;
    active.total = total;
    if (nodes.hud) {
      nodes.hud.textContent = (left > 0 ? '剩余 ' + clock(left) : '已超时 ' + clock(-left)) + ' · 下一场 ' + data(p).nextTitle;
      if (now - active.hudAt > 5000) nodes.hud.classList.add('sh-hud-off');
    }
    if (nodes.public) nodes.public.textContent = left > 0 ? clock(left) : '即将继续';
    if (!nodes.remain) return;
    const warn = left > 0 && p.mode !== 'cue' && left <= Math.min(60, Math.ceil(duration / 4));
    nodes.label.textContent = warn ? '即将结束 · 准备切场' : left > 0 ? '剩余时间' : '已超时 · 等待切场';
    nodes.remain.textContent = (left <= 0 ? '+' : '') + clock(Math.abs(left));
    nodes.remain.parentElement.parentElement.classList.toggle('sh-over', left <= 0);
    nodes.remain.parentElement.parentElement.classList.toggle('sh-warn', warn);
    nodes.progress.style.width = Math.min(100, seconds * 100 / duration) + '%';
    nodes.total.textContent = api.startAt ? '全场已用 ' + clock(total) : '';
  }

  function stop() {
    if (!active) return;
    active.root.removeEventListener('click', active.click);
    active.root.removeEventListener('change', active.change);
    active.root.removeEventListener('keydown', active.keydown);
    active.doc?.removeEventListener('keydown', active.keys, true);
    active = null;
  }

  window.Shows = { pending:()=>!!active?.pending, init, migrate, gotoPart, data, render, stop, tick, advance };
})();
