/* map-core.js — 寫實離線世界底圖引擎（Natural Earth 50m 閉合陸地/水系/地形 + 4000–1000 BCE 古環境疊層）
 * 由 map.js 與 timelapse.js 共用，統一投影、拖曳縮放、rAF 節流、動態比例尺、經緯網與定位聚焦。
 */
const SHJMapCore = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1440;

  function el(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    for (const k in (attrs || {})) {
      if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    }
    return e;
  }

  function polyPath(pts, project, close) {
    let d = '';
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = project(pts[i][0], pts[i][1]);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
    }
    return close ? d + 'Z' : d;
  }

  function createEngine(container, base, opts) {
    opts = opts || {};
    const win = base.window;
    const wrapBelow = base.lon_wrap_below !== undefined ? base.lon_wrap_below : -25;
    const H = Math.round(W * (win.lat1 - win.lat0) / (win.lon1 - win.lon0));

    function project(lon, lat) {
      const d = lon < wrapBelow ? lon + 360 : lon;
      return [
        (d - win.lon0) / (win.lon1 - win.lon0) * W,
        (win.lat1 - lat) / (win.lat1 - win.lat0) * H,
      ];
    }

    container.classList.add('map-wrap');
    const svg = el('svg', {
      viewBox: `0 0 ${W} ${H}`,
      role: 'img',
      'aria-label': opts.ariaLabel || '山海經現實映射世界地圖',
      'data-zoom-tier': '0',
    });

    // ── SVG 濾鏡與漸層定義 ──
    const defs = el('defs');
    const oceanGrad = el('linearGradient', { id: 'shj-ocean-grad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    oceanGrad.appendChild(el('stop', { offset: '0%', 'stop-color': '#cde0ee' }));
    oceanGrad.appendChild(el('stop', { offset: '45%', 'stop-color': '#dbeaf4' }));
    oceanGrad.appendChild(el('stop', { offset: '100%', 'stop-color': '#c7dceb' }));
    defs.appendChild(oceanGrad);

    const reliefBlur = el('filter', { id: 'shj-relief-blur', x: '-15%', y: '-15%', width: '130%', height: '130%' });
    reliefBlur.appendChild(el('feGaussianBlur', { stdDeviation: '3.2' }));
    defs.appendChild(reliefBlur);

    // 陸地裁切路徑：確保地形暈渲僅落於陸地內
    const landClip = el('clipPath', { id: 'shj-land-clip' });
    for (const poly of (base.land || [])) {
      landClip.appendChild(el('path', { d: polyPath(poly, project, true) }));
    }
    defs.appendChild(landClip);
    svg.appendChild(defs);

    const vp = el('g', { id: 'shj-viewport' });
    svg.appendChild(vp);
    const gridOv = el('g', { 'pointer-events': 'none' });
    svg.appendChild(gridOv);

    // ── 寫實底圖圖層（海洋 → 陸地 → 地形暈渲 → 河流 → 湖泊 → 海域名）──
    const basemapG = el('g', { class: 'layer-basemap' });
    // 海洋底色
    basemapG.appendChild(el('rect', { x: -400, y: -400, width: W + 800, height: H + 800, fill: 'url(#shj-ocean-grad)' }));

    // 陸地閉合多邊形（帶淺海陸棚外描邊＋暖羊皮紙陸色）
    const landShelfG = el('g', {});
    const landFillG = el('g', {});
    for (const poly of (base.land || [])) {
      const d = polyPath(poly, project, true);
      landShelfG.appendChild(el('path', {
        d, fill: 'none', stroke: '#b4cfe3', 'stroke-width': 3.2, 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke', opacity: 0.7,
      }));
      landFillG.appendChild(el('path', {
        d, fill: '#f3eee0', stroke: '#6c8599', 'stroke-width': 0.85, 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke',
      }));
    }
    basemapG.appendChild(landShelfG);
    basemapG.appendChild(landFillG);

    // 地形暈渲（高原／山脈／沙漠，裁切至陸地內）
    const RELIEF_STYLE = {
      plateau:  { fill: '#d6be96', opacity: 0.42 },
      mountain: { fill: '#c1a375', opacity: 0.45 },
      desert:   { fill: '#ead8ad', opacity: 0.48 },
    };
    const reliefG = el('g', { 'clip-path': 'url(#shj-land-clip)', filter: 'url(#shj-relief-blur)', 'pointer-events': 'none' });
    for (const rf of (base.relief || [])) {
      const st = RELIEF_STYLE[rf.k] || RELIEF_STYLE.mountain;
      reliefG.appendChild(el('path', {
        d: polyPath(rf.p, project, true), fill: st.fill, opacity: st.opacity,
      }));
    }
    basemapG.appendChild(reliefG);

    // 河流（Natural Earth 50m + 專題河流）
    const riversG = el('g', { class: 'layer-rivers', 'pointer-events': 'none' });
    for (const rv of (base.rivers || [])) {
      if (!rv.l || rv.l.length < 2) continue;
      riversG.appendChild(el('path', {
        d: polyPath(rv.l, project, false), fill: 'none',
        stroke: '#6497bc', 'stroke-width': 0.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke', opacity: 0.72,
      }));
    }
    basemapG.appendChild(riversG);

    // 內陸海與湖泊（閉合水體多邊形）
    const lakesG = el('g', { class: 'layer-lakes', 'pointer-events': 'none' });
    for (const lk of (base.lakes || [])) {
      if (!lk.p || lk.p.length < 3) continue;
      lakesG.appendChild(el('path', {
        d: polyPath(lk.p, project, true), fill: '#c2daec',
        stroke: '#5b82a1', 'stroke-width': 0.65, 'vector-effect': 'non-scaling-stroke',
      }));
    }
    basemapG.appendChild(lakesG);

    // 海洋／海域標註
    const seasG = el('g', { class: 'layer-seas', 'pointer-events': 'none' });
    for (const [name, lon, lat, kind] of (base.seas || [])) {
      const [x, y] = project(lon, lat);
      const isOcean = kind === 'ocean';
      const fs = isOcean ? 13.5 : 11;
      const t = el('text', {
        x, y, 'font-size': fs, 'text-anchor': 'middle',
        fill: '#476e8c', 'font-style': 'italic',
        opacity: isOcean ? 0.76 : 0.68,
        class: isOcean ? 'shj-label' : 'shj-label shj-lod-mid',
        'data-prio': isOcean ? 9 : 4,
      });
      t.dataset.fs = fs;
      t.textContent = name;
      seasG.appendChild(t);
    }
    basemapG.appendChild(seasG);
    vp.appendChild(basemapG);

    // ── 4000–1000 BCE 全新世古環境疊層（預設關閉或可開關）──
    const palaeoG = el('g', { class: 'layer-palaeo' });
    const PALAEO_STYLE = {
      climate_zone:    { fill: '#6da362', fillOpacity: 0.22, stroke: '#4d7e44', dash: '5,3' },
      paleolake:       { fill: '#2a8ab8', fillOpacity: 0.34, stroke: '#1b6488', dash: 'none' },
      paleo_coastline: { fill: '#3d99b8', fillOpacity: 0.26, stroke: '#226f8a', dash: '3,2' },
    };
    for (const pf of (base.palaeo || [])) {
      const st = PALAEO_STYLE[pf.kind] || PALAEO_STYLE.paleolake;
      const d = polyPath(pf.polygon || [], project, true);
      if (!d) continue;
      const path = el('path', {
        d, fill: st.fill, 'fill-opacity': st.fillOpacity,
        stroke: st.stroke, 'stroke-width': 1.1,
        'stroke-dasharray': st.dash, 'vector-effect': 'non-scaling-stroke',
        class: 'shj-hit',
        'data-tip': `【古環境 ${pf.sub_window_bce ? pf.sub_window_bce[0] + '–' + pf.sub_window_bce[1] + ' BCE' : '4000–1000 BCE'}】${pf.name}：${pf.transition_note || ''}`,
      });
      palaeoG.appendChild(path);
      // Centroid label
      const poly = pf.polygon || [];
      if (poly.length >= 3) {
        const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
        const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
        const [lx, ly] = project(cx, cy);
        const t = el('text', {
          x: lx, y: ly, 'font-size': 11, 'text-anchor': 'middle',
          fill: st.stroke, class: 'shj-label shj-lod-mid shj-halo', 'pointer-events': 'none',
          'data-prio': 4,
        });
        t.dataset.fs = 11;
        t.textContent = pf.name.split('（')[0];
        palaeoG.appendChild(t);
      }
    }
    vp.appendChild(palaeoG);

    // ── 提示條、比例尺、縮放按鈕列 ──
    const tip = document.createElement('div');
    tip.className = 'map-tooltip';
    container.appendChild(tip);

    const scaleBar = document.createElement('div');
    scaleBar.className = 'map-scalebar';
    container.appendChild(scaleBar);

    const zoomCtrl = document.createElement('div');
    zoomCtrl.className = 'map-zoom-ctrl';
    zoomCtrl.innerHTML =
      '<button type="button" data-zoom="in" aria-label="放大地圖" title="放大">＋</button>' +
      '<button type="button" data-zoom="out" aria-label="縮小地圖" title="縮小">－</button>' +
      '<button type="button" data-zoom="reset" aria-label="重置視圖" title="重置視圖">⌖</button>';
    container.appendChild(zoomCtrl);

    // ── 視口變換、rAF 節流、經緯網、動態比例尺 ──
    let scale = 1, tx = 0, ty = 0;
    const pointers = new Map();
    let pinchDist = 0, moved = false, rafId = 0;
    let labelEls = [], iconEls = [];

    function viewMetrics() {
      const r = svg.getBoundingClientRect();
      const s = Math.min(r.width / W, r.height / H) || 1;
      return { r, s, ox: (r.width - W * s) / 2, oy: (r.height - H * s) / 2 };
    }
    function toWorld(cx, cy) {
      const { r, s, ox, oy } = viewMetrics();
      return { x: (cx - r.left - ox) / s, y: (cy - r.top - oy) / s };
    }

    function updateScaleBar() {
      const { r, s: cssScale, oy } = viewMetrics();
      // 動態計算實際可見視口中心緯度的比例尺
      const wyCenter = ((r.height / 2 - oy) / cssScale - ty) / scale;
      const latCenter = Math.max(-75, Math.min(75, win.lat1 - wyCenter / H * (win.lat1 - win.lat0)));
      const kmPerDeg = 111.32 * Math.cos(latCenter * Math.PI / 180);
      const pxPerDeg = cssScale * (W / (win.lon1 - win.lon0)) * scale;
      const pxPerKm = pxPerDeg / Math.max(10, kmPerDeg);
      const seg = [2, 5, 10, 25, 50, 100, 200, 500, 1000, 2000, 4000].find(k => k * pxPerKm >= 55 && k * pxPerKm <= 190) || (pxPerKm > 40 ? 2 : 1000);
      const wPx = Math.max(24, Math.min(200, seg * pxPerKm));
      scaleBar.innerHTML = `<div class="bar" style="width:${wPx.toFixed(0)}px"></div><span>${seg} km（${Math.abs(latCenter).toFixed(0)}°${latCenter < 0 ? 'S' : 'N'}）</span>`;
    }

    function drawGrid() {
      const { s: cssScale } = viewMetrics();
      const wx0 = (0 - tx) / scale, wx1 = (W - tx) / scale;
      const wy0 = (0 - ty) / scale, wy1 = (H - ty) / scale;
      const dLon0 = wx0 / W * (win.lon1 - win.lon0) + win.lon0;
      const dLon1 = wx1 / W * (win.lon1 - win.lon0) + win.lon0;
      const latTop = win.lat1 - wy0 / H * (win.lat1 - win.lat0);
      const latBot = win.lat1 - wy1 / H * (win.lat1 - win.lat0);
      const pxPerLon = W / (win.lon1 - win.lon0) * scale * cssScale;
      const pxPerLat = H / (win.lat1 - win.lat0) * scale * cssScale;
      const lonStep = [0.2, 0.5, 1, 2, 5, 10, 15, 30, 45].find(st => st * pxPerLon >= 78) || 45;
      const latStep = [0.2, 0.5, 1, 2, 5, 10, 15, 30].find(st => st * pxPerLat >= 64) || 30;
      const lonDec = lonStep < 1 ? 1 : 0;
      const latDec = latStep < 1 ? 1 : 0;
      gridOv.innerHTML = '';
      const gridFs = (12 / Math.max(0.45, cssScale)).toFixed(2);
      for (let d = Math.ceil(dLon0 / lonStep) * lonStep; d <= dLon1 + 1e-6; d += lonStep) {
        const wx = (d - win.lon0) / (win.lon1 - win.lon0) * W;
        const sx = wx * scale + tx;
        if (sx < -5 || sx > W + 5) continue;
        gridOv.appendChild(el('line', { x1: sx, y1: 0, x2: sx, y2: H, stroke: '#9ab1c2', 'stroke-width': 0.55, opacity: 0.45 }));
        const trueLon = d > 180 ? d - 360 : d;
        const t = el('text', { x: sx + 4, y: H - 6, 'font-size': gridFs, fill: '#4e6373' });
        t.textContent = Math.abs(trueLon) < 0.05 ? '0°' : `${Math.abs(trueLon).toFixed(lonDec)}°${trueLon < 0 ? 'W' : 'E'}`;
        gridOv.appendChild(t);
      }
      for (let lat = Math.ceil(latBot / latStep) * latStep; lat <= latTop + 1e-6; lat += latStep) {
        const wy = (win.lat1 - lat) / (win.lat1 - win.lat0) * H;
        const sy = wy * scale + ty;
        if (sy < -5 || sy > H + 5) continue;
        const isEq = Math.abs(lat) < 0.05;
        gridOv.appendChild(el('line', {
          x1: 0, y1: sy, x2: W, y2: sy,
          stroke: isEq ? '#7e9cb3' : '#9ab1c2',
          'stroke-width': isEq ? 0.85 : 0.55,
          'stroke-dasharray': isEq ? '4,3' : 'none',
          opacity: isEq ? 0.65 : 0.45,
        }));
        const t = el('text', { x: 4, y: sy - 3, 'font-size': gridFs, fill: '#4e6373' });
        t.textContent = isEq ? '赤道 0°' : `${Math.abs(lat).toFixed(latDec)}°${lat < 0 ? 'S' : 'N'}`;
        gridOv.appendChild(t);
      }
    }

    function estCharUnits(str) {
      let w = 0;
      for (const ch of String(str || '')) {
        const code = ch.codePointAt(0);
        w += (code > 0x2e7f || (code >= 0x2190 && code <= 0x27bf)) ? 1.0 : 0.58;
      }
      return Math.max(1, w);
    }

    function isNodeVisible(node) {
      let cur = node;
      while (cur && cur !== vp) {
        if (cur.style && cur.style.display === 'none') return false;
        cur = cur.parentNode;
      }
      return true;
    }

    function collect() {
      labelEls = [...vp.querySelectorAll('.shj-label')];
      for (const t of labelEls) {
        t._units = estCharUnits(t.textContent);
        t._prio = parseFloat(t.dataset.prio || '5');
        if (t.dataset.baseAnchor === undefined) {
          t.dataset.baseAnchor = t.getAttribute('text-anchor') || 'start';
        }
        if (t.dataset.ax === undefined && t.dataset.origX === undefined) {
          t.dataset.origX = t.getAttribute('x') || '0';
          t.dataset.origY = t.getAttribute('y') || '0';
        }
      }
      // 高優先級標籤優先排布，確保核心山站、路線與城市不被次要標籤擠掉
      labelEls.sort((a, b) => b._prio - a._prio);
      iconEls = [...vp.querySelectorAll('.shj-icon')];
    }

    function applyImmediate() {
      rafId = 0;
      vp.setAttribute('transform', `translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${scale.toFixed(4)})`);
      const tier = scale >= 3.2 ? '2' : (scale >= 1.7 ? '1' : '0');
      const tierNum = +tier;
      if (svg.getAttribute('data-zoom-tier') !== tier) svg.setAttribute('data-zoom-tier', tier);
      // 縮放時字體隨放大平滑變大，並鎖定最小真實螢幕字號（12.5px）與上限（22px）
      const { r: svgRect, s: cssScale, ox: viewOx, oy: viewOy } = viewMetrics();
      const safeCss = Math.max(0.35, cssScale);
      const pxToSvg = 1 / (scale * safeCss);
      const logZoom = Math.log2(Math.max(1, scale));
      const textGrowth = Math.min(1.65, 1 + 0.18 * logZoom);
      // 高倍縮放時略微收斂圖標尺寸，避免密集區站點圓點黏成一團
      const iconGrowth = scale > 24 ? Math.max(1.05, 1.38 - 0.08 * Math.log2(scale / 24)) : Math.min(1.38, 1 + 0.11 * logZoom);
      const MIN_SCREEN_PX = 12.5;
      const MAX_SCREEN_PX = 21;

      // 標記先更新大小
      for (const c of iconEls) {
        const baseR = parseFloat(c.dataset.base) * iconGrowth;
        if (c.tagName === 'circle') {
          c.setAttribute('r', (baseR * pxToSvg).toFixed(3));
        } else if (c.tagName === 'rect') {
          const s = baseR * pxToSvg;
          const cx = parseFloat(c.dataset.cx), cy = parseFloat(c.dataset.cy);
          c.setAttribute('x', (cx - s / 2).toFixed(2));
          c.setAttribute('y', (cy - s / 2).toFixed(2));
          c.setAttribute('width', s.toFixed(2));
          c.setAttribute('height', s.toFixed(2));
        }
      }

      // 螢幕空間即時避碰排布（高優先先放；錨點標籤自動嘗試 右/左/上/下 4 方向，仍重疊則自動避讓）
      const placed = []; // [x0, y0, x1, y1] in screen px relative to svg
      const PAD = 3.5;
      const vw = svgRect.width || 1200;
      const vh = svgRect.height || 700;
      function collides(x0, y0, x1, y1) {
        for (let i = 0; i < placed.length; i++) {
          const b = placed[i];
          if (x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]) return true;
        }
        return false;
      }

      for (const t of labelEls) {
        // 跳過 LOD 隱藏、淡化他鏈或圖層關閉的標籤
        if (tierNum === 0 && (t.classList.contains('shj-lod-mid') || t.classList.contains('shj-lod-detail'))) continue;
        if (tierNum === 1 && t.classList.contains('shj-lod-detail')) continue;
        if (t.closest && t.closest('[data-dimmed="1"]')) { t.style.visibility = 'hidden'; continue; }
        if (!isNodeVisible(t)) continue;

        const baseFs = parseFloat(t.dataset.fs) || 12;
        const screenFs = Math.min(MAX_SCREEN_PX, Math.max(MIN_SCREEN_PX, baseFs * textGrowth));
        const textW = t._units * screenFs;
        const textH = screenFs * 1.15;
        t.style.fontSize = (screenFs * pxToSvg).toFixed(3) + 'px';

        const hasAnchor = t.dataset.ax !== undefined;
        const ax = hasAnchor ? parseFloat(t.dataset.ax) : parseFloat(t.dataset.origX || t.getAttribute('x') || '0');
        const ay = hasAnchor ? parseFloat(t.dataset.ay) : parseFloat(t.dataset.origY || t.getAttribute('y') || '0');
        const scrX = (ax * scale + tx) * safeCss + viewOx;
        const scrY = (ay * scale + ty) * safeCss + viewOy;

        // 離屏裁切（不佔用碰撞清單）
        if (scrX + textW < -40 || scrX - textW > vw + 40 || scrY < -40 || scrY > vh + 40) {
          t.style.visibility = 'hidden';
          continue;
        }

        let placedOk = false;
        if (hasAnchor && t.dataset.baseAnchor !== 'middle') {
          const oxPx = Math.abs(parseFloat(t.dataset.ox) || 7.5) * iconGrowth;
          const oyPx = (parseFloat(t.dataset.oy) || 4) * iconGrowth;
          // 依序嘗試：右、左、上、下 4 個候選方位
          const slots = [
            { dx: oxPx, dy: oyPx, anchor: 'start', bx0: scrX + oxPx, by0: scrY + oyPx - textH * 0.85 },
            { dx: -oxPx, dy: oyPx, anchor: 'end', bx0: scrX - oxPx - textW, by0: scrY + oyPx - textH * 0.85 },
            { dx: 0, dy: -(oxPx + 3), anchor: 'middle', bx0: scrX - textW / 2, by0: scrY - oxPx - 3 - textH * 0.85 },
            { dx: 0, dy: oxPx + textH * 0.85, anchor: 'middle', bx0: scrX - textW / 2, by0: scrY + oxPx },
          ];
          for (const sl of slots) {
            const x0 = sl.bx0 - PAD, y0 = sl.by0 - PAD, x1 = sl.bx0 + textW + PAD, y1 = sl.by0 + textH + PAD;
            if (!collides(x0, y0, x1, y1)) {
              placed.push([x0, y0, x1, y1]);
              t.setAttribute('text-anchor', sl.anchor);
              t.setAttribute('x', (ax + sl.dx * pxToSvg).toFixed(2));
              t.setAttribute('y', (ay + sl.dy * pxToSvg).toFixed(2));
              t.style.visibility = '';
              placedOk = true;
              break;
            }
          }
        } else {
          // 居中或自由注記（先試原位，碰撞則嘗試微上／微下，再碰撞則避讓）
          const baseAnchor = t.dataset.baseAnchor;
          const baseOx = hasAnchor ? (parseFloat(t.dataset.ox) || 0) * iconGrowth : 0;
          const baseOy = hasAnchor ? (parseFloat(t.dataset.oy) || 0) * iconGrowth : 0;
          const shifts = [0, -(textH + 4), textH + 4];
          for (const dyExtra of shifts) {
            const cx = scrX + baseOx;
            const cy = scrY + baseOy + dyExtra;
            const bx0 = baseAnchor === 'middle' ? cx - textW / 2 : (baseAnchor === 'end' ? cx - textW : cx);
            const by0 = cy - textH * 0.85;
            const x0 = bx0 - PAD, y0 = by0 - PAD, x1 = bx0 + textW + PAD, y1 = by0 + textH + PAD;
            if (!collides(x0, y0, x1, y1)) {
              placed.push([x0, y0, x1, y1]);
              t.setAttribute('x', (ax + baseOx * pxToSvg).toFixed(2));
              t.setAttribute('y', (ay + (baseOy + dyExtra) * pxToSvg).toFixed(2));
              t.style.visibility = '';
              placedOk = true;
              break;
            }
          }
        }
        if (!placedOk) {
          t.style.visibility = 'hidden';
        }
      }

      updateScaleBar();
      drawGrid();
    }

    function apply() {
      if (!rafId) rafId = requestAnimationFrame(applyImmediate);
    }

    function zoomAt(cx, cy, factor) {
      const p = toWorld(cx, cy);
      const ns = Math.min(150, Math.max(0.75, scale * factor));
      const k = ns / scale;
      tx = p.x - (p.x - tx) * k;
      ty = p.y - (p.y - ty) * k;
      scale = ns;
      apply();
    }

    function zoomCenter(factor) {
      const r = svg.getBoundingClientRect();
      zoomAt(r.left + r.width / 2, r.top + r.height / 2, factor);
    }

    function reset() {
      scale = 1; tx = 0; ty = 0;
      applyImmediate();
    }

    function focusOn(lon, lat, targetScale) {
      const [wx, wy] = project(lon, lat);
      scale = Math.min(100, Math.max(1, targetScale || 5.5));
      tx = W / 2 - wx * scale;
      ty = H / 2 - wy * scale;
      applyImmediate();
    }

    function focusBounds(lonLatList, pad) {
      if (!lonLatList || !lonLatList.length) return;
      const pts = lonLatList.map(([lo, la]) => project(lo, la));
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      const bw = Math.max(18, (maxX - minX) * (pad || 1.45));
      const bh = Math.max(14, (maxY - minY) * (pad || 1.45));
      scale = Math.min(60, Math.max(1.2, Math.min(W / bw, H / bh)));
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      tx = W / 2 - cx * scale;
      ty = H / 2 - cy * scale;
      applyImmediate();
    }

    zoomCtrl.addEventListener('click', e => {
      const btn = e.target.closest('button[data-zoom]');
      if (!btn) return;
      const act = btn.dataset.zoom;
      if (act === 'in') zoomCenter(1.45);
      else if (act === 'out') zoomCenter(1 / 1.45);
      else if (act === 'reset') reset();
    });

    window.addEventListener('resize', () => apply());

    svg.addEventListener('wheel', e => {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.2 : 1 / 1.2);
    }, { passive: false });

    svg.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      svg.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = false;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
      svg.classList.add('dragging');
    });

    svg.addEventListener('pointermove', e => {
      const t = e.target;
      if (t && t.classList && t.classList.contains('shj-hit') && t.dataset.tip) {
        tip.style.display = 'block';
        tip.textContent = t.dataset.tip;
        const cr = container.getBoundingClientRect();
        tip.style.left = Math.min(e.clientX - cr.left + 12, Math.max(8, cr.width - 270)) + 'px';
        tip.style.top = Math.min(e.clientY - cr.top + 14, Math.max(8, cr.height - 46)) + 'px';
      } else {
        tip.style.display = 'none';
      }
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      if (pointers.size === 1) {
        // 修正：除以等比 cssScale 而非分別除以 r.width / r.height，徹底消除寬高比拉伸漂移
        const { s: cssScale } = viewMetrics();
        tx += dx / cssScale;
        ty += dy / cssScale;
        apply();
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const nd = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0 && nd > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, nd / pinchDist);
        pinchDist = nd;
      }
    });

    function endPointer(e) {
      pointers.delete(e.pointerId);
      if (pointers.size === 0) svg.classList.remove('dragging');
    }
    svg.addEventListener('pointerup', endPointer);
    svg.addEventListener('pointercancel', endPointer);

    // 點選座標換算（返回邏輯世界座標 + 當前像素閾值）
    function clientToLogical(cx, cy, pxThresh) {
      const p = toWorld(cx, cy);
      const { s: cssScale } = viewMetrics();
      return {
        wx: (p.x - tx) / scale,
        wy: (p.y - ty) / scale,
        thresh: (pxThresh || 14) / cssScale / scale,
      };
    }

    container.appendChild(svg);

    return {
      W, H, svg, vp, basemapG, palaeoG,
      el, project, polyPath, collect, apply, applyImmediate,
      reset, focusOn, focusBounds, clientToLogical,
      wasDragged: () => moved,
      getScale: () => scale,
    };
  }

  return { createEngine, el, W };
})();
