/* app.js — 共享 UI（頁首/頁腳、markdown 渲染、詳情卡、徽章）＋ 各頁 boot */
const App = (() => {

  /* ── 卷次元數據 ─────────────────────────── */
  const FAMILY = {
    west:   { name: '西', color: '#6c3483' },
    center: { name: '中', color: '#c0392b' },
    north:  { name: '北', color: '#a07d1e' },
    east:   { name: '東', color: '#1e8449' },
    south:  { name: '南', color: '#2e86c1' },
  };
  const BOOKS = {
    '01': { name: '南山經',   fam: 'south',  maps: ['nanshan-overview.svg', 'nanci1-map.svg', 'nanci2-map.svg', 'nanci3-map.svg'] },
    '02': { name: '西山經',   fam: 'west',   maps: ['xishan-overview.svg', 'xici1-map.svg', 'xici2-map.svg', 'xici3-map.svg', 'xici4-map.svg'] },
    '03': { name: '北山經',   fam: 'north',  maps: ['beishan-overview.svg', 'beici1-map.svg', 'beici2-map.svg', 'beici3-map.svg'] },
    '04': { name: '東山經',   fam: 'east',   maps: ['dongshan-overview.svg', 'dongci1-map.svg', 'dongci2-map.svg', 'dongci3-map.svg', 'dongci4-map.svg'] },
    '05': { name: '中山經',   fam: 'center', maps: ['zhongshan-overview.svg', 'wuzang-overview.svg',
            'zhongci1-map.svg', 'zhongci2-map.svg', 'zhongci3-map.svg', 'zhongci4-map.svg', 'zhongci5-map.svg', 'zhongci6-map.svg',
            'zhongci7-map.svg', 'zhongci8-map.svg', 'zhongci9-map.svg', 'zhongci10-map.svg', 'zhongci11-map.svg', 'zhongci12-map.svg'] },
    '06': { name: '海外南經', fam: null, maps: ['book06-map.svg'] },
    '07': { name: '海外西經', fam: null, maps: ['book07-map.svg'] },
    '08': { name: '海外北經', fam: null, maps: ['book08-map.svg'] },
    '09': { name: '海外東經', fam: null, maps: ['book09-map.svg'] },
    '10': { name: '海內南經', fam: null, maps: ['book10-map.svg'] },
    '11': { name: '海內西經', fam: null, maps: ['book11-map.svg'] },
    '12': { name: '海內北經', fam: null, maps: ['book12-map.svg'] },
    '13': { name: '海內東經', fam: null, maps: ['book13-map.svg'] },
    '14': { name: '大荒東經', fam: null, maps: ['book14-map.svg'] },
    '15': { name: '大荒南經', fam: null, maps: ['book15-map.svg'] },
    '16': { name: '大荒西經', fam: null, maps: ['book16-map.svg'] },
    '17': { name: '大荒北經', fam: null, maps: ['book17-map.svg'] },
    '18': { name: '海內經',   fam: null, maps: ['book18-map.svg'] },
  };
  const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三'];
  const SHAN_PREFIX = { '01': '南', '02': '西', '03': '北', '04': '東', '05': '中' };
  function subName(book, sub) {
    if (SHAN_PREFIX[book]) {
      if (book === '05' && sub === 13) return '卷末總結（禹曰）';
      return sub === 1 ? SHAN_PREFIX[book] + '山經之首' : SHAN_PREFIX[book] + '次' + CN[sub] + '經';
    }
    return '全卷';
  }

  const TYPE_NAMES = {
    MTN: '山', WAT: '河流與水域', LND: '地標', POL: '族群與邦國', PER: '人物與神靈',
    CRE: '動物', PLA: '植物', MIN: '礦物與資源', OBJ: '器物', AST: '天象',
    CLIM: '氣象與徵兆', DOC: '文獻',
  };
  const EDGE_NAMES = {
    rises_at: '發源於', flows_into: '流入', connected_to: '相連', adjacent_to: '相鄰',
    located_in: '位於', related_to: '相關', motif_of: '相關的故事母題', produces: '出產',
    inhabits: '棲息於', same_entity_as: '同一事物', invented_by: '始創',
    genealogy: '譜系', worships: '祭祀', anchored_to: '依附於',
    reused_from_shanjing: '沿用山經定位', same_as: '等同',
  };
  const PREDICATE_NAMES = {
    'era.candidate': '對應的現實對象',
    'era.state': '古今狀態對照',
    'era.period': '時代窗口',
    'spatial.coordinates': '地理坐標',
    'associative.symbolism': '象徵與聯想',
    'deductive.utility': '用途推斷',
  };
  const KIND_NAMES = {
    semantic_fit: '古今對應', associative: '聯想', deductive: '推斷', spatial: '空間定位', temporal: '時代限定',
  };
  const ATTR_KEY_NAMES = {
    role: '角色', name: '名稱', fit: '吻合之處', entity_attr: '屬性', station_ref: '路線站點',
    region: '所在區域', kind: '類別', conflicts: '不合之處', unknowns: '仍不清楚', modern_name: '今天的名字',
    period_state: '當時的狀態', present_state: '今天的狀態', evolution_logic: '演變過程',
    disposition: '處理方式', original_kind: '原本的類別', anchor: '定位點', candidate: '候選對象',
    coordinates: '坐標', symbolism: '象徵意義', trigger: '相關原文', reading: '解讀',
    status: '狀態', book: '卷', entry: '段落', components: '組成', historical_scenarios: '歷史情景',
    static_fit: '靜態吻合度', grid_0385: '推算網格', utility: '功用／演繹',
    lon: '經度', lat: '緯度', source: '坐標來源', window_bce: '時代窗口 (BCE)', note: '說明',
  };

  /* ── 工具 ──────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function confBadge(c) {
    switch (c) {
      case 'high': case 'high_within_hypothesis':
        return '<span class="badge good">很可靠</span>';
      case 'medium': case 'medium_high': case 'low_medium':
        return '<span class="badge ok">較可靠</span>';
      case 'low': case 'very_low': case 'framework':
        return '<span class="badge dir">大致方向</span>';
      case 'myth_layer':
        return '<span class="badge myth">神話故事</span>';
      default:
        return '<span class="badge na">還在研究</span>';
    }
  }
  function pointStatusBadge(status) {
    if (status === 'mapped') return '<span class="badge anchor">位置較有把握</span>';
    if (status === 'region') return '<span class="badge region">大致區域</span>';
    return '<span class="badge pending">位置待定</span>';
  }

  /* ── 迷你 markdown 渲染（僅支持本地數據用到的語法）──── */
  function rewriteUrl(url) {
    // 導出數據中的地圖引用指向源倉庫路徑；webapp 內統一落在 maps/
    return url.replace(/^(\.\.\/)*data\/derived\/era\/adaptation\//, 'maps/');
  }
  function mdInline(s) {
    let h = esc(s);
    h = h.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, src) =>
      `<img loading="lazy" src="${esc(rewriteUrl(src))}" alt="${alt}">`);
    h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, url) =>
      `<a href="${esc(rewriteUrl(url))}" target="_blank" rel="noopener">${t}</a>`);
    h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    return h;
  }
  function md(src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n');
    const out = [];
    let i = 0;
    const para = [];
    const flushPara = () => {
      if (para.length) { out.push('<p>' + para.map(mdInline).join('<br>') + '</p>'); para.length = 0; }
    };
    while (i < lines.length) {
      const ln = lines[i];
      if (/^\s*$/.test(ln)) { flushPara(); i++; continue; }
      let m;
      if ((m = ln.match(/^(#{1,6})\s+(.*)/))) {
        flushPara();
        out.push(`<h${m[1].length}>${mdInline(m[2])}</h${m[1].length}>`); i++; continue;
      }
      if (/^---+\s*$/.test(ln)) { flushPara(); out.push('<hr>'); i++; continue;
      }
      if (/^>\s?/.test(ln)) {
        flushPara();
        const q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
        out.push('<blockquote>' + q.map(mdInline).join('<br>') + '</blockquote>'); continue;
      }
      if (/^[-*]\s+/.test(ln)) {
        flushPara();
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^[-*]\s+/, '')); i++; }
        out.push('<ul>' + items.map(t => '<li>' + mdInline(t) + '</li>').join('') + '</ul>'); continue;
      }
      if (/^\d+\.\s+/.test(ln)) {
        flushPara();
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\d+\.\s+/, '')); i++; }
        out.push('<ol>' + items.map(t => '<li>' + mdInline(t) + '</li>').join('') + '</ol>'); continue;
      }
      if (/^\|/.test(ln) && i + 1 < lines.length && /^\|[\s:|-]+\|/.test(lines[i + 1])) {
        flushPara();
        const rows = [ln];
        i += 2;
        while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        const cell = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        const head = cell(rows[0]);
        out.push('<table><thead><tr>' + head.map(c => '<th>' + mdInline(c) + '</th>').join('') + '</tr></thead><tbody>' +
          rows.slice(1).map(r => '<tr>' + cell(r).map(c => '<td>' + mdInline(c) + '</td>').join('') + '</tr>').join('') +
          '</tbody></table>');
        continue;
      }
      para.push(ln); i++;
    }
    flushPara();
    return out.join('\n');
  }

  /* ── 條目詳情卡 ─────────────────────────── */
  function entryCard(e, opts) {
    opts = opts || {};
    const b = BOOKS[e.book] || { name: e.book };
    const mapBtn = (opts.showMapLink !== false && e.id)
      ? ` <a class="card-btn" href="index.html?entry=${encodeURIComponent(e.id)}">在地圖上定位</a>` : '';
    let h = `<h3>${esc(e.title)}</h3>
      <div class="detail-meta"><a href="book.html?book=${e.book}#${esc(e.id)}">出自《${esc(b.name)}》</a>
      <span class="badge review">研究假說 · 尚待覆核</span>${mapBtn}</div>`;
    if (/借名/.test(e.reading_md)) {
      h += `<div class="borrowed-warning">提醒：這一條涉及「借名」問題——後世沿用了同樣的地名，不能拿後來的同名地名反推古書裏的位置。</div>`;
    }
    if (/神話層|神话层/.test(e.reading_md)) {
      h += `<div class="myth-note">這一條屬於神話故事，與地理記錄分開呈現，不做現實定位。</div>`;
    }
    h += `<div class="entry-body">${md(e.reading_md)}</div>`;
    if (e.unresolved && e.unresolved.length) {
      h += `<details class="unresolved"><summary>還沒有答案的 ${e.unresolved.length} 個問題</summary><ul>` +
        e.unresolved.map(u => '<li>' + esc(u) + '</li>').join('') + '</ul></details>';
    }
    return h;
  }
  function fmtCoord(lon, lat) {
    if (lon == null || lat == null) return '';
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(2)}°${ns}, ${Math.abs(lon).toFixed(2)}°${ew}`;
  }

  function haversineKm(lon1, lat1, lon2, lat2) {
    const R = 6371, rad = Math.PI / 180;
    const p1 = lat1 * rad, p2 = lat2 * rad;
    const a = Math.sin((lat2 - lat1) * rad / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((lon2 - lon1) * rad / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function stationHeaderCard(sel, entry, soloSlug) {
    const p = sel.pt, c = sel.chain;
    const idx = typeof sel.idx === 'number' ? sel.idx : c.points.findIndex(x => x.o === p.o);
    const prevPt = idx > 0 ? c.points[idx - 1] : null;
    const nextPt = idx >= 0 && idx < c.points.length - 1 ? c.points[idx + 1] : null;
    const legKm = prevPt ? haversineKm(prevPt.lon, prevPt.lat, p.lon, p.lat) : null;
    const isSolo = soloSlug === c.slug;
    const srcLabel = p.coord_source === 'recalibrated_fit' ? '里程方位重校擬合'
      : p.coord_source === 'semantic_mapping' ? '正式映射站位 (1:1)' : '0.385 網格站位';
    const actions = [];
    if (p.entry) actions.push(`<a class="card-btn" href="book.html?book=${esc(c.book)}#${esc(p.entry)}">在分卷中閱讀</a>`);
    if (p.node) {
      actions.push(`<a class="card-btn" href="entity.html?id=${encodeURIComponent(p.node)}">事物詳情</a>`);
      actions.push(`<a class="card-btn" href="kg.html?id=${encodeURIComponent(p.node)}">關係圖譜</a>`);
    }
    const citeText = `《山海經》${p.entry || ''} ${c.label} #${p.o} ${p.n} → ${p.modern || '待考'}（${fmtCoord(p.lon, p.lat)}）`;
    actions.push(`<button type="button" class="card-btn" data-copy-cite="${esc(citeText)}">複製引用</button>`);
    const roamBar = `<div class="chain-roam-bar" aria-label="沿山經路線漫遊">
      <button type="button" class="roam-btn" data-roam-slug="${esc(c.slug)}" data-roam-idx="${idx - 1}"${prevPt ? '' : ' disabled'}>◀ ${prevPt ? esc(prevPt.n) : '首站'}</button>
      <button type="button" class="roam-btn roam-mid" data-roam-fit="${esc(c.slug)}" title="檢視整條路線">${idx + 1}/${c.points.length} · 全鏈</button>
      <button type="button" class="roam-btn roam-solo${isSolo ? ' on' : ''}" data-roam-solo="${esc(c.slug)}" title="淡化其餘路線，僅突顯本鏈">${isSolo ? '顯示全部' : '僅看本鏈'}</button>
      <button type="button" class="roam-btn" data-roam-slug="${esc(c.slug)}" data-roam-idx="${idx + 1}"${nextPt ? '' : ' disabled'}>${nextPt ? esc(nextPt.n) : '終站'} ▶</button>
    </div>`;
    const stationRows = c.points.map((sp, si) => {
      const kmStr = si > 0 ? `${Math.round(haversineKm(c.points[si - 1].lon, c.points[si - 1].lat, sp.lon, sp.lat))} km` : '起點';
      return `<button type="button" class="chain-list-item${si === idx ? ' active' : ''}" data-roam-slug="${esc(c.slug)}" data-roam-idx="${si}">
        <span class="cl-idx">#${sp.o}</span>
        <span class="cl-name">${esc(sp.n)}</span>
        <span class="cl-km">${kmStr}</span>
      </button>`;
    }).join('');
    let h = `<h3>${esc(p.n)} <small class="muted">（${esc(c.label)} · 第 ${p.o} 站）</small></h3>
      ${roamBar}
      <div class="detail-meta">
        ${confBadge(p.conf)}
        <span class="badge anchor">${esc(srcLabel)}</span>
        <span class="badge review">研究假說 · 尚待覆核</span>
      </div>
      <div class="mapping-summary">
        ${p.modern ? `<div><b>現代映射：</b>${esc(p.modern)}</div>` : ''}
        <div><b>坐標：</b><span class="mono">${esc(fmtCoord(p.lon, p.lat))}</span>` +
          (legKm !== null ? ` <span class="muted">（距上站約 ${Math.round(legKm)} km）</span>` : '') +
          (Math.hypot(p.lon - p.grid_lon, p.lat - p.grid_lat) > 0.6
            ? `<div class="muted" style="font-size:12px">0.385 網格參照：${esc(fmtCoord(p.grid_lon, p.grid_lat))}</div>` : '') +
        `</div>
      </div>
      <details class="chain-list-box">
        <summary>本鏈全部 ${c.points.length} 站導覽（點選快速定位）</summary>
        <div class="chain-list-scroll">${stationRows}</div>
      </details>
      <div class="card-actions">${actions.join('')}</div>`;
    if (entry) h += entryCardBody(entry);
    else h += `<p class="muted">本站在原典中對應條目 ${esc(p.entry || '（無）')}。</p>`;
    return h;
  }

  function pointCard(p, entry) {
    const actions = [];
    if (p.entry && p.book) actions.push(`<a class="card-btn" href="book.html?book=${esc(p.book)}#${esc(p.entry)}">在分卷中閱讀</a>`);
    if (p.node) {
      actions.push(`<a class="card-btn" href="entity.html?id=${encodeURIComponent(p.node)}">事物詳情</a>`);
      actions.push(`<a class="card-btn" href="kg.html?id=${encodeURIComponent(p.node)}">關係圖譜</a>`);
    }
    const citeText = `《山海經》${p.entry || ''} ${p.name} → ${p.modern || p.note || ''}（${fmtCoord(p.lon, p.lat)}）`;
    actions.push(`<button type="button" class="card-btn" data-copy-cite="${esc(citeText)}">複製引用</button>`);
    let h = `<h3>${esc(p.name)}</h3>
      <div class="detail-meta">
        ${pointStatusBadge(p.status)}
        ${p.conf ? confBadge(p.conf) : ''}
        <span class="badge review">研究假說 · 尚待覆核</span>
      </div>
      <div class="mapping-summary">
        ${p.modern ? `<div><b>現代映射：</b>${esc(p.modern)}</div>` : ''}
        <div><b>坐標：</b><span class="mono">${esc(fmtCoord(p.lon, p.lat))}</span></div>
      </div>
      <div class="card-actions">${actions.join('')}</div>`;
    if (entry) return h + entryCardBody(entry);
    h += `<p>${esc(p.note || '')}</p><p class="muted">上方標籤表示把握程度，「位置待定」「大致區域」均為初步推測。</p>`;
    return h;
  }
  function entryCardBody(e) {
    // 供 stationHeaderCard / pointCard 複用：去掉重複標題與地圖按鈕
    const div = document.createElement('div');
    div.innerHTML = entryCard(e, { showMapLink: false });
    const h3 = div.querySelector('h3');
    if (h3) h3.remove();
    const meta = div.querySelector('.detail-meta');
    if (meta) meta.remove();
    return div.innerHTML;
  }

  /* ── 詳情側欄（無障礙：Escape 關閉 + 焦點恢復）──────────────────────────── */
  let cardEl = null;
  let lastFocusEl = null;
  function openDetail(html) {
    lastFocusEl = document.activeElement;
    if (!cardEl) {
      cardEl = document.createElement('aside');
      cardEl.className = 'detail-card';
      cardEl.setAttribute('role', 'dialog');
      cardEl.setAttribute('aria-modal', 'false');
      cardEl.setAttribute('aria-label', '詳情說明');
      cardEl.setAttribute('tabindex', '-1');
      cardEl.hidden = true;
      document.body.appendChild(cardEl);
      document.addEventListener('keydown', ev => {
        if (ev.key === 'Escape' && cardEl && !cardEl.hidden) closeDetail();
      });
    }
    cardEl.innerHTML = '<button type="button" class="detail-close" aria-label="關閉詳情">關閉 ✕</button>' + html;
    const closeBtn = cardEl.querySelector('.detail-close');
    closeBtn.onclick = closeDetail;
    cardEl.querySelectorAll('[data-copy-cite]').forEach(btn => {
      btn.addEventListener('click', () => {
        const txt = btn.dataset.copyCite;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => {
            btn.textContent = '已複製 ✓';
            setTimeout(() => { btn.textContent = '複製引用'; }, 1600);
          }).catch(() => {});
        }
      });
    });
    cardEl.hidden = false;
    cardEl.scrollTop = 0;
    requestAnimationFrame(() => {
      cardEl.classList.add('open');
      cardEl.focus({ preventScroll: true });
    });
  }
  function closeDetail() {
    if (!cardEl) return;
    cardEl.classList.remove('open');
    cardEl.hidden = true;
    if (lastFocusEl && typeof lastFocusEl.focus === 'function') {
      try { lastFocusEl.focus(); } catch {}
    }
  }

  /* ── lightbox（原生 <dialog> 無障礙模態）──────────────────────────── */
  function lightbox(src, alt) {
    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox-dialog';
    dlg.setAttribute('aria-label', alt || '大圖預覽');
    dlg.setAttribute('closedby', 'any');
    dlg.innerHTML = `<button type="button" class="lb-close" aria-label="關閉預覽">關閉 ✕</button>
      <img src="${esc(src)}" alt="${esc(alt || '')}">
      <div class="cap">${esc(alt || '')}</div>`;
    dlg.querySelector('.lb-close').onclick = () => dlg.close();
    // 兼容尚未實作 closedby="any" 的瀏覽器：點擊背景區關閉
    dlg.addEventListener('click', ev => {
      if (ev.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', () => dlg.remove());
    document.body.appendChild(dlg);
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }
  document.addEventListener('click', e => {
    if (e.target.matches && e.target.matches('.entry-body img, .book-maps img')) {
      lightbox(e.target.getAttribute('src'), e.target.getAttribute('alt'));
    }
  });

  /* ── 頁首頁腳 ──────────────────────────── */
  function chrome(active) {
    const nav = [
      ['index.html', '世界地圖'], ['book.html', '分卷閱讀'], ['entities.html', '收錄的事物'],
      ['kg.html', '關係圖譜'], ['timelapse.html', '時光地圖'],
      ['adjudications.html', '研究檔案'], ['about.html', '關於本站'],
    ];
    const header = document.querySelector('.site-header');
    if (header) {
      header.innerHTML =
        `<div class="site-title"><a href="index.html">山海經現實映射</a><span class="sub">約三四千年前的世界，對照到今天</span></div>
         <nav class="site-nav" aria-label="主導覽">` +
        nav.map(([h, t]) => `<a href="${h}"${h === active ? ' class="active" aria-current="page"' : ''}>${t}</a>`).join('') + '</nav>';
    }
    const footer = document.querySelector('.site-footer');
    if (footer) {
      footer.innerHTML =
        `<div class="honesty">本站所有古今對應都是研究中的假說，不是定論；對照的年代大約在距今六千年到三千年之間</div>
         <div>《山海經》古今對照研究 · 純靜態離線站 · 無賬號無追蹤 · <a href="review.html">覆核工具（研究者用）</a></div>`;
    }
  }

  return {
    BOOKS, FAMILY, TYPE_NAMES, EDGE_NAMES, ATTR_KEY_NAMES, PREDICATE_NAMES, KIND_NAMES, CN,
    esc, md, mdInline, confBadge, pointStatusBadge, fmtCoord,
    entryCard, stationHeaderCard, pointCard, openDetail, closeDetail, chrome, subName, lightbox,
  };
})();

/* ═══════════════ 頁面 boot ═══════════════ */

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  App.chrome(page === 'index' ? 'index.html'
    : page === 'book' ? 'book.html'
    : page === 'entities' || page === 'entity' ? 'entities.html'
    : page === 'kg' ? 'kg.html'
    : page === 'timelapse' ? 'timelapse.html'
    : page === 'adjudications' ? 'adjudications.html'
    : page === 'review' ? 'review.html'
    : page === 'about' ? 'about.html' : '');
  if (page === 'index') bootIndex();
  else if (page === 'book') bootBook();
  else if (page === 'entities') bootEntities();
  else if (page === 'entity') bootEntity();
  else if (page === 'kg') bootKg();
  else if (page === 'timelapse') bootTimelapse();
  else if (page === 'review') bootReview();
  else if (page === 'adjudications') bootAdjudications();
  else if (page === 'about') bootAbout();
});

