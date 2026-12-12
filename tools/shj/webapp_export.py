#!/usr/bin/env python3
"""Export web-app static data from the Mythos KG + adaptation packages + draft-v2.

Read-only over sources; writes webapp/data/*.json + offline file:// *.js wrappers,
syncs images/maps (pruning orphans & updating stale SVGs), and emits manifest.json
with reconciliation counts. No semantic decisions.

Usage: python3 tools/shj/webapp_export.py
"""
import hashlib
import json
import re
import shutil
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SHJ = ROOT / "projects/shanhaijing"
ERA = SHJ / "data/era"
KG = SHJ / "data/derived/kg"
ADJ = SHJ / "data/derived/era/adaptation"
DRAFT = SHJ / "deliverables/draft-v2"
WEB = SHJ / "webapp"
DATA = WEB / "data"

SLUG_BOOK = {
    "nanci": "01", "xici": "02", "beici": "03", "dongci": "04", "zhongci": "05",
}

# Explicit aliases for the 6 compound/orthographic-variant framework points in shanjing-overview.json
FRAMEWORK_POINT_ALIASES = {
    ("07", "女祭女戚"): "SHJ-07-1-009",
    ("07", "維鳥居山"): "SHJ-07-1-010",
    ("12", "四帝臺"): "SHJ-12-1-007",
    ("13", "贛水"): "SHJ-13-1-025",
    ("14", "六山群（綦搖䰝門戶盛待）"): "SHJ-14-1-031",
    ("17", "齊州五山群"): "SHJ-17-1-024",
}


def read_jsonl(p: Path):
    return [json.loads(l) for l in p.open(encoding="utf-8") if l.strip()]


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()[:16]


def write_dataset(name: str, payload, indent=None):
    """Write both <name>.json and matching <name>.js offline wrapper for file:// mode."""
    txt = json.dumps(payload, ensure_ascii=False, indent=indent,
                     separators=None if indent else (",", ":"))
    jp = DATA / f"{name}.json"
    jp.parent.mkdir(parents=True, exist_ok=True)
    jp.write_text(txt, encoding="utf-8")
    js = f"window.SHJ_DATA=window.SHJ_DATA||{{}};window.SHJ_DATA[{json.dumps(name)}]={txt};\n"
    (DATA / f"{name}.js").write_text(js, encoding="utf-8")


def norm_name(s: str) -> str:
    s = re.sub(r"（[^）]*）|\([^)]*\)", "", s or "")
    s = s.replace("之", "").replace(" ", "").replace("贛", "贑").strip()
    return s


def extract_unresolved(section_md: str):
    """Extract unresolved / uncertain notes from draft-v2 section markdown."""
    out = []
    lines = section_md.splitlines()
    # Pattern 1: **存疑** / **還沒弄清** / **還沒弄明白的地方** / **未決項** / **未决项**
    pat_inline = re.compile(
        r"^\s*(?:[-*]\s*)?\*\*(?:存疑|還沒弄清|還沒弄明白的地方|尚未解決|待查|未[决決][项項])\*\*[:：]?\s*(.*)$"
    )
    i = 0
    while i < len(lines):
        m = pat_inline.match(lines[i])
        if m:
            rest = m.group(1).strip()
            if rest:
                out.append(rest)
            j = i + 1
            while j < len(lines):
                nxt = lines[j].strip()
                if not nxt:
                    if out:
                        break
                    j += 1
                    continue
                if nxt.startswith("- ") or nxt.startswith("* "):
                    out.append(nxt[2:].strip())
                    j += 1
                elif nxt.startswith("###") or nxt.startswith("**") or nxt.startswith(">") or nxt.startswith("!"):
                    break
                else:
                    break
            i = j
        else:
            i += 1
    return out


def sync_dir(src_files, dest_dir: Path) -> int:
    """Copy/update all src_files into dest_dir and prune orphans."""
    dest_dir.mkdir(parents=True, exist_ok=True)
    wanted = {p.name: p for p in src_files}
    # Remove orphans
    for existing in list(dest_dir.iterdir()):
        if existing.is_file() and existing.name not in wanted:
            existing.unlink()
    # Copy new or modified files
    for name, src in wanted.items():
        dst = dest_dir / name
        if not dst.exists() or dst.stat().st_size != src.stat().st_size or sha(dst) != sha(src):
            shutil.copy2(src, dst)
    return len(wanted)


