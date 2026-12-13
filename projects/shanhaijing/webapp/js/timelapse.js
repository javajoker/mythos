/* timelapse.js — 時光地圖：古水體與物種分布的古今變遷
 * 複用 map-core.js 的寫實 Natural Earth 世界底圖、4000–1000 BCE 古環境疊層、平滑縮放與動態比例尺。
 */
const SHJTimelapse = (() => {
  async function create(container, opts) {
    const [base, chainsData, tl] = await Promise.all([
      Store.basemap(), Store.mapChains(), Store.timelapse(),
    ]);
    return build(container, base, chainsData.chains, tl, opts || {});
  }

  function build(container, base, chains, tl, opts) {
    const eng = SHJMapCore.createEngine(container, base, {
      ariaLabel: '山海經古今變遷時光地圖',
    });
    const { W, H, el, project, vp } = eng;
    const win = base.window;

    const layers = {
      basemap: eng.basemapG,
      palaeo: eng.palaeoG,
      waters: el('g', { class: 'layer-waters' }),
      chains: el('g', { class: 'layer-chains' }),
      species: el('g', { class: 'layer-species' }),
      modern: el('g', { class: 'layer-modern' }),
    };
    vp.appendChild(layers.waters);
    vp.appendChild(layers.chains);
    vp.appendChild(layers.species);
    vp.appendChild(layers.modern);

    // ── 山經路線（1:1 正式映射淡色參考）──
    for (const c of chains) {
      const breakSet = new Set((c.breaks || []).map(Number));
      for (let i = 0; i < c.points.length - 1; i++) {
        const a = c.points[i], b = c.points[i + 1];
        const [x1, y1] = project(a.lon, a.lat);
        const [x2, y2] = project(b.lon, b.lat);
        layers.chains.appendChild(el('line', {
          x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1),
          stroke: c.color, 'stroke-width': 1.3, opacity: 0.3,
          'stroke-dasharray': breakSet.has(a.o) ? '4,3' : 'none',
          'vector-effect': 'non-scaling-stroke',
        }));
      }
    }

    // ── 現代參照城市 ──
    for (const [name, lon, lat] of (base.modern || [])) {
      const [x, y] = project(lon, lat);
      layers.modern.appendChild(el('circle', {
        cx: x, cy: y, r: 2.3, fill: '#4e5b66', stroke: '#ffffff', 'stroke-width': 0.7,
        class: 'shj-icon', 'data-base': 2.3, 'vector-effect': 'non-scaling-stroke',
      }));
      const t = el('text', {
        x: x + 6.5, y: y - 4, 'font-size': 11.5, fill: '#3b464f', class: 'shj-label shj-halo', 'pointer-events': 'none',
        'data-ax': x.toFixed(2), 'data-ay': y.toFixed(2), 'data-ox': 6.5, 'data-oy': -4, 'data-prio': 5,
      });
      t.dataset.fs = 11.5;
      t.textContent = name;
      layers.modern.appendChild(t);
    }

    const WATER_STYLE = {
      water:  { fill: '#2276b0', opacity: 0.52 },
      marsh:  { fill: '#6c9648', opacity: 0.52 },
      shrunk: { fill: '#2276b0', opacity: 0.58 },
    };
    const hitTargets = [];

    function drawWaters(periodId) {
      layers.waters.innerHTML = '';
      for (const f of tl.waters) {
        const sh = f.shapes[periodId] || {};
        const [cx, cy] = project(f.lon, f.lat);
        const g = el('g', {});
        const gone = sh.state === 'gone';
        const rx = sh.rx || 1.2, ry = sh.ry || 0.8;
        const sx = rx / (win.lon1 - win.lon0) * W;
        const sy = ry / (win.lat1 - win.lat0) * H;
        if (gone) {
          g.appendChild(el('ellipse', {
            cx, cy, rx: sx, ry: sy, fill: 'rgba(160,90,44,0.06)',
            stroke: '#a05a2c', 'stroke-width': 1.35, 'stroke-dasharray': '4,3',
            'vector-effect': 'non-scaling-stroke', class: 'shj-gone-outline',
          }));
          const t = el('text', { x: cx, y: cy, 'font-size': 11, 'text-anchor': 'middle', fill: '#8e4a1f', class: 'shj-label shj-halo', 'pointer-events': 'none' });
          t.dataset.fs = 11;
          t.textContent = f.label ? `${f.name}（已消失）` : '已消失';
          g.appendChild(t);
        } else {
          const st = WATER_STYLE[sh.state || 'water'];
          g.appendChild(el('ellipse', {
            cx, cy, rx: sx, ry: sy, fill: st.fill, opacity: st.opacity,
            stroke: '#164b6e', 'stroke-width': 0.85, 'vector-effect': 'non-scaling-stroke',
          }));
          if (f.label) {
            const t = el('text', { x: cx, y: cy, 'font-size': 12, 'text-anchor': 'middle', fill: '#103b57', 'font-weight': '600', class: 'shj-label shj-halo', 'pointer-events': 'none' });
            t.dataset.fs = 12;
            t.textContent = f.name;
            g.appendChild(t);
          }
        }
        layers.waters.appendChild(g);
        layers.waters.appendChild(el('circle', {
          cx, cy, r: Math.max(sx, 9), fill: 'rgba(0,0,0,0)',
          class: 'shj-hit shj-icon', 'data-base': Math.max(sx, 9),
          'data-tip': `${f.name}｜${f.reading}`, style: 'cursor:pointer',
        }));
        hitTargets.push({ x: cx, y: cy, sel: { kind: 'water', f } });
      }
    }

    function drawSpecies(periodId) {
      layers.species.innerHTML = '';
      const nowEra = periodId === 'now';
      for (const s of tl.species) {
        const g = el('g', {});
        const [tx0, ty0] = project(s.then.lon, s.then.lat);
        const tsx = s.then.rx / (win.lon1 - win.lon0) * W;
        const tsy = s.then.ry / (win.lat1 - win.lat0) * H;
        g.appendChild(el('ellipse', {
          cx: tx0, cy: ty0, rx: tsx, ry: tsy,
          fill: nowEra ? 'rgba(30,132,73,0.08)' : '#1e8449', 'fill-opacity': nowEra ? 1 : 0.28,
          stroke: '#186a3b', 'stroke-width': 1.3,
          'stroke-dasharray': nowEra ? '5,3' : 'none', 'vector-effect': 'non-scaling-stroke',
        }));
        const lt = el('text', {
          x: tx0, y: ty0 - tsy - 3, 'font-size': 12, 'text-anchor': 'middle',
          fill: '#145a32', 'font-weight': '600', class: 'shj-label shj-halo', 'pointer-events': 'none',
        });
        lt.dataset.fs = 12;
        lt.textContent = s.name;
        g.appendChild(lt);

        let nowPt = null;
        if (s.now) {
          const [nx, ny] = project(s.now.lon, s.now.lat);
          nowPt = [nx, ny];
          const nsx = s.now.rx / (win.lon1 - win.lon0) * W;
          const nsy = s.now.ry / (win.lat1 - win.lat0) * H;
          g.appendChild(el('line', {
            x1: tx0, y1: ty0, x2: nx, y2: ny, stroke: '#b9770e', 'stroke-width': 1.1,
            'stroke-dasharray': '4,3', opacity: 0.78, 'vector-effect': 'non-scaling-stroke',
          }));
          g.appendChild(el('ellipse', {
            cx: nx, cy: ny, rx: nsx, ry: nsy,
            fill: '#e67e22', 'fill-opacity': nowEra ? 0.58 : 0.36,
            stroke: '#a06008', 'stroke-width': 1.25, 'vector-effect': 'non-scaling-stroke',
          }));
          const nt = el('text', { x: nx, y: ny + nsy + 11, 'font-size': 11, 'text-anchor': 'middle', fill: '#875206', class: 'shj-label shj-halo', 'pointer-events': 'none' });
          nt.dataset.fs = 11;
          nt.textContent = '現今殘存';
          g.appendChild(nt);
        } else {
          const x1 = tx0 - Math.max(tsx * 0.25, 4), x2 = tx0 + Math.max(tsx * 0.25, 4);
          const y1 = ty0 - Math.max(tsy * 0.35, 4), y2 = ty0 + Math.max(tsy * 0.35, 4);
          g.appendChild(el('line', { x1, y1, x2, y2, stroke: '#c0392b', 'stroke-width': 2.2, 'vector-effect': 'non-scaling-stroke' }));
          g.appendChild(el('line', { x1, y1: y2, x2, y2: y1, stroke: '#c0392b', 'stroke-width': 2.2, 'vector-effect': 'non-scaling-stroke' }));
        }
        layers.species.appendChild(g);

        const mkHit = (hx, hy, hr) => {
          layers.species.appendChild(el('circle', {
            cx: hx, cy: hy, r: hr, fill: 'rgba(0,0,0,0)',
            class: 'shj-hit shj-icon', 'data-base': hr,
            'data-tip': `${s.name}｜點選看古今分布變化`, style: 'cursor:pointer',
          }));
        };
        mkHit(tx0, ty0, Math.max(tsx, 10));
        hitTargets.push({ x: tx0, y: ty0, sel: { kind: 'species', s } });
        if (nowPt) {
          mkHit(nowPt[0], nowPt[1], Math.max(s.now.rx / (win.lon1 - win.lon0) * W, 10));
          hitTargets.push({ x: nowPt[0], y: nowPt[1], sel: { kind: 'species', s } });
        }
      }
    }

    const layerOn = { waters: true, species: true, palaeo: true };
    let periodId = tl.periods[1].id; // 預設：成書時代

    function renderPeriod() {
      // 古環境疊層跟隨時期：今日時期自動隱藏（若開關開啟，濕潤期/成書時代顯示）
      layers.palaeo.style.display = (layerOn.palaeo && periodId !== 'now') ? '' : 'none';
      hitTargets.length = 0;
      if (layerOn.waters) drawWaters(periodId);
      else layers.waters.innerHTML = '';
      if (layerOn.species) drawSpecies(periodId);
      else layers.species.innerHTML = '';
      eng.collect();
      eng.applyImmediate();
      if (opts.onPeriod) opts.onPeriod(periodId);
    }

    eng.svg.addEventListener('click', e => {
      if (eng.wasDragged() || !opts.onSelect) return;
      const { wx, wy, thresh } = eng.clientToLogical(e.clientX, e.clientY, 16);
      let best = null, bestD = thresh;
      for (const h of hitTargets) {
        if (h.sel.kind === 'water' && !layerOn.waters) continue;
        if (h.sel.kind === 'species' && !layerOn.species) continue;
        const d = Math.hypot(h.x - wx, h.y - wy);
        if (d < bestD) { bestD = d; best = h; }
      }
      if (best) opts.onSelect(best.sel);
    });

    renderPeriod();

    return {
      svg: eng.svg,
      periods: tl.periods,
      get period() { return periodId; },
      setPeriod(id) { if (id !== periodId) { periodId = id; renderPeriod(); } },
      setLayer(name, on) {
        if (name === 'waters' || name === 'species' || name === 'palaeo') {
          layerOn[name] = !!on;
          renderPeriod();
        } else if (layers[name]) {
          layers[name].style.display = on ? '' : 'none';
          eng.applyImmediate();
        }
      },
      reset() { eng.reset(); },
    };
  }

  return { create };
})();