/* ── 首頁：世界地圖 ─────────────────────── */
async function bootIndex() {
  const container = document.getElementById('map');
  const loading = document.createElement('div');
  loading.className = 'map-loading';
  loading.textContent = '地圖資料載入中…';
  container.appendChild(loading);

  // 首次訪客引導條（看過就不再顯示）
  const hint = document.getElementById('map-hint');
  if (hint) {
    try { if (localStorage.getItem('shj-hint-seen')) hint.hidden = true; } catch {}
    hint.addEventListener('click', () => {
      hint.hidden = true;
      try { localStorage.setItem('shj-hint-seen', '1'); } catch {}
    });
  }

  const entriesReady = Store.entries().then(list => Object.fromEntries(list.map(e => [e.id, e])))
    .catch(err => { console.error(err); return {}; });
  let byId = {};
  entriesReady.then(m => { byId = m; });

  let mapRef = null;
  let lastSel = null;
  async function onSelect(sel) {
    lastSel = sel;
    if (!Object.keys(byId).length) byId = await entriesReady;
    if (sel.kind === 'station') {
      const e = sel.pt.entry ? byId[sel.pt.entry] : null;
      App.openDetail(App.stationHeaderCard(sel, e, mapRef ? mapRef.getSoloChain() : ''));
    } else {
      const p = sel.pt;
      const e = p.entry ? byId[p.entry] : null;
      App.openDetail(App.pointCard(p, e));
    }
  }

  // 移動端圖層／圖例折疊按鈕
  document.querySelectorAll('[data-toggle-panel]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.togglePanel;
      const panel = document.getElementById(targetId);
      if (!panel) return;
      const open = !panel.classList.contains('mobile-open');
      document.querySelectorAll('.layer-panel, .map-legend').forEach(p => p.classList.remove('mobile-open'));
      document.querySelectorAll('[data-toggle-panel]').forEach(b => b.setAttribute('aria-expanded', 'false'));
      if (open) {
        panel.classList.add('mobile-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  try {
    const map = await SHJMap.create(container, { onSelect });
    mapRef = map;
    loading.remove();
    const subchainRow = document.getElementById('subchain-row');
    const SLUG_PRE = { nanci: '南', xici: '西', beici: '北', dongci: '東', zhongci: '中' };
    const CN_N = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
    function renderSubchainRow(book) {
      if (!subchainRow) return;
      if (!book) { subchainRow.hidden = true; subchainRow.innerHTML = ''; return; }
      const list = map.chains.filter(c => c.book === book);
      const cur = map.getSoloChain();
      subchainRow.innerHTML = `<button type="button" class="lp-pill lp-sub-pill${!cur ? ' on' : ''}" data-solo-slug="">全部(${list.length})</button>` +
        list.map(c => {
          const m = (c.slug || '').match(/^([a-z]+)(\d+)$/);
          const tag = m && SLUG_PRE[m[1]] ? SLUG_PRE[m[1]] + (CN_N[+m[2]] || m[2]) : c.label;
          return `<button type="button" class="lp-pill lp-sub-pill${cur === c.slug ? ' on' : ''}" data-solo-slug="${App.esc(c.slug)}" style="--c:${c.color}" title="${App.esc(c.label)}（${c.points.length}站）">${App.esc(tag)}</button>`;
        }).join('');
      subchainRow.hidden = false;
      subchainRow.querySelectorAll('[data-solo-slug]').forEach(b => {
        b.addEventListener('click', () => {
          const slug = b.dataset.soloSlug;
          map.setSoloChain(slug, true);
          subchainRow.querySelectorAll('[data-solo-slug]').forEach(x => x.classList.toggle('on', x === b));
          if (!slug) map.setBookFilter(book);
        });
      });
    }
    document.querySelectorAll('[data-layer]').forEach(cb => {
      cb.addEventListener('change', () => map.setLayer(cb.dataset.layer, cb.checked));
    });
    const resetBtn = document.getElementById('map-reset');
    if (resetBtn) resetBtn.onclick = () => {
      document.querySelectorAll('[data-book-filter]').forEach(b => b.classList.toggle('on', b.dataset.bookFilter === ''));
      const pf = document.getElementById('point-status-filter');
      if (pf) pf.value = 'all';
      map.setBookFilter('');
      renderSubchainRow('');
      map.setPointStatusFilter('all');
      map.reset();
      App.closeDetail();
    };

    // 五經路線篩選按鈕
    document.querySelectorAll('[data-book-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bk = btn.dataset.bookFilter;
        document.querySelectorAll('[data-book-filter]').forEach(b => b.classList.toggle('on', b === btn));
        map.setBookFilter(bk);
        renderSubchainRow(bk);
        if (!bk) map.reset();
      });
    });

    // 框架地點把握程度篩選
    const ptStatusSel = document.getElementById('point-status-filter');
    if (ptStatusSel) {
      ptStatusSel.addEventListener('change', () => map.setPointStatusFilter(ptStatusSel.value));
    }

    // 沿山經路線漫遊（詳情卡內「上一站／全鏈／僅看本鏈／下一站」委派監聽）
    document.addEventListener('click', ev => {
      const roamBtn = ev.target.closest && ev.target.closest('[data-roam-slug]');
      if (roamBtn && !roamBtn.disabled) {
        map.focusStation(roamBtn.dataset.roamSlug, parseInt(roamBtn.dataset.roamIdx, 10), true);
        return;
      }
      const soloBtn = ev.target.closest && ev.target.closest('[data-roam-solo]');
      if (soloBtn) {
        const slug = soloBtn.dataset.roamSolo;
        const nextSolo = map.getSoloChain() === slug ? '' : slug;
        map.setSoloChain(nextSolo, !!nextSolo);
        if (subchainRow && !subchainRow.hidden) {
          subchainRow.querySelectorAll('[data-solo-slug]').forEach(x => x.classList.toggle('on', x.dataset.soloSlug === nextSolo));
        }
        if (lastSel && lastSel.kind === 'station') onSelect(lastSel);
        return;
      }
      const fitBtn = ev.target.closest && ev.target.closest('[data-roam-fit]');
      if (fitBtn) {
        map.focusChain(fitBtn.dataset.roamFit);
      }
    });

    // 地圖即時搜尋與鍵盤 ↑↓ 選取（448 山站 + 402 框架地點 + 26 條路線）
    const searchInput = document.getElementById('map-search');
    const searchResults = document.getElementById('map-search-results');
    if (searchInput && searchResults) {
      let timer = 0, curHits = [], activeIdx = -1;
      function syncActive() {
        const btns = [...searchResults.querySelectorAll('.ms-item')];
        btns.forEach((b, i) => b.classList.toggle('active', i === activeIdx));
        if (btns[activeIdx]) btns[activeIdx].scrollIntoView({ block: 'nearest' });
      }
      const renderHits = () => {
        const q = searchInput.value.trim();
        activeIdx = -1;
        if (!q) { curHits = []; searchResults.hidden = true; searchResults.innerHTML = ''; return; }
        curHits = map.search(q, 12);
        if (!curHits.length) {
          searchResults.innerHTML = '<div class="ms-empty">找不到符合的山名、地點或條目</div>';
          searchResults.hidden = false;
          return;
        }
        searchResults.innerHTML = curHits.map((it, idx) =>
          `<button type="button" class="ms-item" data-idx="${idx}">
            <span class="ms-name">${App.esc(it.label)}</span>
            ${it.sub ? `<span class="ms-sub">${App.esc(it.sub).slice(0, 48)}</span>` : ''}
          </button>`
        ).join('');
        searchResults.hidden = false;
        searchResults.querySelectorAll('.ms-item').forEach(b => {
          b.addEventListener('click', () => {
            const it = curHits[+b.dataset.idx];
            map.focusItem(it, true);
            searchResults.hidden = true;
          });
        });
      };
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(renderHits, 120);
      });
      searchInput.addEventListener('keydown', ev => {
        if (ev.key === 'Escape') { searchResults.hidden = true; searchInput.blur(); return; }
        if (ev.key === 'ArrowDown' && curHits.length) {
          ev.preventDefault();
          activeIdx = (activeIdx + 1) % curHits.length;
          syncActive();
        } else if (ev.key === 'ArrowUp' && curHits.length) {
          ev.preventDefault();
          activeIdx = (activeIdx - 1 + curHits.length) % curHits.length;
          syncActive();
        } else if (ev.key === 'Enter' && curHits.length) {
          ev.preventDefault();
          ev.stopPropagation();
          const idx = activeIdx >= 0 ? activeIdx : 0;
          const it = curHits[idx];
          if (it) {
            searchResults.hidden = true;
            map.focusItem(it, true);
          }
        }
      });
      document.addEventListener('click', ev => {
        if (!ev.target.closest('.map-search-wrap')) searchResults.hidden = true;
      });
    }

    // URL 深鏈定位：?entry=SHJ-... / ?chain=nanci2 / ?lon=&lat=&z=
    const qs = new URLSearchParams(location.search);
    if (qs.get('entry')) {
      await entriesReady;
      map.focusEntry(qs.get('entry'), true);
    } else if (qs.get('chain')) {
      map.focusChain(qs.get('chain'));
    } else if (qs.get('lon') && qs.get('lat')) {
      map.focusCoords(parseFloat(qs.get('lon')), parseFloat(qs.get('lat')), parseFloat(qs.get('z')) || 5.5);
    }
  } catch (err) {
    loading.textContent = '地圖載入失敗：' + err.message;
  }
}

