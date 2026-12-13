#!/usr/bin/env python3
"""Generic Scheme ② per-classic station grid builder for all 26 Wuzang sub-classics.

Reads a spec JSON: {"stations": [...], "legs": [[bearing_deg, li] or null...],
"anchor": {"index": i, "lat": ..., "lon": ...}, "meta": {...}, "out": path}.
Expands positions at 0.35/0.385/0.42 km/li. Arithmetic only — no semantics.
"""
import json, math, os, sys

def main(spec_path):
    with open(spec_path, encoding="utf-8") as fh:
        spec = json.load(fh)
    stations, legs = spec["stations"], spec["legs"]
    # 防呆（2026-10-29，景山/景山撞鍵事故）：站名必須唯一——同名站改名「X（二）」「X（三）」再入 spec
    dupes = {s for s in stations if stations.count(s) > 1}
    if dupes:
        raise SystemExit(f"station 名重複（會撞記錄鍵）：{sorted(dupes)}——請在 spec 改名為「（二）」等後綴")
    ai, anchor = spec["anchor"]["index"], (spec["anchor"]["lat"], spec["anchor"]["lon"])
    scales = (0.35, 0.385, 0.42)
    records = {}
    cum = 0
    cum_list = [0]
    for leg in legs[1:]:
        cum += leg[1]
        cum_list.append(cum)
    for scale in scales:
        cumkm = [(0.0, 0.0)]
        for leg in legs[1:]:
            d = leg[1] * scale
            rad = math.radians(leg[0])
            cumkm.append((cumkm[-1][0] + d * math.cos(rad), cumkm[-1][1] + d * math.sin(rad)))
        an, ae = cumkm[ai]
        for i, st in enumerate(stations):
            dn, de = cumkm[i][0] - an, cumkm[i][1] - ae
            lat = anchor[0] + dn / 110.9
            lon = anchor[1] + de / (111.3 * math.cos(math.radians(anchor[0])))
            rec = records.setdefault(st, {"station": st, "order": i + 1, "grid": {}})
            rec["grid"][str(scale)] = {"lat": round(lat, 2), "lon": round(lon, 2)}
    bearname = spec.get("bearnames", {})
    for i, st in enumerate(stations):
        rec = records[st]
        if legs[i]:
            rec["leg"] = {"bearing": bearname.get(str(legs[i][0]), str(legs[i][0])), "li": legs[i][1]}
        rec["cum_li_from_start"] = cum_list[i]
        # G-3：網格＝否定工具——輸出經緯帶（三檔極值包絡）而非單點
        lats = [records[st]["grid"][str(s)]["lat"] for s in scales]
        lons = [records[st]["grid"][str(s)]["lon"] for s in scales]
        rec["band"] = {"lat_min": round(min(lats), 2), "lat_max": round(max(lats), 2),
                       "lon_min": round(min(lons), 2), "lon_max": round(max(lons), 2),
                       "note": "網格僅作否定檢核帶（G-3）；帶內不構成定位證據"}
    out = spec["out"]
    if not os.path.isabs(out):
        # 相對路徑一律相對於 spec 文件所在目錄解析（防止從不同 cwd 運行時散落輸出）；
        # spec 的 out 一律為 bare 檔名
        # spec 在 <pkg>/specs/ 下，網格輸出屬於 <pkg>/（specs/ 只放輸入，輸出放上一級）
        out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(spec_path))), out.split("/")[-1])
    with open(out, "w", encoding="utf-8") as f:
        f.write(json.dumps(spec["meta"], ensure_ascii=False) + "\n")
        for st in stations:
            f.write(json.dumps(records[st], ensure_ascii=False) + "\n")
    for st in stations:
        g = records[st]["grid"]["0.385"]
        print(f"{records[st]['order']:2d} {st:8s} {g['lat']:6.2f} {g['lon']:7.2f}")

if __name__ == "__main__":
    main(sys.argv[1])
