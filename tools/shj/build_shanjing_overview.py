#!/usr/bin/env python3
"""Build the full-book (18 scrolls) overview map spec.

Combines the 26 mountain-classic chains (from specs/wuzang-overview.json) with
all framework-book points (specs/bookNN-map.json), normalized by status, with
labels only for key items. Code only restructures existing LLM-authored spec content.

Usage: python3 tools/shj/build_shanjing_overview.py
"""
import json
from collections import Counter
from pathlib import Path

ADJ = Path(__file__).resolve().parents[2] / "projects/shanhaijing/data/derived/era/adaptation"
SPECS = ADJ / "specs"

KEY_LABELS = {  # points that keep on-map labels (全書關鍵錨/假說點)
    "昆侖之虛", "壽麻之國", "西周之國", "都廣之野·成都說", "都廣之野·兩河—法雍說",
    "西胡·白玉山", "大夏", "月支", "狄山", "青丘國", "黑齒國", "湯谷",
    "鍾山", "章尾山", "不周負子", "天毒（身毒）", "釘靈國（丁零）",
}
STATUS_COLOR = {"mapped": "#2e86c1", "region": "#b7950b", "pending_anchor": "#c0392b"}


def main():
    wz = json.loads((SPECS / "wuzang-overview.json").read_text(encoding="utf-8"))
    chains = wz["chains"]
    fit_chains = sum(1 for c in chains if c.get("fit"))

    points = []
    book_stats = []
    status_counts = Counter()
    for n in range(6, 19):
        slug = f"book{n:02d}"
        cfg = json.loads((SPECS / f"{slug}-map.json").read_text(encoding="utf-8"))
        pts = cfg.get("points", [])
        book_stats.append((cfg["title"].split("—")[0].strip(), len(pts)))
        for p in pts:
            st = p.get("status", "mapped")
            status_counts[st] += 1
            q = {"name": p["name"], "lon": p["lon"], "lat": p["lat"],
                 "status": st,
                 "color": STATUS_COLOR.get(st, "#2e86c1"),
                 "note": f'{p["name"]}（{slug}）'}
            if p["name"] not in KEY_LABELS:
                q["label"] = False
                q["size"] = 3.5
            else:
                if p.get("label_pos"):
                    q["label_pos"] = p["label_pos"]
            points.append(q)

    n_pts = len(points)
    n_mapped = status_counts["mapped"]
    n_region = status_counts["region"]
    n_pending = status_counts["pending_anchor"]

    cfg = {
        "out": "shanjing-overview.svg",
        "title": "《山海經》全書概要圖：五臧山經 26 鏈 × 框架書 13 卷 時代假想推理 × 世界映射參照",
        "subtitle": "鏈＝山經里程鏈（西紫/中紅/北金棕/東綠/南藍）｜點＝框架書地理提及（藍＝復用錨定／金＝區域方向／紅虛框＝待定錨）｜全部映射 proposed_pending_review",
        "window": wz["window"],
        "lon_wrap_below": wz.get("lon_wrap_below"),
        "scale_bar_frac": wz.get("scale_bar_frac", 0.04),
        "chains": chains,
        "points": points,
        "points_panel": False,
        "basemap": wz["basemap"],
        "legend": [
            ["#6c3483", "solid", "西山經 4 鏈（川西藏東→阿特拉斯）"],
            ["#c0392b", "solid", "中山經 12 鏈（河洛—秦嶺—桐柏大別—岷巫—江南）"],
            ["#a07d1e", "solid", "北山經 3 鏈（晉西南/晉北/甘南→蒙古—北貝加爾湖北岸）"],
            ["#1e8449", "solid", "東山經 4 鏈（美洲：阿巴拉契亞—佛州—加勒比—哥倫比亞）"],
            ["#2e86c1", "solid", "南山經 3 鏈（中南半島／幕阜—舟山／滇西—桂粵—閩南）"],
            ["#2e86c1", "sq", f"框架書·復用錨定點（{n_mapped}）"],
            ["#b7950b", "sq", f"框架書·區域/族群方向（{n_region}）"],
            ["#c0392b", "sq", f"框架書·待定錨虛框（{n_pending}）"],
            ["#34495e", "sq", "現代地點參照點"],
        ],
        "annotations": [
            ["昆侖之丘＝吉薩（ANC-01 起始座標錨）", 20, 27.5, "#6c3483"],
            ["昆侖虛＝撒哈拉之眼（ADJ-002）", -24, 16.6, "#6c3483"],
            ["兩河空檔 F-0007（大夏/月支/白玉山/都廣之野/西周之國待錨群）", 44, 26.3, "#8e44ad"],
            ["北三終點＝北貝加爾湖北岸（RT-B04）；楚科奇/白令＝延伸對立候選（里程否決）", 110, 58.0, "#7d6608"],
            ["東山經＝美洲四鏈", -98, 38.0, "#196f3d"],
            ["大荒東＝日月所出觀測鏈", 128, 8.0, "#196f3d"],
            ["五經分域＋框架書 13 卷區域調查", 30, -33, "#666"],
        ],
        "modern": [
            ["開羅", 31.2, 30.0], ["巴格達", 44.4, 33.3], ["德里", 77.2, 28.6],
            ["西安", 108.9, 34.3], ["北京", 116.4, 39.9], ["伊爾庫茨克", 104.3, 52.3],
            ["紐約", -74.0, 40.7], ["墨西哥城", -99.1, 19.4], ["河內", 105.85, 21.0],
        ],
        "panel_notes": [
            f"推理主軸：西三昆侖之丘＝吉薩（ANC-01）；昆侖虛＝撒哈拉之眼（ADJ-002）。山經 {len(chains)} 鏈定骨架，框架書 13 卷共 {n_pts} 點（復用 {n_mapped}／區域 {n_region}／待錨 {n_pending}）。",
            "留白裁定：兩河流域（F-0007 框架書待錨群）、印度半島/撒哈拉以南非洲、賀蘭山/唐古拉山等留白待核。",
            "框架書點位（book06–18 各卷 14–46 點；明細見各卷補丁圖）：藍＝復用錨定、金＝區域方向、紅虛框＝待定錨（僅方向性位置，非精確定位）。",
            "全部記錄 proposed_pending_review。",
        ],
        "footer1": f"推理說明：全書 18 卷全景——五臧山經 {len(chains)} 里程鏈（西：川西藏東→喜馬拉雅—印度河→吉薩—阿特拉斯；中：秦嶺—河洛—大別—岷巫—江南；北：晉西南/晉北/甘南→蒙古—外貝加爾—北貝加爾湖北岸；東：美洲四鏈；南：中南半島／幕阜—舟山／滇西—桂粵—閩南）＋海外/海內/大荒 13 卷 {n_pts} 個區域點位。",
        "footer2": f"底圖＝離線 Natural Earth 50m 寫實世界底圖（含舟山群島與中原/華南關鍵水系）；山經站位＝統一單一真相源（{fit_chains}/{len(chains)} 鏈啟用 fit_coords）；時代窗口 4000–1000 BCE。基礎判斷邏輯：靜態地理形狀優先／禁止因果倒置／古代通用詞義／承認文化歷史斷層／統一推論順序。",
    }
    (SPECS / "shanjing-overview.json").write_text(
        json.dumps(cfg, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    print("spec written:", len(chains), "chains,", n_pts, "framework points")
    for t, n in book_stats:
        print(" ", t, n)


if __name__ == "__main__":
    main()
