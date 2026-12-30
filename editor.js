(function () {
  'use strict';
  const MAX_ITEMS = 120;
  const pad = n => String(n).padStart(2, '0');
  const esc = text => String(text ?? '').replace(/[<>&"']/g, c =>
    ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
  const validTime = v => Number.isFinite(v) && v >= .5 && v <= 180 && Number.isInteger(v * 2);
  const publicItem = row => ({
    asset: Program814.identity(row), name: row.name.trim(), actor: (row.actor || '').trim(), mins: Number(row.mins)
  });
  const sameShow = (a, b) => a && b && a.name.trim() === b.name.trim() &&
    (a.actor || '').trim() === (b.actor || '').trim();

  function readPrograms(text) {
    let json;
    try { json = JSON.parse(text.replace(/^\uFEFF/, '')); }
    catch (_) { throw Error('JSON 格式有误，请检查文件内容。'); }
    const rows = Array.isArray(json) ? json : json?.items;
    if (!Array.isArray(rows) || !rows.length || rows.length > MAX_ITEMS)
      throw Error('请导入包含 1 至 ' + MAX_ITEMS + ' 个节目的数组或 items 列表。');
    return rows.map((raw, i) => {
      const n = '第 ' + (i + 1) + ' 项：';
      if (typeof raw?.name !== 'string' || !raw.name.trim() || raw.name.length > 40)
        throw Error(n + '节目名应为 1 至 40 字。');
      if (raw.actor != null && (typeof raw.actor !== 'string' || raw.actor.length > 80))
        throw Error(n + '人员信息应在 80 字以内。');
      if (!validTime(raw.mins)) throw Error(n + 'mins 应为 0.5 至 180 的数字，每半分钟一档。');
      return { asset: Program814.identity(raw), name: raw.name.trim(), actor: (raw.actor || '').trim(), mins: raw.mins };
    });
  }

  // Keep timers attached to the original row, never to its previous list position.
  function savedState(p, rows, original, oldRank) {
    const items = rows.map(publicItem);
    const match = rows.indexOf(original);
    const idx = match >= 0 ? match : Math.max(0, Math.min(oldRank, rows.length-1));
    if ((match >= 0 && items[match].asset===Program814.identity(p.items[p.idx])) || p.part === 3) return { ...p, idx, items };
    return { ...p, items, idx: original?idx:0, av: Program814.freshAV(), part: 0, mode: 'cue', elapsed: 0, since: 0 };
  }

  function open(root, p, onSave) {
    const area = document.createElement('div');
    area.className = 'pe';
    root.replaceChildren(area);
    let list = p.items.map(r => ({ ...r, actor: r.actor || '' }));
    const selected = p.idx;
    let original = list[selected];
    let removed = null, confirmReset = false;
    const get = key => area.querySelector('[data-pe="' + key + '"]');
    const action = (key, text, title = '', cls = '', disabled = false) =>
      '<button type="button" data-pe-btn="' + key + '" class="' + cls + '"' +
      (title ? ' title="' + title + '" aria-label="' + title + '"' : '') +
      (disabled ? ' disabled' : '') + '>' + text + '</button>';

    area.innerHTML =
      '<p class="pe-hint">130 分钟含换场和调麦。修改序号可移动节目，布景和音视频随节目一起移动。保存后生效。</p>' +
      '<div data-pe="list"></div>' +
      '<div class="pe-bottom">' +
        '<div class="pe-feedback"><span data-pe="msg" role="status"></span>' +
          '<span data-pe="undo" hidden>' + action('undo', '撤销删除') + '</span></div>' +
        '<div class="pe-actions"><strong data-pe="total" aria-live="polite"></strong>' +
          '<input type="file" accept=".json,application/json" data-pe="file" hidden>' +
          action('import', '导入 JSON', '从 JSON 文件替换草稿', 'alt') +
          action('export', '下载 JSON', '下载当前节目单草稿', 'alt') +
          action('save', '保存节目单', '', 'action') +
        '</div>' +
      '</div>';

    function message(text, error = false) {
      get('msg').textContent = text;
      get('msg').classList.toggle('pe-alert', error);
      get('undo').hidden = !removed;
    }

    function clearConfirmation() {
      if (!confirmReset) return;
      confirmReset = false;
      area.querySelector('[data-pe-btn="save"]').textContent = '保存节目单';
      message('');
    }

    function totals() {
      const mins = list.reduce((total, item) => total + (validTime(+item.mins) ? +item.mins : 0), 0);
      const budget = get('budget');
      budget.textContent = mins > 130 ? '超出 ' + (mins - 130) + ' 分钟' : '机动 ' + (130-mins) + ' 分钟';
      budget.classList.toggle('pe-alert', mins > 130);
      get('total').textContent = list.length + ' 项　合计 ' + mins + ' 分钟';
    }

    function rowHtml(r, i) {
      const count = list.length, n = pad(i+1), label = '第' + (i+1) + '项';
      const isCurrent = r === original && p.part === 0;
      return '<div class="pe-row' + (isCurrent ? ' pe-current' : '') + '" data-pe-row="' + i + '">' +
        '<input class="pe-number" data-pe-order type="text" inputmode="numeric" maxlength="3" value="' + n +
        '" title="' + (isCurrent ? '当前节目 · ' : '') + '输入新序号调整顺序" aria-label="' + label + '更改序号">' +
        '<input data-pe-field="name" type="text" required maxlength="40" placeholder="节目名称" ' +
          'aria-label="' + label + '节目名称" value="' + esc(r.name) + '">' +
        '<input data-pe-field="actor" type="text" maxlength="80" placeholder="表演者（可选）" ' +
          'aria-label="' + label + '表演者" value="' + esc(r.actor) + '">' +
        '<label class="pe-mins"><input data-pe-field="mins" type="number" inputmode="decimal" ' +
          'required step="0.5" min="0.5" max="180" aria-label="' + label + '时长（分钟）" value="' +
          esc(r.mins) + '"><span>分</span></label>' +
        '<div class="pe-tools">' +
          action('up', '↑', label + '上移', '', i === 0) + action('down', '↓', label + '下移', '', i === count - 1) +
          action('delete', '×', '删除' + label, 'pe-delete') +
        '</div>' +
        '<label class="pe-assets"><span>布景与素材</span><select data-pe-field="asset" aria-label="'+label+'布景与素材">' +
        '<option value="">通用布景 · 无素材</option>' +
        Program814.acts.map(a=>'<option value="'+a.asset+'"'+(a.asset===Program814.identity(r)?' selected':'')+'>'+esc(a.name)+' · '+a.label+'</option>').join('')+
        '</select></label></div>';
    }

    function draw(focus, selectName = false) {
      get('list').innerHTML = '<section class="pe-group"><div class="pe-heading"><h3>节目顺序</h3>' +
        '<span data-pe="budget"></span>' + action('defaults', '载入正式节目单', '载入十个节目至草稿') + action('add', '＋ 添加节目', '添加节目') + '</div>' +
        (list.length ? list.map(rowHtml).join('') : '<p class="pe-empty">暂无节目，可添加或导入节目单。</p>') +
        '</section>';
      totals();
      if (focus) {
        const el = area.querySelector('[data-pe-row="' + list.indexOf(focus) + '"]');
        el?.scrollIntoView({ block: 'nearest' });
        if (el && selectName) {
          const input = el.querySelector('[data-pe-field="name"]');
          input.focus({ preventScroll: true });
          input.select();
        }
      }
    }

    function validate() {
      if (!list.length) { message('请至少保留一个节目。', true); return false; }
        for (const [i, r] of list.entries()) {
          const field = !r.name.trim() ? 'name' : !validTime(+r.mins) ? 'mins' : '';
          if (!field) continue;
          const input = area.querySelector('[data-pe-row="' + i + '"] [data-pe-field="' + field + '"]');
          message(field === 'name' ? '请填写节目名称。' : '时长需在 0.5 至 180 分钟之间，每半分钟一档。', true);
          input.focus(); input.scrollIntoView({ block: 'center' });
          return false;
        }
      return true;
    }

    function download() {
      const file = JSON.stringify({ items: list.map(publicItem) }, null, 2);
      const url = URL.createObjectURL(new Blob([file], { type: 'application/json;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url; a.download = '814晚会-节目单.json';
      area.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    }

    const loc = target => Number(target.closest('[data-pe-row]')?.dataset.peRow);
    area.addEventListener('input', e => {
      clearConfirmation();
      const field = e.target.dataset.peField;
      if (!field) return;
      const i = loc(e.target);
      list[i][field] = e.target.value;
      if (field === 'mins') totals();
      if (get('msg').classList.contains('pe-alert')) message('');
    });

    area.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target.hasAttribute('data-pe-order')) return;
      e.preventDefault();
      e.target.blur();
    });
    area.addEventListener('change', e => {
      if (!e.target.hasAttribute('data-pe-order')) return;
      const i = loc(e.target);
      const j = Number(e.target.value) - 1;
      if (!Number.isInteger(j) || j < 0 || j >= list.length || i === j) {
        e.target.value = pad(i + 1);
        if (i !== j) message('请输入 1 到 ' + list.length + ' 之间的序号。', true);
        return;
      }
      const [r] = list.splice(i, 1);
      list.splice(j, 0, r);
      draw(r); message('已移至第 ' + (j + 1) + ' 项。');
    });

    get('file').addEventListener('change', async e => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        if (file.size > 524288) throw Error('请选择不超过 512 KB 的 JSON 文件。');
        const fresh = readPrograms(await file.text());
        if (!area.isConnected) return;
        const matches = fresh.filter(r => sameShow(r, p.items[selected]));
        const oldMatches = p.items.filter(r => sameShow(r, p.items[selected]));
        original = matches.length === 1 && oldMatches.length === 1 ? matches[0] : null;
        list = fresh;
        removed = null;
        draw();
        message('已导入 ' + fresh.length + ' 个节目到草稿，保存后生效。');
      } catch (error) { message(error.message || '文件读取失败。', true); }
    });

    area.addEventListener('click', e => {
      const btn = e.target.closest('[data-pe-btn]');
      if (!btn || btn.disabled) return;
      const key = btn.dataset.peBtn;
      if (key !== 'save') clearConfirmation();
      if (key === 'import') return get('file').click();
      if (key === 'save' || key === 'export') {
        if (!validate()) return;
        if (key === 'save') {
          const next = savedState(p, list, original, selected);
          if (next.mode === 'cue' && p.mode !== 'cue' && !confirmReset) {
            confirmReset = true;
            btn.textContent = '确认保存';
            message('当前节目或素材已更换。确认保存将停止计时并报幕：' + next.items[next.idx].name, true);
            return;
          }
          onSave(next);
        } else download();
        return;
      }
      if (key === 'defaults') {
        list=Program814.fresh();original=null;removed=null;
        draw();message('已载入 10 个正式节目。保存后从首场报幕开始。');
        return;
      }
      if (key === 'add') {
        if (list.length >= MAX_ITEMS) return message('节目上限为 ' + MAX_ITEMS + ' 项。', true);
        let no = list.length + 1;
        while (list.some(r => r.name === '节目 ' + pad(no))) no++;
        const added = { asset: '', name: '节目 ' + pad(no), actor: '', mins: 6 };
        list.push(added);
        draw(added, true); message(''); return;
      }
      if (key === 'undo' && removed) {
        if (list.length >= MAX_ITEMS) return message('节目数量已达上限。', true);
        const { r, i } = removed;
        list.splice(i, 0, r);
        removed = null;
        draw(r); message('已恢复删除的节目。'); return;
      }
      const i = loc(btn);
      if (!list[i]) return;
      const r = list[i];
      if (key === 'up' || key === 'down') {
        const j = i + (key === 'up' ? -1 : 1);
        if (list[j]) [list[i], list[j]] = [list[j], list[i]];
      } else if (key === 'delete') {
        removed = { r, i }; list.splice(i, 1);
      }
      draw(key === 'delete' ? null : r);
      const reset = p.part === 0 && !list.includes(original);
      message(reset ? '当前节目已移除，保存后会回到候场。' : key === 'delete' ? '已从草稿删除一项。' : '');
    });
    draw();
  }

  window.ProgramEditor = { open, readPrograms, savedState };
})();
