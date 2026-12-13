/* map.js — 《山海經》寫實世界地圖：五藏山經 26 條正式映射路線（448 站 1:1 對應）＋ 402 框架地點
 * 依賴 map-core.js 提供 Natural Earth 50m 寫實底圖、4000–1000 BCE 古環境疊層、rAF 平滑縮放與動態比例尺。
 * 支持：正式映射站位 (1:1) vs 理論里程網格 (0.385) 對照、斷裂跳接虛線、點選高亮環、站內搜尋定位、URL 深鏈。
 */
const SHJMap = (() => {
  async function create(container, opts) {
    const [base, chainsData, points] = await Promise.all([
      Store.basemap(), Store.mapChains(), Store.mapPoints(),
    ]);
    return build(container, base, chainsData.chains, points, opts || {});
  }

  function build(container, base, chains, points, opts) {
    const eng = SHJMapCore.createEngine(container, base, {
      ariaLabel: '山海經現實映射世界地圖（26條山經鏈與402處框架地點）',
    });
    const { el, project, vp } = eng;

    const layers = {
      basemap: eng.basemapG,
      palaeo: eng.palaeoG,
      gridCmp: el('g', { class: 'layer-grid-cmp', style: 'display:none' }),
      chains: el('g', { class: 'layer-chains' }),
      points: el('g', { class: 'layer-points' }),
      modern: el('g', { class: 'layer-modern' }),
      annotations: el('g', { class: 'layer-annotations' }),
      highlight: el('g', { class: 'layer-highlight', 'pointer-events': 'none' }),
    };
    // 預設隱藏古環境疊層，可由圖層面板開啟
    layers.palaeo.style.display = 'none';

    vp.appendChild(layers.gridCmp);
    vp.appendChild(layers.chains);
    vp.appendChild(layers.points);
    vp.appendChild(layers.modern);
    vp.appendChild(layers.annotations);
    vp.appendChild(layers.highlight);

    const layerState = {
      basemap: true, palaeo: false, gridCmp: false,
      chains: true, points: true, modern: true, annotations: true,
    };
    const filterState = { book: '', pointStatus: 'all' };

    const hitTargets = [];
    const entryIndex = new Map(); // entryId -> { lon, lat, sel }
    const chainIndex = new Map(); // slug -> chain
    const chainGroups = []; // { book, el, gridEl }
    const pointGroups = []; // { status, el }

    // ── 理論里程網格對照層 (0.385 算術展開，用於檢視 F-0008 層累或方位漂移) ──
    const gridGroupBySlug = new Map();
    for (const c of chains) {
      chainIndex.set(c.slug, c);
      const gg = el('g', { 'data-book': c.book });
      const gpts = c.points.map(p => project(p.grid_lon, p.grid_lat));
      const d = gpts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      gg.appendChild(el('path', {
        d, fill: 'none', stroke: c.color, 'stroke-width': 1.2,
        'stroke-dasharray': '4,3', opacity: 0.45, 'vector-effect': 'non-scaling-stroke',
      }));
      // 畫首尾漂移連線（僅當正式位與網格位距離 > 1°）
      for (const p of [c.points[0], c.points[c.points.length - 1]]) {
        if (!p) continue;
        if (Math.hypot(p.lon - p.grid_lon, p.lat - p.grid_lat) > 1.2) {
          const [x1, y1] = project(p.grid_lon, p.grid_lat);
          const [x2, y2] = project(p.lon, p.lat);
          gg.appendChild(el('line', {
            x1, y1, x2, y2, stroke: c.color, 'stroke-width': 0.9,
            'stroke-dasharray': '2,2', opacity: 0.55, 'vector-effect': 'non-scaling-stroke',
          }));
        }
      }
      layers.gridCmp.appendChild(gg);
      gridGroupBySlug.set(c.slug, gg);
    }

    // ── 五藏山經 26 條正式映射路線（1:1 對應 primary_candidate）──
    const SOURCE_ZH = {
      recalibrated_fit: '重校擬合站位',
      semantic_mapping: '正式映射站位',
      grid_0385: '0.385 網格站位',
    };
    for (const c of chains) {
      const cg = el('g', { 'data-chain': c.slug, 'data-book': c.book });
      const breakSet = new Set((c.breaks || []).map(Number));

      // 逐段繪製路線：正常段實線，breaks 跨區跳接段虛線（如北次一 #17→#18→#19、北次二 #15→#16）
      for (let i = 0; i < c.points.length - 1; i++) {
        const a = c.points[i], b = c.points[i + 1];
        const [x1, y1] = project(a.lon, a.lat);
        const [x2, y2] = project(b.lon, b.lat);
        const isBreak = breakSet.has(a.o);
        cg.appendChild(el('line', {
          x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1),
          stroke: c.color, 'stroke-width': isBreak ? 1.3 : 2.1,
          'stroke-dasharray': isBreak ? '5,4' : 'none',
          'stroke-linecap': 'round', opacity: isBreak ? 0.55 : 0.85,
          'vector-effect': 'non-scaling-stroke',
        }));
      }

      // 站點圓點＋高亮錨點＋細部標籤（縮放 LOD 顯現）
      c.points.forEach((p, i) => {
        const [x, y] = project(p.lon, p.lat);
        const isAnchor = c.anchor_index === i;
        const r = isAnchor ? 4.4 : 2.5;
        const tipText = `${c.label} #${p.o} ${p.n}` + (p.modern ? ` → ${p.modern}` : '') + `（${SOURCE_ZH[p.coord_source] || ''}）`;
        cg.appendChild(el('circle', {
          cx: x, cy: y, r, fill: isAnchor ? '#ffffff' : c.color,
          stroke: isAnchor ? c.color : '#ffffff', 'stroke-width': isAnchor ? 1.9 : 0.65,
          'vector-effect': 'non-scaling-stroke', class: 'shj-icon shj-hit',
          'data-base': r, 'data-tip': tipText, style: 'cursor:pointer',
        }));
        if (isAnchor) {
          cg.appendChild(el('circle', {
            cx: x, cy: y, r: 2.0, fill: c.color, 'pointer-events': 'none',
            class: 'shj-icon', 'data-base': 2.0,
          }));
        }
        // 縮放進入精細層級（tier 2）時顯示各站山名（螢幕等距偏移＋四向自動避碰）
        const stLbl = el('text', {
          x: x + 7.5, y: y + 4, 'font-size': 12.5, fill: '#2b2620', 'font-weight': '600',
          class: 'shj-label shj-lod-detail shj-halo', 'pointer-events': 'none',
          'data-ax': x.toFixed(2), 'data-ay': y.toFixed(2), 'data-ox': 7.5, 'data-oy': 4,
          'data-prio': isAnchor ? 8 : 6,
        });
        stLbl.dataset.fs = 12.5;
        stLbl.textContent = p.n;
        cg.appendChild(stLbl);

        const sel = { kind: 'station', chain: c, pt: p, idx: i };
        hitTargets.push({ x, y, layer: 'chains', sel, priority: isAnchor ? 2 : 1 });
        if (p.entry && !entryIndex.has(p.entry)) {
          entryIndex.set(p.entry, { lon: p.lon, lat: p.lat, sel });
        }
      });

      // 路線簡稱標籤：以簡潔經號（如南二／西三／東一／中十一）標示，並於縮放 tier 1 起顯現，避免全圖中原區文字重疊
      const SLUG_TAG = { nanci: '南', xici: '西', beici: '北', dongci: '東', zhongci: '中' };
      const CN_NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
      const mTag = (c.slug || '').match(/^([a-z]+)(\d+)$/);
      const shortTag = mTag && SLUG_TAG[mTag[1]] ? SLUG_TAG[mTag[1]] + (CN_NUM[+mTag[2]] || mTag[2]) : (c.short || c.label);
      const midPt = c.points[Math.floor(c.points.length / 2)];
      const [lx, ly] = project(midPt.lon, midPt.lat);
      const t = el('text', {
        x: lx, y: ly - 9, 'font-size': 12.5, fill: c.color, 'font-weight': '700',
        'text-anchor': 'middle', class: 'shj-label shj-chain-tag shj-lod-mid', 'pointer-events': 'none',
        'data-ax': lx.toFixed(2), 'data-ay': ly.toFixed(2), 'data-ox': 0, 'data-oy': -9,
        'data-prio': 8,
      });
      t.dataset.fs = 12.5;
      t.textContent = shortTag;
      cg.appendChild(t);
      layers.chains.appendChild(cg);
      chainGroups.push({ book: c.book, slug: c.slug, el: cg, gridEl: gridGroupBySlug.get(c.slug) });
    }

    // ── 402 框架地點（海外／海內／大荒經，100% 綁定同卷 entry）──
    const PT_FILL = { mapped: '#1f6fa8', zone: '#b78908', pending_anchor: '#ffffff' };
    for (const pt of points) {
      const [x, y] = project(pt.lon, pt.lat);
      const pending = pt.status === 'pending_anchor';
      const tipText = `${pt.name}` + (pt.modern ? ` → ${pt.modern}` : '') + (pt.book ? `（卷${pt.book}）` : '');
      const pg = el('g', { 'data-status': pt.status || 'pending_anchor' });
      if (pending) {
        pg.appendChild(el('rect', {
          x: x - 2.6, y: y - 2.6, width: 5.2, height: 5.2,
          fill: '#ffffff', 'fill-opacity': 0.88, stroke: '#c0392b', 'stroke-width': 1.0,
          'stroke-dasharray': '2,1', 'vector-effect': 'non-scaling-stroke',
          class: 'shj-icon shj-hit', 'data-base': 5.2, 'data-cx': x, 'data-cy': y,
          'data-tip': tipText, style: 'cursor:pointer',
        }));
      } else {
        const r = pt.status === 'mapped' ? 3.5 : 2.9;
        pg.appendChild(el('circle', {
          cx: x, cy: y, r, fill: PT_FILL[pt.status] || pt.color || '#1f6fa8',
          stroke: '#ffffff', 'stroke-width': 0.8, 'vector-effect': 'non-scaling-stroke',
          class: 'shj-icon shj-hit', 'data-base': r,
          'data-tip': tipText, style: 'cursor:pointer',
        }));
      }
      if (pt.label) {
        const t = el('text', {
          x: x + 7.5, y: y + 4, 'font-size': 12, fill: '#2b2620',
          class: 'shj-label shj-lod-mid shj-halo', 'pointer-events': 'none',
          'data-ax': x.toFixed(2), 'data-ay': y.toFixed(2), 'data-ox': 7.5, 'data-oy': 4,
          'data-prio': pt.status === 'mapped' ? 6 : 4.5,
        });
        t.dataset.fs = 12;
        t.textContent = pt.name;
        pg.appendChild(t);
      } else {
        const t = el('text', {
          x: x + 7.5, y: y + 4, 'font-size': 11.5, fill: '#35312b',
          class: 'shj-label shj-lod-detail shj-halo', 'pointer-events': 'none',
          'data-ax': x.toFixed(2), 'data-ay': y.toFixed(2), 'data-ox': 7.5, 'data-oy': 4,
          'data-prio': pt.status === 'mapped' ? 5 : 3,
        });
        t.dataset.fs = 11.5;
        t.textContent = pt.name;
        pg.appendChild(t);
      }
      layers.points.appendChild(pg);
      pointGroups.push({ status: pt.status || 'pending_anchor', el: pg });
      const sel = { kind: 'point', pt };
      hitTargets.push({ x, y, layer: 'points', sel, priority: pending ? 0 : 1 });
      if (pt.entry && !entryIndex.has(pt.entry)) {
        entryIndex.set(pt.entry, { lon: pt.lon, lat: pt.lat, sel });
      }
    }

    // ── 現代對照城市 ──
    for (const [name, lon, lat] of (base.modern || [])) {
      const [x, y] = project(lon, lat);
      layers.modern.appendChild(el('circle', {
        cx: x, cy: y, r: 2.3, fill: '#4e5b66', stroke: '#ffffff', 'stroke-width': 0.7,
        class: 'shj-icon', 'data-base': 2.3, 'vector-effect': 'non-scaling-stroke',
      }));
      const t = el('text', {
        x: x + 6.5, y: y - 4, 'font-size': 11.5, fill: '#3b464f',
        class: 'shj-label shj-modern-lbl', 'pointer-events': 'none',
        'data-ax': x.toFixed(2), 'data-ay': y.toFixed(2), 'data-ox': 6.5, 'data-oy': -4,
        'data-prio': 7,
      });
      t.dataset.fs = 11.5;
      t.textContent = name;
      layers.modern.appendChild(t);
    }

    // ── 研究注記 ──
    for (const [text, lon, lat, color] of (base.annotations || [])) {
      const [x, y] = project(lon, lat);
      const t = el('text', {
        x, y, 'font-size': 11.5, fill: color || '#444', 'font-weight': '600',
        class: 'shj-label shj-annot-lbl', 'pointer-events': 'none',
        'data-prio': 8.5,
      });
      t.dataset.fs = 11.5;
      t.textContent = text;
      layers.annotations.appendChild(t);
    }

    // ── 選中高亮環 ──
    function highlightAt(lon, lat) {
      layers.highlight.innerHTML = '';
      if (lon === undefined || lat === undefined) return;
      const [x, y] = project(lon, lat);
      layers.highlight.appendChild(el('circle', {
        cx: x, cy: y, r: 9.5, fill: 'rgba(139,38,53,0.14)', stroke: '#8b2635',
        'stroke-width': 2.0, 'vector-effect': 'non-scaling-stroke',
        class: 'shj-icon shj-pulse', 'data-base': 9.5,
      }));
      layers.highlight.appendChild(el('circle', {
        cx: x, cy: y, r: 3.5, fill: '#8b2635', stroke: '#ffffff',
        'stroke-width': 1.1, 'vector-effect': 'non-scaling-stroke',
        class: 'shj-icon', 'data-base': 3.5,
      }));
      eng.collect();
      eng.applyImmediate();
    }

    function pointMatchesFilter(status) {
      if (filterState.pointStatus === 'all') return true;
      if (filterState.pointStatus === 'mapped') return status === 'mapped';
      if (filterState.pointStatus === 'no_pending') return status !== 'pending_anchor';
      return true;
    }

    // ── 點選拾取（嚴格尊重圖層開關＋五經/把握度篩選狀態）──
    eng.svg.addEventListener('click', e => {
      if (eng.wasDragged() || !opts.onSelect) return;
      const { wx, wy, thresh } = eng.clientToLogical(e.clientX, e.clientY, 15);
      let best = null, bestScore = Infinity;
      for (const h of hitTargets) {
        if (!layerState[h.layer]) continue;
        if (h.layer === 'chains') {
          if (filterState.book && h.sel.chain.book !== filterState.book) continue;
          if (filterState.soloSlug && h.sel.chain.slug !== filterState.soloSlug) continue;
        }
        if (h.layer === 'points' && !pointMatchesFilter(h.sel.pt.status || 'pending_anchor')) continue;
        const d = Math.hypot(h.x - wx, h.y - wy);
        if (d < thresh) {
          const score = d - h.priority * (thresh * 0.08);
          if (score < bestScore) { bestScore = score; best = h; }
        }
      }
      if (best) {
        const pt = best.sel.pt;
        highlightAt(pt.lon, pt.lat);
        opts.onSelect(best.sel);
      }
    });

    eng.collect();
    eng.applyImmediate();

    // ── 搜尋索引（448 山站 + 402 框架地點 + 26 條路線）──
    const searchItems = [];
    for (const c of chains) {
      searchItems.push({ kind: 'chain', label: `${c.label}（${c.points.length} 站）`, sub: c.coord_note, slug: c.slug, q: `${c.label} ${c.short} ${c.slug}`.toLowerCase() });
      for (let i = 0; i < c.points.length; i++) {
        const p = c.points[i];
        searchItems.push({
          kind: 'station', label: `${p.n}（${c.short || c.label} #${p.o}）`, sub: p.modern || '',
          lon: p.lon, lat: p.lat, sel: { kind: 'station', chain: c, pt: p, idx: i },
          q: `${p.n} ${p.modern || ''} ${p.entry || ''} ${c.label}`.toLowerCase(),
        });
      }
    }
    for (const pt of points) {
      searchItems.push({
        kind: 'point', label: `${pt.name}（卷${pt.book || '?'}）`, sub: pt.modern || pt.note || '',
        lon: pt.lon, lat: pt.lat, sel: { kind: 'point', pt },
        q: `${pt.name} ${pt.modern || ''} ${pt.entry || ''} ${pt.note || ''}`.toLowerCase(),
      });
    }

    return {
      svg: eng.svg,
      chains,
      points,
      search(query, limit) {
        const q = (query || '').trim().toLowerCase();
        if (!q) return [];
        const res = [];
        for (const it of searchItems) {
          if (it.q.includes(q)) {
            res.push(it);
            if (res.length >= (limit || 12)) break;
          }
        }
        return res;
      },
      setLayer(name, on) {
        layerState[name] = !!on;
        if (layers[name]) layers[name].style.display = on ? '' : 'none';
        eng.applyImmediate();
      },
      setBookFilter(book) {
        filterState.book = book || '';
        filterState.soloSlug = '';
        for (const cg of chainGroups) {
          const show = !filterState.book || cg.book === filterState.book;
          cg.el.style.display = show ? '' : 'none';
          cg.el.style.opacity = '';
          cg.el.removeAttribute('data-dimmed');
          if (cg.gridEl) cg.gridEl.style.display = show ? '' : 'none';
        }
        if (filterState.book) {
          const pts = [];
          for (const c of chains) {
            if (c.book === filterState.book) c.points.forEach(p => pts.push([p.lon, p.lat]));
          }
          if (pts.length) eng.focusBounds(pts, 1.35);
          else eng.applyImmediate();
        } else {
          eng.applyImmediate();
        }
      },
      setSoloChain(slug, fit) {
        filterState.soloSlug = slug || '';
        for (const cg of chainGroups) {
          const inBook = !filterState.book || cg.book === filterState.book;
          if (!inBook) {
            cg.el.style.display = 'none';
            if (cg.gridEl) cg.gridEl.style.display = 'none';
            continue;
          }
          cg.el.style.display = '';
          const dim = !!filterState.soloSlug && cg.slug !== filterState.soloSlug;
          cg.el.style.opacity = dim ? '0.10' : '';
          if (dim) cg.el.setAttribute('data-dimmed', '1');
          else cg.el.removeAttribute('data-dimmed');
          if (cg.gridEl) cg.gridEl.style.display = dim ? 'none' : '';
        }
        if (filterState.soloSlug && fit) {
          const c = chainIndex.get(filterState.soloSlug);
          if (c) eng.focusBounds(c.points.map(p => [p.lon, p.lat]), 1.35);
          else eng.applyImmediate();
        } else {
          eng.applyImmediate();
        }
      },
      getSoloChain() { return filterState.soloSlug || ''; },
      setPointStatusFilter(mode) {
        filterState.pointStatus = mode || 'all';
        for (const pg of pointGroups) {
          pg.el.style.display = pointMatchesFilter(pg.status) ? '' : 'none';
        }
        eng.applyImmediate();
      },
      focusStation(slug, idx, openCard) {
        const c = chainIndex.get(slug);
        if (!c || idx < 0 || idx >= c.points.length) return false;
        const p = c.points[idx];
        const z = Math.max(eng.getScale(), 5.5);
        eng.focusOn(p.lon, p.lat, z);
        highlightAt(p.lon, p.lat);
        if (openCard && opts.onSelect) opts.onSelect({ kind: 'station', chain: c, pt: p, idx });
        return true;
      },
      focusEntry(entryId, openCard) {
        const rec = entryIndex.get(entryId);
        if (!rec) return false;
        eng.focusOn(rec.lon, rec.lat, 6.5);
        highlightAt(rec.lon, rec.lat);
        if (openCard && opts.onSelect) opts.onSelect(rec.sel);
        return true;
      },
      focusChain(slug) {
        const c = chainIndex.get(slug);
        if (!c) return false;
        eng.focusBounds(c.points.map(p => [p.lon, p.lat]), 1.6);
        return true;
      },
      focusItem(item, openCard) {
        if (item.kind === 'chain') {
          this.focusChain(item.slug);
          return true;
        }
        eng.focusOn(item.lon, item.lat, 6.5);
        highlightAt(item.lon, item.lat);
        if (openCard && opts.onSelect && item.sel) opts.onSelect(item.sel);
        return true;
      },
      focusCoords(lon, lat, z) {
        eng.focusOn(lon, lat, z || 5);
        highlightAt(lon, lat);
      },
      clearHighlight() { layers.highlight.innerHTML = ''; },
      reset() { layers.highlight.innerHTML = ''; eng.reset(); },
    };
  }

  return { create };
})();
