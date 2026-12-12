#!/usr/bin/env python3
"""Shared Natural Earth 50m realistic vector basemap helper for static SVG renderers.

Reads projects/shanhaijing/data/era/world-basemap-ne.json once and emits
bounding-box-culled SVG ocean, landmass polygons, physiographic relief washes,
Natural Earth lakes, and rivers clipped inside the renderer's <g clip-path="url(#mapclip)">.
"""
import json
from pathlib import Path

_NE_PATH = Path(__file__).resolve().parents[2] / "projects/shanhaijing/data/era/world-basemap-ne.json"
_CACHE = None


def _load():
    global _CACHE
    if _CACHE is None:
        _CACHE = json.loads(_NE_PATH.read_text(encoding="utf-8"))
    return _CACHE


def _wrap_lon(lon, wrap):
    if wrap is not None and lon < wrap:
        return lon + 360.0
    return lon


def _intersects(pts, lon0, lon1, lat0, lat1, wrap, pad=1.5):
    xs = [_wrap_lon(p[0], wrap) for p in pts]
    ys = [p[1] for p in pts]
    if max(xs) < lon0 - pad or min(xs) > lon1 + pad:
        return False
    if max(ys) < lat0 - pad or min(ys) > lat1 + pad:
        return False
    # Guard against seam jump for non-wrapped regional windows crossing antimeridian
    if wrap is None:
        for i in range(len(xs) - 1):
            if abs(xs[i + 1] - xs[i]) > 180:
                return False
    return True


def _path_d(pts, X, Y, close=True):
    parts = [f"{'L' if i else 'M'}{X(lo):.1f},{Y(la):.1f}" for i, (lo, la) in enumerate(pts)]
    return "".join(parts) + ("Z" if close else "")


def emit_svg(S, MX, MY, MW, MH, LON0, LON1, LAT0, LAT1, X, Y, wrap=None):
    """Append realistic ocean, land, relief, rivers, and lakes SVG elements to list S."""
    ne = _load()
    # 1. Soft bathymetric ocean backdrop
    S.append(f'<rect x="{MX}" y="{MY}" width="{MW}" height="{MH}" fill="#d8e8f3"/>')

    # 2. Closed Natural Earth 50m land polygons (warm cartographic parchment + crisp coastline)
    land_paths = []
    for poly in ne.get("land", []):
        if _intersects(poly, LON0, LON1, LAT0, LAT1, wrap):
            land_paths.append(_path_d(poly, X, Y, close=True))
    if land_paths:
        # Subtle coastal shelf halo + crisp landmass fill/stroke
        joined = " ".join(land_paths)
        S.append(f'<path d="{joined}" fill="none" stroke="#b6d0e3" stroke-width="2.6" stroke-linejoin="round" opacity="0.65"/>')
        S.append(f'<path d="{joined}" fill="#f3eee0" stroke="#6c8599" stroke-width="0.85" stroke-linejoin="round"/>')

    # 3. Physiographic relief washes (subtle plateau/mountain/desert shading)
    relief_style = {
        "plateau":  ("#d6be96", 0.24),
        "mountain": ("#c1a375", 0.28),
        "desert":   ("#ead8ad", 0.30),
    }
    for rf in ne.get("relief", []):
        poly = rf.get("p", [])
        if poly and _intersects(poly, LON0, LON1, LAT0, LAT1, wrap):
            col, op = relief_style.get(rf.get("k"), ("#c1a375", 0.25))
            S.append(f'<path d="{_path_d(poly, X, Y, close=True)}" fill="{col}" opacity="{op}"/>')

    # 4. Natural Earth rivers
    riv_paths = []
    for rv in ne.get("rivers", []):
        line = rv.get("l", [])
        if len(line) >= 2 and _intersects(line, LON0, LON1, LAT0, LAT1, wrap):
            riv_paths.append(_path_d(line, X, Y, close=False))
    if riv_paths:
        S.append(f'<path d="{" ".join(riv_paths)}" fill="none" stroke="#6497bc" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round" opacity="0.68"/>')

    # 5. Natural Earth lakes & inland seas
    lake_paths = []
    for lk in ne.get("lakes", []):
        poly = lk.get("p", [])
        if len(poly) >= 3 and _intersects(poly, LON0, LON1, LAT0, LAT1, wrap):
            lake_paths.append(_path_d(poly, X, Y, close=True))
    if lake_paths:
        S.append(f'<path d="{" ".join(lake_paths)}" fill="#c2daec" stroke="#5b82a1" stroke-width="0.7"/>')