/* ── 時光地圖：古今變遷 ─────────────────── */
async function bootTimelapse() {
  const container = document.getElementById('map');
  const loading = document.createElement('div');
  loading.className = 'map-loading';
  loading.textContent = '地圖資料載入中…';
  container.appendChild(loading);

  const slider = document.getElementById('tl-slider');
  const ticks = document.getElementById('tl-ticks');
  const desc = document.getElementById('tl-desc');

  function entryLink(entryId) {
    const m = String(entryId || '').match(/SHJ-(\d{2})-\d+-\d{3}/);
    if (!m) return '';
    const b = App.BOOKS[m[1]];
    if (!b) return '';
    return `<a href="book.html?book=${m[1]}#${App.esc(m[0])}">出自《${App.esc(b.name)}》</a>`;
  }

  function onSelect(sel) {
    if (sel.kind === 'water') {
      const f = sel.f;
      const PERIOD_STATE = {
        water: '仍是水體', marsh: '已縮成沼澤', shrunk: '大幅縮小但還在', gone: '今天已消失',
      };
      const rows = ['wet', 'book', 'now'].map(pid => {
        const p = { wet: '濕潤期', book: '成書時代', now: '今天' }[pid];
        const sh = f.shapes[pid] || {};
        return `<tr><td>${p}</td><td>${PERIOD_STATE[sh.state || 'water']}</td></tr>`;
      }).join('');
      App.openDetail(`<h3>${App.esc(f.name)}</h3>
        <div class="detail-meta">${entryLink(f.entry)}
        <span class="badge review">研究假說 · 尚待覆核</span></div>
        <p><strong>對應：</strong>${App.esc(f.reading)}</p>
        <table class="attr-table"><thead><tr><th>時期</th><th>狀態</th></tr></thead><tbody>${rows}</tbody></table>
        <p>${App.esc(f.note)}</p>`);
    } else {
      const s = sel.s;
      const nowTxt = s.now ? '今天仍有殘存（橙色範圍）' : '今天已在當地徹底消失';
      App.openDetail(`<h3>${App.esc(s.name)}</h3>
        <div class="detail-meta">${entryLink(s.entry)}
        <span class="badge review">研究假說 · 尚待覆核</span></div>
        <p><strong>分布變化：</strong>${nowTxt}</p>
        <p>${App.esc(s.note)}</p>`);
    }
  }

  let tlData = null;
  function showPeriod(id) {
    if (!tlData) return;
    const p = tlData.periods.find(x => x.id === id);
    if (p) desc.innerHTML = `<strong>${App.esc(p.label)}</strong>（${App.esc(p.span)}）——${App.esc(p.desc)}`;
    slider.value = tlData.periods.findIndex(x => x.id === id);
    ticks.querySelectorAll('.tl-tick').forEach(tk =>
      tk.classList.toggle('on', tlData.periods[+tk.dataset.i].id === id));
  }

  try {
    tlData = await Store.timelapse();
    const map = await SHJTimelapse.create(container, { onSelect, onPeriod: showPeriod });
    loading.remove();

    const playBtn = document.getElementById('tl-play');
    let playTimer = 0;
    function stopPlay() {
      if (playTimer) { clearInterval(playTimer); playTimer = 0; }
      if (playBtn) { playBtn.textContent = '▶ 自動播放'; playBtn.setAttribute('aria-pressed', 'false'); }
    }
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (playTimer) { stopPlay(); return; }
        playBtn.textContent = '⏸ 暫停播放';
        playBtn.setAttribute('aria-pressed', 'true');
        playTimer = setInterval(() => {
          const curIdx = tlData.periods.findIndex(x => x.id === map.period);
          const nextIdx = (curIdx + 1) % tlData.periods.length;
          map.setPeriod(tlData.periods[nextIdx].id);
        }, 2800);
      });
    }

    ticks.innerHTML = tlData.periods.map((p, i) =>
      `<span class="tl-tick" data-i="${i}">${App.esc(p.label)}</span>`).join('');
    ticks.querySelectorAll('.tl-tick').forEach(tk => {
      tk.addEventListener('click', () => { stopPlay(); map.setPeriod(tlData.periods[+tk.dataset.i].id); });
    });
    slider.addEventListener('input', () => { stopPlay(); map.setPeriod(tlData.periods[+slider.value].id); });

    document.querySelectorAll('[data-layer]').forEach(cb => {
      cb.addEventListener('change', () => map.setLayer(cb.dataset.layer, cb.checked));
    });
    const resetBtn = document.getElementById('map-reset');
    if (resetBtn) resetBtn.onclick = () => map.reset();
    document.querySelectorAll('[data-toggle-panel]').forEach(btn => {
      btn.addEventListener('click', () => {
        const panel = document.getElementById(btn.dataset.togglePanel);
        if (!panel) return;
        const open = !panel.classList.contains('mobile-open');
        document.querySelectorAll('.layer-panel, .map-legend').forEach(p => p.classList.remove('mobile-open'));
        document.querySelectorAll('[data-toggle-panel]').forEach(b => b.setAttribute('aria-expanded', 'false'));
        if (open) { panel.classList.add('mobile-open'); btn.setAttribute('aria-expanded', 'true'); }
      });
    });
    showPeriod('book'); // 首期說明（onPeriod 建構期觸發時 tlData 尚未就緒，此處補一次）
  } catch (err) {
    loading.textContent = '地圖載入失敗：' + err.message;
  }
}