def main():
    DATA.mkdir(parents=True, exist_ok=True)
    manifest = {}

    # ---- 1. graph.json + lightweight graph-index.json ----
    nodes = read_jsonl(KG / "nodes.jsonl")
    edges = read_jsonl(KG / "edges.jsonl")
    attrs = read_jsonl(KG / "attributes.jsonl")
    by_subj = defaultdict(list)
    for a in attrs:
        by_subj[a["subject"]].append({
            "id": a["id"], "predicate": a["predicate"],
            "value": a["value"], "kind": a["kind"],
            "status": a["status"], "confidence": a.get("confidence"),
        })
    deg = defaultdict(int)
    for e in edges:
        deg[e["src"]] += 1
        deg[e["dst"]] += 1

    graph = {
        "nodes": [{
            "id": n["id"], "type": n["type"], "name": n["canonical_name"],
            "entry": n["first_entry"], "status": n.get("status", "active"),
            "attrs": by_subj.get(n["id"], []),
        } for n in nodes],
        "edges": [{
            "id": e["id"], "src": e["src"], "dst": e["dst"], "type": e["type"],
            "layer": e["layer"], "entry": e.get("entry"),
            **({"bearing": e["bearing"]} if e.get("bearing") else {}),
            "status": e.get("status"),
        } for e in edges],
    }
    write_dataset("graph", graph)
    write_dataset("graph-edges", graph["edges"])

    # Per-book attribute shards for fast on-demand loading in entity.html & kg.html
    shards = defaultdict(dict)
    for gn in graph["nodes"]:
        m_bk = re.search(r"SHJ-(\d{2})-", str(gn.get("entry") or gn["id"]))
        bk = m_bk.group(1) if m_bk else "misc"
        shards[bk][gn["id"]] = gn["attrs"]
    shard_dir = DATA / "graph-shards"
    shard_dir.mkdir(parents=True, exist_ok=True)
    expected_shard_files = set()
    for bk, mapping in sorted(shards.items()):
        sname = f"graph-shards/book-{bk}"
        write_dataset(sname, mapping)
        expected_shard_files.add(f"book-{bk}.json")
        expected_shard_files.add(f"book-{bk}.js")
    for old in list(shard_dir.iterdir()):
        if old.is_file() and old.name not in expected_shard_files:
            old.unlink()

    # Lightweight index for fast entities.html search & filtering
    graph_index = []
    for n in nodes:
        na = by_subj.get(n["id"], [])
        primary = next((a for a in na if a["predicate"] == "reading.primary"), None)
        coords_a = next((a for a in na if a["predicate"] == "spatial.coordinates"), None)
        reading_text = ""
        conf = None
        if primary:
            v = primary.get("value")
            if isinstance(v, dict):
                reading_text = v.get("name") or v.get("modern_name") or v.get("summary") or ""
            elif isinstance(v, str):
                reading_text = v
            conf = primary.get("confidence")
        coords = None
        if coords_a and isinstance(coords_a.get("value"), dict):
            cv = coords_a["value"]
            if "lon" in cv and "lat" in cv:
                coords = [cv["lon"], cv["lat"]]
        # Collect compact searchable text across readings & attributes
        extra_bits = [n["canonical_name"], n["id"], n["first_entry"] or "", reading_text]
        for a in na:
            if a["predicate"] in ("reading.rival", "associative.symbolism", "deductive.utility", "text.description"):
                v = a.get("value")
                if isinstance(v, str):
                    extra_bits.append(v[:80])
                elif isinstance(v, dict):
                    extra_bits.append(str(v.get("name") or v.get("summary") or v.get("text") or "")[:80])
        graph_index.append({
            "id": n["id"],
            "type": n["type"],
            "name": n["canonical_name"],
            "entry": n["first_entry"],
            "status": n.get("status", "active"),
            "conf": conf,
            "reading": reading_text,
            "deg": deg.get(n["id"], 0),
            "coords": coords,
            "q": " ".join(b for b in extra_bits if b).lower(),
        })
    write_dataset("graph-index", graph_index)
    manifest["graph"] = {
        "nodes": len(nodes), "edges": len(edges), "attributes": len(attrs),
        "index": len(graph_index), "shards": len(shards), "sha": sha(KG / "nodes.jsonl"),
    }

    # ---- 2. entries.json ----
    working_list = [e for e in read_jsonl(SHJ / "data/derived/working-text.jsonl") if e.get("entry_id")]
    working = {e["entry_id"]: e for e in working_list}

    entries = []
    matched = set()
    for md in sorted(DRAFT.glob("book-*.md")):
        bk = re.search(r"book-(\d+)-", md.name).group(1)
        text = md.read_text(encoding="utf-8")
        chunks = re.split(r"\n(?=### )", text)
        for ch in chunks:
            if not ch.startswith("### "):
                continue
            title = ch.split("\n", 1)[0].lstrip("# ").strip()
            quoted = []
            for l in ch.split("\n"):
                if not l.startswith(">"):
                    continue
                q = re.sub(r"^\*\*[^*]+\*\*[:：]?", "", l[1:].strip()).strip()
                if q:
                    quoted.append(q)
            original = " ".join(quoted)
            eid = None
            norm_orig = re.sub(r"\s+", "", original)
            for e, rec in working.items():
                if e in matched or not e.startswith(f"SHJ-{bk}-"):
                    continue
                t = re.sub(r"\s+", "", rec["text"])
                if norm_orig and (t[:40] in norm_orig or norm_orig[:40] in t):
                    eid = e
                    break
            un = extract_unresolved(ch)
            images = re.findall(r"!\[([^\]]*)\]\((images/[^)]+)\)", ch)
            entries.append({
                "id": eid,
                "book": bk,
                "title": title,
                "original": original,
                "reading_md": ch,
                "images": [{"alt": a, "src": s} for a, s in images],
                "unresolved": un,
                "review_status": "proposed_pending_review",
            })
            if eid:
                matched.add(eid)

    # Order-pairing fallback for script variants where remaining counts agree
    by_book = defaultdict(list)
    for e in entries:
        if not e["id"]:
            by_book[e["book"]].append(e)
    for bk, secs in by_book.items():
        remaining = sorted(
            [e for e in working if e.startswith(f"SHJ-{bk}-") and e not in matched],
            key=lambda e: working[e]["seq"],
        )
        if len(remaining) == len(secs):
            for e, rec in zip(secs, remaining):
                e["id"] = rec
                matched.add(rec)

    write_dataset("entries", entries)
    unresolved_count = sum(1 for e in entries if e["unresolved"])
    manifest["entries"] = {
        "sections": len(entries),
        "matched": len(matched),
        "working_total": len(working),
        "with_unresolved": unresolved_count,
    }

    # ---- 3. map-chains.json (1:1 formal mapping + grid comparison + breaks + entry/node IDs) ----
    wz = json.loads((ADJ / "specs/wuzang-overview.json").read_text(encoding="utf-8"))
    sem_spec = json.loads((ADJ / "specs/semantic-coords-17chains.json").read_text(encoding="utf-8"))
    sem_chains = sem_spec.get("chains", {})

    map_window = {"lon0": -25, "lon1": 335, "lat0": -48, "lat1": 80}
    lon_wrap_below = wz.get("lon_wrap_below", -25)

    chains = []
    total_stations = 0
    for ch in wz["chains"]:
        slug = ch["grid"].replace("-station-grid.jsonl", "")
        m_slug = re.match(r"([a-z]+)(\d+)", slug)
        prefix, sub_str = (m_slug.group(1), m_slug.group(2)) if m_slug else (slug, "1")
        bk = SLUG_BOOK.get(prefix, "01")

        sts = [r for r in read_jsonl(ADJ / ch["grid"]) if "station" in r]
        spec_path = ADJ / "specs" / f"{slug}-map.json"
        spec_data = json.loads(spec_path.read_text(encoding="utf-8")) if spec_path.exists() else {}
        fit = {}
        is_recal = bool(ch.get("fit") and spec_data.get("fit_coords"))
        if is_recal:
            fit = {int(k): tuple(v) for k, v in spec_data.get("fit_coords", {}).items()}

        sem_info = sem_chains.get(slug, {})
        sem_coords = {int(k): tuple(v) for k, v in sem_info.get("coords", {}).items()}

        # Join 1:1 with *-mappings.jsonl by order
        m_recs = read_jsonl(ADJ / f"{slug}-mappings.jsonl")
        by_order = {}
        for r in m_recs:
            if r.get("order") is not None and r.get("kind") in ("MTN", "LND", None):
                by_order.setdefault(int(r["order"]), r)

        breaks = spec_data.get("breaks") or sem_info.get("breaks") or []
        pts = []
        for s in sts:
            o = int(s["order"])
            g = s["grid"]["0.385"]
            glon, glat = round(float(g["lon"]), 3), round(float(g["lat"]), 3)
            if o in fit:
                lon, lat = round(float(fit[o][0]), 3), round(float(fit[o][1]), 3)
                cs = "recalibrated_fit"
            elif o in sem_coords:
                lon, lat = round(float(sem_coords[o][0]), 3), round(float(sem_coords[o][1]), 3)
                cs = "semantic_mapping"
            else:
                lon, lat = glon, glat
                cs = "grid_0385"
            mr = by_order.get(o, {})
            pc = mr.get("primary_candidate") or {}
            pts.append({
                "n": s["station"],
                "o": o,
                "lon": lon,
                "lat": lat,
                "grid_lon": glon,
                "grid_lat": glat,
                "coord_source": cs,
                "entry": mr.get("entry"),
                "node": mr.get("node"),
                "modern": pc.get("name") or pc.get("modern_name") or "",
                "conf": mr.get("confidence") or pc.get("confidence"),
                "status": mr.get("mapping_status", "proposed_pending_review"),
            })
            total_stations += 1

        chains.append({
            "slug": slug,
            "book": bk,
            "sub": int(sub_str),
            "label": ch["label"],
            "short": ch.get("short", ""),
            "color": ch["color"],
            "recalibrated": is_recal,
            "breaks": breaks,
            "coord_note": sem_info.get("note") or ("里程方位雙重重校擬合站位" if is_recal else ""),
            "anchor_index": ch.get("anchor_index"),
            "label_pos": ch.get("label_pos"),
            "points": pts,
        })

    write_dataset("map-chains", {
        "window": map_window,
        "lon_wrap_below": lon_wrap_below,
        "chains": chains,
    })

    # ---- 4. map-points.json (402/402 exact same-book entry linkage) ----
    by_book_map = {}
    for bk_i in range(6, 19):
        bk = f"{bk_i:02d}"
        p = ADJ / f"book{bk}-mappings.jsonl"
        by_book_map[bk] = read_jsonl(p) if p.exists() else []

    by_book_work = defaultdict(list)
    for w in working_list:
        by_book_work[w["entry_id"].split("-")[1]].append(w)

    sj = json.loads((ADJ / "specs/shanjing-overview.json").read_text(encoding="utf-8"))
    points = []
    matched_pts = 0
    for pt in sj["points"]:
        note = pt.get("note") or ""
        m_bk = re.search(r"book(\d{2})", note)
        bk = m_bk.group(1) if m_bk else None
        name = pt["name"]
        entry_id = None
        node_id = None
        modern = ""
        conf = None
        disposition = pt.get("status", "pending_anchor")

        # 1. Explicit alias table
        if bk and (bk, name) in FRAMEWORK_POINT_ALIASES:
            entry_id = FRAMEWORK_POINT_ALIASES[(bk, name)]
            # Also look up mapping metadata by entry_id if present
            for r in by_book_map.get(bk, []):
                if entry_id in str(r.get("entry", "")):
                    node_id = r.get("node")
                    pc = r.get("primary_candidate") or {}
                    modern = pc.get("name") or ""
                    conf = r.get("confidence") or pc.get("confidence")
                    disposition = r.get("disposition") or disposition
                    break

        # 2. Exact/normalized match within same book's bookNN-mappings.jsonl
        parts = [x.strip() for x in re.split(r"[·／/、]", name) if x.strip()]
        if not entry_id and bk and bk in by_book_map:
            recs = by_book_map[bk]
            for cand_list in ([name], parts):
                for c in cand_list:
                    nc = norm_name(c)
                    for r in recs:
                        rn = r.get("name", "")
                        if not rn:
                            continue
                        if rn == c or norm_name(rn) == nc or (len(nc) >= 2 and (nc in norm_name(rn) or norm_name(rn) in nc)):
                            es = re.findall(r"SHJ-\d{2}-\d+-\d{3}", str(r.get("entry", "")))
                            if es:
                                entry_id = es[0]
                                node_id = r.get("node")
                                pc = r.get("primary_candidate") or {}
                                modern = pc.get("name") or ""
                                conf = r.get("confidence") or pc.get("confidence")
                                disposition = r.get("disposition") or disposition
                                break
                    if entry_id:
                        break
                if entry_id:
                    break

        # 3. Fallback: search working-text.jsonl in that exact book
        if not entry_id and bk and bk in by_book_work:
            for cand_list in ([name], parts):
                for c in cand_list:
                    c_clean = re.sub(r"（[^）]*）|\([^)]*\)", "", c).strip()
                    if len(c_clean) < 2:
                        continue
                    for w in by_book_work[bk]:
                        if c_clean in w["text"]:
                            entry_id = w["entry_id"]
                            break
                    if entry_id:
                        break
                if entry_id:
                    break

        if entry_id:
            matched_pts += 1

        points.append({
            **pt,
            "book": bk,
            "entry": entry_id,
            "node": node_id,
            "modern": modern,
            "conf": conf,
            "disposition": disposition,
        })
    write_dataset("map-points", points)

    # ---- 5. basemap.json (Natural Earth realistic polygons + rivers + lakes + relief + 4000-1000 BCE palaeo) ----
    ne = json.loads((ERA / "world-basemap-ne.json").read_text(encoding="utf-8"))
    palaeo = json.loads((ERA / "palaeo-coast.json").read_text(encoding="utf-8"))
    annotations = [
        ["昆侖之丘＝吉薩（ANC-01 起始坐標錨）", 20, 27.2, "#6c3483"],
        ["昆侖虛＝撒哈拉之眼（ADJ-002）", -18, 17.5, "#6c3483"],
        ["兩河空檔 F-0007（待錨群）", 45, 34.5, "#8e44ad"],
        ["北三終點＝北貝加爾湖北岸（RT-B04）", 112, 58.2, "#7d6608"],
        ["東山經＝美洲四鏈（太平洋中心視圖）", -142, 31, "#196f3d"],
        ["大荒東＝日月所出觀測鏈", 131, 13.0, "#196f3d"],
        ["南次二＝太湖良渚—舟山—東海（重校）", 125, 29.8, "#1b4f72"],
        ["五經分域：西/中/北/東/南＝舊大陸西段/中原/極北/美洲/華南與南島方向", 150, -41, "#4e6373"],
    ]
    modern_cities = [
        ["開羅", 31.2, 30.0],
        ["拉巴特", -6.8, 34.0],
        ["巴格達", 44.4, 33.3],
        ["德里", 77.2, 28.6],
        ["西安", 108.9, 34.3],
        ["洛陽", 112.45, 34.62],
        ["杭州", 120.15, 30.25],
        ["北京", 116.4, 39.9],
        ["伊爾庫茨克", 104.3, 52.3],
        ["河內", 105.85, 21.0],
        ["雅加達", 106.85, -6.2],
        ["紐約", -74.0, 40.7],
        ["墨西哥城", -99.1, 19.4],
        ["波哥大", -74.07, 4.71],
    ]
    basemap_payload = {
        "window": map_window,
        "lon_wrap_below": lon_wrap_below,
        "source": ne["source"],
        "land": ne["land"],
        "lakes": ne["lakes"],
        "rivers": ne["rivers"],
        "relief": ne["relief"],
        "seas": ne["seas"],
        "palaeo": palaeo["features"],
        "annotations": annotations,
        "modern": modern_cities,
    }
    write_dataset("basemap", basemap_payload)

    # Also emit timelapse.js wrapper from timelapse.json so file:// stays 100% synced
    tl_path = DATA / "timelapse.json"
    if tl_path.exists():
        tl_data = json.loads(tl_path.read_text(encoding="utf-8"))
        write_dataset("timelapse", tl_data, indent=2)

    manifest["map_data"] = {
        "chains": len(chains),
        "stations": total_stations,
        "points": len(points),
        "points_matched": matched_pts,
        "palaeo_features": len(palaeo["features"]),
    }

    # ---- 6. adjudications.json ----
    adjs = []
    for f in sorted((SHJ / "findings").glob("*.md")):
        raw = f.read_text(encoding="utf-8")
        # Rewrite repo-internal ../docs/*.md relative links so webapp renders no broken 404 anchors
        cleaned = re.sub(r"\[([^\]]+)\]\(\.\./docs/([^)]+)\)", r"\1（項目文檔 `docs/\2`）", raw)
        head = cleaned.split("\n")[0].lstrip("# ").strip()
        adjs.append({"file": f"findings/{f.name}", "title": head, "content": cleaned})
    write_dataset("adjudications", adjs)
    manifest["adjudications"] = len(adjs)

    # ---- 7. images & maps (sync + prune orphans) ----
    n_img = sync_dir(list(DRAFT.glob("images/*")), WEB / "images")
    n_map = sync_dir(list(ADJ.glob("*-map.svg")) + list(ADJ.glob("*-overview.svg")), WEB / "maps")
    manifest["images"] = n_img
    manifest["map_svgs"] = n_map

    write_dataset("manifest", manifest, indent=1)
    print(json.dumps(manifest, ensure_ascii=False))


if __name__ == "__main__":
    main()