/* ── 卷頁 ──────────────────────────────── */
async function bootBook() {
  const main = document.getElementById('book-main');
  const q = new URLSearchParams(location.search);
  const bookNo = q.get('book');
  let entries;
  try { entries = await Store.entries(); }
  catch (err) { main.innerHTML = `<p class="notice">資料載入失敗：${App.esc(err.message)}</p>`; return; }

  if (!bookNo) { // 18 卷目錄
    const counts = {};
    entries.forEach(e => { counts[e.book] = (counts[e.book] || 0) + 1; });
    main.innerHTML = '<h1>分卷閱讀（共 18 卷）</h1><div class="book-grid">' +
      Object.keys(App.BOOKS).sort().map(no => {
        const b = App.BOOKS[no];
        const color = b.fam ? App.FAMILY[b.fam].color : '#7d6608';
        return `<div class="book-tile" style="border-top-color:${color}">
          <h3><a href="book.html?book=${no}">卷${no} · ${b.name}</a></h3>
          <div class="cnt">${counts[no] || 0} 段 · ${b.fam ? '「五藏山經」' : '海經與大荒經'}</div>
        </div>`;
      }).join('') + '</div>';
    return;
  }

  const b = App.BOOKS[bookNo];
  if (!b) { main.innerHTML = '<p class="notice">沒有這一卷。</p>'; return; }
  const list = entries.filter(e => e.book === bookNo);
  const subs = {};
  list.forEach(e => {
    const s = +e.id.split('-')[2];
    (subs[s] = subs[s] || []).push(e);
  });

  let h = `<h1>卷${bookNo} · ${b.name}</h1>
    <p class="muted">本卷共 ${list.length} 段 · <span class="badge review">以下古今對應均為研究假說</span></p>`;

  // 卷導覽：子經/分組概覽
  h += '<h2 class="sub-head">本卷分段</h2><ul>' +
    Object.keys(subs).sort((a, b) => a - b).map(s =>
      `<li><strong>${App.subName(bookNo, +s)}</strong>（${subs[s].length} 段）——第一段：${App.esc(subs[s][0].title)}</li>`
    ).join('') + '</ul>';

  // 本卷地圖（多張時以單列可捲動分頁切換，避免卷五 14 張圖縱向堆疊淹沒正文）
  function mapTabLabel(fn) {
    if (fn === 'wuzang-overview.svg') return '五藏山經總覽';
    if (fn.endsWith('-overview.svg')) return b.name + '總覽';
    const m = fn.match(/^(?:nan|xi|bei|dong|zhong)ci(\d+)-map\.svg$/);
    if (m) return App.subName(bookNo, +m[1]);
    return b.name + '地圖';
  }
  if (b.maps && b.maps.length === 1) {
    h += `<h2 class="sub-head">本卷地圖</h2><div class="book-maps">
      <img loading="lazy" src="maps/${b.maps[0]}" alt="${b.name} 地圖 ${b.maps[0]}"></div>`;
  } else if (b.maps && b.maps.length > 1) {
    h += `<h2 class="sub-head">本卷地圖（共 ${b.maps.length} 張，可切換檢視 · 點圖放大）</h2>
      <div class="map-tabs-wrap">
        <div class="map-tablist" role="tablist" aria-label="${b.name}地圖分頁">` +
        b.maps.map((m, idx) =>
          `<button type="button" role="tab" id="mtab-${idx}" aria-selected="${idx === 0 ? 'true' : 'false'}" data-map-idx="${idx}">${App.esc(mapTabLabel(m))}</button>`
        ).join('') +
        `</div>` +
        b.maps.map((m, idx) =>
          `<div class="book-maps" role="tabpanel" aria-labelledby="mtab-${idx}"${idx === 0 ? '' : ' hidden'}>
            <img loading="lazy" src="maps/${m}" alt="${b.name} — ${App.esc(mapTabLabel(m))}">
          </div>`
        ).join('') +
      `</div>`;
  }

  // 條目列表
  h += '<h2 class="sub-head">逐段閱讀</h2>';
  for (const s of Object.keys(subs).sort((x, y) => x - y)) {
    if (Object.keys(subs).length > 1) h += `<h3>${App.subName(bookNo, +s)}</h3>`;
    h += '<ul class="entry-list">' + subs[s].map((e, i) => `
      <li id="${App.esc(e.id)}">
        <div class="entry-row" role="button" aria-expanded="false" data-eid="${App.esc(e.id)}" tabindex="0">
          <span class="eid">第${i + 1}段</span>
          <span>${App.esc(e.title)}</span>
          ${e.unresolved.length ? `<span class="cnt-badge">存疑 ${e.unresolved.length}</span>` : ''}
        </div>
        <div class="entry-detail" hidden></div>
      </li>`).join('') + '</ul>';
  }
  main.innerHTML = h;

  // 綁定地圖分頁切換（含鍵盤左右方向鍵）
  const mapTabs = [...main.querySelectorAll('.map-tablist [role="tab"]')];
  const mapPanels = [...main.querySelectorAll('.map-tabs-wrap [role="tabpanel"]')];
  function selectMapTab(idx) {
    mapTabs.forEach((t, i) => t.setAttribute('aria-selected', i === idx ? 'true' : 'false'));
    mapPanels.forEach((p, i) => { p.hidden = i !== idx; });
    if (mapTabs[idx]) mapTabs[idx].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  mapTabs.forEach((t, i) => {
    t.addEventListener('click', () => selectMapTab(i));
    t.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); const n = (i + 1) % mapTabs.length; selectMapTab(n); mapTabs[n].focus(); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); const n = (i - 1 + mapTabs.length) % mapTabs.length; selectMapTab(n); mapTabs[n].focus(); }
    });
  });

  const byId = Object.fromEntries(list.map(e => [e.id, e]));
  function toggle(row, open) {
    const li = row.closest('li');
    const det = li.querySelector('.entry-detail');
    const willOpen = open !== undefined ? open : det.hidden;
    if (willOpen && det.hidden) {
      det.innerHTML = App.entryCard(byId[row.dataset.eid]);
      det.hidden = false;
      row.setAttribute('aria-expanded', 'true');
      if (open !== undefined) li.scrollIntoView({ block: 'start', behavior: 'smooth' });
    } else if (!willOpen) {
      det.hidden = true;
      row.setAttribute('aria-expanded', 'false');
    }
  }
  main.querySelectorAll('.entry-row').forEach(row => {
    row.addEventListener('click', () => toggle(row));
    row.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(row); } });
  });
  // hash 定位
  if (location.hash) {
    const id = location.hash.slice(1);
    const row = main.querySelector(`[data-eid="${CSS.escape(id)}"]`);
    if (row) toggle(row, true);
  }
  // ←→ 同卷上/下條目
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const rows = [...main.querySelectorAll('.entry-row')];
    const cur = rows.findIndex(r => !r.closest('li').querySelector('.entry-detail').hidden);
    const next = ev.key === 'ArrowRight' ? (cur < 0 ? 0 : Math.min(cur + 1, rows.length - 1))
                                         : (cur < 0 ? 0 : Math.max(cur - 1, 0));
    toggle(rows[next], true);
  });
}

/* ── 收錄的事物（改用輕量 graph-index.json + 140ms 防抖搜尋）── */
async function bootEntities() {
  const main = document.getElementById('entities-main');
  main.innerHTML = '<p class="notice">正在載入事物索引…</p>';
  let nodes, manifest;
  try {
    [nodes, manifest] = await Promise.all([Store.graphIndex(), Store.manifest()]);
  } catch (err) { main.innerHTML = `<p class="notice">載入失敗：${App.esc(err.message)}</p>`; return; }

  const counts = {};
  nodes.forEach(n => { counts[n.type] = (counts[n.type] || 0) + 1; });

  function entrySource(entryId) {
    const parts = String(entryId || '').split('-');
    const b = App.BOOKS[parts[1]];
    return b ? `《${b.name}》` : entryId;
  }

  const state = { type: null, q: '', mode: 'list' };
  const edgeCnt = (manifest && manifest.graph && manifest.graph.edges) || 0;

  main.innerHTML = `
    <h1>收錄的事物</h1>
    <p class="muted">《山海經》裏提到的山、河、動植物、礦物、族群等，共 ${nodes.length.toLocaleString()} 項，另有 ${edgeCnt.toLocaleString()} 條相互關聯。每一項都標了我們認為它對應到今天什麼，以及有多大把握——全部還在研究之中。</p>
    <div class="entities-layout">
      <div>
        <div class="type-tree">
          <strong>按類別瀏覽</strong>
          <ul>
            <li><button type="button" data-type="">全部（${nodes.length}）</button></li>
            ${Object.keys(App.TYPE_NAMES).filter(t => counts[t]).map(t =>
              `<li><button type="button" data-type="${t}">${App.TYPE_NAMES[t]}（${counts[t]}）</button></li>`).join('')}
          </ul>
          <strong>瀏覽方式</strong>
          <ul>
            <li><button type="button" data-mode="list">逐條列出</button></li>
            <li><button type="button" data-mode="agg">同名事物歸併</button></li>
          </ul>
        </div>
      </div>
      <div>
        <input id="entity-search" class="search-box" type="search"
          placeholder="搜尋名稱或說明（按 / 快速聚焦）——試試「赤水」「九尾狐」「鹽池」「極光」">
        <div id="entity-results"></div>
      </div>
    </div>`;

  const results = document.getElementById('entity-results');
  const search = document.getElementById('entity-search');

  function match(n) {
    if (state.type && n.type !== state.type) return false;
    if (!state.q) return true;
    return (n.q || '').includes(state.q);
  }

  function rowHtml(n) {
    const bk = String(n.entry || '').split('-')[1] || '';
    const mapHref = n.coords
      ? `index.html?lon=${n.coords[0]}&lat=${n.coords[1]}&z=6`
      : (n.entry ? `index.html?entry=${encodeURIComponent(n.entry)}` : '');
    return `<div class="entity-row">
      <a class="nm" href="entity.html?id=${encodeURIComponent(n.id)}">${App.esc(n.name)}</a>
      <span class="badge">${App.TYPE_NAMES[n.type] || n.type}</span>
      ${App.confBadge(n.conf)}
      <span class="rd">${App.esc(n.reading || '').slice(0, 90)}</span>
      ${mapHref && n.coords ? `<a class="muted" href="${mapHref}" title="在地圖上定位">定位</a>` : ''}
      ${bk ? `<a href="book.html?book=${bk}#${App.esc(n.entry)}">${App.esc(entrySource(n.entry))}</a>` : ''}
    </div>`;
  }

  function render() {
    if (state.mode === 'agg') { renderAgg(); return; }
    const hits = nodes.filter(match);
    const cap = 300;
    results.innerHTML =
      `<p class="muted">共 ${hits.length} 項${hits.length > cap ? `（只顯示前 ${cap} 項，請用搜尋縮小範圍）` : ''}</p>` +
      hits.slice(0, cap).map(rowHtml).join('');
  }

  function renderAgg() {
    const groups = {};
    nodes.filter(match).forEach(n => { (groups[n.name] = groups[n.name] || []).push(n); });
    const multi = Object.entries(groups).filter(([, v]) => v.length > 1)
      .sort((a, b) => b[1].length - a[1].length);
    results.innerHTML =
      `<p class="muted">書中同樣的名字，在不同地方可能指不同的事物。這裏把同名的 ${multi.length} 組歸在一起，方便對照。</p>` +
      multi.slice(0, 120).map(([name, inst]) => `
        <div class="agg-block"><h3>${App.esc(name)}（共 ${inst.length} 處）</h3>` +
        inst.map(n => `<div class="entity-row">
          <a class="nm" href="entity.html?id=${encodeURIComponent(n.id)}">${App.esc(entrySource(n.entry))}</a>
          <span class="badge">${App.TYPE_NAMES[n.type] || n.type}</span>
          ${App.confBadge(n.conf)}
          <span class="rd">${App.esc(n.reading || '').slice(0, 80)}</span>
        </div>`).join('') + '</div>').join('');
  }

  main.querySelectorAll('[data-type]').forEach(btn => btn.addEventListener('click', () => {
    state.type = btn.dataset.type || null;
    main.querySelectorAll('[data-type]').forEach(x => x.classList.toggle('active', x === btn));
    render();
  }));
  main.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => {
    state.mode = btn.dataset.mode;
    main.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('active', x === btn));
    render();
  }));
  let deb = 0;
  search.addEventListener('input', () => {
    clearTimeout(deb);
    deb = setTimeout(() => { state.q = search.value.trim().toLowerCase(); render(); }, 140);
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      ev.preventDefault(); search.focus();
    }
  });
  main.querySelector('[data-type=""]').classList.add('active');
  main.querySelector('[data-mode="list"]').classList.add('active');
  render();
}

/* ── 事物詳情 ───────────────────────────── */
/* ── 覆核工具（研究者用：含發起人高優先待審核心清單）─────────────────── */
async function bootReview() {
  const main = document.getElementById('review-main');
  const NAMES = { accepted: '採納', contested: '存疑', rejected: '否決' };
  const PRIORITY_ITEMS = [
    { id: 'PR-01', title: '昆侖之丘（ANC-01 起始坐標錨）', note: '吉薩高地金字塔—陵寢群（西三核心錨）', map: 'index.html?entry=SHJ-02-3-008', entity: 'entity.html?id=MTN%3ASHJ-02-3-005%231', doc: 'adjudications.html' },
    { id: 'PR-02', title: '昆侖之虛（ADJ-002）', note: '撒哈拉之眼／理查特構造（地面可視限度與濕期分層）', map: 'index.html?entry=SHJ-11-1-012', entity: 'entity.html?id=LND%3ASHJ-11-1-012%231', doc: 'adjudications.html' },
    { id: 'PR-03', title: '兩河文明空檔（F-0007）', note: '山經體例性缺席（波斯灣海侵沖積平原無山鏈）與框架書定位', map: 'index.html?lon=45&lat=32&z=5', entity: '', doc: 'adjudications.html' },
    { id: 'PR-04', title: '東山經美洲四鏈（F-0019）', note: '東一阿巴拉契亞、東二佛州礁島、東三哥倫比亞水路、東四聖約翰斯河', map: 'index.html?chain=dongci3', entity: '', doc: 'adjudications.html' },
    { id: 'PR-05', title: '東次一經走向偏折（F-0025）', note: '阿巴拉契亞西南偏南 215°–235° vs 原文記正南（4/11 腿 >45°）', map: 'index.html?chain=dongci1', entity: '', doc: 'adjudications.html' },
    { id: 'PR-06', title: '北次二經多折與跳接（F-0025）', note: '呂梁→內蒙多折（9/15 腿 >45°）＋ #15→#16 跨戈壁至貝加爾南', map: 'index.html?chain=beici2', entity: '', doc: 'adjudications.html' },
    { id: 'PR-07', title: '中次八／十一經水系優先（F-0025）', note: '雎漳洈三級嵌套＆淮漢分水嶺 vs 長鏈 2.4× 層累與方位偏折', map: 'index.html?chain=zhongci11', entity: '', doc: 'adjudications.html' },
    { id: 'PR-08', title: '積石之山阿斯旺反向張力（F-0017）', note: '阿斯旺距吉薩 ~680 km 南偏東 vs 西三西行主軸', map: 'index.html?entry=SHJ-02-3-013', entity: 'entity.html?id=MTN%3ASHJ-02-3-013%231', doc: 'adjudications.html' },
    { id: 'PR-09', title: '南次二經重校（F-0014 / 10-29）', note: '幕阜山→天目山（良渚太湖）→舟山島鏈', map: 'index.html?chain=nanci2', entity: 'entity.html?id=MTN%3ASHJ-01-2-007%231', doc: 'adjudications.html' },
    { id: 'PR-10', title: '北次三經終點與章尾山（F-0018）', note: '北貝加爾湖北岸終點；章尾山＝泰梅爾／科拉極圈候選', map: 'index.html?chain=beici3', entity: '', doc: 'adjudications.html' },
    { id: 'PR-11', title: '地理人文特產元數據審計（F-0026）', note: '已修正水文/坐標/古生物/年代層硬錯，7 項宏觀對立方案（M-01..M-07）待裁決', map: 'index.html', entity: '', doc: 'adjudications.html' },
    { id: 'PR-12', title: '真實里程重錨與落海核查（F-0027）', note: '已重校南三與中山 12 鏈至 ~1.0× 真實里程並全數落陸；南二東段 10.5× 與中二/四張力（M-08/09）待裁決', map: 'index.html?chain=zhongci11', entity: '', doc: 'adjudications.html' },
  ];
  function render() {
    const q = Object.values(Store.reviewQueue());
    main.innerHTML = `<h1>覆核工具（研究者用）</h1>
      <p class="notice">這是給研究者與項目發起人使用的覆核入口；全庫所有古今對應在未經人工簽核前均維持 <code>proposed_pending_review</code>。</p>
      <p class="muted">在任意實體詳情頁點「採納／存疑／否決」後在此匯出 JSONL，放入倉庫執行
      <span class="mono">python3 tools/shj/apply_review.py review-actions.jsonl</span>，決定會持久化至 <span class="mono">ledgers/review-decisions.jsonl</span> 並經 <span class="mono">check_all.py</span> 自動保留。</p>

      <h2 class="sub-head">目前本機覆核隊列（${q.length} 條）</h2>
      ${q.length ? `<div class="table-wrapper" tabindex="0" role="region" aria-label="覆核隊列表"><table class="attr-table"><thead><tr><th>屬性 ID</th><th>決定</th><th>日期</th></tr></thead><tbody>` +
        q.map(a => `<tr><td class="mono">${App.esc(a.attribute_id)}</td><td>${NAMES[a.decision] || a.decision}</td><td>${App.esc(a.date)}</td></tr>`).join('') +
        '</tbody></table></div>' : '<p class="muted">（隊列目前為空——可從下方優先清單或「收錄的事物」進入實體頁逐條標記）</p>'}
      <p style="margin-top:12px">
        <button type="button" id="rev-export" class="rev-btn on" ${q.length ? '' : 'disabled'}>導出覆核包（review-actions.jsonl）</button>
        <button type="button" id="rev-clear" class="rev-btn" ${q.length ? '' : 'disabled'}>清空隊列</button></p>

      <h2 class="sub-head">發起人高優先待審核心議題（Top ${PRIORITY_ITEMS.length}）</h2>
      <p class="muted">完整 16 項優先清單（含 872 條基礎文本異文校勘待審說明）見倉庫 <span class="mono">projects/shanhaijing/review/founder-priority-review.md</span>。</p>
      <div class="table-wrapper" tabindex="0" role="region" aria-label="高優先待審議題清單">
      <table class="attr-table">
        <thead><tr><th>編號</th><th>核心議題</th><th>張力／裁決要點</th><th>快捷入口</th></tr></thead>
        <tbody>${PRIORITY_ITEMS.map(it => `<tr>
          <td class="mono">${it.id}</td>
          <td><strong>${App.esc(it.title)}</strong></td>
          <td>${App.esc(it.note)}</td>
          <td class="rev-cell">
            <a class="card-btn" href="${it.map}">地圖定位</a>
            ${it.entity ? `<a class="card-btn" href="${it.entity}">實體覆核</a>` : ''}
            <a class="card-btn" href="${it.doc}">研究檔案</a>
          </td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    const ex = document.getElementById('rev-export');
    if (ex) ex.onclick = () => {
      const blob = new Blob([Store.reviewExport()], { type: 'application/jsonl' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'review-actions.jsonl';
      a.click();
    };
    const cl = document.getElementById('rev-clear');
    if (cl) cl.onclick = () => { Store.reviewClear(); render(); };
  }
  render();
}

async function bootEntity() {
  const main = document.getElementById('entity-main');
  const id = new URLSearchParams(location.search).get('id');
  if (!id) { main.innerHTML = '<p class="notice">網址缺少 id 參數。</p>'; return; }
  main.innerHTML = '<p class="notice">正在載入事物詳情…</p>';
  let idxList, edges, attrsMap;
  try {
    const mBk = id.match(/SHJ-(\d{2})-/);
    const bk = mBk ? mBk[1] : 'misc';
    [idxList, edges, attrsMap] = await Promise.all([
      Store.graphIndex(), Store.graphEdges(), Store.graphShard(bk).catch(() => null),
    ]);
  } catch (err) { main.innerHTML = `<p class="notice">載入失敗：${App.esc(err.message)}</p>`; return; }

  const byId = Object.fromEntries(idxList.map(n => [n.id, n]));
  const baseNode = byId[id];
  if (!baseNode) { main.innerHTML = '<p class="notice">找不到這個事物，它可能已被更名或合併。</p>'; return; }
  // 若所在卷與 ID 不一致（跨卷歸併節點），依 first_entry 再取對應分片
  let attrs = attrsMap && attrsMap[id];
  if (!attrs) {
    const mEntryBk = String(baseNode.entry || '').match(/SHJ-(\d{2})-/);
    if (mEntryBk) {
      try { const sh = await Store.graphShard(mEntryBk[1]); attrs = sh[id]; } catch {}
    }
  }
  const n = { ...baseNode, attrs: attrs || [] };
  const g = { nodes: idxList, edges };

  function entrySource(entryId) {
    const parts = entryId.split('-');
    const b = App.BOOKS[parts[1]];
    if (!b) return { label: entryId, book: parts[1], anchor: entryId };
    const sub = +parts[2], idx = parseInt(parts[3], 10);
    return {
      label: `《${b.name}》· ${App.subName(parts[1], sub)}第 ${idx} 段`,
      book: parts[1], anchor: entryId,
    };
  }

  const allText = JSON.stringify(n.attrs);
  const borrowed = allText.includes('借名');
  const myth = n.attrs.some(a => a.confidence === 'myth_layer') ||
    n.attrs.some(a => a.predicate === 'era.state' && /myth/.test(String(a.value)));

  const src = entrySource(n.entry);
  const coordAttr = n.attrs.find(a => a.predicate === 'spatial.coordinates' && a.value && a.value.lon != null);
  const mapHref = coordAttr
    ? `index.html?lon=${coordAttr.value.lon}&lat=${coordAttr.value.lat}&z=6`
    : (n.entry ? `index.html?entry=${encodeURIComponent(n.entry)}` : '');
  const revQueue = Store.reviewQueue();
  let h = `<h1>${App.esc(n.name)}</h1>
    <p><span class="badge">${App.TYPE_NAMES[n.type] || n.type}</span>
    <span class="badge ${n.status === 'active' ? 'ok' : 'pending'}">${n.status === 'active' ? '位置較有把握' : '位置待定'}</span>
    <span class="badge review">研究假說 · 尚待覆核</span></p>
    <p>出處：<a href="book.html?book=${src.book}#${App.esc(src.anchor)}">${App.esc(src.label)}</a></p>
    <div class="card-actions">
      ${mapHref ? `<a class="card-btn" href="${mapHref}">在地圖上定位</a>` : ''}
      <a class="card-btn" href="kg.html?id=${encodeURIComponent(n.id)}">在關係圖譜中檢視</a>
      <a class="card-btn" href="book.html?book=${src.book}#${App.esc(src.anchor)}">在分卷中閱讀</a>
    </div>`;
  if (borrowed) {
    h += `<div class="borrowed-warning">提醒：這個事物的對應涉及「借名」問題——後世沿用了同樣的名字，不能拿後來的同名地名反推古書裏的位置。</div>`;
  }
  if (myth) {
    h += `<div class="myth-note">這個事物屬於神話故事，與地理記錄分開呈現，不做現實定位。</div>`;
  }

  // 同名實例聚合
  const same = g.nodes.filter(x => x.name === n.name && x.id !== n.id);
  if (same.length) {
    h += `<h2 class="sub-head">書中同名的事物（共 ${same.length + 1} 個）</h2><ul>` +
      [n, ...same].map(x => {
        const s = entrySource(x.entry);
        return `<li><a href="entity.html?id=${encodeURIComponent(x.id)}">${App.esc(s.label)}</a></li>`;
      }).join('') + '</ul>';
  }

  // 屬性表（響應式可滾動表格容器）
  h += `<h2 class="sub-head">詳細屬性（${n.attrs.length} 項）</h2>
    <div class="table-wrapper" tabindex="0" role="region" aria-label="詳細屬性表格">
    <table class="attr-table"><thead><tr><th>項目</th><th>內容</th><th>性質</th><th>把握程度</th><th>覆核（研究者用）</th></tr></thead><tbody>` +
    n.attrs.map(a => {
      let v;
      if (typeof a.value === 'string') v = App.esc(a.value);
      else v = Object.entries(a.value).map(([k, val]) =>
        `<div class="kv"><b>${App.esc(App.ATTR_KEY_NAMES[k] || k)}：</b>${App.esc(typeof val === 'string' ? val : JSON.stringify(val, null, 0))}</div>`).join('');
      const cur = (revQueue[a.id] || {}).decision || '';
      const btn = d => `<button type="button" class="rev-btn${cur === d ? ' on' : ''}" data-attr="${App.esc(a.id)}" data-dec="${d}">${{ accepted: '採納', contested: '存疑', rejected: '否決' }[d]}</button>`;
      return `<tr><td>${App.esc(App.PREDICATE_NAMES[a.predicate] || a.predicate)}</td><td>${v}</td>
        <td>${App.esc(App.KIND_NAMES[a.kind] || a.kind)}</td><td>${App.confBadge(a.confidence)}</td>
        <td class="rev-cell">${btn('accepted')}${btn('contested')}${btn('rejected')}</td></tr>`;
    }).join('') + '</tbody></table></div>';

  // 關係邊
  const rel = g.edges.filter(e => e.src === id || e.dst === id);
  if (rel.length) {
    h += `<h2 class="sub-head">它與其他事物的關係（${rel.length} 條）</h2><ul>` +
      rel.map(e => {
        const out = e.src === id;
        const other = byId[out ? e.dst : e.src];
        const label = App.EDGE_NAMES[e.type] || e.type;
        const otherHtml = other
          ? `<a href="entity.html?id=${encodeURIComponent(other.id)}">${App.esc(other.name)}</a>`
          : `<span class="mono">${App.esc(out ? e.dst : e.src)}</span>`;
        const s = entrySource(e.entry);
        return `<li>${out ? '→' : '←'} ${label} ${otherHtml}
          <span class="muted">（出自 <a href="book.html?book=${s.book}#${App.esc(s.anchor)}">${App.esc(s.label)}</a>）</span></li>`;
      }).join('') + '</ul>';
  }
  main.innerHTML = h;
  main.querySelectorAll('.rev-btn').forEach(b => b.addEventListener('click', () => {
    Store.reviewSet(b.dataset.attr, b.dataset.dec);
    main.querySelectorAll(`.rev-btn[data-attr="${b.dataset.attr}"]`).forEach(x => x.classList.toggle('on', x.dataset.dec === b.dataset.dec));
  }));
}

/* ── 研究檔案 ───────────────────────────── */
async function bootAdjudications() {
  const main = document.getElementById('adj-main');
  let list;
  try { list = await Store.adjudications(); }
  catch (err) { main.innerHTML = `<p class="notice">載入失敗：${App.esc(err.message)}</p>`; return; }
  main.innerHTML = `<h1>研究檔案</h1>
    <p class="muted">我們做判斷時留下的討論記錄，共 ${list.length} 份——哪些對應為什麼這樣定、哪些爭議還沒有結論，都在這裏（偏研究者向，可離線閱讀）。</p>` +
    list.map(a => `
      <details class="adj-item">
        <summary><strong>${App.esc(a.title)}</strong> <span class="file">${App.esc(a.file)}</span></summary>
        <div class="adj-body">${App.md(a.content || '')}</div>
      </details>`).join('');
}

/* ── 關於本站 ────────────────────────────── */
async function bootAbout() {
  const el = document.getElementById('about-stats');
  if (!el) return;
  try {
    const m = await Store.manifest();
    el.innerHTML = `<ul>
      <li>收錄事物 ${m.graph.nodes.toLocaleString()} 項 · 事物關聯 ${m.graph.edges.toLocaleString()} 條 · 屬性記錄 ${m.graph.attributes.toLocaleString()} 條</li>
      <li>白話分段 ${m.entries.sections} 段（含存疑註記 ${m.entries.with_unresolved || 0} 段）· 專題地圖 ${m.map_svgs} 張 · 配圖 ${m.images} 張 · 研究檔案 ${m.adjudications} 份</li>
      <li>世界地圖涵蓋 ${m.map_data.chains} 條正式映射路線（${m.map_data.stations} 站 1:1 對應）與 ${m.map_data.points} 處框架地點（${m.map_data.points_matched}/${m.map_data.points} 精準連結原典）</li>
    </ul>`;
  } catch (e) { el.textContent = ''; }
}
